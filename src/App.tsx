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
  Cpu,
  Layers,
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
  Database,
  Globe,
  FileCode2,
  Braces,
  Coffee,
  Eye,
  Compass,
  ShoppingBag,
  BookOpen,
  Award,
  Calendar,
  CheckCircle2,
  User,
  FileText,
  Printer,
  type LucideIcon
} from 'lucide-react';

interface ProjectItem {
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
    icon: LucideIcon;
    accentHex: string;
    tagLabel: string;
  };
}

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

// ============================================================================
// KONFIGURASI IDENTITAS & DATA PORTOFOLIO RADJA MAULANA
// ============================================================================
const PROFILE_DATA = {
  fullName: 'Radja Maulana',
  monogram: 'RM',
  profession: 'Mahasiswa Teknologi Informasi',
  institution: 'Politeknik Aceh',
  studyProgram: 'Program Studi Teknologi Informasi',
  location: 'Banda Aceh, Indonesia',
  status: 'Open to Opportunities',
  email: 'radjamaulana.ti@gmail.com',
  rotatingRoles: ['Web Developer', 'Programmer', 'Tech Enthusiast'],
  heroBio:
    'Mahasiswa Teknologi Informasi di Politeknik Aceh yang antusias merancang website modern, membangun perangkat lunak yang efisien, dan mengeksplorasi solusi teknologi kreatif.',
  about: {
    intro:
      'Halo! Saya Radja Maulana, seorang mahasiswa Program Studi Teknologi Informasi di Politeknik Aceh yang berdomisili di Banda Aceh, Indonesia. Saya memiliki ketertarikan mendalam terhadap dunia pengembangan website, rekayasa perangkat lunak, serta pemecahan masalah berbasis logika pemrograman.',
    story:
      'Perjalanan belajar saya dimulai dari rasa ingin tahu tentang bagaimana sebuah situs web dan sistem aplikasi bekerja di balik layar. Seiring waktu, saya mendalami pengembangan antarmuka web modern menggunakan HTML, CSS, dan JavaScript, serta memperkuat fondasi pemrograman berorientasi objek dan pengolahan data menggunakan Java, Python, dan MySQL.',
    highlights: [
      {
        icon: MapPin,
        label: 'Lokasi',
        value: 'Banda Aceh, Indonesia'
      },
      {
        icon: GraduationCap,
        label: 'Institusi',
        value: 'Politeknik Aceh (TI)'
      },
      {
        icon: Code2,
        label: 'Fokus Utama',
        value: 'Web Dev & Programming'
      }
    ]
  },
  socials: {
    github: 'https://github.com/rajamaulana12',
    linkedin: 'https://linkedin.com/in/radjamaulana',
    instagram: 'https://instagram.com/radjamaulana'
  }
};

const NAV_LINKS = [
  { id: 'home', label: 'Home', href: '#home' },
  { id: 'about', label: 'About', href: '#about' },
  { id: 'skills', label: 'Skills', href: '#skills' },
  { id: 'projects', label: 'Projects', href: '#projects' },
  { id: 'education', label: 'Education', href: '#education' },
  { id: 'contact', label: 'Contact', href: '#contact' }
];

const SKILLS_DATA = [
  {
    name: 'HTML',
    category: 'Frontend',
    level: 92,
    icon: FileCode2,
    accent: 'from-orange-500 to-amber-500',
    badgeColor: 'text-orange-400 bg-orange-500/10 border-orange-500/20',
    description: 'Struktur semantik web modern, aksesibilitas (ARIA), dan optimasi SEO halaman.'
  },
  {
    name: 'CSS',
    category: 'Frontend',
    level: 88,
    icon: Layers,
    accent: 'from-sky-500 to-blue-500',
    badgeColor: 'text-sky-400 bg-sky-500/10 border-sky-500/20',
    description: 'Layout responsif Flexbox & Grid, animasi halus, serta styling modern berbasis utility.'
  },
  {
    name: 'JavaScript',
    category: 'Frontend & Logic',
    level: 85,
    icon: Braces,
    accent: 'from-yellow-400 to-amber-500',
    badgeColor: 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20',
    description: 'Manipulasi DOM interaktif, ES6+, asynchronous fetch API, dan arsitektur modular.'
  },
  {
    name: 'Java',
    category: 'Programming',
    level: 82,
    icon: Coffee,
    accent: 'from-rose-500 to-orange-500',
    badgeColor: 'text-rose-400 bg-rose-500/10 border-rose-500/20',
    description: 'Pemrograman Berorientasi Objek (OOP), struktur data, dan aplikasi desktop terintegrasi.'
  },
  {
    name: 'Python',
    category: 'Programming & AI',
    level: 86,
    icon: Cpu,
    accent: 'from-blue-500 to-indigo-500',
    badgeColor: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20',
    description: 'Otomasi skrip, analisis algoritma, dan pengolahan citra digital berbasis OpenCV.'
  },
  {
    name: 'MySQL',
    category: 'Database',
    level: 84,
    icon: Database,
    accent: 'from-cyan-500 to-blue-600',
    badgeColor: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20',
    description: 'Perancangan skema relasional (ERD), normalisasi tabel, dan optimasi query SQL.'
  }
];

const PROJECTS_DATA: ProjectItem[] = [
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
      icon: BookOpen,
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
      icon: Eye,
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
      icon: Compass,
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
      icon: ShoppingBag,
      accentHex: '#6366F1',
      tagLabel: 'Desktop System • Java & SQL'
    }
  }
];

const EDUCATION_DATA = [
  {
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
    period: '2021 — 2024',
    institution: 'Pendidikan Menengah Atas / Kejuruan',
    degree: 'Jurusan Ilmu Pengetahuan & Teknologi',
    location: 'Aceh, Indonesia',
    status: 'Lulus',
    description:
      'Membangun dasar logika matematika, pengenalan jaringan komputer, serta mulai mempelajari dasar-dasar pembuatan halaman web dan pemrograman terstruktur.',
    courses: ['Logika & Algoritma Dasar', 'Dasar HTML & CSS', 'Matematika Komputasi']
  }
];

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
const DeveloperProfileCard = ({ isDark }: { isDark: boolean }) => {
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
              IT Student • 2026
            </span>
          </div>

          {/* Ilustrasi Potret Developer Profesional (SVG Vector Tajam) */}
          <div className="relative z-10 my-auto flex flex-col items-center justify-center pt-2">
            <div className="relative w-44 h-44 sm:w-48 sm:h-48 rounded-3xl bg-gradient-to-b from-blue-500/20 via-indigo-500/15 to-purple-600/25 border border-blue-400/30 flex items-end justify-center overflow-hidden shadow-inner">
              {/* Lingkaran Aura di Belakang Avatar */}
              <div className="absolute top-5 w-28 h-28 rounded-full bg-gradient-to-tr from-blue-500 to-purple-500 opacity-30 blur-md" />

              <svg
                viewBox="0 0 220 220"
                className="w-full h-full relative z-10"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-label="Ilustrasi Profil Radja Maulana"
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

                {/* Bahu & Hoodie Developer */}
                <path
                  d="M36 220C36 176 66 150 110 150C154 150 184 176 184 220H36Z"
                  fill="url(#hoodieGrad)"
                />
                {/* Kerah Hoodie */}
                <path
                  d="M84 148L110 174L136 148"
                  stroke="#93C5FD"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {/* Leher */}
                <rect x="97" y="122" width="26" height="32" rx="10" fill="#DFA987" />
                {/* Wajah */}
                <rect x="76" y="54" width="68" height="78" rx="32" fill="url(#skinGrad)" />
                {/* Rambut Modern */}
                <path
                  d="M72 82C72 52 90 36 114 36C138 36 150 52 148 80C145 64 134 56 112 56C92 56 78 64 72 82Z"
                  fill="#0F172A"
                />
                {/* Kacamata Tech Modern */}
                <rect x="83" y="82" width="22" height="14" rx="4" stroke="#1E293B" strokeWidth="3" fill="#EFF6FF" fillOpacity="0.2" />
                <rect x="115" y="82" width="22" height="14" rx="4" stroke="#1E293B" strokeWidth="3" fill="#EFF6FF" fillOpacity="0.2" />
                <line x1="105" y1="88" x2="115" y2="88" stroke="#1E293B" strokeWidth="3" />
                {/* Mata & Senyum Ramah */}
                <circle cx="94" cy="89" r="2.5" fill="#0F172A" />
                <circle cx="126" cy="89" r="2.5" fill="#0F172A" />
                <path
                  d="M101 108C106 113 114 113 119 108"
                  stroke="#7C2D12"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
                {/* Laptop Minimalis di Bagian Bawah */}
                <rect x="64" y="182" width="92" height="38" rx="6" fill="#0F172A" stroke="#60A5FA" strokeWidth="2" />
                <circle cx="110" cy="201" r="5" fill="#3B82F6" />
              </svg>
            </div>
          </div>

          {/* Info Identitas di Bagian Bawah Kartu Foto */}
          <div className="relative z-10 mt-4 rounded-2xl bg-slate-950/80 backdrop-blur-md border border-slate-800/90 px-4 py-3 flex items-center justify-between">
            <div>
              <div className="text-sm font-bold text-white">{PROFILE_DATA.fullName}</div>
              <div className="text-xs text-slate-400 font-mono">Politeknik Aceh</div>
            </div>
            <div className="flex items-center gap-1.5 text-xs font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-lg">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Active</span>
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
          <div className="text-xs font-bold">Web Development</div>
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
          <div className="text-xs font-bold">Programming</div>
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
  isDark
}: {
  project: ProjectItem | null;
  onClose: () => void;
  isDark: boolean;
}) => {
  if (!project) return null;
  const IconComp = project.previewStyle.icon;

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
        {/* Banner Visual Header */}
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
              aria-label="Tutup detail proyek"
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

        {/* Konten Modal */}
        <div className="p-6 sm:p-8 space-y-6 max-h-[70vh] overflow-y-auto">
          <div>
            <h4 className="text-xs font-mono uppercase tracking-wider text-blue-400 mb-2">
              Deskripsi Proyek
            </h4>
            <p className={`text-sm sm:text-base leading-relaxed ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
              {project.fullDesc}
            </p>
          </div>

          <div>
            <h4 className="text-xs font-mono uppercase tracking-wider text-purple-400 mb-3">
              Fitur &amp; Implementasi Utama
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
              Teknologi yang Digunakan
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

          {/* Action Buttons */}
          <div className="pt-4 border-t border-slate-800/60 flex flex-col sm:flex-row gap-3">
            <a
              href={project.demoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-sm font-semibold shadow-lg shadow-blue-600/20 transition-all"
            >
              <ExternalLink className="w-4 h-4" />
              <span>Live Preview / Demo</span>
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
              <span>Source Code GitHub</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// KOMPONEN MODAL DOWNLOAD CV INTERAKTIF
// ============================================================================
const CvModal = ({
  isOpen,
  onClose,
  isDark,
  onDownloadFile
}: {
  isOpen: boolean;
  onClose: () => void;
  isDark: boolean;
  onDownloadFile: () => void;
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`relative w-full max-w-xl rounded-3xl border p-6 sm:p-8 shadow-2xl ${
          isDark
            ? 'bg-[#0D1224] border-slate-800 text-slate-100'
            : 'bg-white border-slate-200 text-slate-900'
        }`}
      >
        <div className="flex items-start justify-between gap-4 pb-5 border-b border-slate-800/50">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-mono text-blue-400 bg-blue-500/10 border border-blue-500/20 px-3 py-1 rounded-full mb-2">
              <FileText className="w-3.5 h-3.5" />
              Curriculum Vitae
            </span>
            <h3 className="text-2xl font-bold">{PROFILE_DATA.fullName}</h3>
            <p className={`text-sm mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
              {PROFILE_DATA.profession} • {PROFILE_DATA.institution}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal CV"
            className={`p-2 rounded-xl border transition-colors ${
              isDark
                ? 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                : 'bg-slate-100 border-slate-200 text-slate-600 hover:text-slate-900'
            }`}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="py-5 space-y-4 text-sm">
          <p className={`leading-relaxed ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
            {PROFILE_DATA.about.intro}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div
              className={`p-3.5 rounded-2xl border ${
                isDark ? 'bg-slate-900/80 border-slate-800' : 'bg-slate-50 border-slate-200'
              }`}
            >
              <div className="text-xs font-mono text-blue-400">Pendidikan</div>
              <div className="font-semibold mt-1">{PROFILE_DATA.institution}</div>
              <div className="text-xs text-slate-400 mt-0.5">{PROFILE_DATA.studyProgram}</div>
            </div>
            <div
              className={`p-3.5 rounded-2xl border ${
                isDark ? 'bg-slate-900/80 border-slate-800' : 'bg-slate-50 border-slate-200'
              }`}
            >
              <div className="text-xs font-mono text-purple-400">Keahlian Teknis</div>
              <div className="font-semibold mt-1">HTML, CSS, JS, Java, Python, MySQL</div>
              <div className="text-xs text-slate-400 mt-0.5">{PROFILE_DATA.location}</div>
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-800/50 flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            onClick={onDownloadFile}
            className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white text-sm font-semibold shadow-lg shadow-blue-600/25 transition-all"
          >
            <Download className="w-4 h-4" />
            <span>Unduh File CV (.txt / Dokumen)</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className={`inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl border text-sm font-semibold transition-colors ${
              isDark
                ? 'bg-slate-900 hover:bg-slate-800 border-slate-700 text-slate-200'
                : 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-800'
            }`}
          >
            <Printer className="w-4 h-4" />
            <span>Cetak</span>
          </button>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// KOMPONEN UTAMA PORTFOLIO WEBSITE
// ============================================================================
export default function App() {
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

  // State Filter Proyek & Modal
  const [projectFilter, setProjectFilter] = useState('All');
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [cvModalOpen, setCvModalOpen] = useState(false);

  // State Form Kontak & Toast Notifikasi
  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const [formErrors, setFormErrors] = useState<FormErrors>({});
  const [toastMessage, setToastMessage] = useState<ToastMessage | null>(null);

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
    const currentFullText = PROFILE_DATA.rotatingRoles[roleIndex];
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
        setRoleIndex((prev) => (prev + 1) % PROFILE_DATA.rotatingRoles.length);
      }
    }, typingSpeed);

    return () => clearTimeout(timer);
  }, [displayedRole, isDeleting, roleIndex]);

  // 3. Scroll Spy untuk Navigasi Aktif & Tombol Back to Top
  useEffect(() => {
    const handleScroll = () => {
      setShowBackToTop(window.scrollY > 450);

      const scrollPos = window.scrollY + 180;
      for (const link of NAV_LINKS) {
        const el = document.getElementById(link.id);
        if (el) {
          const top = el.offsetTop;
          const height = el.offsetHeight;
          if (scrollPos >= top && scrollPos < top + height) {
            setActiveSection(link.id);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Helper Toast Notifikasi
  const triggerToast = (title: string, subtitle: string) => {
    setToastMessage({ title, subtitle });
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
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
      navigator.clipboard.writeText(PROFILE_DATA.email).catch(() => {});
    }
    triggerToast('Email berhasil disalin!', PROFILE_DATA.email);
  };

  // Unduh File CV Ringkas Secara Langsung
  const handleDownloadCvFile = () => {
    const cvContent = `CURRICULUM VITAE - RADJA MAULANA
============================================================
Nama        : ${PROFILE_DATA.fullName}
Profesi     : ${PROFILE_DATA.profession}
Institusi   : ${PROFILE_DATA.institution} - ${PROFILE_DATA.studyProgram}
Lokasi      : ${PROFILE_DATA.location}
Email       : ${PROFILE_DATA.email}
GitHub      : ${PROFILE_DATA.socials.github}
LinkedIn    : ${PROFILE_DATA.socials.linkedin}

RINGKASAN PROFIL
------------------------------------------------------------
${PROFILE_DATA.about.intro}

KEAHLIAN TEKNIS
------------------------------------------------------------
- Frontend   : HTML, CSS, JavaScript
- Programming: Java, Python
- Database   : MySQL

PENDIDIKAN
------------------------------------------------------------
- Politeknik Aceh — Program Studi Teknologi Informasi (2024 - Sekarang)

PROYEK UNGGULAN
------------------------------------------------------------
1. Sistem Informasi Akademik & Portal Mahasiswa (HTML, CSS, JS, MySQL)
2. Aplikasi Pengolahan Citra Digital Berbasis Python (Python, OpenCV)
3. Website Manajemen Perjalanan & Wisata Aceh (HTML, CSS, JS)
4. Aplikasi Kasir & Inventori Toko SmartPOS (Java, MySQL)
`;
    const blob = new Blob([cvContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'CV_Radja_Maulana_TI.txt';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setCvModalOpen(false);
    triggerToast('CV berhasil diunduh!', 'CV_Radja_Maulana_TI.txt');
  };

  // Validasi & Submit Form Kontak
  const handleContactSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const errors: FormErrors = {};
    if (!contactForm.name.trim()) errors.name = 'Nama wajib diisi';
    if (!contactForm.email.trim() || !contactForm.email.includes('@')) {
      errors.email = 'Masukkan alamat email yang valid';
    }
    if (!contactForm.subject.trim()) errors.subject = 'Subjek pesan wajib diisi';
    if (!contactForm.message.trim()) errors.message = 'Pesan tidak boleh kosong';

    setFormErrors(errors);
    if (Object.keys(errors).length > 0) return;

    triggerToast(
      'Pesan berhasil dikirim!',
      `Terima kasih ${contactForm.name}, saya akan segera membalas pesan Anda.`
    );
    setContactForm({ name: '', email: '', subject: '', message: '' });
  };

  // Filter Proyek
  const projectCategories = ['All', 'Web Development', 'Programming'];
  const visibleProjects =
    projectFilter === 'All'
      ? PROJECTS_DATA
      : PROJECTS_DATA.filter((item) => item.category === projectFilter);

  // ==========================================================================
  // TAMPILAN LOADING SCREEN AWAL YANG ELEGAN
  // ==========================================================================
  if (isLoading) {
    return (
      <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#06080F] text-white">
        <div className="relative flex items-center justify-center w-20 h-20 rounded-3xl bg-gradient-to-br from-blue-600 to-purple-600 p-[2px] shadow-2xl shadow-blue-600/30 mb-6 animate-pulse">
          <div className="w-full h-full rounded-[calc(1.5rem-2px)] bg-[#090D1C] flex items-center justify-center">
            <span className="text-2xl font-extrabold tracking-wider bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent font-mono">
              RM
            </span>
          </div>
        </div>
        <div className="text-sm font-mono text-slate-400 tracking-widest uppercase mb-3">
          Radja Maulana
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

      {/* ====================================================================
          1. NAVBAR (STICKY GLASSMORPHISM)
      ==================================================================== */}
      <header
        className={`sticky top-0 z-40 w-full border-b backdrop-blur-xl transition-colors duration-300 ${
          isDark
            ? 'bg-[#06080F]/80 border-slate-800/80'
            : 'bg-white/80 border-slate-200/80'
        }`}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-18 flex items-center justify-between">
          {/* Logo / Nama Radja Maulana */}
          <a
            href="#home"
            onClick={(e) => handleSmoothScroll(e, 'home')}
            className="flex items-center gap-2.5 group"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center text-white font-mono font-bold text-sm shadow-md shadow-blue-600/25 group-hover:scale-105 transition-transform">
              RM
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-base sm:text-lg tracking-tight leading-none">
                Radja <span className="text-blue-500">Maulana</span>
              </span>
              <span className="text-[10px] font-mono text-slate-400 hidden sm:inline">
                IT Portfolio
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
            {NAV_LINKS.map((link) => {
              const active = activeSection === link.id;
              return (
                <a
                  key={link.id}
                  href={link.href}
                  onClick={(e) => handleSmoothScroll(e, link.id)}
                  className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-200 ${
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

          {/* Kanan: Toggle Dark/Light Mode, Download CV, & Mobile Menu */}
          <div className="flex items-center gap-2.5">
            {/* Tombol Toggle Dark / Light Mode */}
            <button
              type="button"
              onClick={() => setIsDark(!isDark)}
              aria-label={isDark ? 'Aktifkan Light Mode' : 'Aktifkan Dark Mode'}
              title={isDark ? 'Beralih ke Light Mode' : 'Beralih ke Dark Mode'}
              className={`p-2.5 rounded-xl border transition-all ${
                isDark
                  ? 'bg-[#0D1224] border-slate-800 text-amber-400 hover:border-slate-700'
                  : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* Tombol Download CV */}
            <button
              type="button"
              onClick={() => setCvModalOpen(true)}
              className="hidden sm:inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white text-sm font-semibold shadow-lg shadow-blue-600/20 transition-all active:scale-[0.98]"
            >
              <Download className="w-4 h-4" />
              <span>Download CV</span>
            </button>

            {/* Hamburger Button Mobile */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle Menu"
              className={`lg:hidden p-2.5 rounded-xl border transition-colors ${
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
            {NAV_LINKS.map((link) => (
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
                <span>Download CV</span>
              </button>
            </div>
          </div>
        )}
      </header>

      <main className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* ====================================================================
            2. HERO SECTION
        ==================================================================== */}
        <section id="home" className="pt-14 pb-20 sm:pt-20 sm:pb-28 lg:py-28 scroll-mt-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            {/* Kolom Kiri: Headline, Animated Role & CTA */}
            <div className="lg:col-span-7 space-y-6">
              {/* Badge Lokasi & Status */}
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
                <span>{PROFILE_DATA.location}</span>
                <span className="opacity-40">•</span>
                <span className="font-mono text-xs text-blue-400">{PROFILE_DATA.status}</span>
              </div>

              {/* Headline Utama */}
              <div className="space-y-3">
                <p className="text-sm sm:text-base font-mono text-blue-400 tracking-wide">
                  Selamat Datang di Portofolio Saya
                </p>
                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.12]">
                  Hi, I&apos;m{' '}
                  <span className="bg-gradient-to-r from-blue-400 via-indigo-400 to-purple-500 bg-clip-text text-transparent">
                    {PROFILE_DATA.fullName}
                  </span>
                </h1>

                {/* Teks Animasi Typewriter */}
                <div className="flex items-center gap-2 text-xl sm:text-2xl lg:text-3xl font-bold pt-1">
                  <span className={isDark ? 'text-slate-300' : 'text-slate-700'}>
                    A Passionate
                  </span>
                  <span className="font-mono text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">
                    {displayedRole}
                    <span className="inline-block w-[2px] h-6 sm:h-7 bg-blue-400 ml-1 align-middle animate-pulse" />
                  </span>
                </div>
              </div>

              {/* Deskripsi Singkat */}
              <p
                className={`text-base sm:text-lg leading-relaxed max-w-2xl ${
                  isDark ? 'text-slate-400' : 'text-slate-600'
                }`}
              >
                {PROFILE_DATA.heroBio}
              </p>

              {/* Tombol CTA: Explore My Work & Contact Me */}
              <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
                <a
                  href="#projects"
                  onClick={(e) => handleSmoothScroll(e, 'projects')}
                  className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-semibold text-sm sm:text-base shadow-lg shadow-blue-600/25 transition-all hover:-translate-y-0.5"
                >
                  <span>Explore My Work</span>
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
                  <span>Contact Me</span>
                </a>
              </div>

              {/* Quick Social Links */}
              <div className="pt-3 flex items-center gap-4">
                <span className="text-xs font-mono uppercase tracking-wider text-slate-500">
                  Connect:
                </span>
                <div className="flex items-center gap-2.5">
                  {[
                    { icon: Github, href: PROFILE_DATA.socials.github, label: 'GitHub' },
                    { icon: Linkedin, href: PROFILE_DATA.socials.linkedin, label: 'LinkedIn' },
                    { icon: Instagram, href: PROFILE_DATA.socials.instagram, label: 'Instagram' }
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
              <DeveloperProfileCard isDark={isDark} />
            </div>
          </div>
        </section>

        {/* ====================================================================
            3. ABOUT ME SECTION
        ==================================================================== */}
        <section id="about" className="py-16 sm:py-24 scroll-mt-20">
          <RevealOnScroll>
            <div className="mb-10 sm:mb-12">
              <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-blue-400 mb-2">
                <User className="w-3.5 h-3.5" />
                <span>About Me</span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
                Mengenal Lebih Dekat
              </h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              {/* Kartu Narasi Perkenalan */}
              <InteractiveCard isDark={isDark} className="lg:col-span-8 p-6 sm:p-8 flex flex-col justify-between">
                <div className="space-y-4">
                  <h3 className="text-xl sm:text-2xl font-bold">
                    Mahasiswa Teknologi Informasi dengan Semangat Membangun Solusi Digital
                  </h3>
                  <p
                    className={`text-sm sm:text-base leading-relaxed ${
                      isDark ? 'text-slate-300' : 'text-slate-600'
                    }`}
                  >
                    {PROFILE_DATA.about.intro}
                  </p>
                  <p
                    className={`text-sm sm:text-base leading-relaxed ${
                      isDark ? 'text-slate-400' : 'text-slate-600'
                    }`}
                  >
                    {PROFILE_DATA.about.story}
                  </p>
                </div>

                {/* Highlight Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 mt-8 pt-6 border-t border-slate-800/50">
                  {PROFILE_DATA.about.highlights.map((item) => {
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

              {/* Kartu Perjalanan Belajar & Minat */}
              <InteractiveCard isDark={isDark} className="lg:col-span-4 p-6 sm:p-8 flex flex-col justify-between">
                <div>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-purple-500/10 border border-purple-500/20 text-purple-400 text-xs font-mono mb-4">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Minat &amp; Eksplorasi</span>
                  </div>
                  <h3 className="text-lg font-bold mb-4">Fokus Pengembangan</h3>
                  <ul className="space-y-3.5 text-sm">
                    {[
                      {
                        title: 'Modern Web Development',
                        desc: 'Membangun antarmuka responsif, cepat, dan ramah pengguna.'
                      },
                      {
                        title: 'Software Programming',
                        desc: 'Penerapan struktur data, OOP, dan algoritma yang bersih.'
                      },
                      {
                        title: 'Database & Image Processing',
                        desc: 'Pengelolaan data MySQL serta pengolahan citra dengan Python.'
                      }
                    ].map((focus) => (
                      <li
                        key={focus.title}
                        className={`p-3.5 rounded-xl border ${
                          isDark
                            ? 'bg-slate-900/60 border-slate-800/90'
                            : 'bg-slate-50 border-slate-200'
                        }`}
                      >
                        <div className="font-semibold text-blue-400">{focus.title}</div>
                        <p className={`text-xs mt-1 leading-relaxed ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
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

        {/* ====================================================================
            4. MY SKILLS SECTION
        ==================================================================== */}
        <section id="skills" className="py-16 sm:py-24 scroll-mt-20">
          <RevealOnScroll>
            <div className="mb-10 sm:mb-12">
              <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-purple-400 mb-2">
                <Code2 className="w-3.5 h-3.5" />
                <span>My Skills</span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
                Keahlian &amp; Teknologi
              </h2>
              <p className={`mt-2 max-w-2xl text-sm sm:text-base ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                Bahasa pemrograman, teknologi web, dan sistem manajemen basis data yang saya
                kuasai dan terapkan dalam berbagai proyek akademik maupun mandiri.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {SKILLS_DATA.map((skill, index) => {
                const SkillIcon = skill.icon;
                return (
                  <RevealOnScroll key={skill.name} delay={index * 70}>
                    <InteractiveCard isDark={isDark} className="p-6 h-full flex flex-col justify-between group">
                      <div>
                        <div className="flex items-center justify-between gap-3 mb-4">
                          <div className="flex items-center gap-3">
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
                          <span className="text-sm font-mono font-bold text-blue-400">
                            {skill.level}%
                          </span>
                        </div>

                        <p
                          className={`text-xs sm:text-sm leading-relaxed mb-5 ${
                            isDark ? 'text-slate-400' : 'text-slate-600'
                          }`}
                        >
                          {skill.description}
                        </p>
                      </div>

                      {/* Animated Progress Bar */}
                      <div>
                        <div
                          className={`w-full h-2 rounded-full overflow-hidden ${
                            isDark ? 'bg-slate-800' : 'bg-slate-200'
                          }`}
                        >
                          <div
                            className={`h-full rounded-full bg-gradient-to-r ${skill.accent} transition-all duration-1000`}
                            style={{ width: `${skill.level}%` }}
                          />
                        </div>
                      </div>
                    </InteractiveCard>
                  </RevealOnScroll>
                );
              })}
            </div>
          </RevealOnScroll>
        </section>

        {/* ====================================================================
            5. MY PROJECTS SECTION
        ==================================================================== */}
        <section id="projects" className="py-16 sm:py-24 scroll-mt-20">
          <RevealOnScroll>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 sm:mb-12">
              <div>
                <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-blue-400 mb-2">
                  <FolderGit2 className="w-3.5 h-3.5" />
                  <span>My Projects</span>
                </div>
                <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
                  Proyek Pilihan
                </h2>
                <p className={`mt-2 max-w-xl text-sm sm:text-base ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                  Kumpulan karya pengembangan aplikasi web dan pemrograman yang dirancang untuk
                  menyelesaikan kebutuhan nyata.
                </p>
              </div>

              {/* Filter Kategori Proyek */}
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
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Grid Card Proyek */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {visibleProjects.map((project, idx) => {
                const PreviewIcon = project.previewStyle.icon;
                return (
                  <RevealOnScroll key={project.id} delay={idx * 80}>
                    <InteractiveCard isDark={isDark} className="group h-full flex flex-col justify-between">
                      <div>
                        {/* Gambar / Visual Preview Modern */}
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

                          {/* Mockup Center Icon */}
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

                        {/* Deskripsi & Badge Teknologi */}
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

                      {/* Footer Card: Tombol View Project */}
                      <div className="px-6 pb-6 pt-2 flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => setSelectedProject(project)}
                          className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-sm font-semibold shadow-md shadow-blue-600/20 transition-all"
                        >
                          <span>View Project</span>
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

        {/* ====================================================================
            6. EDUCATION SECTION
        ==================================================================== */}
        <section id="education" className="py-16 sm:py-24 scroll-mt-20">
          <RevealOnScroll>
            <div className="mb-10 sm:mb-12">
              <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-purple-400 mb-2">
                <GraduationCap className="w-3.5 h-3.5" />
                <span>Education</span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
                Riwayat Pendidikan
              </h2>
              <p className={`mt-2 max-w-2xl text-sm sm:text-base ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                Latar belakang akademik dan fokus pembelajaran di bidang Teknologi Informasi.
              </p>
            </div>

            <div className="relative pl-6 sm:pl-8 border-l-2 border-blue-500/30 space-y-8">
              {EDUCATION_DATA.map((edu, idx) => (
                <div key={idx} className="relative">
                  {/* Timeline Dot */}
                  <div className="absolute -left-[33px] sm:-left-[41px] top-6 w-4 h-4 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 ring-4 ring-[#06080F]" />

                  <InteractiveCard isDark={isDark} className="p-6 sm:p-8">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                      <div className="inline-flex items-center gap-2 text-xs font-mono text-blue-400 bg-blue-500/10 border border-blue-500/20 px-3 py-1 rounded-full self-start">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>{edu.period}</span>
                      </div>
                      <span
                        className={`inline-flex items-center gap-1.5 text-xs font-mono px-3 py-1 rounded-full self-start ${
                          idx === 0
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
                      {edu.degree} • <span className="text-slate-400 font-normal">{edu.location}</span>
                    </div>

                    <p
                      className={`text-sm sm:text-base leading-relaxed mt-3 ${
                        isDark ? 'text-slate-400' : 'text-slate-600'
                      }`}
                    >
                      {edu.description}
                    </p>

                    <div className="flex flex-wrap gap-2 mt-5 pt-4 border-t border-slate-800/50">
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
                  </InteractiveCard>
                </div>
              ))}
            </div>
          </RevealOnScroll>
        </section>

        {/* ====================================================================
            7. CONTACT SECTION
        ==================================================================== */}
        <section id="contact" className="py-16 sm:py-24 scroll-mt-20">
          <RevealOnScroll>
            <div className="mb-10 sm:mb-12">
              <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-blue-400 mb-2">
                <Mail className="w-3.5 h-3.5" />
                <span>Contact</span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
                Mari Terhubung &amp; Berkolaborasi
              </h2>
              <p className={`mt-2 max-w-2xl text-sm sm:text-base ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                Punya pertanyaan, ide proyek pengembangan web, atau peluang kolaborasi? Jangan ragu
                untuk mengirim pesan melalui formulir di bawah ini.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Kartu Informasi Kontak & Sosial Media */}
              <div className="lg:col-span-5 space-y-5">
                <InteractiveCard isDark={isDark} className="p-6 sm:p-8 space-y-6">
                  <div>
                    <h3 className="text-xl font-bold">Informasi Kontak</h3>
                    <p className={`text-sm mt-1.5 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                      Anda juga dapat menghubungi saya langsung melalui email atau media sosial
                      berikut:
                    </p>
                  </div>

                  {/* Email Box + Copy Button */}
                  <div
                    className={`p-4 rounded-2xl border flex items-center justify-between gap-3 ${
                      isDark
                        ? 'bg-slate-900/80 border-slate-800'
                        : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-mono text-blue-400">Email Resmi</div>
                      <div className="text-sm font-semibold truncate mt-0.5">
                        {PROFILE_DATA.email}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      title="Salin email"
                      className="shrink-0 inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition-colors"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      <span>Salin</span>
                    </button>
                  </div>

                  {/* Lokasi */}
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
                      <div className="text-xs font-mono text-slate-400">Domisili</div>
                      <div className="text-sm font-semibold">{PROFILE_DATA.location}</div>
                    </div>
                  </div>

                  {/* Tautan Sosial Media */}
                  <div className="pt-2">
                    <div className="text-xs font-mono uppercase tracking-wider text-slate-400 mb-3">
                      Media Sosial
                    </div>
                    <div className="grid grid-cols-3 gap-3">
                      {[
                        {
                          name: 'Instagram',
                          icon: Instagram,
                          href: PROFILE_DATA.socials.instagram,
                          color: 'hover:text-pink-400 hover:border-pink-500/40'
                        },
                        {
                          name: 'GitHub',
                          icon: Github,
                          href: PROFILE_DATA.socials.github,
                          color: 'hover:text-blue-400 hover:border-blue-500/40'
                        },
                        {
                          name: 'LinkedIn',
                          icon: Linkedin,
                          href: PROFILE_DATA.socials.linkedin,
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

              {/* Form Kontak Interaktif */}
              <InteractiveCard isDark={isDark} className="lg:col-span-7 p-6 sm:p-8">
                <form onSubmit={handleContactSubmit} noValidate className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label htmlFor="name" className="block text-xs font-mono uppercase tracking-wider mb-2">
                        Nama Lengkap
                      </label>
                      <input
                        id="name"
                        type="text"
                        placeholder="Masukkan nama Anda"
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
                      <label htmlFor="email" className="block text-xs font-mono uppercase tracking-wider mb-2">
                        Alamat Email
                      </label>
                      <input
                        id="email"
                        type="email"
                        placeholder="nama@email.com"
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
                    <label htmlFor="subject" className="block text-xs font-mono uppercase tracking-wider mb-2">
                      Subjek
                    </label>
                    <input
                      id="subject"
                      type="text"
                      placeholder="Contoh: Kolaborasi Proyek Web / Diskusi Teknologi"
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
                    <label htmlFor="message" className="block text-xs font-mono uppercase tracking-wider mb-2">
                      Pesan
                    </label>
                    <textarea
                      id="message"
                      rows={4}
                      placeholder="Tuliskan detail pesan atau kebutuhan Anda di sini..."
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
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-semibold text-sm shadow-lg shadow-blue-600/25 transition-all active:scale-[0.98]"
                  >
                    <Send className="w-4 h-4" />
                    <span>Kirim Pesan</span>
                  </button>
                </form>
              </InteractiveCard>
            </div>
          </RevealOnScroll>
        </section>
      </main>

      {/* ====================================================================
          8. FOOTER & BACK TO TOP
      ==================================================================== */}
      <footer
        className={`relative z-10 border-t transition-colors ${
          isDark ? 'bg-[#06080F] border-slate-800/80' : 'bg-white border-slate-200'
        }`}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center text-white font-mono font-bold text-xs">
              RM
            </div>
            <p className={`text-xs sm:text-sm ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
              © 2026 Radja Maulana. All Rights Reserved.
            </p>
          </div>

          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl border text-xs sm:text-sm font-medium transition-all hover:-translate-y-0.5 ${
              isDark
                ? 'bg-[#0D1224] hover:bg-slate-800 border-slate-800 text-slate-300'
                : 'bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-700'
            }`}
          >
            <span>Back to Top</span>
            <ArrowUp className="w-4 h-4 text-blue-400" />
          </button>
        </div>
      </footer>

      {/* Floating Back to Top Button (Muncul saat di-scroll ke bawah) */}
      {showBackToTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Kembali ke atas"
          className="fixed bottom-6 left-6 z-40 p-3 rounded-2xl bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-xl shadow-blue-600/30 hover:scale-105 transition-transform"
        >
          <ArrowUp className="w-5 h-5" />
        </button>
      )}

      {/* Toast Notification */}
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

      {/* Modal Detail Proyek */}
      <ProjectDetailModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
        isDark={isDark}
      />

      {/* Modal Preview & Unduh CV */}
      <CvModal
        isOpen={cvModalOpen}
        onClose={() => setCvModalOpen(false)}
        isDark={isDark}
        onDownloadFile={handleDownloadCvFile}
      />
    </div>
  );
}
