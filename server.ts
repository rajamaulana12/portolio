import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express, { type NextFunction, type Request, type Response } from 'express';
import { getApp, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth as getFirebaseAdminAuth } from 'firebase-admin/auth';

interface StoredAdminRecord {
  username: string;
  salt: string;
  passwordHash: string;
  createdAt: string;
  updatedAt: string;
}

interface SessionPayload {
  jti: string;
  sub: string;
  iat: number;
  exp: number;
}

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const PORT = Number(process.env.PORT) || 3000;
const DATA_DIR = path.resolve(process.cwd(), '.data');
const CREDENTIALS_FILE = path.resolve(DATA_DIR, 'admin-credentials.json');
const SESSION_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours
const SESSION_SECRET = process.env.ADMIN_SESSION_SECRET || crypto.randomBytes(32).toString('hex');

const revokedTokens = new Map<string, number>();
const loginAttempts = new Map<string, RateLimitEntry>();

const OWNER_ADMIN_EMAIL = 'maulanaraja143@gmail.com';
const firebaseConfigPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
const firebaseConfigRaw = JSON.parse(fs.readFileSync(firebaseConfigPath, 'utf8')) as {
  projectId?: string;
};
const firebaseAdminApp = getApps().length
  ? getApp()
  : initializeApp({ projectId: firebaseConfigRaw.projectId });
const firebaseAdminAuth = getFirebaseAdminAuth(firebaseAdminApp);

function isEnvConfigured(): boolean {
  const user = (process.env.ADMIN_USERNAME || '').trim();
  const pass = process.env.ADMIN_PASSWORD || '';
  return user.length > 0 && pass.length > 0;
}

function readClaimedRecord(): StoredAdminRecord | null {
  try {
    if (!fs.existsSync(CREDENTIALS_FILE)) return null;
    const raw = fs.readFileSync(CREDENTIALS_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StoredAdminRecord>;
    if (
      typeof parsed.username === 'string' &&
      typeof parsed.salt === 'string' &&
      typeof parsed.passwordHash === 'string'
    ) {
      return {
        username: parsed.username,
        salt: parsed.salt,
        passwordHash: parsed.passwordHash,
        createdAt: typeof parsed.createdAt === 'string' ? parsed.createdAt : new Date().toISOString(),
        updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : new Date().toISOString()
      };
    }
    return null;
  } catch {
    return null;
  }
}

function sha256Buffer(value: string): Buffer {
  return crypto.createHash('sha256').update(value, 'utf8').digest();
}

function timingSafeEqualStrings(a: string, b: string): boolean {
  return crypto.timingSafeEqual(sha256Buffer(a), sha256Buffer(b));
}

function hashPassword(password: string, saltHex: string): string {
  return crypto.scryptSync(password, saltHex, 64).toString('hex');
}

function verifyScryptPassword(password: string, saltHex: string, expectedHashHex: string): boolean {
  const actual = crypto.scryptSync(password, saltHex, 64);
  const expected = Buffer.from(expectedHashHex, 'hex');
  if (actual.length !== expected.length) return false;
  return crypto.timingSafeEqual(actual, expected);
}

function validateUsername(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (trimmed.length < 3 || trimmed.length > 50) return null;
  if (!/^[a-zA-Z0-9._-]+$/.test(trimmed)) return null;
  return trimmed;
}

function validatePassword(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  if (raw.length < 6 || raw.length > 128) return null;
  return raw;
}

function signSessionToken(username: string): string {
  const now = Date.now();
  const payload: SessionPayload = {
    jti: crypto.randomUUID(),
    sub: username,
    iat: now,
    exp: now + SESSION_TTL_MS
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const signature = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encodedPayload)
    .digest('base64url');
  return `${encodedPayload}.${signature}`;
}

function pruneRevokedTokens(): void {
  const now = Date.now();
  for (const [jti, exp] of revokedTokens.entries()) {
    if (exp <= now) revokedTokens.delete(jti);
  }
}

function verifySessionToken(token: string | undefined): SessionPayload | null {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encodedPayload, providedSig] = parts;
  if (!encodedPayload || !providedSig) return null;

  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encodedPayload)
    .digest('base64url');

  if (!timingSafeEqualStrings(providedSig, expectedSig)) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(encodedPayload, 'base64url').toString('utf8')
    ) as Partial<SessionPayload>;
    if (
      typeof parsed.jti !== 'string' ||
      typeof parsed.sub !== 'string' ||
      typeof parsed.exp !== 'number'
    ) {
      return null;
    }
    if (parsed.exp <= Date.now()) return null;
    pruneRevokedTokens();
    if (revokedTokens.has(parsed.jti)) return null;
    return parsed as SessionPayload;
  } catch {
    return null;
  }
}

function extractBearerToken(req: Request): string | undefined {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return undefined;
  return header.slice('Bearer '.length).trim();
}

function requireAdminSession(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const payload = verifySessionToken(extractBearerToken(req));
  if (!payload) {
    res.status(401).json({ error: 'Unauthorized admin session' });
    return;
  }
  res.locals.adminSession = payload;
  next();
}

function getClientKey(req: Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  return req.ip || 'local';
}

function checkRateLimit(clientKey: string): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const entry = loginAttempts.get(clientKey);
  if (!entry || entry.resetAt <= now) {
    return { allowed: true, retryAfterSec: 0 };
  }
  if (entry.count >= 10) {
    return {
      allowed: false,
      retryAfterSec: Math.max(1, Math.ceil((entry.resetAt - now) / 1000))
    };
  }
  return { allowed: true, retryAfterSec: 0 };
}

function recordFailedAttempt(clientKey: string): void {
  const now = Date.now();
  const windowMs = 15 * 60 * 1000;
  const entry = loginAttempts.get(clientKey);
  if (!entry || entry.resetAt <= now) {
    loginAttempts.set(clientKey, { count: 1, resetAt: now + windowMs });
  } else {
    entry.count += 1;
  }
}

function clearFailedAttempts(clientKey: string): void {
  loginAttempts.delete(clientKey);
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/admin/auth-status', (req: Request, res: Response) => {
    const claimedRecord = readClaimedRecord();
    const managedByEnv = !claimedRecord && isEnvConfigured();
    const needsSetup = !claimedRecord && !isEnvConfigured();
    const session = verifySessionToken(extractBearerToken(req));

    res.json({
      needsSetup,
      authenticated: Boolean(session),
      username: session ? session.sub : null,
      managedByEnv
    });
  });

  app.post('/api/admin/setup', (req: Request, res: Response) => {
    if (isEnvConfigured()) {
      res.status(403).json({
        error: 'Admin credentials are managed by server environment configuration.'
      });
      return;
    }

    if (readClaimedRecord()) {
      res.status(409).json({
        error: 'Admin credentials have already been claimed.'
      });
      return;
    }

    const body = (req.body || {}) as { username?: unknown; password?: unknown };
    const username = validateUsername(body.username);
    const password = validatePassword(body.password);

    if (!username) {
      res.status(400).json({
        error: 'Username must be 3-50 characters (letters, numbers, dot, underscore, hyphen).'
      });
      return;
    }
    if (!password) {
      res.status(400).json({
        error: 'Password must be at least 6 characters.'
      });
      return;
    }

    fs.mkdirSync(DATA_DIR, { recursive: true });
    const salt = crypto.randomBytes(16).toString('hex');
    const nowIso = new Date().toISOString();
    const record: StoredAdminRecord = {
      username,
      salt,
      passwordHash: hashPassword(password, salt),
      createdAt: nowIso,
      updatedAt: nowIso
    };

    try {
      // Atomic exclusive create prevents race-condition double claims
      fs.writeFileSync(CREDENTIALS_FILE, JSON.stringify(record, null, 2), {
        encoding: 'utf8',
        mode: 0o600,
        flag: 'wx'
      });
    } catch (err) {
      const code = (err as NodeJS.ErrnoException)?.code;
      if (code === 'EEXIST') {
        res.status(409).json({ error: 'Admin credentials have already been claimed.' });
        return;
      }
      res.status(500).json({ error: 'Failed to store admin credentials.' });
      return;
    }

    const token = signSessionToken(username);
    res.status(201).json({
      token,
      username,
      managedByEnv: false
    });
  });

  app.post('/api/admin/login', (req: Request, res: Response) => {
    const clientKey = getClientKey(req);
    const rateCheck = checkRateLimit(clientKey);
    if (!rateCheck.allowed) {
      res.status(429).json({
        error: `Too many login attempts. Try again in ${rateCheck.retryAfterSec}s.`
      });
      return;
    }

    const body = (req.body || {}) as { username?: unknown; password?: unknown };
    const providedUser = typeof body.username === 'string' ? body.username.trim() : '';
    const providedPass = typeof body.password === 'string' ? body.password : '';

    if (!providedUser || !providedPass) {
      res.status(400).json({ error: 'Username and password are required.' });
      return;
    }

    const record = readClaimedRecord();
    if (record) {
      const userMatches = timingSafeEqualStrings(
        providedUser.toLowerCase(),
        record.username.toLowerCase()
      );
      const passMatches = verifyScryptPassword(providedPass, record.salt, record.passwordHash);

      if (!userMatches || !passMatches) {
        recordFailedAttempt(clientKey);
        res.status(401).json({ error: 'Invalid username or password.' });
        return;
      }

      clearFailedAttempts(clientKey);
      const token = signSessionToken(record.username);
      res.json({ token, username: record.username, managedByEnv: false });
      return;
    }

    if (isEnvConfigured()) {
      const envUser = (process.env.ADMIN_USERNAME || '').trim();
      const envPass = process.env.ADMIN_PASSWORD || '';
      const valid =
        timingSafeEqualStrings(providedUser.toLowerCase(), envUser.toLowerCase()) &&
        timingSafeEqualStrings(providedPass, envPass);

      if (!valid) {
        recordFailedAttempt(clientKey);
        res.status(401).json({ error: 'Invalid username or password.' });
        return;
      }

      clearFailedAttempts(clientKey);
      const token = signSessionToken(envUser);
      res.json({ token, username: envUser, managedByEnv: true });
      return;
    }

    res.status(400).json({
      setupRequired: true,
      error: 'Admin username and password have not been configured yet.'
    });
  });

  app.post('/api/admin/change-credentials', requireAdminSession, (req: Request, res: Response) => {
    const clientKey = getClientKey(req);
    const rateCheck = checkRateLimit(clientKey);
    if (!rateCheck.allowed) {
      res.status(429).json({
        error: `Too many attempts. Try again in ${rateCheck.retryAfterSec}s.`
      });
      return;
    }

    const record = readClaimedRecord();
    const envConfigured = isEnvConfigured();
    if (!record && !envConfigured) {
      res.status(400).json({ error: 'No active admin credentials found.' });
      return;
    }

    const body = (req.body || {}) as {
      currentPassword?: unknown;
      newUsername?: unknown;
      newPassword?: unknown;
    };

    const currentPassword =
      typeof body.currentPassword === 'string' ? body.currentPassword : '';
    const passwordValid = record
      ? verifyScryptPassword(currentPassword, record.salt, record.passwordHash)
      : timingSafeEqualStrings(currentPassword, process.env.ADMIN_PASSWORD || '');

    if (!passwordValid) {
      recordFailedAttempt(clientKey);
      res.status(401).json({ error: 'Current password is incorrect.' });
      return;
    }

    const nextUsername = validateUsername(body.newUsername);
    const nextPassword = validatePassword(body.newPassword);
    if (!nextUsername) {
      res.status(400).json({
        error: 'New username must be 3-50 characters (letters, numbers, dot, underscore, hyphen).'
      });
      return;
    }
    if (!nextPassword) {
      res.status(400).json({ error: 'New password must be at least 6 characters.' });
      return;
    }

    const newSalt = crypto.randomBytes(16).toString('hex');
    const nowIso = new Date().toISOString();
    const updatedRecord: StoredAdminRecord = {
      username: nextUsername,
      salt: newSalt,
      passwordHash: hashPassword(nextPassword, newSalt),
      createdAt: record?.createdAt || nowIso,
      updatedAt: nowIso
    };

    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(CREDENTIALS_FILE, JSON.stringify(updatedRecord, null, 2), {
      encoding: 'utf8',
      mode: 0o600
    });

    clearFailedAttempts(clientKey);
    const oldSession = res.locals.adminSession as SessionPayload | undefined;
    if (oldSession) {
      revokedTokens.set(oldSession.jti, oldSession.exp);
    }

    const token = signSessionToken(nextUsername);
    res.json({ token, username: nextUsername, managedByEnv: false });
  });

  app.post('/api/admin/recover-with-google', async (req: Request, res: Response) => {
    const clientKey = getClientKey(req);
    const rateCheck = checkRateLimit(clientKey);
    if (!rateCheck.allowed) {
      res.status(429).json({
        error: `Too many attempts. Try again in ${rateCheck.retryAfterSec}s.`
      });
      return;
    }

    const body = (req.body || {}) as {
      idToken?: unknown;
      newUsername?: unknown;
      newPassword?: unknown;
    };

    const idToken = typeof body.idToken === 'string' ? body.idToken.trim() : '';
    if (!idToken || idToken.length > 8192) {
      res.status(400).json({ error: 'Valid Google verification token is required.' });
      return;
    }

    let decodedEmail = '';
    let emailVerified = false;
    try {
      const decoded = await firebaseAdminAuth.verifyIdToken(idToken);
      decodedEmail = typeof decoded.email === 'string' ? decoded.email.trim().toLowerCase() : '';
      emailVerified = decoded.email_verified === true;
    } catch {
      recordFailedAttempt(clientKey);
      res.status(401).json({ error: 'Google verification token is invalid or expired.' });
      return;
    }

    if (!emailVerified || decodedEmail !== OWNER_ADMIN_EMAIL.toLowerCase()) {
      recordFailedAttempt(clientKey);
      res.status(403).json({
        error: 'Only the verified owner Google account can recover admin access.'
      });
      return;
    }

    const hasCustomCredentials =
      body.newUsername !== undefined || body.newPassword !== undefined;
    if (!hasCustomCredentials && !readClaimedRecord() && isEnvConfigured()) {
      clearFailedAttempts(clientKey);
      const envUser = (process.env.ADMIN_USERNAME || '').trim();
      const token = signSessionToken(envUser);
      res.json({
        token,
        username: envUser,
        managedByEnv: true,
        resetSaved: false
      });
      return;
    }

    const nextUsername = validateUsername(body.newUsername);
    const nextPassword = validatePassword(body.newPassword);
    if (!nextUsername) {
      res.status(400).json({
        error: 'Username must be 3-50 characters (letters, numbers, dot, underscore, hyphen).'
      });
      return;
    }
    if (!nextPassword) {
      res.status(400).json({ error: 'New password must be at least 6 characters.' });
      return;
    }

    const existingRecord = readClaimedRecord();
    const newSalt = crypto.randomBytes(16).toString('hex');
    const nowIso = new Date().toISOString();
    const updatedRecord: StoredAdminRecord = {
      username: nextUsername,
      salt: newSalt,
      passwordHash: hashPassword(nextPassword, newSalt),
      createdAt: existingRecord?.createdAt || nowIso,
      updatedAt: nowIso
    };

    try {
      fs.mkdirSync(DATA_DIR, { recursive: true });
      fs.writeFileSync(CREDENTIALS_FILE, JSON.stringify(updatedRecord, null, 2), {
        encoding: 'utf8',
        mode: 0o600
      });
    } catch {
      res.status(500).json({ error: 'Failed to save new admin credentials.' });
      return;
    }

    clearFailedAttempts(clientKey);
    const token = signSessionToken(nextUsername);
    res.json({
      token,
      username: nextUsername,
      managedByEnv: false,
      resetSaved: true
    });
  });

  app.post('/api/admin/logout', (req: Request, res: Response) => {
    const session = verifySessionToken(extractBearerToken(req));
    if (session) {
      revokedTokens.set(session.jti, session.exp);
    }
    res.json({ ok: true });
  });

  // Vite dev middleware or static dist fallback
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    const indexHtml = path.resolve(distDir, 'index.html');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
