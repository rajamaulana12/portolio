# Security Specification — Portfolio Cloud CMS

## 1. Data Invariants
1. **Public Read / Owner-Only Write**: Visitors on any device (desktop or mobile) can read `portfolio_profile/main` and `portfolio_content/main` via single-document `get`, while all `create`, `update`, and `delete` operations require a verified Google-authenticated admin (`maulanaraja143@gmail.com` with `email_verified == true` or an entry in `/admins/{uid}`).
2. **No Collection Enumeration (`list` disabled)**: Public collections disable `allow list` so clients cannot scrape collections; clients fetch deterministic document ID `'main'`.
3. **Strict Schema & Bounds**: Every string field enforces `.size()` limits, every array enforces `.size() <= MAX` and first-element structural validation, and `photoSrc` is capped at 450,000 characters (< 1 MB Firestore document ceiling).
4. **Temporal & Creator Integrity**: `createdAt` and `updatedAt` must equal `request.time`, `createdBy` and `updatedBy` must equal `request.auth.uid`, and `createdAt`/`createdBy` are immutable on update.
5. **Privilege Isolation**: Users cannot read other users' `/admins/{uid}` documents or write to `/admins/{uid}` from the client SDK.

## 2. The "Dirty Dozen" Attack Payloads (All Must Return PERMISSION_DENIED)
1. **Unauthenticated Write**: Anonymous client attempts `setDoc` on `/portfolio_profile/main`.
2. **Non-Admin Authenticated Write**: Signed-in Google user (`other@gmail.com`) attempts `updateDoc` on `/portfolio_profile/main`.
3. **Unverified Admin Email Spoof**: Token with `email == 'maulanaraja143@gmail.com'` and `email_verified == false` attempts write.
4. **Shadow / Ghost Field Injection**: Admin sends `{ ..., isSuperAdmin: true }` on create or update (`hasOnly` rejects).
5. **Wrong Document ID**: Admin attempts write to `/portfolio_profile/secondary` (`profileId != 'main'`).
6. **ID Poisoning**: Client attempts `get` on `/portfolio_profile/invalid$id!with*spaces` (`isValidId` rejects).
7. **Collection Scraping (`list`)**: Client calls `getDocs(collection(db, 'portfolio_profile'))` (`allow list: if false`).
8. **1 MB Payload / Photo Exhaustion**: Admin attempts to store a 900,000-char `photoSrc` string (`photoSrc.size() <= 450000` rejects).
9. **Unbounded Array Injection**: Admin submits 50 items in `skills` (`skills.size() <= 30` rejects) or 15 `rotatingRoles` (`rotatingRoles.size() <= 10` rejects).
10. **Client-Spoofed Timestamp**: Admin sends `updatedAt: new Date('2020-01-01')` instead of `serverTimestamp()` (`updatedAt == request.time` rejects).
11. **Immutable `createdAt` / `createdBy` Tampering**: Admin attempts to overwrite `createdAt` or `createdBy` during update.
12. **Self-Promotion in `/admins`**: Authenticated non-admin attempts `setDoc(doc(db, 'admins', uid), { role: 'admin' })`.
