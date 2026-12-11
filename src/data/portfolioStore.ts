import {
  BookOpen,
  Braces,
  Code2,
  Compass,
  Coffee,
  Cpu,
  Database,
  Eye,
  FileCode2,
  FolderGit2,
  Globe,
  Layers,
  ShoppingBag,
  Terminal,
  type LucideIcon
} from 'lucide-react';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';

export type SkillIconKey =
  | 'FileCode2'
  | 'Layers'
  | 'Braces'
  | 'Coffee'
  | 'Cpu'
  | 'Database'
  | 'Code2'
  | 'Globe'
  | 'Terminal';

export type ProjectIconKey =
  | 'BookOpen'
  | 'Eye'
  | 'Compass'
  | 'ShoppingBag'
  | 'FolderGit2'
  | 'Globe'
  | 'Code2'
  | 'Terminal';

export interface SkillItem {
  id: string;
  name: string;
  category: string;
  level: number;
  iconKey: SkillIconKey;
  accent: string;
  badgeColor: string;
  description: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  category: string;
  shortDesc: string;
  fullDesc: string;
  technologies: string[];
  features: string[];
  demoUrl: string;
  repoUrl: string;
  previewStyle: {
    gradient: string;
    iconKey: ProjectIconKey;
    accentHex: string;
    tagLabel: string;
  };
}

export type EducationLevel = 'Perguruan Tinggi' | 'SMA / SMK' | 'SMP' | 'SD';

export const EDUCATION_LEVELS: EducationLevel[] = [
  'SD',
  'SMP',
  'SMA / SMK',
  'Perguruan Tinggi'
];

export interface EducationItem {
  id: string;
  level: EducationLevel;
  period: string;
  institution: string;
  degree: string;
  location: string;
  status: string;
  description: string;
  courses: string[];
}

export interface CertificateItem {
  id: string;
  title: string;
  issuer: string;
  issueDate: string;
  category: string;
  credentialId: string;
  credentialUrl: string;
  description: string;
  imageSrc: string | null;
  sortOrder: number;
}

export interface ContactMessageItem {
  id: string;
  senderName: string;
  senderEmail: string;
  subject: string;
  message: string;
  isRead: boolean;
  createdAtMs: number;
}

export interface ProfileData {
  fullName: string;
  monogram: string;
  profession: string;
  institution: string;
  studyProgram: string;
  location: string;
  status: string;
  email: string;
  photoSrc: string | null;
  rotatingRoles: string[];
  heroBio: string;
  aboutIntro: string;
  aboutStory: string;
  focusArea: string;
  socials: {
    github: string;
    linkedin: string;
    instagram: string;
  };
}

export interface PortfolioData {
  profile: ProfileData;
  skills: SkillItem[];
  projects: ProjectItem[];
  education: EducationItem[];
}

export const SKILL_ICON_MAP: Record<SkillIconKey, LucideIcon> = {
  FileCode2,
  Layers,
  Braces,
  Coffee,
  Cpu,
  Database,
  Code2,
  Globe,
  Terminal
};

export const PROJECT_ICON_MAP: Record<ProjectIconKey, LucideIcon> = {
  BookOpen,
  Eye,
  Compass,
  ShoppingBag,
  FolderGit2,
  Globe,
  Code2,
  Terminal
};

export const SKILL_COLOR_PRESETS = [
  {
    label: 'Oranye / Amber',
    accent: 'from-orange-500 to-amber-500',
    badgeColor: 'text-orange-400 bg-orange-500/10 border-orange-500/20'
  },
  {
    label: 'Biru Langit',
    accent: 'from-sky-500 to-blue-500',
    badgeColor: 'text-sky-400 bg-sky-500/10 border-sky-500/20'
  },
  {
    label: 'Kuning / Emas',
    accent: 'from-yellow-400 to-amber-500',
    badgeColor: 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20'
  },
  {
    label: 'Merah / Rose',
    accent: 'from-rose-500 to-orange-500',
    badgeColor: 'text-rose-400 bg-rose-500/10 border-rose-500/20'
  },
  {
    label: 'Indigo / Ungu',
    accent: 'from-blue-500 to-indigo-500',
    badgeColor: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20'
  },
  {
    label: 'Cyan / Biru',
    accent: 'from-cyan-500 to-blue-600',
    badgeColor: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20'
  }
];

export const PROJECT_STYLE_PRESETS = [
  {
    label: 'Biru Indigo',
    gradient: 'from-blue-600/30 via-indigo-900/50 to-[#0D1224]',
    accentHex: '#3B82F6'
  },
  {
    label: 'Ungu Violet',
    gradient: 'from-violet-600/30 via-purple-950/50 to-[#0D1224]',
    accentHex: '#8B5CF6'
  },
  {
    label: 'Biru Langit',
    gradient: 'from-sky-600/30 via-blue-950/50 to-[#0D1224]',
    accentHex: '#38BDF8'
  },
  {
    label: 'Slate Indigo',
    gradient: 'from-indigo-600/30 via-slate-900/60 to-[#0D1224]',
    accentHex: '#6366F1'
  }
];

export const DEFAULT_PORTFOLIO_DATA: PortfolioData = {
  profile: {
    fullName: 'Radja Maulana',
    monogram: 'RM',
    profession: 'Mahasiswa Teknologi Informasi',
    institution: 'Politeknik Aceh',
    studyProgram: 'Program Studi Teknologi Informasi',
    location: 'Banda Aceh, Indonesia',
    status: 'Open to Opportunities',
    email: 'radjamaulana.ti@gmail.com',
    photoSrc: null,
    rotatingRoles: ['Web Developer', 'Programmer', 'Tech Enthusiast'],
    heroBio:
      'Mahasiswa Teknologi Informasi di Politeknik Aceh yang antusias merancang website modern, membangun perangkat lunak yang efisien, dan mengeksplorasi solusi teknologi kreatif.',
    aboutIntro:
      'Halo! Saya Radja Maulana, seorang mahasiswa Program Studi Teknologi Informasi di Politeknik Aceh yang berdomisili di Banda Aceh, Indonesia. Saya memiliki ketertarikan mendalam terhadap dunia pengembangan website, rekayasa perangkat lunak, serta pemecahan masalah berbasis logika pemrograman.',
    aboutStory:
      'Perjalanan belajar saya dimulai dari rasa ingin tahu tentang bagaimana sebuah situs web dan sistem aplikasi bekerja di balik layar. Seiring waktu, saya mendalami pengembangan antarmuka web modern menggunakan HTML, CSS, dan JavaScript, serta memperkuat fondasi pemrograman berorientasi objek dan pengolahan data menggunakan Java, Python, dan MySQL.',
    focusArea: 'Web Dev & Programming',
    socials: {
      github: 'https://github.com/rajamaulana12',
      linkedin: 'https://linkedin.com/in/radjamaulana',
      instagram: 'https://instagram.com/radjamaulana'
    }
  },
  skills: [
    {
      id: 'html',
      name: 'HTML',
      category: 'Frontend',
      level: 92,
      iconKey: 'FileCode2',
      accent: 'from-orange-500 to-amber-500',
      badgeColor: 'text-orange-400 bg-orange-500/10 border-orange-500/20',
      description: 'Struktur semantik web modern, aksesibilitas (ARIA), dan optimasi SEO halaman.'
    },
    {
      id: 'css',
      name: 'CSS',
      category: 'Frontend',
      level: 88,
      iconKey: 'Layers',
      accent: 'from-sky-500 to-blue-500',
      badgeColor: 'text-sky-400 bg-sky-500/10 border-sky-500/20',
      description: 'Layout responsif Flexbox & Grid, animasi halus, serta styling modern berbasis utility.'
    },
    {
      id: 'javascript',
      name: 'JavaScript',
      category: 'Frontend & Logic',
      level: 85,
      iconKey: 'Braces',
      accent: 'from-yellow-400 to-amber-500',
      badgeColor: 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20',
      description: 'Manipulasi DOM interaktif, ES6+, asynchronous fetch API, dan arsitektur modular.'
    },
    {
      id: 'java',
      name: 'Java',
      category: 'Programming',
      level: 82,
      iconKey: 'Coffee',
      accent: 'from-rose-500 to-orange-500',
      badgeColor: 'text-rose-400 bg-rose-500/10 border-rose-500/20',
      description: 'Pemrograman Berorientasi Objek (OOP), struktur data, dan aplikasi desktop terintegrasi.'
    },
    {
      id: 'python',
      name: 'Python',
      category: 'Programming & AI',
      level: 86,
      iconKey: 'Cpu',
      accent: 'from-blue-500 to-indigo-500',
      badgeColor: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20',
      description: 'Otomasi skrip, analisis algoritma, dan pengolahan citra digital berbasis OpenCV.'
    },
    {
      id: 'mysql',
      name: 'MySQL',
      category: 'Database',
      level: 84,
      iconKey: 'Database',
      accent: 'from-cyan-500 to-blue-600',
      badgeColor: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20',
      description: 'Perancangan skema relasional (ERD), normalisasi tabel, dan optimasi query SQL.'
    }
  ],
  projects: [
    {
      id: 'portal-akademik',
      title: 'Sistem Informasi Akademik & Portal Mahasiswa',
      category: 'Web Development',
      shortDesc:
        'Platform web terpadu untuk pengelolaan jadwal kuliah, kartu rencana studi (KRS), transkrip nilai, dan pengumuman kampus secara real-time.',
      fullDesc:
        'Aplikasi web responsif yang dirancang untuk mempermudah mahasiswa dan dosen dalam mengakses informasi akademik. Dilengkapi dengan autentikasi berbasis peran, manajemen data mata kuliah terstruktur di MySQL, serta antarmuka dashboard yang bersih dan mudah digunakan.',
      technologies: ['HTML', 'CSS', 'JavaScript', 'MySQL'],
      features: [
        'Dashboard ringkasan IPK, SKS tempuh, dan jadwal perkuliahan mingguan',
        'Pengisian KRS interaktif dengan validasi otomatis prasyarat mata kuliah',
        'Manajemen basis data relasional terstruktur menggunakan MySQL'
      ],
      demoUrl: 'https://github.com/rajamaulana12',
      repoUrl: 'https://github.com/rajamaulana12',
      previewStyle: {
        gradient: 'from-blue-600/30 via-indigo-900/50 to-[#0D1224]',
        iconKey: 'BookOpen',
        accentHex: '#3B82F6',
        tagLabel: 'Web Portal • Full-Stack'
      }
    },
    {
      id: 'digital-image-vision',
      title: 'Aplikasi Pengolahan Citra Digital Berbasis Python',
      category: 'Programming',
      shortDesc:
        'Perangkat lunak analisis citra digital untuk deteksi tepi, peningkatan kontras histogram, segmentasi objek, dan filter morfologi.',
      fullDesc:
        'Dikembangkan menggunakan Python untuk mengeksplorasi algoritma pengolahan citra digital secara interaktif. Pengguna dapat mengunggah citra, menerapkan transformasi grayscale, deteksi tepi Canny & Sobel, serta membandingkan hasil sebelum dan sesudah pemrosesan secara visual.',
      technologies: ['Python', 'OpenCV', 'NumPy'],
      features: [
        'Deteksi tepi otomatis menggunakan operator Canny, Sobel, dan Laplacian',
        'Perbaikan kualitas citra dengan Histogram Equalization & Gaussian Blur',
        'Perbandingan citra asli dan hasil pemrosesan secara berdampingan'
      ],
      demoUrl: 'https://github.com/rajamaulana12',
      repoUrl: 'https://github.com/rajamaulana12',
      previewStyle: {
        gradient: 'from-violet-600/30 via-purple-950/50 to-[#0D1224]',
        iconKey: 'Eye',
        accentHex: '#8B5CF6',
        tagLabel: 'Computer Vision • Python'
      }
    },
    {
      id: 'explore-aceh-trip',
      title: 'Website Manajemen Perjalanan & Wisata Aceh',
      category: 'Web Development',
      shortDesc:
        'Panduan wisata digital interaktif untuk menjelajahi destinasi unggulan di Banda Aceh dan sekitarnya lengkap dengan perencana itinerary.',
      fullDesc:
        'Situs web modern yang memadukan katalog destinasi wisata budaya, kuliner, dan bahari di Aceh dengan fitur penyusunan rencana perjalanan harian serta kalkulator estimasi anggaran bagi wisatawan.',
      technologies: ['HTML', 'CSS', 'JavaScript'],
      features: [
        'Katalog destinasi wisata Aceh dengan filter kategori dan pencarian cepat',
        'Perencana jadwal perjalanan (itinerary builder) interaktif',
        'Tampilan responsif optimal untuk perangkat mobile maupun desktop'
      ],
      demoUrl: 'https://github.com/rajamaulana12/Trip',
      repoUrl: 'https://github.com/rajamaulana12/Trip',
      previewStyle: {
        gradient: 'from-sky-600/30 via-blue-950/50 to-[#0D1224]',
        iconKey: 'Compass',
        accentHex: '#38BDF8',
        tagLabel: 'Travel Web App • UI/UX'
      }
    },
    {
      id: 'smart-pos-java',
      title: 'Aplikasi Kasir & Inventori Toko (SmartPOS)',
      category: 'Programming',
      shortDesc:
        'Sistem Point of Sale (POS) dan manajemen stok barang berbasis Java OOP yang terhubung langsung dengan database MySQL.',
      fullDesc:
        'Aplikasi desktop berbasis Java yang dirancang untuk membantu pelaku UMKM mencatat transaksi penjualan harian, memantau ketersediaan stok barang secara otomatis, serta mencetak laporan rekapitulasi keuangan.',
      technologies: ['Java', 'MySQL', 'JDBC'],
      features: [
        'Pencatatan transaksi kasir cepat dengan perhitungan diskon dan kembalian otomatis',
        'Peringatan dini stok menipis dan riwayat keluar-masuk barang',
        'Koneksi database persisten menggunakan Java JDBC dan MySQL'
      ],
      demoUrl: 'https://github.com/rajamaulana12',
      repoUrl: 'https://github.com/rajamaulana12',
      previewStyle: {
        gradient: 'from-indigo-600/30 via-slate-900/60 to-[#0D1224]',
        iconKey: 'ShoppingBag',
        accentHex: '#6366F1',
        tagLabel: 'Desktop System • Java & SQL'
      }
    }
  ],
  education: [
    {
      id: 'politeknik-aceh',
      level: 'Perguruan Tinggi',
      period: '2024 — Sekarang',
      institution: 'Politeknik Aceh',
      degree: 'Program Studi Teknologi Informasi',
      location: 'Banda Aceh, Indonesia',
      status: 'Mahasiswa Aktif',
      description:
        'Menempuh pendidikan vokasi unggulan di bidang Teknologi Informasi dengan fokus pada rekayasa perangkat lunak, pemrograman web modern, perancangan basis data, struktur data, dan pengolahan citra digital.',
      courses: [
        'Pemrograman Web',
        'Pemrograman Berorientasi Objek (Java)',
        'Sistem Basis Data (MySQL)',
        'Algoritma & Struktur Data',
        'Pengolahan Citra Digital'
      ]
    },
    {
      id: 'sma-smk',
      level: 'SMA / SMK',
      period: '2021 — 2024',
      institution: 'SMA / SMK di Banda Aceh',
      degree: 'Jurusan Ilmu Pengetahuan & Teknologi',
      location: 'Banda Aceh, Indonesia',
      status: 'Lulus',
      description:
        'Membangun dasar logika matematika, pengenalan jaringan komputer, serta mulai mempelajari dasar-dasar pembuatan halaman web dan pemrograman terstruktur.',
      courses: ['Logika & Algoritma Dasar', 'Dasar HTML & CSS', 'Matematika Komputasi']
    },
    {
      id: 'smp',
      level: 'SMP',
      period: '2018 — 2021',
      institution: 'SMP Negeri di Banda Aceh',
      degree: 'Pendidikan Menengah Pertama',
      location: 'Banda Aceh, Indonesia',
      status: 'Lulus',
      description:
        'Menyelesaikan pendidikan menengah pertama dengan ketertarikan awal pada bidang teknologi komputer, matematika, dan ekstrakurikuler sains.',
      courses: ['Teknologi Informasi & Komunikasi', 'Matematika', 'Ilmu Pengetahuan Alam']
    },
    {
      id: 'sd',
      level: 'SD',
      period: '2012 — 2018',
      institution: 'SD Negeri di Banda Aceh',
      degree: 'Pendidikan Sekolah Dasar',
      location: 'Banda Aceh, Indonesia',
      status: 'Lulus',
      description:
        'Menempuh pendidikan dasar untuk membangun fondasi literasi, numerasi, kedisiplinan belajar, serta rasa ingin tahu terhadap teknologi.',
      courses: ['Matematika Dasar', 'Bahasa Indonesia', 'Sains Dasar']
    }
  ]
};

const STORAGE_KEY = 'radja_portfolio_cms_v1';
const LEGACY_AVATAR_KEY = 'radja_portfolio_avatar';

function inferEducationLevel(item: Partial<EducationItem>): EducationLevel {
  if (
    item.level === 'Perguruan Tinggi' ||
    item.level === 'SMA / SMK' ||
    item.level === 'SMP' ||
    item.level === 'SD'
  ) {
    return item.level;
  }
  const text = `${item.id || ''} ${item.institution || ''} ${item.degree || ''}`.toLowerCase();
  if (text.includes('sd ') || text.startsWith('sd') || text.includes('sekolah dasar')) {
    return 'SD';
  }
  if (text.includes('smp') || text.includes('mts') || text.includes('menengah pertama')) {
    return 'SMP';
  }
  if (
    text.includes('sma') ||
    text.includes('smk') ||
    text.includes('menengah atas') ||
    text.includes('kejuruan')
  ) {
    return 'SMA / SMK';
  }
  return 'Perguruan Tinggi';
}

function normalizeEducationList(rawEducation: unknown): EducationItem[] {
  if (!Array.isArray(rawEducation)) {
    return DEFAULT_PORTFOLIO_DATA.education;
  }

  const normalized = rawEducation.map((item) => {
    const partial = (item || {}) as Partial<EducationItem>;
    return {
      id: partial.id || `edu-${Date.now()}`,
      level: inferEducationLevel(partial),
      period: partial.period || '',
      institution: partial.institution || '',
      degree: partial.degree || '',
      location: partial.location || 'Indonesia',
      status: partial.status || 'Lulus',
      description: partial.description || '',
      courses: Array.isArray(partial.courses) ? partial.courses : []
    };
  });

  // Seamless upgrade for legacy 2-item storage (before SD & SMP were added)
  const isLegacyTwoItemDefault =
    rawEducation.length === 2 &&
    rawEducation.every((item) => !(item as Partial<EducationItem>)?.level) &&
    normalized[0]?.id === 'politeknik-aceh' &&
    normalized[1]?.id === 'sma-smk';

  if (isLegacyTwoItemDefault) {
    return [
      ...normalized,
      ...DEFAULT_PORTFOLIO_DATA.education.filter((e) => e.id === 'smp' || e.id === 'sd')
    ];
  }

  return normalized;
}

export function loadPortfolioData(): PortfolioData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PortfolioData>;
      return {
        profile: { ...DEFAULT_PORTFOLIO_DATA.profile, ...parsed.profile },
        skills: Array.isArray(parsed.skills) ? parsed.skills : DEFAULT_PORTFOLIO_DATA.skills,
        projects: Array.isArray(parsed.projects) ? parsed.projects : DEFAULT_PORTFOLIO_DATA.projects,
        education: normalizeEducationList(parsed.education)
      };
    }

    const legacyAvatar = localStorage.getItem(LEGACY_AVATAR_KEY);
    if (legacyAvatar) {
      return {
        ...DEFAULT_PORTFOLIO_DATA,
        profile: {
          ...DEFAULT_PORTFOLIO_DATA.profile,
          photoSrc: legacyAvatar
        }
      };
    }
  } catch {
    // Fallback to defaults if localStorage is unavailable or malformed
  }
  return DEFAULT_PORTFOLIO_DATA;
}

export function savePortfolioData(data: PortfolioData): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

export function clearPortfolioData(): PortfolioData {
  try {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(LEGACY_AVATAR_KEY);
  } catch {
    // Ignore storage errors
  }
  return DEFAULT_PORTFOLIO_DATA;
}

export function hasCustomLocalPortfolioData(): boolean {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const legacy = localStorage.getItem(LEGACY_AVATAR_KEY);
    if (legacy) return true;
    if (!raw) return false;
    return raw !== JSON.stringify(DEFAULT_PORTFOLIO_DATA);
  } catch {
    return false;
  }
}

// ============================================================================
// IMAGE COMPRESSION & DEFENSIVE BLUEPRINT SANITIZATION
// ============================================================================

const MAX_PHOTO_DATAURL_CHARS = 420000;
const PROFILE_DOC_PATH = 'portfolio_profile/main';
const CONTENT_DOC_PATH = 'portfolio_content/main';

function truncateStr(val: unknown, maxLen: number, fallback = ''): string {
  const str = typeof val === 'string' ? val.trim() : fallback;
  return str.length > maxLen ? str.slice(0, maxLen) : str;
}

function sanitizeId(raw: unknown, prefix: string, idx: number): string {
  const cleaned =
    typeof raw === 'string' ? raw.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 120) : '';
  return cleaned.length > 0 ? cleaned : `${prefix}-${idx + 1}`;
}

export async function compressDataUrlIfNeeded(
  dataUrl: string,
  maxDimension = 560
): Promise<string> {
  if (!dataUrl || !dataUrl.startsWith('data:image/')) {
    return '';
  }
  if (dataUrl.length <= 240000) {
    return dataUrl;
  }

  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxDimension / Math.max(img.width || 1, img.height || 1));
      const width = Math.max(1, Math.round((img.width || maxDimension) * scale));
      const height = Math.max(1, Math.round((img.height || maxDimension) * scale));

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(dataUrl.slice(0, MAX_PHOTO_DATAURL_CHARS));
        return;
      }

      ctx.drawImage(img, 0, 0, width, height);

      const qualities = [0.84, 0.72, 0.58, 0.45];
      let output = canvas.toDataURL('image/webp', qualities[0]);
      for (let i = 0; i < qualities.length; i += 1) {
        const candidate = canvas.toDataURL('image/jpeg', qualities[i]);
        output = candidate.length < output.length ? candidate : output;
        if (output.length <= MAX_PHOTO_DATAURL_CHARS) {
          resolve(output);
          return;
        }
      }

      // Final downscale pass if image is still unusually dense
      const smallCanvas = document.createElement('canvas');
      smallCanvas.width = Math.max(1, Math.round(width * 0.65));
      smallCanvas.height = Math.max(1, Math.round(height * 0.65));
      const smallCtx = smallCanvas.getContext('2d');
      if (smallCtx) {
        smallCtx.drawImage(canvas, 0, 0, smallCanvas.width, smallCanvas.height);
        resolve(smallCanvas.toDataURL('image/jpeg', 0.6));
      } else {
        resolve(output.slice(0, MAX_PHOTO_DATAURL_CHARS));
      }
    };
    img.onerror = () => resolve('');
    img.src = dataUrl;
  });
}

export async function compressImageFileToDataUrl(file: File): Promise<string> {
  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Failed to read image file'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.readAsDataURL(file);
  });

  return compressDataUrlIfNeeded(rawDataUrl, 560);
}

function buildFirestoreProfilePayload(profile: ProfileData, compressedPhoto: string) {
  const def = DEFAULT_PORTFOLIO_DATA.profile;
  const roles = (profile.rotatingRoles || [])
    .map((r) => truncateStr(r, 60))
    .filter(Boolean)
    .slice(0, 10);

  return {
    fullName: truncateStr(profile.fullName, 120, def.fullName) || def.fullName,
    monogram: truncateStr(profile.monogram, 4, def.monogram) || def.monogram,
    profession: truncateStr(profile.profession, 160, def.profession) || def.profession,
    institution: truncateStr(profile.institution, 160, def.institution) || def.institution,
    studyProgram: truncateStr(profile.studyProgram, 160, ''),
    location: truncateStr(profile.location, 120, def.location) || def.location,
    status: truncateStr(profile.status, 80, def.status) || def.status,
    contactEmail: truncateStr(profile.email, 160, def.email) || def.email,
    photoSrc: compressedPhoto.length <= MAX_PHOTO_DATAURL_CHARS ? compressedPhoto : '',
    rotatingRoles: roles.length > 0 ? roles : ['Web Developer'],
    heroBio: truncateStr(profile.heroBio, 800, def.heroBio) || def.heroBio,
    aboutIntro: truncateStr(profile.aboutIntro, 2000, def.aboutIntro) || def.aboutIntro,
    aboutStory: truncateStr(profile.aboutStory, 2000, ''),
    focusArea: truncateStr(profile.focusArea, 120, def.focusArea) || def.focusArea,
    githubUrl: truncateStr(profile.socials?.github, 300, ''),
    linkedinUrl: truncateStr(profile.socials?.linkedin, 300, ''),
    instagramUrl: truncateStr(profile.socials?.instagram, 300, '')
  };
}

function buildFirestoreContentPayload(data: PortfolioData) {
  const skills = (data.skills || []).slice(0, 30).map((s, idx) => ({
    id: sanitizeId(s.id, 'skill', idx),
    name: truncateStr(s.name, 80, 'Technology') || 'Technology',
    category: truncateStr(s.category, 80, 'Teknologi') || 'Teknologi',
    level: Math.min(100, Math.max(1, Number(s.level) || 80)),
    iconKey: truncateStr(s.iconKey, 40, 'Code2') || 'Code2',
    accent: truncateStr(s.accent, 120, SKILL_COLOR_PRESETS[0].accent) || SKILL_COLOR_PRESETS[0].accent,
    badgeColor:
      truncateStr(s.badgeColor, 160, SKILL_COLOR_PRESETS[0].badgeColor) ||
      SKILL_COLOR_PRESETS[0].badgeColor,
    description: truncateStr(s.description, 500, '')
  }));

  const projects = (data.projects || []).slice(0, 30).map((p, idx) => ({
    id: sanitizeId(p.id, 'proj', idx),
    title: truncateStr(p.title, 160, 'Project') || 'Project',
    category: truncateStr(p.category, 80, 'Web Development') || 'Web Development',
    shortDesc: truncateStr(p.shortDesc, 600, ''),
    fullDesc: truncateStr(p.fullDesc, 2000, ''),
    technologies: (p.technologies || [])
      .map((t) => truncateStr(t, 60))
      .filter(Boolean)
      .slice(0, 15),
    features: (p.features || [])
      .map((f) => truncateStr(f, 300))
      .filter(Boolean)
      .slice(0, 15),
    demoUrl: truncateStr(p.demoUrl, 300, ''),
    repoUrl: truncateStr(p.repoUrl, 300, ''),
    previewStyle: {
      gradient:
        truncateStr(p.previewStyle?.gradient, 160, PROJECT_STYLE_PRESETS[0].gradient) ||
        PROJECT_STYLE_PRESETS[0].gradient,
      iconKey: truncateStr(p.previewStyle?.iconKey, 40, 'FolderGit2') || 'FolderGit2',
      accentHex:
        truncateStr(p.previewStyle?.accentHex, 20, PROJECT_STYLE_PRESETS[0].accentHex) ||
        PROJECT_STYLE_PRESETS[0].accentHex,
      tagLabel: truncateStr(p.previewStyle?.tagLabel, 80, '')
    }
  }));

  const education = (data.education || []).slice(0, 20).map((e, idx) => ({
    id: sanitizeId(e.id, 'edu', idx),
    level: inferEducationLevel(e),
    period: truncateStr(e.period, 80, ''),
    institution: truncateStr(e.institution, 160, 'Institusi Pendidikan') || 'Institusi Pendidikan',
    degree: truncateStr(e.degree, 160, ''),
    location: truncateStr(e.location, 120, 'Indonesia'),
    status: truncateStr(e.status, 80, 'Lulus'),
    description: truncateStr(e.description, 1500, ''),
    courses: (e.courses || [])
      .map((c) => truncateStr(c, 100))
      .filter(Boolean)
      .slice(0, 20)
  }));

  return { skills, projects, education };
}

function mapCloudProfileToState(raw: Record<string, unknown>): ProfileData {
  const def = DEFAULT_PORTFOLIO_DATA.profile;
  return {
    fullName: typeof raw.fullName === 'string' ? raw.fullName : def.fullName,
    monogram: typeof raw.monogram === 'string' ? raw.monogram : def.monogram,
    profession: typeof raw.profession === 'string' ? raw.profession : def.profession,
    institution: typeof raw.institution === 'string' ? raw.institution : def.institution,
    studyProgram: typeof raw.studyProgram === 'string' ? raw.studyProgram : def.studyProgram,
    location: typeof raw.location === 'string' ? raw.location : def.location,
    status: typeof raw.status === 'string' ? raw.status : def.status,
    email: typeof raw.contactEmail === 'string' ? raw.contactEmail : def.email,
    photoSrc: typeof raw.photoSrc === 'string' && raw.photoSrc.length > 0 ? raw.photoSrc : null,
    rotatingRoles: Array.isArray(raw.rotatingRoles)
      ? raw.rotatingRoles.filter((r): r is string => typeof r === 'string')
      : def.rotatingRoles,
    heroBio: typeof raw.heroBio === 'string' ? raw.heroBio : def.heroBio,
    aboutIntro: typeof raw.aboutIntro === 'string' ? raw.aboutIntro : def.aboutIntro,
    aboutStory: typeof raw.aboutStory === 'string' ? raw.aboutStory : def.aboutStory,
    focusArea: typeof raw.focusArea === 'string' ? raw.focusArea : def.focusArea,
    socials: {
      github: typeof raw.githubUrl === 'string' ? raw.githubUrl : def.socials.github,
      linkedin: typeof raw.linkedinUrl === 'string' ? raw.linkedinUrl : def.socials.linkedin,
      instagram: typeof raw.instagramUrl === 'string' ? raw.instagramUrl : def.socials.instagram
    }
  };
}

export interface CloudSyncStatus {
  cloudLoaded: boolean;
  hasCloudData: boolean;
}

export function subscribeToCloudPortfolio(
  onData: (data: PortfolioData, status: CloudSyncStatus) => void,
  onError?: (err: Error) => void
): () => void {
  let latestProfile: ProfileData | null = null;
  let latestContent: {
    skills: SkillItem[];
    projects: ProjectItem[];
    education: EducationItem[];
  } | null = null;
  let profileResolved = false;
  let contentResolved = false;

  const emitIfReady = () => {
    if (!profileResolved || !contentResolved) return;
    const localFallback = loadPortfolioData();
    const hasCloudData = Boolean(latestProfile || latestContent);
    const merged: PortfolioData = {
      profile: latestProfile || localFallback.profile,
      skills: latestContent?.skills || localFallback.skills,
      projects: latestContent?.projects || localFallback.projects,
      education: latestContent?.education || localFallback.education
    };
    if (hasCloudData) {
      savePortfolioData(merged);
    }
    onData(merged, { cloudLoaded: true, hasCloudData });
  };

  const unsubProfile = onSnapshot(
    doc(db, 'portfolio_profile', 'main'),
    (snap) => {
      profileResolved = true;
      latestProfile = snap.exists()
        ? mapCloudProfileToState(snap.data() as Record<string, unknown>)
        : null;
      emitIfReady();
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.GET, PROFILE_DOC_PATH);
      } catch (wrapped) {
        onError?.(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );

  const unsubContent = onSnapshot(
    doc(db, 'portfolio_content', 'main'),
    (snap) => {
      contentResolved = true;
      if (snap.exists()) {
        const raw = snap.data() as Record<string, unknown>;
        latestContent = {
          skills: Array.isArray(raw.skills)
            ? (raw.skills as SkillItem[])
            : DEFAULT_PORTFOLIO_DATA.skills,
          projects: Array.isArray(raw.projects)
            ? (raw.projects as ProjectItem[])
            : DEFAULT_PORTFOLIO_DATA.projects,
          education: normalizeEducationList(raw.education)
        };
      } else {
        latestContent = null;
      }
      emitIfReady();
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.GET, CONTENT_DOC_PATH);
      } catch (wrapped) {
        onError?.(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );

  return () => {
    unsubProfile();
    unsubContent();
  };
}

export async function savePortfolioToCloud(
  data: PortfolioData,
  uid: string
): Promise<PortfolioData> {
  const compressedPhoto = data.profile.photoSrc
    ? await compressDataUrlIfNeeded(data.profile.photoSrc, 560)
    : '';

  const normalizedData: PortfolioData = {
    ...data,
    profile: {
      ...data.profile,
      photoSrc: compressedPhoto || null
    }
  };

  const profilePayload = buildFirestoreProfilePayload(normalizedData.profile, compressedPhoto);
  const contentPayload = buildFirestoreContentPayload(normalizedData);

  const profileRef = doc(db, 'portfolio_profile', 'main');
  try {
    const existingProfile = await getDoc(profileRef);
    if (existingProfile.exists()) {
      await updateDoc(profileRef, {
        ...profilePayload,
        updatedAt: serverTimestamp(),
        updatedBy: uid
      });
    } else {
      await setDoc(profileRef, {
        ...profilePayload,
        createdAt: serverTimestamp(),
        createdBy: uid,
        updatedAt: serverTimestamp(),
        updatedBy: uid
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, PROFILE_DOC_PATH);
  }

  const contentRef = doc(db, 'portfolio_content', 'main');
  try {
    const existingContent = await getDoc(contentRef);
    if (existingContent.exists()) {
      await updateDoc(contentRef, {
        ...contentPayload,
        updatedAt: serverTimestamp(),
        updatedBy: uid
      });
    } else {
      await setDoc(contentRef, {
        ...contentPayload,
        createdAt: serverTimestamp(),
        createdBy: uid,
        updatedAt: serverTimestamp(),
        updatedBy: uid
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, CONTENT_DOC_PATH);
  }

  savePortfolioData(normalizedData);
  return normalizedData;
}

export async function resetPortfolioInCloud(): Promise<PortfolioData> {
  const profileRef = doc(db, 'portfolio_profile', 'main');
  const contentRef = doc(db, 'portfolio_content', 'main');

  try {
    await deleteDoc(profileRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, PROFILE_DOC_PATH);
  }

  try {
    await deleteDoc(contentRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, CONTENT_DOC_PATH);
  }

  return clearPortfolioData();
}

// ============================================================================
// CERTIFICATES COLLECTION (FIRESTORE CLOUD SYNC + COMPRESSION)
// ============================================================================

const CERTIFICATES_COLLECTION = 'certificates';

export async function compressCertificateImageFileToDataUrl(file: File): Promise<string> {
  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Failed to read certificate image'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read certificate image'));
    reader.readAsDataURL(file);
  });

  // Use higher resolution (960px) so certificate text & signatures stay sharp
  return compressDataUrlIfNeeded(rawDataUrl, 960);
}

export function subscribeToCloudCertificates(
  onData: (certs: CertificateItem[]) => void,
  onError?: (err: Error) => void
): () => void {
  const q = query(
    collection(db, CERTIFICATES_COLLECTION),
    where('isPublished', '==', true)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const items: CertificateItem[] = snapshot.docs.map((docSnap) => {
        const raw = docSnap.data() as Record<string, unknown>;
        return {
          id: typeof raw.id === 'string' ? raw.id : docSnap.id,
          title: typeof raw.title === 'string' ? raw.title : '',
          issuer: typeof raw.issuer === 'string' ? raw.issuer : '',
          issueDate: typeof raw.issueDate === 'string' ? raw.issueDate : '',
          category: typeof raw.category === 'string' ? raw.category : 'Web Development',
          credentialId: typeof raw.credentialId === 'string' ? raw.credentialId : '',
          credentialUrl: typeof raw.credentialUrl === 'string' ? raw.credentialUrl : '',
          description: typeof raw.description === 'string' ? raw.description : '',
          imageSrc:
            typeof raw.imageSrc === 'string' && raw.imageSrc.length > 0 ? raw.imageSrc : null,
          sortOrder: typeof raw.sortOrder === 'number' ? raw.sortOrder : 0
        };
      });

      items.sort((a, b) => b.sortOrder - a.sortOrder);
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, CERTIFICATES_COLLECTION);
      } catch (wrapped) {
        onError?.(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function saveCertificateToCloud(
  cert: CertificateItem,
  uid: string
): Promise<CertificateItem> {
  const safeId = sanitizeId(cert.id, 'cert', 0);
  const compressedImage = cert.imageSrc
    ? await compressDataUrlIfNeeded(cert.imageSrc, 960)
    : '';

  const payload = {
    id: safeId,
    title: truncateStr(cert.title, 160, 'Sertifikat') || 'Sertifikat',
    issuer: truncateStr(cert.issuer, 120, 'Penyelenggara') || 'Penyelenggara',
    issueDate: truncateStr(cert.issueDate, 60, ''),
    category: truncateStr(cert.category, 60, 'Web Development') || 'Web Development',
    credentialId: truncateStr(cert.credentialId, 100, ''),
    credentialUrl: truncateStr(cert.credentialUrl, 300, ''),
    description: truncateStr(cert.description, 800, ''),
    imageSrc: compressedImage.length <= MAX_PHOTO_DATAURL_CHARS ? compressedImage : '',
    sortOrder: Math.max(0, Number(cert.sortOrder) || Date.now()),
    isPublished: true
  };

  const docPath = `${CERTIFICATES_COLLECTION}/${safeId}`;
  const certRef = doc(db, CERTIFICATES_COLLECTION, safeId);

  try {
    const existing = await getDoc(certRef);
    if (existing.exists()) {
      const { id: _ignoreId, ...updateFields } = payload;
      await updateDoc(certRef, {
        ...updateFields,
        updatedAt: serverTimestamp(),
        updatedBy: uid
      });
    } else {
      await setDoc(certRef, {
        ...payload,
        createdAt: serverTimestamp(),
        createdBy: uid,
        updatedAt: serverTimestamp(),
        updatedBy: uid
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, docPath);
  }

  return {
    ...payload,
    imageSrc: payload.imageSrc || null
  };
}

export async function deleteCertificateFromCloud(certId: string): Promise<void> {
  const safeId = sanitizeId(certId, 'cert', 0);
  const docPath = `${CERTIFICATES_COLLECTION}/${safeId}`;
  try {
    await deleteDoc(doc(db, CERTIFICATES_COLLECTION, safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, docPath);
  }
}

// ============================================================================
// CONTACT MESSAGES INBOX (PUBLIC CREATE -> ADMIN-ONLY READ/UPDATE/DELETE)
// ============================================================================

const CONTACT_MESSAGES_COLLECTION = 'contact_messages';

export async function submitContactMessageToCloud(input: {
  senderName: string;
  senderEmail: string;
  subject: string;
  message: string;
}): Promise<void> {
  const randomPart = Math.random().toString(36).slice(2, 8);
  const safeId = sanitizeId(`msg-${Date.now()}-${randomPart}`, 'msg', 0);

  const payload = {
    id: safeId,
    senderName: truncateStr(input.senderName, 120, ''),
    senderEmail: truncateStr(input.senderEmail, 160, ''),
    subject: truncateStr(input.subject, 200, ''),
    message: truncateStr(input.message, 3000, ''),
    isRead: false,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  };

  if (
    !payload.senderName ||
    payload.senderEmail.length < 3 ||
    !payload.subject ||
    !payload.message
  ) {
    throw new Error('Contact message fields are invalid or empty.');
  }

  const docPath = `${CONTACT_MESSAGES_COLLECTION}/${safeId}`;
  try {
    await setDoc(doc(db, CONTACT_MESSAGES_COLLECTION, safeId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, docPath);
  }
}

export function subscribeToContactMessages(
  onData: (messages: ContactMessageItem[]) => void,
  onError?: (err: Error) => void
): () => void {
  const q = query(
    collection(db, CONTACT_MESSAGES_COLLECTION),
    orderBy('createdAt', 'desc'),
    limit(100)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const items: ContactMessageItem[] = snapshot.docs.map((docSnap) => {
        const raw = docSnap.data() as Record<string, unknown>;
        let createdAtMs = Date.now();
        if (raw.createdAt instanceof Timestamp) {
          createdAtMs = raw.createdAt.toMillis();
        } else if (
          raw.createdAt &&
          typeof (raw.createdAt as { toMillis?: () => number }).toMillis === 'function'
        ) {
          createdAtMs = (raw.createdAt as { toMillis: () => number }).toMillis();
        }
        return {
          id: typeof raw.id === 'string' ? raw.id : docSnap.id,
          senderName: typeof raw.senderName === 'string' ? raw.senderName : '',
          senderEmail: typeof raw.senderEmail === 'string' ? raw.senderEmail : '',
          subject: typeof raw.subject === 'string' ? raw.subject : '',
          message: typeof raw.message === 'string' ? raw.message : '',
          isRead: raw.isRead === true,
          createdAtMs
        };
      });
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, CONTACT_MESSAGES_COLLECTION);
      } catch (wrapped) {
        onError?.(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function markContactMessageReadInCloud(
  messageId: string,
  isRead: boolean
): Promise<void> {
  const safeId = sanitizeId(messageId, 'msg', 0);
  const docPath = `${CONTACT_MESSAGES_COLLECTION}/${safeId}`;
  try {
    await updateDoc(doc(db, CONTACT_MESSAGES_COLLECTION, safeId), {
      isRead,
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, docPath);
  }
}

export async function deleteContactMessageFromCloud(messageId: string): Promise<void> {
  const safeId = sanitizeId(messageId, 'msg', 0);
  const docPath = `${CONTACT_MESSAGES_COLLECTION}/${safeId}`;
  try {
    await deleteDoc(doc(db, CONTACT_MESSAGES_COLLECTION, safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, docPath);
  }
}



