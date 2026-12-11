import {
  DEFAULT_PORTFOLIO_DATA,
  type EducationItem,
  type EducationLevel,
  type PortfolioData,
  type ProfileData,
  type ProjectItem,
  type SkillItem
} from './portfolioStore';

export type Language = 'id' | 'en';

const LANG_STORAGE_KEY = 'radja_portfolio_lang';

export function loadLanguage(): Language {
  try {
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'id' || saved === 'en') {
      return saved;
    }
  } catch {
    // Ignore storage errors
  }
  return 'id';
}

export function saveLanguage(lang: Language): void {
  try {
    localStorage.setItem(LANG_STORAGE_KEY, lang);
  } catch {
    // Ignore storage errors
  }
}

export const EDUCATION_LEVEL_LABELS: Record<Language, Record<EducationLevel, string>> = {
  id: {
    SD: 'SD',
    SMP: 'SMP',
    'SMA / SMK': 'SMA / SMK',
    'Perguruan Tinggi': 'Perguruan Tinggi'
  },
  en: {
    SD: 'Elementary School (SD)',
    SMP: 'Junior High School (SMP)',
    'SMA / SMK': 'High School (SMA / SMK)',
    'Perguruan Tinggi': 'University'
  }
};

export function translateEducationStatus(status: string, lang: Language): string {
  if (lang === 'id') return status;
  const normalized = status.trim().toLowerCase();
  if (normalized === 'mahasiswa aktif') return 'Active Student';
  if (normalized === 'lulus') return 'Graduated';
  if (normalized === 'aktif') return 'Active';
  return status;
}

const EN_PROFILE_DEFAULTS = {
  profession: 'Information Technology Student',
  studyProgram: 'Information Technology Study Program',
  status: 'Open to Opportunities',
  heroBio:
    'Information Technology student at Politeknik Aceh passionate about designing modern websites, building efficient software, and exploring creative tech solutions.',
  aboutIntro:
    'Hello! I am Radja Maulana, an Information Technology student at Politeknik Aceh based in Banda Aceh, Indonesia. I have a strong passion for web development, software engineering, and logic-driven problem solving.',
  aboutStory:
    'My learning journey began with curiosity about how websites and software applications work behind the scenes. Over time, I have deepened my skills in modern web interfaces using HTML, CSS, and JavaScript, while strengthening my foundation in object-oriented programming and data management using Java, Python, and MySQL.',
  focusArea: 'Web Dev & Programming'
};

const EN_SKILLS_BY_ID: Record<string, { category: string; description: string }> = {
  html: {
    category: 'Frontend',
    description: 'Modern semantic web structure, accessibility (ARIA), and page SEO optimization.'
  },
  css: {
    category: 'Frontend',
    description: 'Responsive Flexbox & Grid layouts, smooth animations, and utility-based modern styling.'
  },
  javascript: {
    category: 'Frontend & Logic',
    description: 'Interactive DOM manipulation, ES6+, asynchronous fetch API, and modular architecture.'
  },
  java: {
    category: 'Programming',
    description: 'Object-Oriented Programming (OOP), data structures, and integrated desktop applications.'
  },
  python: {
    category: 'Programming & AI',
    description: 'Script automation, algorithm analysis, and OpenCV-based digital image processing.'
  },
  mysql: {
    category: 'Database',
    description: 'Relational schema design (ERD), table normalization, and SQL query optimization.'
  }
};

const EN_PROJECTS_BY_ID: Record<
  string,
  {
    title: string;
    shortDesc: string;
    fullDesc: string;
    features: string[];
    tagLabel: string;
  }
> = {
  'portal-akademik': {
    title: 'Academic Information System & Student Portal',
    shortDesc:
      'An integrated web platform for managing class schedules, study plans (KRS), grade transcripts, and campus announcements in real time.',
    fullDesc:
      'A responsive web application designed to help students and lecturers easily access academic information. Equipped with role-based authentication, structured course management in MySQL, and a clean dashboard interface.',
    features: [
      'Summary dashboard for GPA, completed credits, and weekly class schedule',
      'Interactive study plan (KRS) registration with automatic prerequisite validation',
      'Structured relational database management using MySQL'
    ],
    tagLabel: 'Web Portal • Full-Stack'
  },
  'digital-image-vision': {
    title: 'Python-Based Digital Image Processing App',
    shortDesc:
      'Digital image analysis software for edge detection, histogram contrast enhancement, object segmentation, and morphological filters.',
    fullDesc:
      'Built with Python to interactively explore digital image processing algorithms. Users can upload images, apply grayscale conversion, Canny & Sobel edge detection, and visually compare before-and-after results.',
    features: [
      'Automatic edge detection using Canny, Sobel, and Laplacian operators',
      'Image enhancement via Histogram Equalization & Gaussian Blur',
      'Side-by-side comparison of original and processed images'
    ],
    tagLabel: 'Computer Vision • Python'
  },
  'explore-aceh-trip': {
    title: 'Aceh Travel & Tourism Management Website',
    shortDesc:
      'An interactive digital travel guide to explore top destinations in Banda Aceh and surrounding areas complete with an itinerary planner.',
    fullDesc:
      'A modern website combining a catalog of cultural, culinary, and marine destinations in Aceh with a daily trip itinerary planner and budget estimator for travelers.',
    features: [
      'Aceh destination catalog with category filters and quick search',
      'Interactive daily travel itinerary builder',
      'Optimal responsive layout for both mobile and desktop devices'
    ],
    tagLabel: 'Travel Web App • UI/UX'
  },
  'smart-pos-java': {
    title: 'Store Cashier & Inventory Application (SmartPOS)',
    shortDesc:
      'A Java OOP Point of Sale (POS) and inventory management system connected directly to a MySQL database.',
    fullDesc:
      'A Java desktop application designed to help SMEs record daily sales transactions, monitor product stock availability automatically, and print financial summary reports.',
    features: [
      'Fast cashier transaction recording with automatic discount and change calculation',
      'Low-stock early alerts and incoming/outgoing inventory history',
      'Persistent database connection using Java JDBC and MySQL'
    ],
    tagLabel: 'Desktop System • Java & SQL'
  }
};

const EN_EDUCATION_BY_ID: Record<
  string,
  {
    period: string;
    institution: string;
    degree: string;
    status: string;
    description: string;
    courses: string[];
  }
> = {
  'politeknik-aceh': {
    period: '2024 — Present',
    institution: 'Politeknik Aceh',
    degree: 'Information Technology Study Program',
    status: 'Active Student',
    description:
      'Pursuing vocational higher education in Information Technology focusing on software engineering, modern web programming, database design, data structures, and digital image processing.',
    courses: [
      'Web Programming',
      'Object-Oriented Programming (Java)',
      'Database Systems (MySQL)',
      'Algorithms & Data Structures',
      'Digital Image Processing'
    ]
  },
  'sma-smk': {
    period: '2021 — 2024',
    institution: 'Senior / Vocational High School in Banda Aceh',
    degree: 'Science & Technology Track',
    status: 'Graduated',
    description:
      'Built strong mathematical logic foundations, computer networking basics, and started learning web page creation and structured programming.',
    courses: ['Basic Logic & Algorithms', 'HTML & CSS Fundamentals', 'Computational Mathematics']
  },
  smp: {
    period: '2018 — 2021',
    institution: 'Public Junior High School in Banda Aceh',
    degree: 'Junior High School Education',
    status: 'Graduated',
    description:
      'Completed junior high school with early interests in computer technology, mathematics, and science extracurriculars.',
    courses: ['Information & Communication Tech', 'Mathematics', 'Natural Sciences']
  },
  sd: {
    period: '2012 — 2018',
    institution: 'Public Elementary School in Banda Aceh',
    degree: 'Elementary School Education',
    status: 'Graduated',
    description:
      'Completed primary education building foundations in literacy, numeracy, study discipline, and curiosity toward technology.',
    courses: ['Basic Mathematics', 'Indonesian Language', 'Elementary Science']
  }
};

/**
 * Translates default (unedited) portfolio entries to English when lang === 'en',
 * while preserving any custom edits the user saved via the Admin panel.
 */
export function localizePortfolioData(data: PortfolioData, lang: Language): PortfolioData {
  if (lang === 'id') return data;

  const defProfile = DEFAULT_PORTFOLIO_DATA.profile;
  const localizedProfile: ProfileData = {
    ...data.profile,
    profession:
      data.profile.profession === defProfile.profession
        ? EN_PROFILE_DEFAULTS.profession
        : data.profile.profession,
    studyProgram:
      data.profile.studyProgram === defProfile.studyProgram
        ? EN_PROFILE_DEFAULTS.studyProgram
        : data.profile.studyProgram,
    status:
      data.profile.status === defProfile.status
        ? EN_PROFILE_DEFAULTS.status
        : data.profile.status,
    heroBio:
      data.profile.heroBio === defProfile.heroBio
        ? EN_PROFILE_DEFAULTS.heroBio
        : data.profile.heroBio,
    aboutIntro:
      data.profile.aboutIntro === defProfile.aboutIntro
        ? EN_PROFILE_DEFAULTS.aboutIntro
        : data.profile.aboutIntro,
    aboutStory:
      data.profile.aboutStory === defProfile.aboutStory
        ? EN_PROFILE_DEFAULTS.aboutStory
        : data.profile.aboutStory,
    focusArea:
      data.profile.focusArea === defProfile.focusArea
        ? EN_PROFILE_DEFAULTS.focusArea
        : data.profile.focusArea
  };

  const localizedSkills: SkillItem[] = data.skills.map((skill) => {
    const defSkill = DEFAULT_PORTFOLIO_DATA.skills.find((d) => d.id === skill.id);
    const enSkill = EN_SKILLS_BY_ID[skill.id];
    if (!defSkill || !enSkill) return skill;
    return {
      ...skill,
      category: skill.category === defSkill.category ? enSkill.category : skill.category,
      description:
        skill.description === defSkill.description ? enSkill.description : skill.description
    };
  });

  const localizedProjects: ProjectItem[] = data.projects.map((proj) => {
    const defProj = DEFAULT_PORTFOLIO_DATA.projects.find((d) => d.id === proj.id);
    const enProj = EN_PROJECTS_BY_ID[proj.id];
    if (!defProj || !enProj) return proj;
    const featuresMatch =
      proj.features.length === defProj.features.length &&
      proj.features.every((f, i) => f === defProj.features[i]);
    return {
      ...proj,
      title: proj.title === defProj.title ? enProj.title : proj.title,
      shortDesc: proj.shortDesc === defProj.shortDesc ? enProj.shortDesc : proj.shortDesc,
      fullDesc: proj.fullDesc === defProj.fullDesc ? enProj.fullDesc : proj.fullDesc,
      features: featuresMatch ? enProj.features : proj.features,
      previewStyle: {
        ...proj.previewStyle,
        tagLabel:
          proj.previewStyle.tagLabel === defProj.previewStyle.tagLabel
            ? enProj.tagLabel
            : proj.previewStyle.tagLabel
      }
    };
  });

  const localizedEducation: EducationItem[] = data.education.map((edu) => {
    const defEdu = DEFAULT_PORTFOLIO_DATA.education.find((d) => d.id === edu.id);
    const enEdu = EN_EDUCATION_BY_ID[edu.id];
    if (!defEdu || !enEdu) {
      return {
        ...edu,
        status: translateEducationStatus(edu.status, 'en'),
        period: edu.period.replace('Sekarang', 'Present')
      };
    }
    const coursesMatch =
      edu.courses.length === defEdu.courses.length &&
      edu.courses.every((c, i) => c === defEdu.courses[i]);
    return {
      ...edu,
      period: edu.period === defEdu.period ? enEdu.period : edu.period.replace('Sekarang', 'Present'),
      institution: edu.institution === defEdu.institution ? enEdu.institution : edu.institution,
      degree: edu.degree === defEdu.degree ? enEdu.degree : edu.degree,
      status:
        edu.status === defEdu.status
          ? enEdu.status
          : translateEducationStatus(edu.status, 'en'),
      description: edu.description === defEdu.description ? enEdu.description : edu.description,
      courses: coursesMatch ? enEdu.courses : edu.courses
    };
  });

  return {
    profile: localizedProfile,
    skills: localizedSkills,
    projects: localizedProjects,
    education: localizedEducation
  };
}

export const UI_TEXT = {
  id: {
    nav: {
      home: 'Beranda',
      about: 'Tentang',
      skills: 'Keahlian',
      projects: 'Proyek',
      education: 'Pendidikan',
      certificates: 'Sertifikat',
      contact: 'Kontak',
      portfolioSubtitle: 'Portofolio IT',
      downloadCv: 'Unduh CV',
      toggleMenu: 'Buka Menu',
      switchToLight: 'Beralih ke Light Mode',
      switchToDark: 'Beralih ke Dark Mode',
      switchLanguage: 'Ubah Bahasa (ID / EN)'
    },
    hero: {
      welcome: 'Selamat Datang di Portofolio Saya',
      greeting: 'Halo, Saya',
      rolePrefix: 'Seorang',
      exploreWork: 'Lihat Proyek',
      contactMe: 'Hubungi Saya',
      connect: 'Terhubung:',
      cardStudentBadge: 'Mahasiswa IT • 2026',
      cardActive: 'Aktif',
      photoAlt: 'Foto Profil',
      illustrationAlt: 'Ilustrasi Profil',
      badgeWebDev: 'Web Development',
      badgeProgramming: 'Programming'
    },
    about: {
      eyebrow: 'Tentang Saya',
      heading: 'Mengenal Lebih Dekat',
      cardHeadlineSuffix: 'dengan Semangat Membangun Solusi Digital',
      locationLabel: 'Lokasi',
      institutionLabel: 'Institusi',
      focusLabel: 'Fokus Utama',
      focusBadge: 'Minat & Eksplorasi',
      focusTitle: 'Fokus Pengembangan',
      focusItems: [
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
      ]
    },
    skills: {
      eyebrow: 'Keahlian',
      heading: 'Keahlian & Teknologi',
      subtitle:
        'Bahasa pemrograman, teknologi web, dan sistem manajemen basis data yang saya kuasai dan terapkan dalam berbagai proyek akademik maupun mandiri.'
    },
    projects: {
      eyebrow: 'Proyek Saya',
      heading: 'Proyek Pilihan',
      subtitle:
        'Kumpulan karya pengembangan aplikasi web dan pemrograman yang dirancang untuk menyelesaikan kebutuhan nyata.',
      filterAll: 'Semua',
      viewProject: 'Lihat Proyek',
      modalCloseAria: 'Tutup detail proyek',
      modalDescription: 'Deskripsi Proyek',
      modalFeatures: 'Fitur & Implementasi Utama',
      modalTech: 'Teknologi yang Digunakan',
      modalDemo: 'Live Preview / Demo',
      modalRepo: 'Source Code GitHub'
    },
    education: {
      eyebrow: 'Pendidikan',
      heading: 'Riwayat Pendidikan',
      subtitle: 'Perjalanan pendidikan dari sekolah dasar hingga perguruan tinggi di bidang Teknologi Informasi.'
    },
    certificates: {
      eyebrow: 'Sertifikat & Lisensi',
      heading: 'Sertifikat & Pencapaian',
      subtitle:
        'Bukti kompetensi, pelatihan profesional, dan sertifikasi yang telah diselesaikan.',
      filterAll: 'Semua',
      viewBtn: 'Lihat Sertifikat',
      verifyBtn: 'Verifikasi Kredensial',
      credentialLabel: 'ID Kredensial',
      noImageLabel: 'Sertifikat Resmi',
      emptyTitle: 'Belum Ada Sertifikat yang Diunggah',
      emptyDesc:
        'Sertifikat pelatihan atau penghargaan yang ditambahkan melalui panel admin akan tampil di sini.',
      modalCloseAria: 'Tutup pratinjau sertifikat'
    },
    contact: {
      eyebrow: 'Kontak',
      heading: 'Mari Terhubung & Berkolaborasi',
      subtitle:
        'Punya pertanyaan, ide proyek pengembangan web, atau peluang kolaborasi? Jangan ragu untuk mengirim pesan melalui formulir di bawah ini.',
      infoTitle: 'Informasi Kontak',
      infoDesc: 'Anda juga dapat menghubungi saya langsung melalui email atau media sosial berikut:',
      officialEmail: 'Email Resmi',
      copyBtn: 'Salin',
      copyTitle: 'Salin email',
      domicile: 'Domisili',
      socials: 'Media Sosial',
      formName: 'Nama Lengkap',
      formNamePlaceholder: 'Masukkan nama Anda',
      formNameErr: 'Nama wajib diisi',
      formEmail: 'Alamat Email',
      formEmailPlaceholder: 'nama@email.com',
      formEmailErr: 'Masukkan alamat email yang valid',
      formSubject: 'Subjek',
      formSubjectPlaceholder: 'Contoh: Kolaborasi Proyek Web / Diskusi Teknologi',
      formSubjectErr: 'Subjek pesan wajib diisi',
      formMessage: 'Pesan',
      formMessagePlaceholder: 'Tuliskan detail pesan atau kebutuhan Anda di sini...',
      formMessageErr: 'Pesan tidak boleh kosong',
      submitBtn: 'Kirim Pesan'
    },
    cvModal: {
      badge: 'Curriculum Vitae',
      modalTitle: 'Preview & Unduh CV',
      closeAria: 'Tutup modal CV',
      templateLabel: 'Pilih Template',
      accentLabel: 'Warna Aksen',
      formatLabel: 'Format Unduhan',
      templates: {
        modernSidebar: 'Modern Sidebar',
        minimalistAts: 'Minimalis ATS',
        cobaltHeader: 'Eksekutif Header'
      },
      accents: {
        cobalt: 'Biru Kobalt',
        emerald: 'Hijau Emerald',
        slate: 'Abu Elegan'
      },
      formats: {
        pdf: 'PDF (Rekomendasi)',
        txt: 'TXT (Teks Polos)'
      },
      educationLabel: 'Pendidikan',
      skillsLabel: 'Keahlian Teknis',
      contactLabel: 'Kontak',
      linksLabel: 'Tautan',
      focusLabel: 'Fokus Keahlian',
      downloadPdfBtn: 'Unduh PDF',
      downloadTxtBtn: 'Unduh TXT',
      generatingPdf: 'Membuat PDF...',
      printBtn: 'Cetak',
      docTitle: 'CURRICULUM VITAE',
      docName: 'Nama',
      docProfession: 'Profesi',
      docInstitution: 'Institusi',
      docLocation: 'Lokasi',
      docEmail: 'Email',
      docProfileSummary: 'RINGKASAN PROFIL',
      docSkills: 'KEAHLIAN TEKNIS',
      docEducation: 'RIWAYAT PENDIDIKAN',
      docProjects: 'PROYEK UNGGULAN',
      docEducationFallback: 'Pendidikan'
    },
    footer: {
      rights: 'Hak Cipta Dilindungi.',
      backToTop: 'Kembali ke Atas',
      backToTopAria: 'Kembali ke atas'
    },
    toast: {
      emailCopiedTitle: 'Email berhasil disalin!',
      cvDownloadedTitle: 'CV berhasil diunduh!',
      contactSentTitle: 'Pesan berhasil dikirim!',
      contactSentSubtitle: (name: string) =>
        `Terima kasih ${name}, pesan Anda telah masuk ke kotak masuk admin.`,
      contactFailTitle: 'Gagal mengirim pesan',
      contactFailSubtitle: 'Periksa koneksi internet Anda lalu coba kirim ulang.',
      savedDefault: 'Tersimpan ke Cloud!',
      savedSubtitle: 'Perubahan otomatis tampil di HP & semua perangkat.',
      savedTempTitle: 'Gagal menyimpan ke Cloud',
      savedTempSubtitle: 'Periksa koneksi atau izin akun admin Anda.',
      resetTitle: 'Data Cloud dikembalikan ke default',
      resetSubtitle: 'Seluruh konten di semua perangkat telah direset.',
      langChangedTitle: 'Bahasa diubah ke Indonesia',
      langChangedSubtitle: 'Seluruh tampilan kini menggunakan Bahasa Indonesia.',
      authSignedInTitle: 'Berhasil masuk sebagai Admin',
      authSignedOutTitle: 'Anda telah keluar dari Admin',
      authErrorTitle: 'Gagal masuk dengan Google',
      authErrorSubtitle: 'Pastikan popup login tidak diblokir browser.',
      syncLocalDoneTitle: 'Data lokal berhasil disinkronkan ke Cloud!',
      syncLocalDoneSubtitle: 'Sekarang buka link portofolio di HP untuk melihat pembaruan.'
    },
    admin: {
      backToSite: 'Kembali ke Website',
      title: 'Panel Admin Portofolio',
      subtitle: 'Kelola Profil, Foto, Keahlian, Proyek & Pendidikan',
      themeAria: 'Ubah tema',
      resetBtn: 'Reset Default',
      confirmResetBtn: 'Ya, Reset',
      cancelBtn: 'Batal',
      cloudSynced: 'Cloud Sync Aktif',
      cloudNotSyncedYet: 'Belum Ada Data Cloud',
      signOutBtn: 'Keluar',
      savingLabel: 'Menyimpan ke Cloud...',
      auth: {
        badge: 'Akses Admin Terlindungi',
        title: 'Masuk ke Panel Admin',
        subtitle:
          'Silakan login dengan akun Google pemilik agar setiap perubahan langsung tersinkronisasi ke Cloud dan muncul di HP maupun perangkat lain.',
        googleBtn: 'Masuk dengan Google',
        checking: 'Memeriksa sesi admin...',
        unauthorizedTitle: 'Akun Tidak Memiliki Izin Admin',
        unauthorizedDesc:
          'Email yang Anda gunakan saat ini belum terdaftar sebagai admin portofolio. Silakan keluar dan masuk menggunakan akun Google pemilik.',
        switchAccountBtn: 'Ganti Akun Google',
        localBannerTitle: 'Data Perubahan Lokal Ditemukan di Browser Ini',
        localBannerDesc:
          'Anda sebelumnya sudah mengubah data atau foto secara lokal di browser ini, namun belum tersimpan di Cloud sehingga belum muncul di HP. Klik tombol di samping untuk menyinkronkannya ke Cloud sekarang.',
        syncLocalBtn: 'Sinkronkan ke Cloud Sekarang',
        stepOneBadge: 'Langkah 1 dari 2 · Username & Password',
        setupTitle: 'Atur Akun Admin Pertama',
        setupSubtitle:
          'Belum ada username dan password admin yang tersimpan. Buat username dan password Anda sekarang untuk mengunci halaman admin.',
        loginTitle: 'Login Halaman Admin',
        loginSubtitle:
          'Masukkan username dan password admin untuk membuka akses panel pengelolaan website.',
        usernameLabel: 'Username Admin',
        usernamePlaceholder: 'Contoh: radjamaulana',
        passwordLabel: 'Password',
        passwordPlaceholder: 'Minimal 6 karakter',
        confirmPasswordLabel: 'Konfirmasi Password',
        confirmPasswordPlaceholder: 'Ulangi password yang sama',
        setupSubmitBtn: 'Simpan & Masuk ke Admin',
        loginSubmitBtn: 'Masuk ke Admin',
        showPassAria: 'Tampilkan password',
        hidePassAria: 'Sembunyikan password',
        setupUsernameErr: 'Username minimal 3 karakter (huruf, angka, titik, garis bawah, atau strip).',
        setupPasswordErr: 'Password minimal 6 karakter.',
        setupMismatchErr: 'Konfirmasi password tidak cocok.',
        loginFailedTitle: 'Login Gagal',
        stepTwoBadge: 'Langkah 2 dari 2 · Sinkronisasi Cloud',
        stepTwoTitle: 'Verifikasi Akun Google Pemilik',
        stepTwoSubtitle:
          'Username & password terverifikasi. Selanjutnya hubungkan akun Google pemilik agar data dapat tersimpan aman ke Cloud dan tampil di HP.',
        lockGateBtn: 'Kunci & Keluar Sesi Username',
        securityCardTitle: 'Keamanan Akun Admin (Username & Password)',
        securityCardDesc:
          'Ubah username dan password yang digunakan saat membuka halaman /admin.',
        managedByEnvNote:
          'Username dan password admin saat ini dikelola melalui pengaturan Secrets/Environment server.',
        currentUserLabel: 'Username aktif saat ini',
        currentPasswordLabel: 'Password Saat Ini',
        newUsernameLabel: 'Username Baru',
        newPasswordLabel: 'Password Baru',
        confirmNewPasswordLabel: 'Konfirmasi Password Baru',
        changeCredentialsBtn: 'Perbarui Username & Password',
        credentialsUpdatedTitle: 'Username & password berhasil diperbarui!',
        forgotCredsLink: 'Lupa Username / Password?',
        backToLoginBtn: 'Kembali ke Login',
        recoveryBadge: 'Pemulihan Akun Pemilik',
        recoveryTitle: 'Reset / Buka Akses Admin',
        recoveryEnvDesc:
          'Username & password saat ini dikelola melalui pengaturan Secrets server (ADMIN_USERNAME & ADMIN_PASSWORD). Verifikasi akun Google pemilik untuk langsung membuka panel admin, lalu Anda dapat memperbarui password melalui menu Secrets.',
        recoveryFileDesc:
          'Buat username & password baru lalu verifikasi dengan akun Google pemilik untuk mereset akses halaman admin.',
        recoveryEnvSubmitBtn: 'Verifikasi & Masuk via Google Pemilik',
        recoveryFileSubmitBtn: 'Verifikasi Google & Simpan Password Baru',
        recoverySuccessTitle: 'Akses admin berhasil dipulihkan!',
        recoveryPasswordUpdatedSubtitle: 'Username & password baru telah disimpan.',
        recoveryEnvSubtitle: 'Masuk melalui verifikasi akun Google pemilik.',
        resetViaGoogleBtn: 'Lupa password lama? Reset via Google'
      },
      tabs: {
        profile: 'Profil & Foto',
        skills: 'Keahlian',
        projects: 'Proyek',
        education: 'Pendidikan',
        certificates: 'Sertifikat',
        inbox: 'Pesan Masuk'
      },
      profile: {
        photoTitle: 'Foto Profil Hero',
        photoDesc:
          'Foto dikompresi otomatis dan disimpan ke Cloud agar langsung muncul di HP maupun komputer lain.',
        noPhoto: 'Belum ada foto diunggah (menampilkan avatar SVG bawaan)',
        changePhoto: 'Ganti Foto',
        addPhoto: 'Tambah Foto',
        removePhoto: 'Hapus',
        formTitle: 'Edit Informasi Profil & Kontak',
        fullName: 'Nama Lengkap',
        monogram: 'Monogram (2 Huruf)',
        profession: 'Profesi / Peran',
        status: 'Status Ketersediaan',
        institution: 'Institusi',
        studyProgram: 'Program Studi',
        location: 'Lokasi',
        email: 'Email Resmi',
        roles: 'Peran Animasi Typewriter (pisahkan dengan koma)',
        heroBio: 'Bio Singkat Hero',
        aboutIntro: 'Paragraf Tentang Saya (Intro)',
        aboutStory: 'Paragraf Cerita Belajar',
        githubUrl: 'URL GitHub',
        linkedinUrl: 'URL LinkedIn',
        instagramUrl: 'URL Instagram',
        saveBtn: 'Simpan Perubahan Profil'
      },
      skills: {
        editTitle: 'Edit Keahlian',
        addTitle: 'Tambah Keahlian Baru',
        name: 'Nama Teknologi',
        namePlaceholder: 'Contoh: React, PHP, Figma',
        category: 'Kategori',
        categoryPlaceholder: 'Frontend / Backend',
        level: 'Tingkat (%)',
        icon: 'Ikon',
        colorTheme: 'Tema Warna',
        description: 'Deskripsi Singkat',
        descPlaceholder: 'Jelaskan pengalaman Anda dengan teknologi ini...',
        saveBtn: 'Simpan Perubahan',
        addBtn: 'Tambah Keahlian',
        listTitle: 'Daftar Keahlian'
      },
      projects: {
        editTitle: 'Edit Proyek',
        addTitle: 'Tambah Proyek Baru',
        title: 'Judul Proyek',
        titlePlaceholder: 'Contoh: Sistem Absensi Mahasiswa',
        category: 'Kategori',
        tagLabel: 'Label Tag',
        tagPlaceholder: 'Web Portal • Full-Stack',
        icon: 'Ikon Proyek',
        gradient: 'Warna Gradien',
        shortDesc: 'Deskripsi Singkat (Kartu)',
        shortDescPlaceholder: 'Ringkasan singkat proyek...',
        fullDesc: 'Deskripsi Lengkap (Modal Detail)',
        fullDescPlaceholder: 'Penjelasan lengkap fitur dan tujuan proyek...',
        tech: 'Teknologi (pisahkan dengan koma)',
        features: 'Fitur Utama (1 fitur per baris)',
        demoUrl: 'URL Live Demo',
        repoUrl: 'URL GitHub Repo',
        saveBtn: 'Simpan Perubahan',
        addBtn: 'Tambah Proyek',
        listTitle: 'Daftar Proyek'
      },
      education: {
        editTitle: 'Edit Pendidikan',
        addTitle: 'Tambah Pendidikan Baru',
        level: 'Jenjang Pendidikan',
        period: 'Periode / Tahun',
        periodPlaceholder: 'Contoh: 2012 — 2018',
        status: 'Status',
        statusPlaceholder: 'Lulus / Mahasiswa Aktif',
        institution: 'Nama Sekolah / Perguruan Tinggi',
        institutionPlaceholder: 'Contoh: SDN 1 Banda Aceh / Politeknik Aceh',
        degree: 'Jurusan / Keterangan (Opsional)',
        degreePlaceholder: 'Prodi TI / IPA / Sekolah Dasar',
        location: 'Lokasi',
        description: 'Deskripsi',
        descPlaceholder: 'Ceritakan fokus belajar, kegiatan, atau prestasi...',
        courses: 'Mata Pelajaran / Kuliah (Opsional, pisahkan koma)',
        coursesPlaceholder: 'Matematika, Pemrograman Web, Basis Data',
        saveBtn: 'Simpan Perubahan',
        addBtn: 'Tambah Pendidikan',
        listTitle: 'Riwayat Pendidikan',
        orderHint: 'Gunakan panah atas/bawah untuk mengatur urutan tampilan',
        moveUpTitle: 'Pindah ke atas',
        moveDownTitle: 'Pindah ke bawah'
      },
      certificates: {
        editTitle: 'Edit Sertifikat',
        addTitle: 'Upload Sertifikat Baru',
        imageLabel: 'Gambar Sertifikat (JPG / PNG / WebP)',
        uploadBtn: 'Pilih Gambar Sertifikat',
        changeBtn: 'Ganti Gambar',
        removeBtn: 'Hapus Gambar',
        imageHint: 'Maksimal 8 MB · Otomatis dikompresi agar tajam & ringan di HP.',
        noImage: 'Belum ada gambar sertifikat dipilih',
        title: 'Judul Sertifikat',
        titlePlaceholder: 'Contoh: Belajar Dasar Pemrograman Web',
        issuer: 'Penerbit / Penyelenggara',
        issuerPlaceholder: 'Contoh: Dicoding Indonesia / Coursera / BNSP',
        issueDate: 'Bulan / Tahun Terbit',
        issueDatePlaceholder: 'Contoh: Maret 2025',
        category: 'Kategori',
        credentialId: 'ID Kredensial (Opsional)',
        credentialIdPlaceholder: 'Contoh: JMZKV8123PN9',
        credentialUrl: 'URL Verifikasi Sertifikat (Opsional)',
        credentialUrlPlaceholder: 'https://...',
        description: 'Deskripsi Singkat (Opsional)',
        descPlaceholder: 'Ringkasan materi atau pencapaian sertifikat...',
        saveBtn: 'Simpan Sertifikat',
        addBtn: 'Upload & Simpan Sertifikat',
        listTitle: 'Daftar Sertifikat',
        emptyList: 'Belum ada sertifikat yang diunggah. Gunakan formulir di samping untuk menambahkan.'
      },
      messages: {
        invalidFileTitle: 'Format tidak didukung',
        invalidFileDesc: 'Pilih file gambar JPG, PNG, atau WebP.',
        fileTooLargeTitle: 'Ukuran foto terlalu besar',
        fileTooLargeDesc: 'Gunakan gambar maksimal 4 MB.',
        certTooLargeDesc: 'Gunakan gambar sertifikat maksimal 8 MB.',
        photoSaved: 'Foto profil berhasil ditambahkan dan disimpan!',
        photoRemoved: 'Foto profil dikembalikan ke avatar bawaan.',
        profileSaved: 'Data profil & foto berhasil disimpan!',
        skillRequiredTitle: 'Nama keahlian wajib diisi',
        skillRequiredDesc: 'Masukkan nama bahasa atau teknologi.',
        skillUpdated: 'Keahlian berhasil diperbarui!',
        skillAdded: 'Keahlian baru berhasil ditambahkan!',
        skillDeleted: 'Keahlian berhasil dihapus.',
        projRequiredTitle: 'Judul proyek wajib diisi',
        projRequiredDesc: 'Masukkan nama proyek Anda.',
        projUpdated: 'Proyek berhasil diperbarui!',
        projAdded: 'Proyek baru berhasil ditambahkan!',
        projDeleted: 'Proyek berhasil dihapus.',
        eduRequiredTitle: 'Data belum lengkap',
        eduRequiredDesc: 'Nama sekolah / institusi wajib diisi.',
        eduUpdated: 'Riwayat pendidikan diperbarui!',
        eduAdded: 'Riwayat pendidikan ditambahkan!',
        eduDeleted: 'Riwayat pendidikan dihapus.',
        eduMoved: 'Urutan riwayat pendidikan diperbarui.',
        certRequiredTitle: 'Data sertifikat belum lengkap',
        certRequiredDesc: 'Judul sertifikat dan penerbit wajib diisi.',
        certAdded: 'Sertifikat berhasil diunggah & disimpan ke Cloud!',
        certUpdated: 'Sertifikat berhasil diperbarui!',
        certDeleted: 'Sertifikat berhasil dihapus dari Cloud.',
        certImageReady: 'Gambar sertifikat siap disimpan.'
      },
      inbox: {
        title: 'Kotak Masuk Pesan Pengunjung',
        subtitle:
          'Semua pesan yang dikirim melalui formulir kontak di website otomatis tersimpan aman di sini.',
        unreadCountLabel: 'belum dibaca',
        emptyList: 'Belum ada pesan masuk dari formulir kontak website.',
        statusUnread: 'Baru',
        statusRead: 'Sudah dibaca',
        markReadBtn: 'Tandai Dibaca',
        markUnreadBtn: 'Tandai Belum Dibaca',
        replyEmailBtn: 'Balas via Email',
        deleteBtn: 'Hapus',
        markedReadToast: 'Pesan ditandai sudah dibaca.',
        markedUnreadToast: 'Pesan ditandai belum dibaca.',
        deletedToast: 'Pesan berhasil dihapus.'
      }
    }
  },
  en: {
    nav: {
      home: 'Home',
      about: 'About',
      skills: 'Skills',
      projects: 'Projects',
      education: 'Education',
      certificates: 'Certificates',
      contact: 'Contact',
      portfolioSubtitle: 'IT Portfolio',
      downloadCv: 'Download CV',
      toggleMenu: 'Toggle Menu',
      switchToLight: 'Switch to Light Mode',
      switchToDark: 'Switch to Dark Mode',
      switchLanguage: 'Switch Language (ID / EN)'
    },
    hero: {
      welcome: 'Welcome to My Portfolio',
      greeting: "Hi, I'm",
      rolePrefix: 'A Passionate',
      exploreWork: 'Explore My Work',
      contactMe: 'Contact Me',
      connect: 'Connect:',
      cardStudentBadge: 'IT Student • 2026',
      cardActive: 'Active',
      photoAlt: 'Profile Photo',
      illustrationAlt: 'Profile Illustration',
      badgeWebDev: 'Web Development',
      badgeProgramming: 'Programming'
    },
    about: {
      eyebrow: 'About Me',
      heading: 'Getting to Know Me',
      cardHeadlineSuffix: 'Passionate About Building Digital Solutions',
      locationLabel: 'Location',
      institutionLabel: 'Institution',
      focusLabel: 'Main Focus',
      focusBadge: 'Interests & Exploration',
      focusTitle: 'Development Focus',
      focusItems: [
        {
          title: 'Modern Web Development',
          desc: 'Building responsive, fast, and user-friendly web interfaces.'
        },
        {
          title: 'Software Programming',
          desc: 'Applying data structures, OOP, and clean algorithms.'
        },
        {
          title: 'Database & Image Processing',
          desc: 'MySQL data management and digital image processing with Python.'
        }
      ]
    },
    skills: {
      eyebrow: 'My Skills',
      heading: 'Skills & Technologies',
      subtitle:
        'Programming languages, web technologies, and database management systems I master and apply across academic and personal projects.'
    },
    projects: {
      eyebrow: 'My Projects',
      heading: 'Featured Projects',
      subtitle:
        'A curated collection of web development and software engineering works built to solve real-world needs.',
      filterAll: 'All',
      viewProject: 'View Project',
      modalCloseAria: 'Close project details',
      modalDescription: 'Project Description',
      modalFeatures: 'Key Features & Implementation',
      modalTech: 'Technologies Used',
      modalDemo: 'Live Preview / Demo',
      modalRepo: 'GitHub Source Code'
    },
    education: {
      eyebrow: 'Education',
      heading: 'Education History',
      subtitle:
        'My academic journey from elementary school through higher education in Information Technology.'
    },
    certificates: {
      eyebrow: 'Certifications & Awards',
      heading: 'Certificates & Credentials',
      subtitle:
        'Verified training programs, technical certifications, and academic achievements.',
      filterAll: 'All',
      viewBtn: 'View Certificate',
      verifyBtn: 'Verify Credential',
      credentialLabel: 'Credential ID',
      noImageLabel: 'Official Certificate',
      emptyTitle: 'No Certificates Uploaded Yet',
      emptyDesc:
        'Certificates uploaded from the admin panel will appear here automatically.',
      modalCloseAria: 'Close certificate preview'
    },
    contact: {
      eyebrow: 'Contact',
      heading: "Let's Connect & Collaborate",
      subtitle:
        'Have a question, web development project idea, or collaboration opportunity? Feel free to send a message via the form below.',
      infoTitle: 'Contact Information',
      infoDesc: 'You can also reach me directly through email or the following social platforms:',
      officialEmail: 'Official Email',
      copyBtn: 'Copy',
      copyTitle: 'Copy email',
      domicile: 'Location',
      socials: 'Social Media',
      formName: 'Full Name',
      formNamePlaceholder: 'Enter your name',
      formNameErr: 'Name is required',
      formEmail: 'Email Address',
      formEmailPlaceholder: 'name@email.com',
      formEmailErr: 'Please enter a valid email address',
      formSubject: 'Subject',
      formSubjectPlaceholder: 'Example: Web Collaboration / Tech Discussion',
      formSubjectErr: 'Subject is required',
      formMessage: 'Message',
      formMessagePlaceholder: 'Write your message or project details here...',
      formMessageErr: 'Message cannot be empty',
      submitBtn: 'Send Message'
    },
    cvModal: {
      badge: 'Curriculum Vitae',
      modalTitle: 'CV Preview & Export',
      closeAria: 'Close CV modal',
      templateLabel: 'Select Template',
      accentLabel: 'Accent Tone',
      formatLabel: 'File Format',
      templates: {
        modernSidebar: 'Modern Sidebar',
        minimalistAts: 'Minimalist ATS',
        cobaltHeader: 'Executive Header'
      },
      accents: {
        cobalt: 'Cobalt Blue',
        emerald: 'Emerald',
        slate: 'Charcoal Slate'
      },
      formats: {
        pdf: 'PDF (Recommended)',
        txt: 'TXT (Plain Text)'
      },
      educationLabel: 'Education',
      skillsLabel: 'Technical Skills',
      contactLabel: 'Contact',
      linksLabel: 'Links',
      focusLabel: 'Core Focus',
      downloadPdfBtn: 'Download PDF',
      downloadTxtBtn: 'Download TXT',
      generatingPdf: 'Generating PDF...',
      printBtn: 'Print',
      docTitle: 'CURRICULUM VITAE',
      docName: 'Name',
      docProfession: 'Profession',
      docInstitution: 'Institution',
      docLocation: 'Location',
      docEmail: 'Email',
      docProfileSummary: 'PROFILE SUMMARY',
      docSkills: 'TECHNICAL SKILLS',
      docEducation: 'EDUCATION HISTORY',
      docProjects: 'FEATURED PROJECTS',
      docEducationFallback: 'Education'
    },
    footer: {
      rights: 'All Rights Reserved.',
      backToTop: 'Back to Top',
      backToTopAria: 'Back to top'
    },
    toast: {
      emailCopiedTitle: 'Email copied to clipboard!',
      cvDownloadedTitle: 'CV downloaded successfully!',
      contactSentTitle: 'Message sent!',
      contactSentSubtitle: (name: string) =>
        `Thank you ${name}, your message has been delivered to the admin inbox.`,
      contactFailTitle: 'Failed to send message',
      contactFailSubtitle: 'Please check your internet connection and try again.',
      savedDefault: 'Saved to Cloud!',
      savedSubtitle: 'Updates now sync automatically to mobile and all devices.',
      savedTempTitle: 'Failed to save to Cloud',
      savedTempSubtitle: 'Please check your connection or admin permissions.',
      resetTitle: 'Cloud data restored to defaults',
      resetSubtitle: 'All content across devices has been reset.',
      langChangedTitle: 'Language switched to English',
      langChangedSubtitle: 'The interface is now displayed in English.',
      authSignedInTitle: 'Signed in as Admin',
      authSignedOutTitle: 'Signed out from Admin',
      authErrorTitle: 'Google Sign-In Failed',
      authErrorSubtitle: 'Please make sure browser popups are allowed.',
      syncLocalDoneTitle: 'Local data synced to Cloud!',
      syncLocalDoneSubtitle: 'Open your portfolio link on mobile now to see the updates.'
    },
    admin: {
      backToSite: 'Back to Website',
      title: 'Portfolio Admin Panel',
      subtitle: 'Manage Profile, Photo, Skills, Projects & Education',
      themeAria: 'Toggle theme',
      resetBtn: 'Reset Default',
      confirmResetBtn: 'Yes, Reset',
      cancelBtn: 'Cancel',
      cloudSynced: 'Cloud Sync Active',
      cloudNotSyncedYet: 'Not Synced to Cloud Yet',
      signOutBtn: 'Sign Out',
      savingLabel: 'Saving to Cloud...',
      auth: {
        badge: 'Protected Admin Access',
        title: 'Sign In to Admin Panel',
        subtitle:
          'Sign in with the owner Google account so every edit syncs directly to the Cloud and appears on mobile and all other devices.',
        googleBtn: 'Sign in with Google',
        checking: 'Checking admin session...',
        unauthorizedTitle: 'Account Not Authorized',
        unauthorizedDesc:
          'The Google account currently signed in is not authorized to edit this portfolio. Please sign out and sign in with the owner account.',
        switchAccountBtn: 'Switch Google Account',
        localBannerTitle: 'Unsynced Local Browser Changes Detected',
        localBannerDesc:
          'You previously edited data or uploaded a photo locally in this browser, so it does not appear on mobile yet. Click the button to sync it to the Cloud now.',
        syncLocalBtn: 'Sync Local Data to Cloud',
        stepOneBadge: 'Step 1 of 2 · Username & Password',
        setupTitle: 'Set Up First Admin Account',
        setupSubtitle:
          'No admin username and password have been configured yet. Create your username and password now to lock the admin page.',
        loginTitle: 'Admin Login',
        loginSubtitle:
          'Enter your admin username and password to unlock the portfolio management panel.',
        usernameLabel: 'Admin Username',
        usernamePlaceholder: 'Example: radjamaulana',
        passwordLabel: 'Password',
        passwordPlaceholder: 'Minimum 6 characters',
        confirmPasswordLabel: 'Confirm Password',
        confirmPasswordPlaceholder: 'Re-enter the same password',
        setupSubmitBtn: 'Save & Unlock Admin',
        loginSubmitBtn: 'Sign In to Admin',
        showPassAria: 'Show password',
        hidePassAria: 'Hide password',
        setupUsernameErr: 'Username must be at least 3 characters (letters, numbers, ., _, or -).',
        setupPasswordErr: 'Password must be at least 6 characters.',
        setupMismatchErr: 'Password confirmation does not match.',
        loginFailedTitle: 'Sign-In Failed',
        stepTwoBadge: 'Step 2 of 2 · Cloud Sync Verification',
        stepTwoTitle: 'Verify Owner Google Account',
        stepTwoSubtitle:
          'Username & password verified. Next, connect the owner Google account so edits save securely to the Cloud and sync to mobile.',
        lockGateBtn: 'Lock & Sign Out Username Session',
        securityCardTitle: 'Admin Account Security (Username & Password)',
        securityCardDesc:
          'Update the username and password required when opening the /admin page.',
        managedByEnvNote:
          'Admin username and password are currently managed via server Secrets/Environment configuration.',
        currentUserLabel: 'Active username',
        currentPasswordLabel: 'Current Password',
        newUsernameLabel: 'New Username',
        newPasswordLabel: 'New Password',
        confirmNewPasswordLabel: 'Confirm New Password',
        changeCredentialsBtn: 'Update Username & Password',
        credentialsUpdatedTitle: 'Username & password updated!',
        forgotCredsLink: 'Forgot Username / Password?',
        backToLoginBtn: 'Back to Login',
        recoveryBadge: 'Owner Account Recovery',
        recoveryTitle: 'Reset / Unlock Admin Access',
        recoveryEnvDesc:
          'Admin username & password are currently managed via server Secrets (ADMIN_USERNAME & ADMIN_PASSWORD). Verify your owner Google account to unlock the admin panel immediately, then update the password in Secrets if needed.',
        recoveryFileDesc:
          'Create a new username & password and verify your owner Google account to reset admin page access.',
        recoveryEnvSubmitBtn: 'Verify & Unlock with Owner Google',
        recoveryFileSubmitBtn: 'Verify Google & Save New Password',
        recoverySuccessTitle: 'Admin access recovered!',
        recoveryPasswordUpdatedSubtitle: 'New username & password have been saved.',
        recoveryEnvSubtitle: 'Signed in via verified owner Google account.',
        resetViaGoogleBtn: 'Forgot current password? Reset via Google'
      },
      tabs: {
        profile: 'Profile & Photo',
        skills: 'Skills',
        projects: 'Projects',
        education: 'Education',
        certificates: 'Certificates',
        inbox: 'Inbox'
      },
      profile: {
        photoTitle: 'Hero Profile Photo',
        photoDesc:
          'Uploaded photos are automatically compressed and saved to the Cloud so they load quickly on mobile and desktop.',
        noPhoto: 'No photo uploaded yet (displaying default SVG avatar)',
        changePhoto: 'Change Photo',
        addPhoto: 'Add Photo',
        removePhoto: 'Remove',
        formTitle: 'Edit Profile & Contact Information',
        fullName: 'Full Name',
        monogram: 'Monogram (2 Letters)',
        profession: 'Profession / Role',
        status: 'Availability Status',
        institution: 'Institution',
        studyProgram: 'Study Program',
        location: 'Location',
        email: 'Official Email',
        roles: 'Typewriter Roles (comma-separated)',
        heroBio: 'Hero Short Bio',
        aboutIntro: 'About Me Paragraph (Intro)',
        aboutStory: 'Learning Story Paragraph',
        githubUrl: 'GitHub URL',
        linkedinUrl: 'LinkedIn URL',
        instagramUrl: 'Instagram URL',
        saveBtn: 'Save Profile Changes'
      },
      skills: {
        editTitle: 'Edit Skill',
        addTitle: 'Add New Skill',
        name: 'Technology Name',
        namePlaceholder: 'Example: React, PHP, Figma',
        category: 'Category',
        categoryPlaceholder: 'Frontend / Backend',
        level: 'Proficiency (%)',
        icon: 'Icon',
        colorTheme: 'Color Theme',
        description: 'Short Description',
        descPlaceholder: 'Describe your experience with this technology...',
        saveBtn: 'Save Changes',
        addBtn: 'Add Skill',
        listTitle: 'Skills List'
      },
      projects: {
        editTitle: 'Edit Project',
        addTitle: 'Add New Project',
        title: 'Project Title',
        titlePlaceholder: 'Example: Student Attendance System',
        category: 'Category',
        tagLabel: 'Tag Label',
        tagPlaceholder: 'Web Portal • Full-Stack',
        icon: 'Project Icon',
        gradient: 'Gradient Theme',
        shortDesc: 'Short Description (Card)',
        shortDescPlaceholder: 'Brief summary of the project...',
        fullDesc: 'Full Description (Detail Modal)',
        fullDescPlaceholder: 'Detailed explanation of features and goals...',
        tech: 'Technologies (comma-separated)',
        features: 'Key Features (1 feature per line)',
        demoUrl: 'Live Demo URL',
        repoUrl: 'GitHub Repo URL',
        saveBtn: 'Save Changes',
        addBtn: 'Add Project',
        listTitle: 'Projects List'
      },
      education: {
        editTitle: 'Edit Education',
        addTitle: 'Add New Education',
        level: 'Education Level',
        period: 'Period / Years',
        periodPlaceholder: 'Example: 2012 — 2018',
        status: 'Status',
        statusPlaceholder: 'Graduated / Active Student',
        institution: 'School / University Name',
        institutionPlaceholder: 'Example: SDN 1 Banda Aceh / Politeknik Aceh',
        degree: 'Major / Notes (Optional)',
        degreePlaceholder: 'IT Program / Science / Elementary',
        location: 'Location',
        description: 'Description',
        descPlaceholder: 'Describe your study focus, activities, or achievements...',
        courses: 'Subjects / Courses (Optional, comma-separated)',
        coursesPlaceholder: 'Mathematics, Web Programming, Databases',
        saveBtn: 'Save Changes',
        addBtn: 'Add Education',
        listTitle: 'Education History',
        orderHint: 'Use the up/down arrows to arrange the display order',
        moveUpTitle: 'Move up',
        moveDownTitle: 'Move down'
      },
      certificates: {
        editTitle: 'Edit Certificate',
        addTitle: 'Upload New Certificate',
        imageLabel: 'Certificate Image (JPG / PNG / WebP)',
        uploadBtn: 'Choose Certificate Image',
        changeBtn: 'Change Image',
        removeBtn: 'Remove Image',
        imageHint: 'Max 8 MB · Automatically compressed for crisp mobile loading.',
        noImage: 'No certificate image selected yet',
        title: 'Certificate Title',
        titlePlaceholder: 'Example: Web Development Fundamentals',
        issuer: 'Issuing Organization',
        issuerPlaceholder: 'Example: Dicoding Indonesia / Coursera / BNSP',
        issueDate: 'Issue Month / Year',
        issueDatePlaceholder: 'Example: March 2025',
        category: 'Category',
        credentialId: 'Credential ID (Optional)',
        credentialIdPlaceholder: 'Example: JMZKV8123PN9',
        credentialUrl: 'Verification URL (Optional)',
        credentialUrlPlaceholder: 'https://...',
        description: 'Short Description (Optional)',
        descPlaceholder: 'Brief summary of topics covered or achievement...',
        saveBtn: 'Save Certificate',
        addBtn: 'Upload & Save Certificate',
        listTitle: 'Certificates List',
        emptyList: 'No certificates uploaded yet. Use the form on the left to add one.'
      },
      messages: {
        invalidFileTitle: 'Unsupported format',
        invalidFileDesc: 'Please choose a JPG, PNG, or WebP image file.',
        fileTooLargeTitle: 'Image file too large',
        fileTooLargeDesc: 'Please use an image up to 4 MB.',
        certTooLargeDesc: 'Please use a certificate image up to 8 MB.',
        photoSaved: 'Profile photo uploaded and saved!',
        photoRemoved: 'Profile photo reverted to default avatar.',
        profileSaved: 'Profile & photo data saved!',
        skillRequiredTitle: 'Technology name is required',
        skillRequiredDesc: 'Please enter a language or technology name.',
        skillUpdated: 'Skill updated!',
        skillAdded: 'New skill added!',
        skillDeleted: 'Skill deleted.',
        projRequiredTitle: 'Project title is required',
        projRequiredDesc: 'Please enter your project title.',
        projUpdated: 'Project updated!',
        projAdded: 'New project added!',
        projDeleted: 'Project deleted.',
        eduRequiredTitle: 'Incomplete details',
        eduRequiredDesc: 'School / institution name is required.',
        eduUpdated: 'Education entry updated!',
        eduAdded: 'Education entry added!',
        eduDeleted: 'Education entry deleted.',
        eduMoved: 'Education order updated.',
        certRequiredTitle: 'Incomplete certificate details',
        certRequiredDesc: 'Certificate title and issuer are required.',
        certAdded: 'Certificate uploaded & saved to Cloud!',
        certUpdated: 'Certificate updated!',
        certDeleted: 'Certificate deleted from Cloud.',
        certImageReady: 'Certificate image ready to save.'
      },
      inbox: {
        title: 'Visitor Contact Inbox',
        subtitle:
          'All messages sent through the portfolio contact form are securely stored here for you to review.',
        unreadCountLabel: 'unread',
        emptyList: 'No incoming messages from the contact form yet.',
        statusUnread: 'New',
        statusRead: 'Read',
        markReadBtn: 'Mark as Read',
        markUnreadBtn: 'Mark Unread',
        replyEmailBtn: 'Reply by Email',
        deleteBtn: 'Delete',
        markedReadToast: 'Message marked as read.',
        markedUnreadToast: 'Message marked as unread.',
        deletedToast: 'Message deleted.'
      }
    }
  }
} as const;
