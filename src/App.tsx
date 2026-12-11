import {
  useState,
  useEffect,
  useRef,
  type ReactNode,
  type MouseEvent,
  type FormEvent
} from 'react';
import {
  Terminal,
  Menu,
  X,
  ArrowUpRight,
  Github,
  Linkedin,
  Instagram,
  Mail,
  Check,
  Copy,
  MapPin,
  Code2,
  Sparkles,
  ExternalLink,
  FolderGit2,
  GraduationCap,
  Download,
  ChevronRight,
  Sun,
  Moon,
  ArrowUp,
  Send,
  Globe,
  Award,
  Calendar,
  CheckCircle2,
  User,
  Languages,
  Loader2,
  ZoomIn
} from 'lucide-react';
import type { User as FirebaseUser } from 'firebase/auth';
import AdminPage from './components/AdminPage';
import CvModal from './components/CvModal';
import {
  EDUCATION_LEVEL_LABELS,
  loadLanguage,
  localizePortfolioData,
  saveLanguage,
  UI_TEXT,
  type Language
} from './data/i18n';
import {
  deleteCertificateFromCloud,
  deleteContactMessageFromCloud,
  hasCustomLocalPortfolioData,
  loadPortfolioData,
  markContactMessageReadInCloud,
  PROJECT_ICON_MAP,
  resetPortfolioInCloud,
  saveCertificateToCloud,
  savePortfolioToCloud,
  SKILL_ICON_MAP,
  submitContactMessageToCloud,
  subscribeToCloudCertificates,
  subscribeToCloudPortfolio,
  subscribeToContactMessages,
  type CertificateItem,
  type CloudSyncStatus,
  type ContactMessageItem,
  type PortfolioData,
  type ProfileData,
  type ProjectItem
} from './data/portfolioStore';
import {
  checkIsAuthorizedAdmin,
  signInAdminWithGoogle,
  signOutAdmin,
  subscribeToAuth
} from './lib/firebase';

interface ToastMessage {
  title: string;
  subtitle: string;
}

interface FormErrors {
  name?: string;
  email?: string;
  subject?: string;
  message?: string;
}

const NAV_IDS = [
  'home',
  'about',
  'skills',
  'projects',
  'education',
  'certificates',
  'contact'
] as const;

// ============================================================================
// KOMPONEN SCROLL REVEAL (ANIMASI ELEMEN SAAT MUNCUL DI LAYAR)
// ============================================================================
const RevealOnScroll = ({
  children,
  delay = 0,
  className = ''
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition-all duration-700 ease-out transform ${
        isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-7'
      } ${className}`}
    >
      {children}
    </div>
  );
};

// ============================================================================
// KOMPONEN KARTU INTERAKTIF DENGAN EFEK CURSOR GLOW
// ============================================================================
const InteractiveCard = ({
  children,
  className = '',
  isDark = true
}: {
  children: ReactNode;
  className?: string;
  isDark?: boolean;
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [coords, setCoords] = useState({ x: 0, y: 0 });
  const [hovered, setHovered] = useState(false);

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    setCoords({ x: e.clientX - rect.left, y: e.clientY - rect.top });
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`relative overflow-hidden rounded-2xl border transition-all duration-300 ${
        isDark
          ? 'bg-[#0D1224]/85 border-slate-800/90 hover:border-blue-500/40 shadow-xl shadow-black/30'
          : 'bg-white/95 border-slate-200/90 hover:border-blue-400/60 shadow-lg shadow-slate-200/60'
      } ${className}`}
    >
      <div
        className="pointer-events-none absolute -inset-px rounded-2xl transition-opacity duration-300"
        style={{
          opacity: hovered ? 1 : 0,
          background: isDark
            ? `radial-gradient(480px circle at ${coords.x}px ${coords.y}px, rgba(59, 130, 246, 0.14), rgba(139, 92, 246, 0.06) 40%, transparent 70%)`
            : `radial-gradient(480px circle at ${coords.x}px ${coords.y}px, rgba(59, 130, 246, 0.10), rgba(139, 92, 246, 0.04) 40%, transparent 70%)`
        }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
};

// ============================================================================
// KOMPONEN FOTO PROFIL / AVATAR DEVELOPER MODERN DI HERO SECTION
// ============================================================================
const DeveloperProfileCard = ({
  isDark,
  profile,
  lang
}: {
  isDark: boolean;
  profile: ProfileData;
  lang: Language;
}) => {
  const tHero = UI_TEXT[lang].hero;

  return (
    <div className="relative mx-auto w-full max-w-[360px] sm:max-w-[400px]">
      {/* Cahaya Gradien Latar Belakang */}
      <div className="absolute -inset-3 rounded-[2rem] bg-gradient-to-tr from-blue-600/30 via-indigo-500/20 to-purple-600/30 blur-2xl opacity-80 pointer-events-none" />

      {/* Bingkai Kotak Sudut Melengkung dengan Border Gradien */}
      <div className="relative rounded-[2rem] p-[2px] bg-gradient-to-br from-blue-500 via-indigo-500 to-purple-600 shadow-2xl">
        <div
          className={`relative overflow-hidden rounded-[calc(2rem-2px)] aspect-[4/4.3] flex flex-col justify-between p-6 ${
            isDark ? 'bg-[#090D1C]' : 'bg-slate-900'
          }`}
        >
          {/* Pola Grid Digital Halus */}
          <div
            className="absolute inset-0 opacity-20"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(99, 102, 241, 0.25) 1px, transparent 1px), linear-gradient(to bottom, rgba(59, 130, 246, 0.25) 1px, transparent 1px)',
              backgroundSize: '28px 28px'
            }}
          />

          {/* Header Bar Window Minimalis */}
          <div className="relative z-10 flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-400/90" />
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400/90" />
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/90" />
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-blue-500/15 border border-blue-400/30 text-[11px] font-mono text-blue-300">
              {tHero.cardStudentBadge}
            </span>
          </div>

          {/* Foto Profil (Diunggah lewat Halaman Admin) / Ilustrasi Bawaan */}
          <div className="relative z-10 my-auto flex flex-col items-center justify-center pt-2">
            <div className="relative w-44 h-44 sm:w-48 sm:h-48 rounded-3xl bg-gradient-to-b from-blue-500/20 via-indigo-500/15 to-purple-600/25 border border-blue-400/30 flex items-end justify-center overflow-hidden shadow-inner">
              {profile.photoSrc ? (
                <img
                  src={profile.photoSrc}
                  alt={`${tHero.photoAlt} ${profile.fullName}`}
                  className="w-full h-full object-cover relative z-10"
                />
              ) : (
                <>
                  <div className="absolute top-5 w-28 h-28 rounded-full bg-gradient-to-tr from-blue-500 to-purple-500 opacity-30 blur-md" />
                  <svg
                    viewBox="0 0 220 220"
                    className="w-full h-full relative z-10"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    aria-label={`${tHero.illustrationAlt} ${profile.fullName}`}
                  >
                    <defs>
                      <linearGradient id="hoodieGrad" x1="40" y1="135" x2="180" y2="220" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stopColor="#2563EB" />
                        <stop offset="100%" stopColor="#6D28D9" />
                      </linearGradient>
                      <linearGradient id="skinGrad" x1="85" y1="55" x2="135" y2="125" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stopColor="#F5D0B5" />
                        <stop offset="100%" stopColor="#E2B191" />
                      </linearGradient>
                    </defs>

                    <path
                      d="M36 220C36 176 66 150 110 150C154 150 184 176 184 220H36Z"
                      fill="url(#hoodieGrad)"
                    />
                    <path
                      d="M84 148L110 174L136 148"
                      stroke="#93C5FD"
                      strokeWidth="4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <rect x="97" y="122" width="26" height="32" rx="10" fill="#DFA987" />
                    <rect x="76" y="54" width="68" height="78" rx="32" fill="url(#skinGrad)" />
                    <path
                      d="M72 82C72 52 90 36 114 36C138 36 150 52 148 80C145 64 134 56 112 56C92 56 78 64 72 82Z"
                      fill="#0F172A"
                    />
                    <rect x="83" y="82" width="22" height="14" rx="4" stroke="#1E293B" strokeWidth="3" fill="#EFF6FF" fillOpacity="0.2" />
                    <rect x="115" y="82" width="22" height="14" rx="4" stroke="#1E293B" strokeWidth="3" fill="#EFF6FF" fillOpacity="0.2" />
                    <line x1="105" y1="88" x2="115" y2="88" stroke="#1E293B" strokeWidth="3" />
                    <circle cx="94" cy="89" r="2.5" fill="#0F172A" />
                    <circle cx="126" cy="89" r="2.5" fill="#0F172A" />
                    <path
                      d="M101 108C106 113 114 113 119 108"
                      stroke="#7C2D12"
                      strokeWidth="3"
                      strokeLinecap="round"
                    />
                    <rect x="64" y="182" width="92" height="38" rx="6" fill="#0F172A" stroke="#60A5FA" strokeWidth="2" />
                    <circle cx="110" cy="201" r="5" fill="#3B82F6" />
                  </svg>
                </>
              )}
            </div>
          </div>

          {/* Info Identitas di Bagian Bawah Kartu Foto */}
          <div className="relative z-10 mt-4 rounded-2xl bg-slate-950/80 backdrop-blur-md border border-slate-800/90 px-4 py-3 flex items-center justify-between">
            <div>
              <div className="text-sm font-bold text-white">{profile.fullName}</div>
              <div className="text-xs text-slate-400 font-mono">{profile.institution}</div>
            </div>
            <div className="flex items-center gap-1.5 text-xs font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-lg">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>{tHero.cardActive}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Floating Badge Kiri Atas */}
      <div
        className={`hidden sm:flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl border shadow-xl backdrop-blur-md absolute -left-6 top-14 transition-transform duration-300 hover:-translate-y-1 ${
          isDark
            ? 'bg-[#0D1224]/95 border-blue-500/30 text-slate-100'
            : 'bg-white/95 border-slate-200 text-slate-800'
        }`}
      >
        <div className="w-8 h-8 rounded-xl bg-blue-500/15 text-blue-400 flex items-center justify-center">
          <Globe className="w-4 h-4" />
        </div>
        <div>
          <div className="text-xs font-bold">{tHero.badgeWebDev}</div>
          <div className="text-[10px] font-mono text-blue-400">HTML • CSS • JS</div>
        </div>
      </div>

      {/* Floating Badge Kanan Bawah */}
      <div
        className={`hidden sm:flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl border shadow-xl backdrop-blur-md absolute -right-5 bottom-20 transition-transform duration-300 hover:-translate-y-1 ${
          isDark
            ? 'bg-[#0D1224]/95 border-purple-500/30 text-slate-100'
            : 'bg-white/95 border-slate-200 text-slate-800'
        }`}
      >
        <div className="w-8 h-8 rounded-xl bg-purple-500/15 text-purple-400 flex items-center justify-center">
          <Terminal className="w-4 h-4" />
        </div>
        <div>
          <div className="text-xs font-bold">{tHero.badgeProgramming}</div>
          <div className="text-[10px] font-mono text-purple-400">Java • Python • SQL</div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// KOMPONEN MODAL DETAIL PROYEK
// ============================================================================
const ProjectDetailModal = ({
  project,
  onClose,
  isDark,
  lang
}: {
  project: ProjectItem | null;
  onClose: () => void;
  isDark: boolean;
  lang: Language;
}) => {
  if (!project) return null;
  const IconComp = PROJECT_ICON_MAP[project.previewStyle.iconKey] || FolderGit2;
  const tProj = UI_TEXT[lang].projects;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`relative w-full max-w-2xl rounded-3xl border overflow-hidden shadow-2xl transition-all ${
          isDark
            ? 'bg-[#0D1224] border-slate-800 text-slate-100'
            : 'bg-white border-slate-200 text-slate-900'
        }`}
      >
        <div
          className={`relative h-44 sm:h-52 bg-gradient-to-br ${project.previewStyle.gradient} p-6 flex flex-col justify-between border-b ${
            isDark ? 'border-slate-800' : 'border-slate-200'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="px-3 py-1 rounded-full bg-slate-950/80 border border-slate-700 text-xs font-mono text-blue-300">
              {project.category}
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label={tProj.modalCloseAria}
              className="p-2 rounded-xl bg-slate-950/80 border border-slate-700 text-slate-300 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-slate-950/90 border border-slate-700 flex items-center justify-center shadow-lg">
              <IconComp className="w-7 h-7" style={{ color: project.previewStyle.accentHex }} />
            </div>
            <div>
              <div className="text-xs font-mono text-slate-300">{project.previewStyle.tagLabel}</div>
              <h3 className="text-xl sm:text-2xl font-bold text-white mt-0.5">{project.title}</h3>
            </div>
          </div>
        </div>

        <div className="p-6 sm:p-8 space-y-6 max-h-[70vh] overflow-y-auto">
          <div>
            <h4 className="text-xs font-mono uppercase tracking-wider text-blue-400 mb-2">
              {tProj.modalDescription}
            </h4>
            <p className={`text-sm sm:text-base leading-relaxed ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
              {project.fullDesc}
            </p>
          </div>

          <div>
            <h4 className="text-xs font-mono uppercase tracking-wider text-purple-400 mb-3">
              {tProj.modalFeatures}
            </h4>
            <ul className="space-y-2.5">
              {project.features.map((feat, idx) => (
                <li key={idx} className="flex items-start gap-2.5 text-sm">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span className={isDark ? 'text-slate-300' : 'text-slate-700'}>{feat}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-mono uppercase tracking-wider text-slate-400 mb-2.5">
              {tProj.modalTech}
            </h4>
            <div className="flex flex-wrap gap-2">
              {project.technologies.map((tech) => (
                <span
                  key={tech}
                  className={`px-3 py-1 rounded-lg text-xs font-mono border ${
                    isDark
                      ? 'bg-slate-900 border-slate-800 text-blue-300'
                      : 'bg-slate-100 border-slate-200 text-blue-700'
                  }`}
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-800/60 flex flex-col sm:flex-row gap-3">
            <a
              href={project.demoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-sm font-semibold shadow-lg shadow-blue-600/20 transition-all"
            >
              <ExternalLink className="w-4 h-4" />
              <span>{tProj.modalDemo}</span>
            </a>
            <a
              href={project.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border text-sm font-semibold transition-all ${
                isDark
                  ? 'bg-slate-900 hover:bg-slate-800 border-slate-700 text-slate-200'
                  : 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-800'
              }`}
            >
              <Github className="w-4 h-4" />
              <span>{tProj.modalRepo}</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// KOMPONEN MODAL LIGHTBOX PRATINJAU SERTIFIKAT
// ============================================================================
const CertificateLightboxModal = ({
  certificate,
  onClose,
  isDark,
  lang
}: {
  certificate: CertificateItem | null;
  onClose: () => void;
  isDark: boolean;
  lang: Language;
}) => {
  const tCert = UI_TEXT[lang].certificates;

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (certificate) {
      document.addEventListener('keydown', handleEsc);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.removeEventListener('keydown', handleEsc);
      document.body.style.overflow = '';
    };
  }, [certificate, onClose]);

  if (!certificate) return null;

  const metaParts = [certificate.issuer, certificate.issueDate, certificate.category].filter(
    Boolean
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`relative w-full max-w-3xl rounded-3xl border shadow-2xl overflow-hidden ${
          isDark
            ? 'bg-[#0D1224] border-slate-700/80 text-slate-100'
            : 'bg-white border-slate-200 text-slate-900'
        }`}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label={tCert.modalCloseAria}
          className="absolute top-4 right-4 z-10 p-2 rounded-full bg-black/55 hover:bg-black/75 text-white transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div
          className={`w-full flex items-center justify-center border-b ${
            isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-100 border-slate-200'
          }`}
        >
          {certificate.imageSrc ? (
            <img
              src={certificate.imageSrc}
              alt={certificate.title}
              referrerPolicy="no-referrer"
              className="w-full max-h-[65vh] object-contain"
            />
          ) : (
            <div className="py-16 px-6 text-center space-y-2">
              <div className="w-16 h-16 rounded-2xl bg-blue-500/15 border border-blue-500/25 text-blue-400 flex items-center justify-center mx-auto">
                <Award className="w-8 h-8" />
              </div>
              <div className="text-xs font-mono text-slate-400">{tCert.noImageLabel}</div>
            </div>
          )}
        </div>

        <div className="p-6 sm:p-7 space-y-4">
          <div>
            {metaParts.length > 0 && (
              <div className="text-xs font-mono text-blue-400 mb-1">{metaParts.join(' · ')}</div>
            )}
            <h3 className="text-xl sm:text-2xl font-bold leading-snug">{certificate.title}</h3>
          </div>

          {certificate.description && (
            <p className={`text-sm leading-relaxed ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
              {certificate.description}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            {certificate.credentialId ? (
              <div className="text-xs font-mono text-slate-400">
                {tCert.credentialLabel}:{' '}
                <span className={isDark ? 'text-slate-200' : 'text-slate-800'}>
                  {certificate.credentialId}
                </span>
              </div>
            ) : (
              <span />
            )}

            {certificate.credentialUrl && (
              <a
                href={certificate.credentialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs sm:text-sm font-semibold shadow-lg shadow-blue-600/20 transition-all"
              >
                <ExternalLink className="w-4 h-4" />
                <span>{tCert.verifyBtn}</span>
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const checkIsAdminRoute = () => {
  const path = window.location.pathname.replace(/\/+$/, '');
  const hash = window.location.hash.replace(/\/+$/, '');
  return path === '/admin' || hash === '#admin' || hash === '#/admin';
};

// ============================================================================
// KOMPONEN UTAMA PORTFOLIO WEBSITE
// ============================================================================
export default function App() {
  const [portfolioData, setPortfolioData] = useState<PortfolioData>(() => loadPortfolioData());
  const [isAdminMode, setIsAdminMode] = useState(() => checkIsAdminRoute());
  const [lang, setLang] = useState<Language>(() => loadLanguage());
  const [cloudStatus, setCloudStatus] = useState<CloudSyncStatus>({
    cloudLoaded: false,
    hasCloudData: false
  });
  const [hasUnsyncedLocal, setHasUnsyncedLocal] = useState(() => hasCustomLocalPortfolioData());
  const [authUser, setAuthUser] = useState<FirebaseUser | null>(null);
  const [isAuthChecking, setIsAuthChecking] = useState(true);
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [isSavingCloud, setIsSavingCloud] = useState(false);

  // State Sesi Username & Password Admin (disimpan hanya di memori React, tidak di localStorage)
  const [adminSessionToken, setAdminSessionToken] = useState<string | null>(null);
  const [adminSessionChecked, setAdminSessionChecked] = useState(false);
  const [adminNeedsSetup, setAdminNeedsSetup] = useState(false);
  const [adminCredentialAuthenticated, setAdminCredentialAuthenticated] = useState(false);
  const [adminCredentialUsername, setAdminCredentialUsername] = useState<string | null>(null);
  const [adminManagedByEnv, setAdminManagedByEnv] = useState(false);

  // State Tema (Default: Dark Mode)
  const [isDark, setIsDark] = useState(true);

  // State Loading Screen Awal yang Elegan
  const [isLoading, setIsLoading] = useState(true);
  const [loadProgress, setLoadProgress] = useState(0);

  // State Navigasi & UI
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('home');
  const [showBackToTop, setShowBackToTop] = useState(false);

  // State Animasi Typewriter Role
  const [roleIndex, setRoleIndex] = useState(0);
  const [displayedRole, setDisplayedRole] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  // State Filter Proyek, Sertifikat & Modal
  const [projectFilter, setProjectFilter] = useState('All');
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [certificates, setCertificates] = useState<CertificateItem[]>([]);
  const [certFilter, setCertFilter] = useState('All');
  const [selectedCert, setSelectedCert] = useState<CertificateItem | null>(null);
  const [cvModalOpen, setCvModalOpen] = useState(false);

  // State Form Kontak & Toast Notifikasi
  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const [formErrors, setFormErrors] = useState<FormErrors>({});
  const [isSendingContact, setIsSendingContact] = useState(false);
  const [contactMessages, setContactMessages] = useState<ContactMessageItem[]>([]);
  const [toastMessage, setToastMessage] = useState<ToastMessage | null>(null);

  const t = UI_TEXT[lang];
  const levelLabels = EDUCATION_LEVEL_LABELS[lang];
  const localizedData = localizePortfolioData(portfolioData, lang);
  const { profile, skills, projects, education } = localizedData;
  const firstName = profile.fullName.split(' ')[0] || profile.fullName;
  const restName = profile.fullName.split(' ').slice(1).join(' ');

  const navLinks = NAV_IDS.map((id) => ({
    id,
    label: t.nav[id],
    href: `#${id}`
  }));

  useEffect(() => {
    document.documentElement.lang = lang;
    saveLanguage(lang);
  }, [lang]);

  // Sinkronisasi Hidden Route (/admin, /#/admin, /#admin)
  useEffect(() => {
    const syncRoute = () => {
      setIsAdminMode(checkIsAdminRoute());
    };
    window.addEventListener('hashchange', syncRoute);
    window.addEventListener('popstate', syncRoute);
    return () => {
      window.removeEventListener('hashchange', syncRoute);
      window.removeEventListener('popstate', syncRoute);
    };
  }, []);

  // Sinkronisasi Real-Time dari Firestore Cloud (agar perubahan langsung muncul di HP & perangkat lain)
  useEffect(() => {
    const unsubscribe = subscribeToCloudPortfolio(
      (cloudData, status) => {
        setPortfolioData(cloudData);
        setCloudStatus(status);
        setHasUnsyncedLocal(hasCustomLocalPortfolioData());
      },
      (err) => {
        console.error('Cloud portfolio sync error:', err);
      }
    );
    return () => unsubscribe();
  }, []);

  // Sinkronisasi Real-Time Daftar Sertifikat dari Firestore Cloud
  useEffect(() => {
    const unsubscribe = subscribeToCloudCertificates(
      (items) => {
        setCertificates(items);
      },
      (err) => {
        console.error('Cloud certificates sync error:', err);
      }
    );
    return () => unsubscribe();
  }, []);

  // Sinkronisasi Kotak Masuk Pesan Kontak (khusus Admin terautentikasi)
  useEffect(() => {
    if (!isAdminMode || !adminCredentialAuthenticated || !authUser || !isAuthorized) {
      setContactMessages([]);
      return;
    }
    const unsubscribe = subscribeToContactMessages(
      (items) => {
        setContactMessages(items);
      },
      (err) => {
        console.error('Cloud contact messages sync error:', err);
      }
    );
    return () => unsubscribe();
  }, [isAdminMode, adminCredentialAuthenticated, authUser, isAuthorized]);

  // Pantau status login Google Auth untuk halaman Admin
  useEffect(() => {
    const unsubscribe = subscribeToAuth(async (user) => {
      setAuthUser(user);
      if (user) {
        const allowed = await checkIsAuthorizedAdmin(user);
        setIsAuthorized(allowed);
      } else {
        setIsAuthorized(false);
      }
      setIsAuthChecking(false);
    });
    return () => unsubscribe();
  }, []);

  // Pantau status Username & Password admin saat membuka halaman Admin
  useEffect(() => {
    if (!isAdminMode) return;
    let cancelled = false;

    const checkCredentialSession = async () => {
      try {
        const res = await fetch('/api/admin/auth-status', {
          headers: adminSessionToken
            ? { Authorization: `Bearer ${adminSessionToken}` }
            : undefined
        });
        if (!res.ok) throw new Error('Failed to check admin auth status');
        const payload = (await res.json()) as {
          needsSetup?: boolean;
          authenticated?: boolean;
          username?: string | null;
          managedByEnv?: boolean;
        };
        if (cancelled) return;
        setAdminNeedsSetup(Boolean(payload.needsSetup));
        setAdminCredentialAuthenticated(Boolean(payload.authenticated));
        setAdminCredentialUsername(payload.username ?? null);
        setAdminManagedByEnv(Boolean(payload.managedByEnv));
      } catch {
        if (cancelled) return;
        setAdminNeedsSetup(false);
        setAdminCredentialAuthenticated(false);
      } finally {
        if (!cancelled) setAdminSessionChecked(true);
      }
    };

    checkCredentialSession();
    return () => {
      cancelled = true;
    };
  }, [isAdminMode, adminSessionToken]);

  const exitAdminPage = () => {
    setIsAdminMode(false);
    window.history.pushState(null, '', '/');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCredentialSetup = async (
    username: string,
    password: string
  ): Promise<{ ok: boolean; error?: string }> => {
    try {
      const res = await fetch('/api/admin/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      const payload = (await res.json()) as {
        token?: string;
        username?: string;
        managedByEnv?: boolean;
        error?: string;
      };
      if (!res.ok || !payload.token) {
        return { ok: false, error: payload.error };
      }
      setAdminSessionToken(payload.token);
      setAdminNeedsSetup(false);
      setAdminCredentialAuthenticated(true);
      setAdminCredentialUsername(payload.username || username);
      setAdminManagedByEnv(Boolean(payload.managedByEnv));
      return { ok: true };
    } catch {
      return { ok: false, error: t.admin.auth.loginFailedTitle };
    }
  };

  const handleCredentialLogin = async (
    username: string,
    password: string
  ): Promise<{ ok: boolean; error?: string }> => {
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      const payload = (await res.json()) as {
        token?: string;
        username?: string;
        managedByEnv?: boolean;
        setupRequired?: boolean;
        error?: string;
      };
      if (payload.setupRequired) {
        setAdminNeedsSetup(true);
      }
      if (!res.ok || !payload.token) {
        return { ok: false, error: payload.error };
      }
      setAdminSessionToken(payload.token);
      setAdminNeedsSetup(false);
      setAdminCredentialAuthenticated(true);
      setAdminCredentialUsername(payload.username || username);
      setAdminManagedByEnv(Boolean(payload.managedByEnv));
      return { ok: true };
    } catch {
      return { ok: false, error: t.admin.auth.loginFailedTitle };
    }
  };

  const handleCredentialChange = async (
    currentPassword: string,
    newUsername: string,
    newPassword: string
  ): Promise<{ ok: boolean; error?: string }> => {
    if (!adminSessionToken) {
      return { ok: false, error: t.admin.auth.loginFailedTitle };
    }
    try {
      const res = await fetch('/api/admin/change-credentials', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminSessionToken}`
        },
        body: JSON.stringify({ currentPassword, newUsername, newPassword })
      });
      const payload = (await res.json()) as {
        token?: string;
        username?: string;
        managedByEnv?: boolean;
        error?: string;
      };
      if (!res.ok || !payload.token) {
        return { ok: false, error: payload.error };
      }
      setAdminSessionToken(payload.token);
      setAdminCredentialUsername(payload.username || newUsername);
      setAdminManagedByEnv(Boolean(payload.managedByEnv));
      return { ok: true };
    } catch {
      return { ok: false, error: t.admin.auth.loginFailedTitle };
    }
  };

  const handleCredentialLogout = async () => {
    try {
      if (adminSessionToken) {
        await fetch('/api/admin/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${adminSessionToken}` }
        });
      }
    } catch {
      // Ignore network errors on logout
    } finally {
      setAdminSessionToken(null);
      setAdminCredentialAuthenticated(false);
      setAdminCredentialUsername(null);
    }
  };

  const handleRecoverWithGoogle = async (
    newUsername?: string,
    newPassword?: string
  ): Promise<{ ok: boolean; resetSaved?: boolean; error?: string }> => {
    try {
      const user = await signInAdminWithGoogle();
      setAuthUser(user);
      const allowed = await checkIsAuthorizedAdmin(user);
      setIsAuthorized(allowed);
      if (!allowed) {
        return { ok: false, error: t.admin.auth.unauthorizedDesc };
      }

      const idToken = await user.getIdToken(true);
      const res = await fetch('/api/admin/recover-with-google', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          idToken,
          newUsername,
          newPassword
        })
      });
      const payload = (await res.json()) as {
        token?: string;
        username?: string;
        managedByEnv?: boolean;
        resetSaved?: boolean;
        error?: string;
      };
      if (!res.ok || !payload.token) {
        return { ok: false, error: payload.error || t.admin.auth.loginFailedTitle };
      }

      setAdminSessionToken(payload.token);
      setAdminNeedsSetup(false);
      setAdminCredentialAuthenticated(true);
      setAdminCredentialUsername(payload.username || null);
      setAdminManagedByEnv(Boolean(payload.managedByEnv));
      triggerToast(
        t.admin.auth.recoverySuccessTitle,
        payload.resetSaved
          ? t.admin.auth.recoveryPasswordUpdatedSubtitle
          : t.admin.auth.recoveryEnvSubtitle
      );
      return { ok: true, resetSaved: Boolean(payload.resetSaved) };
    } catch {
      return { ok: false, error: t.toast.authErrorSubtitle };
    }
  };

  const handleSignInAdmin = async () => {
    try {
      const user = await signInAdminWithGoogle();
      const allowed = await checkIsAuthorizedAdmin(user);
      setIsAuthorized(allowed);
      if (allowed) {
        triggerToast(t.toast.authSignedInTitle, user.email || '');
      }
    } catch {
      triggerToast(t.toast.authErrorTitle, t.toast.authErrorSubtitle);
    }
  };

  const handleSignOutAdmin = async () => {
    try {
      await handleCredentialLogout();
      await signOutAdmin();
      setIsAuthorized(false);
      triggerToast(t.toast.authSignedOutTitle, '');
    } catch {
      // Ignore sign-out errors
    }
  };

  // 1. Efek Loading Screen Awal (~950ms)
  useEffect(() => {
    const progressTimer = setInterval(() => {
      setLoadProgress((prev) => {
        if (prev >= 100) {
          clearInterval(progressTimer);
          return 100;
        }
        return prev + 20;
      });
    }, 140);

    const finishTimer = setTimeout(() => {
      setIsLoading(false);
    }, 950);

    return () => {
      clearInterval(progressTimer);
      clearTimeout(finishTimer);
    };
  }, []);

  // 2. Efek Typewriter untuk Rotating Roles di Hero Section
  useEffect(() => {
    const roles = profile.rotatingRoles.length > 0 ? profile.rotatingRoles : ['Web Developer'];
    const safeIndex = roleIndex % roles.length;
    const currentFullText = roles[safeIndex];
    const typingSpeed = isDeleting ? 45 : 95;

    const timer = setTimeout(() => {
      if (!isDeleting && displayedRole.length < currentFullText.length) {
        setDisplayedRole(currentFullText.slice(0, displayedRole.length + 1));
      } else if (!isDeleting && displayedRole.length === currentFullText.length) {
        setTimeout(() => setIsDeleting(true), 1500);
      } else if (isDeleting && displayedRole.length > 0) {
        setDisplayedRole(currentFullText.slice(0, displayedRole.length - 1));
      } else if (isDeleting && displayedRole.length === 0) {
        setIsDeleting(false);
        setRoleIndex((prev) => (prev + 1) % roles.length);
      }
    }, typingSpeed);

    return () => clearTimeout(timer);
  }, [displayedRole, isDeleting, roleIndex, profile.rotatingRoles]);

  // 3. Scroll Spy untuk Navigasi Aktif & Tombol Back to Top
  useEffect(() => {
    if (isAdminMode) return;
    const handleScroll = () => {
      setShowBackToTop(window.scrollY > 450);

      const scrollPos = window.scrollY + 180;
      for (const id of NAV_IDS) {
        const el = document.getElementById(id);
        if (el) {
          const top = el.offsetTop;
          const height = el.offsetHeight;
          if (scrollPos >= top && scrollPos < top + height) {
            setActiveSection(id);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isAdminMode]);

  // Helper Toast Notifikasi
  const triggerToast = (title: string, subtitle: string) => {
    setToastMessage({ title, subtitle });
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  const handleToggleLanguage = () => {
    const nextLang: Language = lang === 'id' ? 'en' : 'id';
    setLang(nextLang);
    const nextToast = UI_TEXT[nextLang].toast;
    triggerToast(nextToast.langChangedTitle, nextToast.langChangedSubtitle);
  };

  // Simpan Data dari Admin Page ke Firestore Cloud + Cache Lokal
  const handleSavePortfolioData = async (
    nextData: PortfolioData,
    message: string = t.toast.savedDefault
  ) => {
    if (!authUser || !isAuthorized) {
      triggerToast(t.toast.savedTempTitle, t.toast.savedTempSubtitle);
      return;
    }

    setIsSavingCloud(true);
    try {
      const saved = await savePortfolioToCloud(nextData, authUser.uid);
      setPortfolioData(saved);
      setCloudStatus({ cloudLoaded: true, hasCloudData: true });
      triggerToast(message, t.toast.savedSubtitle);
    } catch {
      triggerToast(t.toast.savedTempTitle, t.toast.savedTempSubtitle);
    } finally {
      setIsSavingCloud(false);
    }
  };

  const handleSyncLocalToCloud = async () => {
    if (!authUser || !isAuthorized) return;
    const localSnapshot = loadPortfolioData();
    setIsSavingCloud(true);
    try {
      const saved = await savePortfolioToCloud(localSnapshot, authUser.uid);
      setPortfolioData(saved);
      setCloudStatus({ cloudLoaded: true, hasCloudData: true });
      triggerToast(t.toast.syncLocalDoneTitle, t.toast.syncLocalDoneSubtitle);
    } catch {
      triggerToast(t.toast.savedTempTitle, t.toast.savedTempSubtitle);
    } finally {
      setIsSavingCloud(false);
    }
  };

  const handleResetDefaultData = async () => {
    if (!authUser || !isAuthorized) return;
    setIsSavingCloud(true);
    try {
      const defaults = await resetPortfolioInCloud();
      setPortfolioData(defaults);
      setCloudStatus({ cloudLoaded: true, hasCloudData: false });
      setHasUnsyncedLocal(false);
      triggerToast(t.toast.resetTitle, t.toast.resetSubtitle);
    } catch {
      triggerToast(t.toast.savedTempTitle, t.toast.savedTempSubtitle);
    } finally {
      setIsSavingCloud(false);
    }
  };

  // Simpan & Hapus Sertifikat ke Firestore Cloud
  const handleSaveCertificate = async (cert: CertificateItem, isEdit: boolean) => {
    if (!authUser || !isAuthorized) {
      triggerToast(t.toast.savedTempTitle, t.toast.savedTempSubtitle);
      return;
    }
    setIsSavingCloud(true);
    try {
      await saveCertificateToCloud(cert, authUser.uid);
      triggerToast(
        isEdit ? t.admin.messages.certUpdated : t.admin.messages.certAdded,
        t.toast.savedSubtitle
      );
    } catch {
      triggerToast(t.toast.savedTempTitle, t.toast.savedTempSubtitle);
    } finally {
      setIsSavingCloud(false);
    }
  };

  const handleDeleteCertificate = async (certId: string) => {
    if (!authUser || !isAuthorized) {
      triggerToast(t.toast.savedTempTitle, t.toast.savedTempSubtitle);
      return;
    }
    setIsSavingCloud(true);
    try {
      await deleteCertificateFromCloud(certId);
      triggerToast(t.admin.messages.certDeleted, t.toast.savedSubtitle);
    } catch {
      triggerToast(t.toast.savedTempTitle, t.toast.savedTempSubtitle);
    } finally {
      setIsSavingCloud(false);
    }
  };

  // Smooth Scroll Handler
  const handleSmoothScroll = (e: MouseEvent<HTMLAnchorElement>, targetId: string) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    const element = document.getElementById(targetId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // Salin Email ke Clipboard
  const handleCopyEmail = () => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(profile.email).catch(() => {});
    }
    triggerToast(t.toast.emailCopiedTitle, profile.email);
  };

  // Kelola Status & Hapus Pesan Kontak di Admin
  const handleToggleContactMessageRead = async (messageId: string, nextIsRead: boolean) => {
    if (!authUser || !isAuthorized) {
      triggerToast(t.toast.savedTempTitle, t.toast.savedTempSubtitle);
      return;
    }
    try {
      await markContactMessageReadInCloud(messageId, nextIsRead);
      triggerToast(
        nextIsRead ? t.admin.inbox.markedReadToast : t.admin.inbox.markedUnreadToast,
        ''
      );
    } catch {
      triggerToast(t.toast.savedTempTitle, t.toast.savedTempSubtitle);
    }
  };

  const handleDeleteContactMessage = async (messageId: string) => {
    if (!authUser || !isAuthorized) {
      triggerToast(t.toast.savedTempTitle, t.toast.savedTempSubtitle);
      return;
    }
    try {
      await deleteContactMessageFromCloud(messageId);
      triggerToast(t.admin.inbox.deletedToast, '');
    } catch {
      triggerToast(t.toast.savedTempTitle, t.toast.savedTempSubtitle);
    }
  };

  // Validasi & Submit Form Kontak ke Firestore Cloud
  const handleContactSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSendingContact) return;
    const errors: FormErrors = {};
    if (!contactForm.name.trim()) errors.name = t.contact.formNameErr;
    if (
      !contactForm.email.trim() ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactForm.email.trim())
    ) {
      errors.email = t.contact.formEmailErr;
    }
    if (!contactForm.subject.trim()) errors.subject = t.contact.formSubjectErr;
    if (!contactForm.message.trim()) errors.message = t.contact.formMessageErr;

    setFormErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setIsSendingContact(true);
    try {
      await submitContactMessageToCloud({
        senderName: contactForm.name.trim(),
        senderEmail: contactForm.email.trim(),
        subject: contactForm.subject.trim(),
        message: contactForm.message.trim()
      });
      triggerToast(t.toast.contactSentTitle, t.toast.contactSentSubtitle(contactForm.name.trim()));
      setContactForm({ name: '', email: '', subject: '', message: '' });
    } catch {
      triggerToast(t.toast.contactFailTitle, t.toast.contactFailSubtitle);
    } finally {
      setIsSendingContact(false);
    }
  };

  // Filter Proyek & Sertifikat
  const projectCategories = ['All', 'Web Development', 'Programming'];
  const visibleProjects =
    projectFilter === 'All'
      ? projects
      : projects.filter((item) => item.category === projectFilter);

  const certCategories = [
    'All',
    ...Array.from(new Set(certificates.map((c) => c.category).filter(Boolean)))
  ];
  const activeCertFilter = certCategories.includes(certFilter) ? certFilter : 'All';
  const visibleCertificates =
    activeCertFilter === 'All'
      ? certificates
      : certificates.filter((item) => item.category === activeCertFilter);

  const aboutHighlights = [
    {
      icon: MapPin,
      label: t.about.locationLabel,
      value: profile.location
    },
    {
      icon: GraduationCap,
      label: t.about.institutionLabel,
      value: `${profile.institution}`
    },
    {
      icon: Code2,
      label: t.about.focusLabel,
      value: profile.focusArea
    }
  ];

  // ==========================================================================
  // TAMPILAN LOADING SCREEN AWAL YANG ELEGAN
  // ==========================================================================
  if (isLoading) {
    return (
      <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#06080F] text-white">
        <div className="relative flex items-center justify-center w-20 h-20 rounded-3xl bg-gradient-to-br from-blue-600 to-purple-600 p-[2px] shadow-2xl shadow-blue-600/30 mb-6 animate-pulse">
          <div className="w-full h-full rounded-[calc(1.5rem-2px)] bg-[#090D1C] flex items-center justify-center">
            <span className="text-2xl font-extrabold tracking-wider bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent font-mono">
              {profile.monogram}
            </span>
          </div>
        </div>
        <div className="text-sm font-mono text-slate-400 tracking-widest uppercase mb-3">
          {profile.fullName}
        </div>
        <div className="w-48 h-1.5 rounded-full bg-slate-800 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all duration-200"
            style={{ width: `${loadProgress}%` }}
          />
        </div>
      </div>
    );
  }

  return (
    <>
      {isAdminMode ? (
        <AdminPage
          data={portfolioData}
          certificates={certificates}
          contactMessages={contactMessages}
          isDark={isDark}
          lang={lang}
          authUser={authUser}
          isAuthChecking={isAuthChecking}
          isAuthorized={isAuthorized}
          adminSessionChecked={adminSessionChecked}
          adminNeedsSetup={adminNeedsSetup}
          adminCredentialAuthenticated={adminCredentialAuthenticated}
          adminCredentialUsername={adminCredentialUsername}
          adminManagedByEnv={adminManagedByEnv}
          onCredentialSetup={handleCredentialSetup}
          onCredentialLogin={handleCredentialLogin}
          onCredentialChange={handleCredentialChange}
          onCredentialLogout={handleCredentialLogout}
          onRecoverWithGoogle={handleRecoverWithGoogle}
          hasCloudData={cloudStatus.hasCloudData}
          hasUnsyncedLocal={hasUnsyncedLocal}
          isSavingCloud={isSavingCloud}
          onSignIn={handleSignInAdmin}
          onSignOut={handleSignOutAdmin}
          onSyncLocalToCloud={handleSyncLocalToCloud}
          onToggleTheme={() => setIsDark(!isDark)}
          onToggleLang={handleToggleLanguage}
          onSave={handleSavePortfolioData}
          onSaveCertificate={handleSaveCertificate}
          onDeleteCertificate={handleDeleteCertificate}
          onToggleMessageRead={handleToggleContactMessageRead}
          onDeleteMessage={handleDeleteContactMessage}
          onResetDefault={handleResetDefaultData}
          onExitAdmin={exitAdminPage}
          onToast={triggerToast}
        />
      ) : (
        <div
          className={`min-h-screen transition-colors duration-300 font-sans antialiased overflow-x-hidden ${
            isDark
              ? 'bg-[#06080F] text-slate-100 selection:bg-blue-500/30 selection:text-blue-200'
              : 'bg-slate-50 text-slate-900 selection:bg-blue-500/20 selection:text-blue-900'
          }`}
        >
          {/* Ambient Background Gradients */}
          <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
            <div
              className={`absolute -top-40 -left-40 w-[500px] h-[500px] rounded-full blur-[130px] ${
                isDark ? 'bg-blue-600/15' : 'bg-blue-400/20'
              }`}
            />
            <div
              className={`absolute top-1/3 -right-40 w-[460px] h-[460px] rounded-full blur-[130px] ${
                isDark ? 'bg-purple-600/15' : 'bg-purple-400/15'
              }`}
            />
          </div>

          {/* ==================================================================
              1. NAVBAR (STICKY GLASSMORPHISM)
          ================================================================== */}
          <header
            className={`sticky top-0 z-40 w-full border-b backdrop-blur-xl transition-colors duration-300 ${
              isDark
                ? 'bg-[#06080F]/80 border-slate-800/80'
                : 'bg-white/80 border-slate-200/80'
            }`}
          >
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-18 flex items-center justify-between">
              {/* Logo / Nama */}
              <a
                href="#home"
                onClick={(e) => handleSmoothScroll(e, 'home')}
                className="flex items-center gap-2.5 group"
              >
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center text-white font-mono font-bold text-sm shadow-md shadow-blue-600/25 group-hover:scale-105 transition-transform">
                  {profile.monogram}
                </div>
                <div className="flex flex-col">
                  <span className="font-bold text-base sm:text-lg tracking-tight leading-none">
                    {firstName}{' '}
                    {restName && <span className="text-blue-500">{restName}</span>}
                  </span>
                  <span className="text-[10px] font-mono text-slate-400 hidden sm:inline">
                    {t.nav.portfolioSubtitle}
                  </span>
                </div>
              </a>

              {/* Menu Desktop */}
              <nav
                className={`hidden lg:flex items-center gap-1 px-2 py-1.5 rounded-full border ${
                  isDark
                    ? 'bg-[#0D1224]/80 border-slate-800/90'
                    : 'bg-slate-100/90 border-slate-200'
                }`}
              >
                {navLinks.map((link) => {
                  const active = activeSection === link.id;
                  return (
                    <a
                      key={link.id}
                      href={link.href}
                      onClick={(e) => handleSmoothScroll(e, link.id)}
                      className={`px-3 py-1.5 rounded-full text-sm font-medium whitespace-nowrap shrink-0 transition-all duration-200 ${
                        active
                          ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-sm'
                          : isDark
                          ? 'text-slate-400 hover:text-white'
                          : 'text-slate-600 hover:text-slate-950'
                      }`}
                    >
                      {link.label}
                    </a>
                  );
                })}
              </nav>

              {/* Kanan: Toggle Bahasa, Toggle Theme, Download CV, & Mobile Menu */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleToggleLanguage}
                  aria-label={t.nav.switchLanguage}
                  title={t.nav.switchLanguage}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl border text-xs font-mono font-semibold transition-all cursor-pointer ${
                    isDark
                      ? 'bg-[#0D1224] border-slate-800 text-blue-400 hover:border-blue-500/40'
                      : 'bg-slate-100 border-slate-200 text-blue-700 hover:bg-slate-200'
                  }`}
                >
                  <Languages className="w-3.5 h-3.5" />
                  <span>{lang.toUpperCase()}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsDark(!isDark)}
                  aria-label={isDark ? t.nav.switchToLight : t.nav.switchToDark}
                  title={isDark ? t.nav.switchToLight : t.nav.switchToDark}
                  className={`p-2.5 rounded-xl border transition-all cursor-pointer ${
                    isDark
                      ? 'bg-[#0D1224] border-slate-800 text-amber-400 hover:border-slate-700'
                      : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                </button>

                <button
                  type="button"
                  onClick={() => setCvModalOpen(true)}
                  className="hidden sm:inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white text-sm font-semibold shadow-lg shadow-blue-600/20 transition-all active:scale-[0.98] cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>{t.nav.downloadCv}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                  aria-label={t.nav.toggleMenu}
                  className={`lg:hidden p-2.5 rounded-xl border transition-colors cursor-pointer ${
                    isDark
                      ? 'bg-[#0D1224] border-slate-800 text-slate-200'
                      : 'bg-slate-100 border-slate-200 text-slate-800'
                  }`}
                >
                  {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {/* Mobile Drawer Menu */}
            {mobileMenuOpen && (
              <div
                className={`lg:hidden border-t px-4 pt-3 pb-6 space-y-2 ${
                  isDark
                    ? 'bg-[#06080F]/95 border-slate-800 backdrop-blur-xl'
                    : 'bg-white/95 border-slate-200 backdrop-blur-xl'
                }`}
              >
                {navLinks.map((link) => (
                  <a
                    key={link.id}
                    href={link.href}
                    onClick={(e) => handleSmoothScroll(e, link.id)}
                    className={`flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                      activeSection === link.id
                        ? 'bg-blue-600/15 text-blue-400 border border-blue-500/30'
                        : isDark
                        ? 'text-slate-300 hover:bg-slate-900'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <span>{link.label}</span>
                    <ChevronRight className="w-4 h-4 opacity-60" />
                  </a>
                ))}
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      setCvModalOpen(true);
                    }}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white text-sm font-semibold"
                  >
                    <Download className="w-4 h-4" />
                    <span>{t.nav.downloadCv}</span>
                  </button>
                </div>
              </div>
            )}
          </header>

          <main className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            {/* ================================================================
                2. HERO SECTION
            ================================================================ */}
            <section id="home" className="pt-14 pb-20 sm:pt-20 sm:pb-28 lg:py-28 scroll-mt-20">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
                <div className="lg:col-span-7 space-y-6">
                  <div
                    className={`inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full border text-xs sm:text-sm font-medium ${
                      isDark
                        ? 'bg-[#0D1224] border-slate-800 text-slate-300'
                        : 'bg-white border-slate-200 text-slate-700 shadow-sm'
                    }`}
                  >
                    <span className="relative flex h-2.5 w-2.5">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                      <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
                    </span>
                    <span>{profile.location}</span>
                    <span className="opacity-40">•</span>
                    <span className="font-mono text-xs text-blue-400">{profile.status}</span>
                  </div>

                  <div className="space-y-3">
                    <p className="text-sm sm:text-base font-mono text-blue-400 tracking-wide">
                      {t.hero.welcome}
                    </p>
                    <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.12]">
                      {t.hero.greeting}{' '}
                      <span className="bg-gradient-to-r from-blue-400 via-indigo-400 to-purple-500 bg-clip-text text-transparent">
                        {profile.fullName}
                      </span>
                    </h1>

                    <div className="flex items-center gap-2 text-xl sm:text-2xl lg:text-3xl font-bold pt-1">
                      <span className={isDark ? 'text-slate-300' : 'text-slate-700'}>
                        {t.hero.rolePrefix}
                      </span>
                      <span className="font-mono text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">
                        {displayedRole}
                        <span className="inline-block w-[2px] h-6 sm:h-7 bg-blue-400 ml-1 align-middle animate-pulse" />
                      </span>
                    </div>
                  </div>

                  <p
                    className={`text-base sm:text-lg leading-relaxed max-w-2xl ${
                      isDark ? 'text-slate-400' : 'text-slate-600'
                    }`}
                  >
                    {profile.heroBio}
                  </p>

                  <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
                    <a
                      href="#projects"
                      onClick={(e) => handleSmoothScroll(e, 'projects')}
                      className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-semibold text-sm sm:text-base shadow-lg shadow-blue-600/25 transition-all hover:-translate-y-0.5"
                    >
                      <span>{t.hero.exploreWork}</span>
                      <ArrowUpRight className="w-4 h-4" />
                    </a>

                    <a
                      href="#contact"
                      onClick={(e) => handleSmoothScroll(e, 'contact')}
                      className={`inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl border font-semibold text-sm sm:text-base transition-all hover:-translate-y-0.5 ${
                        isDark
                          ? 'bg-[#0D1224] hover:bg-slate-800/90 border-slate-800 text-slate-100'
                          : 'bg-white hover:bg-slate-100 border-slate-300 text-slate-800 shadow-sm'
                      }`}
                    >
                      <Mail className="w-4 h-4 text-blue-400" />
                      <span>{t.hero.contactMe}</span>
                    </a>
                  </div>

                  <div className="pt-3 flex items-center gap-4">
                    <span className="text-xs font-mono uppercase tracking-wider text-slate-500">
                      {t.hero.connect}
                    </span>
                    <div className="flex items-center gap-2.5">
                      {[
                        { icon: Github, href: profile.socials.github, label: 'GitHub' },
                        { icon: Linkedin, href: profile.socials.linkedin, label: 'LinkedIn' },
                        { icon: Instagram, href: profile.socials.instagram, label: 'Instagram' }
                      ].map((item) => {
                        const SocialIcon = item.icon;
                        return (
                          <a
                            key={item.label}
                            href={item.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={item.label}
                            className={`p-2.5 rounded-xl border transition-all hover:-translate-y-0.5 ${
                              isDark
                                ? 'bg-[#0D1224] border-slate-800 text-slate-400 hover:text-blue-400 hover:border-blue-500/40'
                                : 'bg-white border-slate-200 text-slate-600 hover:text-blue-600 hover:border-blue-300'
                            }`}
                          >
                            <SocialIcon className="w-4 h-4" />
                          </a>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Kolom Kanan: Foto Profil Sudut Melengkung */}
                <div className="lg:col-span-5">
                  <DeveloperProfileCard isDark={isDark} profile={profile} lang={lang} />
                </div>
              </div>
            </section>

            {/* ================================================================
                3. ABOUT ME SECTION
            ================================================================ */}
            <section id="about" className="py-16 sm:py-24 scroll-mt-20">
              <RevealOnScroll>
                <div className="mb-10 sm:mb-12">
                  <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-blue-400 mb-2">
                    <User className="w-3.5 h-3.5" />
                    <span>{t.about.eyebrow}</span>
                  </div>
                  <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
                    {t.about.heading}
                  </h2>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                  <InteractiveCard
                    isDark={isDark}
                    className="lg:col-span-8 p-6 sm:p-8 flex flex-col justify-between"
                  >
                    <div className="space-y-4">
                      <h3 className="text-xl sm:text-2xl font-bold">
                        {profile.profession} {t.about.cardHeadlineSuffix}
                      </h3>
                      <p
                        className={`text-sm sm:text-base leading-relaxed ${
                          isDark ? 'text-slate-300' : 'text-slate-600'
                        }`}
                      >
                        {profile.aboutIntro}
                      </p>
                      <p
                        className={`text-sm sm:text-base leading-relaxed ${
                          isDark ? 'text-slate-400' : 'text-slate-600'
                        }`}
                      >
                        {profile.aboutStory}
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 mt-8 pt-6 border-t border-slate-800/50">
                      {aboutHighlights.map((item) => {
                        const HighlightIcon = item.icon;
                        return (
                          <div
                            key={item.label}
                            className={`p-4 rounded-xl border ${
                              isDark
                                ? 'bg-slate-900/70 border-slate-800'
                                : 'bg-slate-50 border-slate-200'
                            }`}
                          >
                            <HighlightIcon className="w-4 h-4 text-blue-400 mb-2" />
                            <div className="text-xs font-mono text-slate-400">{item.label}</div>
                            <div className="text-sm font-semibold mt-0.5">{item.value}</div>
                          </div>
                        );
                      })}
                    </div>
                  </InteractiveCard>

                  <InteractiveCard
                    isDark={isDark}
                    className="lg:col-span-4 p-6 sm:p-8 flex flex-col justify-between"
                  >
                    <div>
                      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-purple-500/10 border border-purple-500/20 text-purple-400 text-xs font-mono mb-4">
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>{t.about.focusBadge}</span>
                      </div>
                      <h3 className="text-lg font-bold mb-4">{t.about.focusTitle}</h3>
                      <ul className="space-y-3.5 text-sm">
                        {t.about.focusItems.map((focus) => (
                          <li
                            key={focus.title}
                            className={`p-3.5 rounded-xl border ${
                              isDark
                                ? 'bg-slate-900/60 border-slate-800/90'
                                : 'bg-slate-50 border-slate-200'
                            }`}
                          >
                            <div className="font-semibold text-blue-400">{focus.title}</div>
                            <p
                              className={`text-xs mt-1 leading-relaxed ${
                                isDark ? 'text-slate-400' : 'text-slate-600'
                              }`}
                            >
                              {focus.desc}
                            </p>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </InteractiveCard>
                </div>
              </RevealOnScroll>
            </section>

            {/* ================================================================
                4. MY SKILLS SECTION
            ================================================================ */}
            <section id="skills" className="py-16 sm:py-24 scroll-mt-20">
              <RevealOnScroll>
                <div className="mb-10 sm:mb-12">
                  <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-purple-400 mb-2">
                    <Code2 className="w-3.5 h-3.5" />
                    <span>{t.skills.eyebrow}</span>
                  </div>
                  <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
                    {t.skills.heading}
                  </h2>
                  <p
                    className={`mt-2 max-w-2xl text-sm sm:text-base ${
                      isDark ? 'text-slate-400' : 'text-slate-600'
                    }`}
                  >
                    {t.skills.subtitle}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {skills.map((skill, index) => {
                    const SkillIcon = SKILL_ICON_MAP[skill.iconKey] || Code2;
                    return (
                      <RevealOnScroll key={skill.id} delay={index * 70}>
                        <InteractiveCard
                          isDark={isDark}
                          className="p-6 h-full flex flex-col justify-between group"
                        >
                          <div>
                            <div className="flex items-center gap-3 mb-4">
                              <div
                                className={`w-11 h-11 rounded-xl border flex items-center justify-center transition-transform duration-300 group-hover:scale-110 ${skill.badgeColor}`}
                              >
                                <SkillIcon className="w-5 h-5" />
                              </div>
                              <div>
                                <h3 className="text-lg font-bold">{skill.name}</h3>
                                <span className="text-xs font-mono text-slate-400">
                                  {skill.category}
                                </span>
                              </div>
                            </div>

                            <p
                              className={`text-xs sm:text-sm leading-relaxed mb-5 ${
                                isDark ? 'text-slate-400' : 'text-slate-600'
                              }`}
                            >
                              {skill.description}
                            </p>
                          </div>

                          <div
                            className={`h-1 w-14 rounded-full bg-gradient-to-r ${skill.accent} opacity-80`}
                          />
                        </InteractiveCard>
                      </RevealOnScroll>
                    );
                  })}
                </div>
              </RevealOnScroll>
            </section>

            {/* ================================================================
                5. MY PROJECTS SECTION
            ================================================================ */}
            <section id="projects" className="py-16 sm:py-24 scroll-mt-20">
              <RevealOnScroll>
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 sm:mb-12">
                  <div>
                    <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-blue-400 mb-2">
                      <FolderGit2 className="w-3.5 h-3.5" />
                      <span>{t.projects.eyebrow}</span>
                    </div>
                    <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
                      {t.projects.heading}
                    </h2>
                    <p
                      className={`mt-2 max-w-xl text-sm sm:text-base ${
                        isDark ? 'text-slate-400' : 'text-slate-600'
                      }`}
                    >
                      {t.projects.subtitle}
                    </p>
                  </div>

                  <div
                    className={`inline-flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl border self-start md:self-auto ${
                      isDark
                        ? 'bg-[#0D1224] border-slate-800'
                        : 'bg-white border-slate-200 shadow-sm'
                    }`}
                  >
                    {projectCategories.map((cat) => {
                      const active = projectFilter === cat;
                      return (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setProjectFilter(cat)}
                          className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all ${
                            active
                              ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-md'
                              : isDark
                              ? 'text-slate-400 hover:text-white'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          {cat === 'All' ? t.projects.filterAll : cat}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {visibleProjects.map((project, idx) => {
                    const PreviewIcon = PROJECT_ICON_MAP[project.previewStyle.iconKey] || FolderGit2;
                    return (
                      <RevealOnScroll key={project.id} delay={idx * 80}>
                        <InteractiveCard
                          isDark={isDark}
                          className="group h-full flex flex-col justify-between"
                        >
                          <div>
                            <div
                              className={`relative h-48 sm:h-52 bg-gradient-to-br ${project.previewStyle.gradient} p-6 flex flex-col justify-between border-b ${
                                isDark ? 'border-slate-800' : 'border-slate-200'
                              } overflow-hidden`}
                            >
                              <div
                                className="absolute inset-0 opacity-20"
                                style={{
                                  backgroundImage:
                                    'linear-gradient(to right, rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.1) 1px, transparent 1px)',
                                  backgroundSize: '24px 24px'
                                }}
                              />

                              <div className="relative z-10 flex items-center justify-between">
                                <span className="px-3 py-1 rounded-full bg-slate-950/80 backdrop-blur-md border border-slate-700/80 text-xs font-mono text-slate-200">
                                  {project.category}
                                </span>
                                <span className="text-xs font-mono text-blue-300 bg-blue-500/15 border border-blue-400/30 px-2.5 py-1 rounded-full">
                                  {project.previewStyle.tagLabel}
                                </span>
                              </div>

                              <div className="relative z-10 my-auto flex items-center gap-4">
                                <div className="w-14 h-14 rounded-2xl bg-slate-950/90 border border-slate-700/90 flex items-center justify-center shadow-xl group-hover:scale-105 transition-transform duration-300">
                                  <PreviewIcon
                                    className="w-7 h-7"
                                    style={{ color: project.previewStyle.accentHex }}
                                  />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <div className="h-2.5 w-24 rounded-full bg-white/25 mb-2" />
                                  <div className="h-2 w-40 rounded-full bg-white/15" />
                                </div>
                              </div>
                            </div>

                            <div className="p-6">
                              <h3 className="text-xl font-bold group-hover:text-blue-400 transition-colors">
                                {project.title}
                              </h3>
                              <p
                                className={`text-sm leading-relaxed mt-2.5 ${
                                  isDark ? 'text-slate-400' : 'text-slate-600'
                                }`}
                              >
                                {project.shortDesc}
                              </p>

                              <div className="flex flex-wrap gap-2 mt-5">
                                {project.technologies.map((tech) => (
                                  <span
                                    key={tech}
                                    className={`px-2.5 py-1 rounded-md text-xs font-mono border ${
                                      isDark
                                        ? 'bg-slate-900 border-slate-800 text-slate-300'
                                        : 'bg-slate-100 border-slate-200 text-slate-700'
                                    }`}
                                  >
                                    {tech}
                                  </span>
                                ))}
                              </div>
                            </div>
                          </div>

                          <div className="px-6 pb-6 pt-2 flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() => setSelectedProject(project)}
                              className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-sm font-semibold shadow-md shadow-blue-600/20 transition-all cursor-pointer"
                            >
                              <span>{t.projects.viewProject}</span>
                              <ArrowUpRight className="w-4 h-4" />
                            </button>
                            <a
                              href={project.repoUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`Source code ${project.title}`}
                              className={`p-3 rounded-xl border transition-colors ${
                                isDark
                                  ? 'bg-slate-900 hover:bg-slate-800 border-slate-800 text-slate-300'
                                  : 'bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-700'
                              }`}
                            >
                              <Github className="w-4 h-4" />
                            </a>
                          </div>
                        </InteractiveCard>
                      </RevealOnScroll>
                    );
                  })}
                </div>
              </RevealOnScroll>
            </section>

            {/* ================================================================
                6. EDUCATION SECTION
            ================================================================ */}
            <section id="education" className="py-16 sm:py-24 scroll-mt-20">
              <RevealOnScroll>
                <div className="mb-10 sm:mb-12">
                  <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-purple-400 mb-2">
                    <GraduationCap className="w-3.5 h-3.5" />
                    <span>{t.education.eyebrow}</span>
                  </div>
                  <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
                    {t.education.heading}
                  </h2>
                  <p
                    className={`mt-2 max-w-2xl text-sm sm:text-base ${
                      isDark ? 'text-slate-400' : 'text-slate-600'
                    }`}
                  >
                    {t.education.subtitle}
                  </p>
                </div>

                <div className="relative pl-6 sm:pl-8 border-l-2 border-blue-500/30 space-y-8">
                  {education.map((edu) => {
                    const isActiveEdu =
                      edu.status.toLowerCase().includes('aktif') ||
                      edu.status.toLowerCase().includes('active');
                    return (
                      <div key={edu.id} className="relative">
                        <div
                          className={`absolute -left-[33px] sm:-left-[41px] top-6 w-4 h-4 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 ring-4 ${
                            isDark ? 'ring-[#06080F]' : 'ring-slate-50'
                          }`}
                        />

                        <InteractiveCard isDark={isDark} className="p-6 sm:p-8">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-purple-400 bg-purple-500/10 border border-purple-500/20 px-3 py-1 rounded-full">
                                <GraduationCap className="w-3.5 h-3.5" />
                                <span>{levelLabels[edu.level] || edu.level || 'Perguruan Tinggi'}</span>
                              </span>
                              <div className="inline-flex items-center gap-2 text-xs font-mono text-blue-400 bg-blue-500/10 border border-blue-500/20 px-3 py-1 rounded-full">
                                <Calendar className="w-3.5 h-3.5" />
                                <span>{edu.period}</span>
                              </div>
                            </div>
                            <span
                              className={`inline-flex items-center gap-1.5 text-xs font-mono px-3 py-1 rounded-full self-start ${
                                isActiveEdu
                                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                                  : isDark
                                  ? 'bg-slate-800 text-slate-400'
                                  : 'bg-slate-100 text-slate-600'
                              }`}
                            >
                              <Award className="w-3.5 h-3.5" />
                              <span>{edu.status}</span>
                            </span>
                          </div>

                          <h3 className="text-xl sm:text-2xl font-bold">{edu.institution}</h3>
                          <div className="text-sm sm:text-base font-semibold text-purple-400 mt-1">
                            {edu.degree ? (
                              <>
                                {edu.degree} •{' '}
                                <span className="text-slate-400 font-normal">{edu.location}</span>
                              </>
                            ) : (
                              <span className="text-slate-400 font-normal">{edu.location}</span>
                            )}
                          </div>

                          <p
                            className={`text-sm sm:text-base leading-relaxed mt-3 ${
                              isDark ? 'text-slate-400' : 'text-slate-600'
                            }`}
                          >
                            {edu.description}
                          </p>

                          {edu.courses.length > 0 && (
                            <div
                              className={`flex flex-wrap gap-2 mt-5 pt-4 border-t ${
                                isDark ? 'border-slate-800/50' : 'border-slate-200'
                              }`}
                            >
                              {edu.courses.map((course) => (
                                <span
                                  key={course}
                                  className={`px-3 py-1 rounded-lg text-xs font-mono border ${
                                    isDark
                                      ? 'bg-slate-900/80 border-slate-800 text-slate-300'
                                      : 'bg-slate-50 border-slate-200 text-slate-700'
                                  }`}
                                >
                                  {course}
                                </span>
                              ))}
                            </div>
                          )}
                        </InteractiveCard>
                      </div>
                    );
                  })}
                </div>
              </RevealOnScroll>
            </section>

            {/* ================================================================
                6B. CERTIFICATES SECTION
            ================================================================ */}
            <section id="certificates" className="py-16 sm:py-24 scroll-mt-20">
              <RevealOnScroll>
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 sm:mb-12">
                  <div>
                    <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-blue-400 mb-2">
                      <Award className="w-3.5 h-3.5" />
                      <span>{t.certificates.eyebrow}</span>
                    </div>
                    <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
                      {t.certificates.heading}
                    </h2>
                    <p
                      className={`mt-2 max-w-2xl text-sm sm:text-base ${
                        isDark ? 'text-slate-400' : 'text-slate-600'
                      }`}
                    >
                      {t.certificates.subtitle}
                    </p>
                  </div>

                  {certificates.length > 0 && certCategories.length > 2 && (
                    <div
                      className={`inline-flex flex-wrap gap-1.5 p-1.5 rounded-2xl border self-start ${
                        isDark ? 'bg-[#0D1224] border-slate-800' : 'bg-white border-slate-200'
                      }`}
                    >
                      {certCategories.map((cat) => {
                        const active = activeCertFilter === cat;
                        return (
                          <button
                            key={cat}
                            type="button"
                            onClick={() => setCertFilter(cat)}
                            className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium whitespace-nowrap transition-all cursor-pointer ${
                              active
                                ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-md'
                                : isDark
                                ? 'text-slate-400 hover:text-white'
                                : 'text-slate-600 hover:text-slate-900'
                            }`}
                          >
                            {cat === 'All' ? t.certificates.filterAll : cat}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {certificates.length === 0 ? (
                  <InteractiveCard isDark={isDark} className="p-10 text-center">
                    <div className="max-w-md mx-auto space-y-3">
                      <div className="w-12 h-12 rounded-2xl bg-blue-500/15 border border-blue-500/25 text-blue-400 flex items-center justify-center mx-auto">
                        <Award className="w-6 h-6" />
                      </div>
                      <h3 className="text-lg font-bold">{t.certificates.emptyTitle}</h3>
                      <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                        {t.certificates.emptyDesc}
                      </p>
                    </div>
                  </InteractiveCard>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {visibleCertificates.map((cert) => {
                      const metaParts = [cert.issuer, cert.issueDate, cert.category].filter(
                        Boolean
                      );
                      return (
                        <InteractiveCard
                          key={cert.id}
                          isDark={isDark}
                          className="overflow-hidden flex flex-col"
                        >
                          <button
                            type="button"
                            onClick={() => setSelectedCert(cert)}
                            className={`group relative aspect-[16/10] w-full overflow-hidden border-b text-left cursor-pointer ${
                              isDark
                                ? 'bg-slate-950 border-slate-800/80'
                                : 'bg-slate-100 border-slate-200'
                            }`}
                          >
                            {cert.imageSrc ? (
                              <img
                                src={cert.imageSrc}
                                alt={cert.title}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                              />
                            ) : (
                              <div className="w-full h-full flex flex-col items-center justify-center gap-2 p-4 bg-gradient-to-br from-blue-600/15 via-indigo-950/30 to-purple-600/20">
                                <Award className="w-10 h-10 text-blue-400" />
                                <span className="text-xs font-mono text-slate-400">
                                  {t.certificates.noImageLabel}
                                </span>
                              </div>
                            )}

                            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/35 transition-colors flex items-center justify-center">
                              <span className="opacity-0 group-hover:opacity-100 transition-opacity inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-black/70 text-white text-xs font-semibold">
                                <ZoomIn className="w-3.5 h-3.5" />
                                <span>{t.certificates.viewBtn}</span>
                              </span>
                            </div>
                          </button>

                          <div className="p-6 flex-1 flex flex-col">
                            {metaParts.length > 0 && (
                              <div className="text-xs font-mono text-blue-400 truncate mb-1.5">
                                {metaParts.join(' · ')}
                              </div>
                            )}

                            <h3 className="text-lg font-bold leading-snug mb-2">{cert.title}</h3>

                            {cert.description && (
                              <p
                                className={`text-sm leading-relaxed line-clamp-2 mb-3 ${
                                  isDark ? 'text-slate-400' : 'text-slate-600'
                                }`}
                              >
                                {cert.description}
                              </p>
                            )}

                            {cert.credentialId && (
                              <div className="text-[11px] font-mono text-slate-400 truncate mb-4">
                                {t.certificates.credentialLabel}: {cert.credentialId}
                              </div>
                            )}

                            <div
                              className={`mt-auto pt-4 border-t flex items-center justify-between gap-2 ${
                                isDark ? 'border-slate-800/70' : 'border-slate-200'
                              }`}
                            >
                              <button
                                type="button"
                                onClick={() => setSelectedCert(cert)}
                                className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-400 hover:text-blue-300 transition-colors cursor-pointer"
                              >
                                <ZoomIn className="w-4 h-4" />
                                <span>{t.certificates.viewBtn}</span>
                              </button>

                              {cert.credentialUrl && (
                                <a
                                  href={cert.credentialUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  aria-label={`${t.certificates.verifyBtn} - ${cert.title}`}
                                  className={`p-2 rounded-lg border transition-colors ${
                                    isDark
                                      ? 'border-slate-800 text-slate-400 hover:text-white hover:border-slate-700'
                                      : 'border-slate-200 text-slate-600 hover:text-slate-900'
                                  }`}
                                >
                                  <ExternalLink className="w-4 h-4" />
                                </a>
                              )}
                            </div>
                          </div>
                        </InteractiveCard>
                      );
                    })}
                  </div>
                )}
              </RevealOnScroll>
            </section>

            {/* ================================================================
                7. CONTACT SECTION
            ================================================================ */}
            <section id="contact" className="py-16 sm:py-24 scroll-mt-20">
              <RevealOnScroll>
                <div className="mb-10 sm:mb-12">
                  <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-blue-400 mb-2">
                    <Mail className="w-3.5 h-3.5" />
                    <span>{t.contact.eyebrow}</span>
                  </div>
                  <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
                    {t.contact.heading}
                  </h2>
                  <p
                    className={`mt-2 max-w-2xl text-sm sm:text-base ${
                      isDark ? 'text-slate-400' : 'text-slate-600'
                    }`}
                  >
                    {t.contact.subtitle}
                  </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  <div className="lg:col-span-5 space-y-5">
                    <InteractiveCard isDark={isDark} className="p-6 sm:p-8 space-y-6">
                      <div>
                        <h3 className="text-xl font-bold">{t.contact.infoTitle}</h3>
                        <p
                          className={`text-sm mt-1.5 ${
                            isDark ? 'text-slate-400' : 'text-slate-600'
                          }`}
                        >
                          {t.contact.infoDesc}
                        </p>
                      </div>

                      <div
                        className={`p-4 rounded-2xl border flex items-center justify-between gap-3 ${
                          isDark
                            ? 'bg-slate-900/80 border-slate-800'
                            : 'bg-slate-50 border-slate-200'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-mono text-blue-400">
                            {t.contact.officialEmail}
                          </div>
                          <div className="text-sm font-semibold truncate mt-0.5">
                            {profile.email}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={handleCopyEmail}
                          title={t.contact.copyTitle}
                          className="shrink-0 inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition-colors cursor-pointer"
                        >
                          <Copy className="w-3.5 h-3.5" />
                          <span>{t.contact.copyBtn}</span>
                        </button>
                      </div>

                      <div
                        className={`p-4 rounded-2xl border flex items-center gap-3.5 ${
                          isDark
                            ? 'bg-slate-900/80 border-slate-800'
                            : 'bg-slate-50 border-slate-200'
                        }`}
                      >
                        <div className="w-10 h-10 rounded-xl bg-purple-500/15 text-purple-400 flex items-center justify-center shrink-0">
                          <MapPin className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="text-xs font-mono text-slate-400">
                            {t.contact.domicile}
                          </div>
                          <div className="text-sm font-semibold">{profile.location}</div>
                        </div>
                      </div>

                      <div className="pt-2">
                        <div className="text-xs font-mono uppercase tracking-wider text-slate-400 mb-3">
                          {t.contact.socials}
                        </div>
                        <div className="grid grid-cols-3 gap-3">
                          {[
                            {
                              name: 'Instagram',
                              icon: Instagram,
                              href: profile.socials.instagram,
                              color: 'hover:text-pink-400 hover:border-pink-500/40'
                            },
                            {
                              name: 'GitHub',
                              icon: Github,
                              href: profile.socials.github,
                              color: 'hover:text-blue-400 hover:border-blue-500/40'
                            },
                            {
                              name: 'LinkedIn',
                              icon: Linkedin,
                              href: profile.socials.linkedin,
                              color: 'hover:text-sky-400 hover:border-sky-500/40'
                            }
                          ].map((social) => {
                            const Icon = social.icon;
                            return (
                              <a
                                key={social.name}
                                href={social.href}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={`flex flex-col items-center justify-center gap-2 p-3.5 rounded-2xl border text-xs font-semibold transition-all ${
                                  isDark
                                    ? `bg-slate-900/80 border-slate-800 text-slate-300 ${social.color}`
                                    : `bg-slate-50 border-slate-200 text-slate-700 ${social.color}`
                                }`}
                              >
                                <Icon className="w-5 h-5" />
                                <span>{social.name}</span>
                              </a>
                            );
                          })}
                        </div>
                      </div>
                    </InteractiveCard>
                  </div>

                  <InteractiveCard isDark={isDark} className="lg:col-span-7 p-6 sm:p-8">
                    <form onSubmit={handleContactSubmit} noValidate className="space-y-5">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <div>
                          <label
                            htmlFor="name"
                            className="block text-xs font-mono uppercase tracking-wider mb-2"
                          >
                            {t.contact.formName}
                          </label>
                          <input
                            id="name"
                            type="text"
                            maxLength={120}
                            placeholder={t.contact.formNamePlaceholder}
                            value={contactForm.name}
                            onChange={(e) =>
                              setContactForm({ ...contactForm, name: e.target.value })
                            }
                            className={`w-full px-4 py-3 rounded-xl border text-sm outline-none transition-colors ${
                              isDark
                                ? 'bg-slate-900/90 border-slate-800 text-white focus:border-blue-500'
                                : 'bg-slate-50 border-slate-300 text-slate-900 focus:border-blue-600'
                            }`}
                          />
                          {formErrors.name && (
                            <p className="text-xs text-rose-400 mt-1">{formErrors.name}</p>
                          )}
                        </div>

                        <div>
                          <label
                            htmlFor="email"
                            className="block text-xs font-mono uppercase tracking-wider mb-2"
                          >
                            {t.contact.formEmail}
                          </label>
                          <input
                            id="email"
                            type="email"
                            maxLength={160}
                            placeholder={t.contact.formEmailPlaceholder}
                            value={contactForm.email}
                            onChange={(e) =>
                              setContactForm({ ...contactForm, email: e.target.value })
                            }
                            className={`w-full px-4 py-3 rounded-xl border text-sm outline-none transition-colors ${
                              isDark
                                ? 'bg-slate-900/90 border-slate-800 text-white focus:border-blue-500'
                                : 'bg-slate-50 border-slate-300 text-slate-900 focus:border-blue-600'
                            }`}
                          />
                          {formErrors.email && (
                            <p className="text-xs text-rose-400 mt-1">{formErrors.email}</p>
                          )}
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="subject"
                          className="block text-xs font-mono uppercase tracking-wider mb-2"
                        >
                          {t.contact.formSubject}
                        </label>
                        <input
                          id="subject"
                          type="text"
                          maxLength={200}
                          placeholder={t.contact.formSubjectPlaceholder}
                          value={contactForm.subject}
                          onChange={(e) =>
                            setContactForm({ ...contactForm, subject: e.target.value })
                          }
                          className={`w-full px-4 py-3 rounded-xl border text-sm outline-none transition-colors ${
                            isDark
                              ? 'bg-slate-900/90 border-slate-800 text-white focus:border-blue-500'
                              : 'bg-slate-50 border-slate-300 text-slate-900 focus:border-blue-600'
                          }`}
                        />
                        {formErrors.subject && (
                          <p className="text-xs text-rose-400 mt-1">{formErrors.subject}</p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="message"
                          className="block text-xs font-mono uppercase tracking-wider mb-2"
                        >
                          {t.contact.formMessage}
                        </label>
                        <textarea
                          id="message"
                          rows={4}
                          maxLength={3000}
                          placeholder={t.contact.formMessagePlaceholder}
                          value={contactForm.message}
                          onChange={(e) =>
                            setContactForm({ ...contactForm, message: e.target.value })
                          }
                          className={`w-full px-4 py-3 rounded-xl border text-sm outline-none transition-colors resize-none ${
                            isDark
                              ? 'bg-slate-900/90 border-slate-800 text-white focus:border-blue-500'
                              : 'bg-slate-50 border-slate-300 text-slate-900 focus:border-blue-600'
                          }`}
                        />
                        {formErrors.message && (
                          <p className="text-xs text-rose-400 mt-1">{formErrors.message}</p>
                        )}
                      </div>

                      <button
                        type="submit"
                        disabled={isSendingContact}
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 disabled:opacity-60 text-white font-semibold text-sm shadow-lg shadow-blue-600/25 transition-all active:scale-[0.98] cursor-pointer"
                      >
                        {isSendingContact ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Send className="w-4 h-4" />
                        )}
                        <span>{t.contact.submitBtn}</span>
                      </button>
                    </form>
                  </InteractiveCard>
                </div>
              </RevealOnScroll>
            </section>
          </main>

          {/* ==================================================================
              8. FOOTER & BACK TO TOP
          ================================================================== */}
          <footer
            className={`relative z-10 border-t transition-colors ${
              isDark ? 'bg-[#06080F] border-slate-800/80' : 'bg-white border-slate-200'
            }`}
          >
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center text-white font-mono font-bold text-xs">
                  {profile.monogram}
                </div>
                <p className={`text-xs sm:text-sm ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                  © 2026 {profile.fullName}. {t.footer.rights}
                </p>
              </div>

              <button
                type="button"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl border text-xs sm:text-sm font-medium transition-all hover:-translate-y-0.5 cursor-pointer ${
                  isDark
                    ? 'bg-[#0D1224] hover:bg-slate-800 border-slate-800 text-slate-300'
                    : 'bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-700'
                }`}
              >
                <span>{t.footer.backToTop}</span>
                <ArrowUp className="w-4 h-4 text-blue-400" />
              </button>
            </div>
          </footer>

          {showBackToTop && (
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              aria-label={t.footer.backToTopAria}
              className="fixed bottom-6 left-6 z-40 p-3 rounded-2xl bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-xl shadow-blue-600/30 hover:scale-105 transition-transform cursor-pointer"
            >
              <ArrowUp className="w-5 h-5" />
            </button>
          )}

          {/* Modal Detail Proyek */}
          <ProjectDetailModal
            project={selectedProject}
            onClose={() => setSelectedProject(null)}
            isDark={isDark}
            lang={lang}
          />

          {/* Modal Lightbox Pratinjau Sertifikat */}
          <CertificateLightboxModal
            certificate={selectedCert}
            onClose={() => setSelectedCert(null)}
            isDark={isDark}
            lang={lang}
          />

          {/* Modal Preview & Unduh CV */}
          <CvModal
            isOpen={cvModalOpen}
            onClose={() => setCvModalOpen(false)}
            isDark={isDark}
            data={localizedData}
            lang={lang}
            onDownloaded={(fileName) => triggerToast(t.toast.cvDownloadedTitle, fileName)}
          />
        </div>
      )}

      {/* Toast Notification (aktif di halaman publik maupun admin) */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 max-w-sm animate-bounce"
        >
          <div
            className={`flex items-center gap-3 px-4 py-3.5 rounded-2xl border shadow-2xl ${
              isDark
                ? 'bg-[#0D1224] border-emerald-500/40 text-slate-100'
                : 'bg-white border-emerald-400 text-slate-900'
            }`}
          >
            <div className="w-8 h-8 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center shrink-0">
              <Check className="w-4 h-4" />
            </div>
            <div>
              <div className="text-sm font-bold">{toastMessage.title}</div>
              <div className="text-xs text-slate-400">{toastMessage.subtitle}</div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
