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
