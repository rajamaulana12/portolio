import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Camera,
  Code2,
  FolderGit2,
  GraduationCap,
  Pencil,
  Plus,
  RotateCcw,
  Save,
  Sun,
  Moon,
  Trash2,
  User,
  X
} from 'lucide-react';
import {
  EDUCATION_LEVELS,
  PROJECT_ICON_MAP,
  PROJECT_STYLE_PRESETS,
  SKILL_COLOR_PRESETS,
  SKILL_ICON_MAP,
  type EducationItem,
  type EducationLevel,
  type PortfolioData,
  type ProfileData,
  type ProjectIconKey,
  type ProjectItem,
  type SkillIconKey,
  type SkillItem
} from '../data/portfolioStore';

interface AdminPageProps {
  data: PortfolioData;
  isDark: boolean;
  onToggleTheme: () => void;
  onSave: (nextData: PortfolioData, message?: string) => void;
  onResetDefault: () => void;
  onExitAdmin: () => void;
  onToast: (title: string, subtitle: string) => void;
}

type AdminTab = 'profile' | 'skills' | 'projects' | 'education';

export default function AdminPage({
  data,
  isDark,
  onToggleTheme,
  onSave,
  onResetDefault,
  onExitAdmin,
  onToast
}: AdminPageProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('profile');
  const [confirmReset, setConfirmReset] = useState(false);

  // ==========================================================================
  // STATE TAB PROFIL & FOTO
  // ==========================================================================
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [profileForm, setProfileForm] = useState<ProfileData>(data.profile);
  const [rolesInput, setRolesInput] = useState(data.profile.rotatingRoles.join(', '));

  useEffect(() => {
    setProfileForm(data.profile);
    setRolesInput(data.profile.rotatingRoles.join(', '));
  }, [data.profile]);

  const handlePhotoUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      onToast('Format tidak didukung', 'Pilih file gambar JPG, PNG, atau WebP.');
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      onToast('Ukuran foto terlalu besar', 'Gunakan gambar maksimal 4 MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const updatedProfile = { ...profileForm, photoSrc: reader.result };
        setProfileForm(updatedProfile);
        onSave(
          { ...data, profile: updatedProfile },
          'Foto profil berhasil ditambahkan dan disimpan!'
        );
      }
    };
    reader.readAsDataURL(file);
  };

  const handleRemovePhoto = () => {
    const updatedProfile = { ...profileForm, photoSrc: null };
    setProfileForm(updatedProfile);
    onSave({ ...data, profile: updatedProfile }, 'Foto profil dikembalikan ke avatar bawaan.');
  };

  const handleSaveProfile = (e: FormEvent) => {
    e.preventDefault();
    const parsedRoles = rolesInput
      .split(',')
      .map((r) => r.trim())
      .filter(Boolean);

    const updatedProfile: ProfileData = {
      ...profileForm,
      rotatingRoles: parsedRoles.length > 0 ? parsedRoles : ['Web Developer']
    };
    setProfileForm(updatedProfile);
    onSave({ ...data, profile: updatedProfile }, 'Data profil & foto berhasil disimpan!');
  };

  // ==========================================================================
  // STATE TAB SKILLS
  // ==========================================================================
  const [editingSkillId, setEditingSkillId] = useState<string | null>(null);
  const [skillName, setSkillName] = useState('');
  const [skillCategory, setSkillCategory] = useState('Frontend');
  const [skillLevel, setSkillLevel] = useState(85);
  const [skillIconKey, setSkillIconKey] = useState<SkillIconKey>('Code2');
  const [skillColorIndex, setSkillColorIndex] = useState(0);
  const [skillDesc, setSkillDesc] = useState('');

  const resetSkillForm = () => {
    setEditingSkillId(null);
    setSkillName('');
    setSkillCategory('Frontend');
    setSkillLevel(85);
    setSkillIconKey('Code2');
    setSkillColorIndex(0);
    setSkillDesc('');
  };

  const startEditSkill = (skill: SkillItem) => {
    setEditingSkillId(skill.id);
    setSkillName(skill.name);
    setSkillCategory(skill.category);
    setSkillLevel(skill.level);
    setSkillIconKey(skill.iconKey);
    const presetIdx = SKILL_COLOR_PRESETS.findIndex((p) => p.accent === skill.accent);
    setSkillColorIndex(presetIdx >= 0 ? presetIdx : 0);
    setSkillDesc(skill.description);
  };

  const handleSubmitSkill = (e: FormEvent) => {
    e.preventDefault();
    if (!skillName.trim()) {
      onToast('Nama keahlian wajib diisi', 'Masukkan nama bahasa atau teknologi.');
      return;
    }

    const preset = SKILL_COLOR_PRESETS[skillColorIndex] || SKILL_COLOR_PRESETS[0];
    const newItem: SkillItem = {
      id: editingSkillId || `skill-${Date.now()}`,
      name: skillName.trim(),
      category: skillCategory.trim() || 'Teknologi',
      level: Math.min(100, Math.max(1, Number(skillLevel) || 80)),
      iconKey: skillIconKey,
      accent: preset.accent,
      badgeColor: preset.badgeColor,
      description: skillDesc.trim() || 'Keahlian teknis dalam pengembangan perangkat lunak.'
    };

    const nextSkills = editingSkillId
      ? data.skills.map((s) => (s.id === editingSkillId ? newItem : s))
      : [...data.skills, newItem];

    onSave(
      { ...data, skills: nextSkills },
      editingSkillId ? 'Keahlian berhasil diperbarui!' : 'Keahlian baru berhasil ditambahkan!'
    );
    resetSkillForm();
  };

  const handleDeleteSkill = (id: string) => {
    const nextSkills = data.skills.filter((s) => s.id !== id);
    onSave({ ...data, skills: nextSkills }, 'Keahlian berhasil dihapus.');
    if (editingSkillId === id) resetSkillForm();
  };

  // ==========================================================================
  // STATE TAB PROJECTS
  // ==========================================================================
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
  const [projTitle, setProjTitle] = useState('');
  const [projCategory, setProjCategory] = useState('Web Development');
  const [projShortDesc, setProjShortDesc] = useState('');
  const [projFullDesc, setProjFullDesc] = useState('');
  const [projTechInput, setProjTechInput] = useState('HTML, CSS, JavaScript');
  const [projFeaturesInput, setProjFeaturesInput] = useState('');
  const [projDemoUrl, setProjDemoUrl] = useState('https://github.com/rajamaulana12');
  const [projRepoUrl, setProjRepoUrl] = useState('https://github.com/rajamaulana12');
  const [projTagLabel, setProjTagLabel] = useState('Web App • Portfolio');
  const [projIconKey, setProjIconKey] = useState<ProjectIconKey>('FolderGit2');
  const [projStyleIndex, setProjStyleIndex] = useState(0);

  const resetProjectForm = () => {
    setEditingProjectId(null);
    setProjTitle('');
    setProjCategory('Web Development');
    setProjShortDesc('');
    setProjFullDesc('');
    setProjTechInput('HTML, CSS, JavaScript');
    setProjFeaturesInput('');
    setProjDemoUrl('https://github.com/rajamaulana12');
    setProjRepoUrl('https://github.com/rajamaulana12');
    setProjTagLabel('Web App • Portfolio');
    setProjIconKey('FolderGit2');
    setProjStyleIndex(0);
  };

  const startEditProject = (project: ProjectItem) => {
    setEditingProjectId(project.id);
    setProjTitle(project.title);
    setProjCategory(project.category);
    setProjShortDesc(project.shortDesc);
    setProjFullDesc(project.fullDesc);
    setProjTechInput(project.technologies.join(', '));
    setProjFeaturesInput(project.features.join('\n'));
    setProjDemoUrl(project.demoUrl);
    setProjRepoUrl(project.repoUrl);
    setProjTagLabel(project.previewStyle.tagLabel);
    setProjIconKey(project.previewStyle.iconKey);
    const idx = PROJECT_STYLE_PRESETS.findIndex(
      (p) => p.gradient === project.previewStyle.gradient
    );
    setProjStyleIndex(idx >= 0 ? idx : 0);
  };

  const handleSubmitProject = (e: FormEvent) => {
    e.preventDefault();
    if (!projTitle.trim()) {
      onToast('Judul proyek wajib diisi', 'Masukkan nama proyek Anda.');
      return;
    }

    const stylePreset = PROJECT_STYLE_PRESETS[projStyleIndex] || PROJECT_STYLE_PRESETS[0];
    const technologies = projTechInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
    const features = projFeaturesInput
      .split('\n')
      .map((f) => f.trim())
      .filter(Boolean);

    const newProject: ProjectItem = {
      id: editingProjectId || `proj-${Date.now()}`,
      title: projTitle.trim(),
      category: projCategory.trim() || 'Web Development',
      shortDesc: projShortDesc.trim() || 'Aplikasi modern untuk mendukung produktivitas digital.',
      fullDesc:
        projFullDesc.trim() ||
        projShortDesc.trim() ||
        'Aplikasi yang dikembangkan dengan teknologi modern.',
      technologies: technologies.length > 0 ? technologies : ['HTML', 'CSS', 'JavaScript'],
      features: features.length > 0 ? features : ['Antarmuka responsif dan mudah digunakan'],
      demoUrl: projDemoUrl.trim() || 'https://github.com/rajamaulana12',
      repoUrl: projRepoUrl.trim() || 'https://github.com/rajamaulana12',
      previewStyle: {
        gradient: stylePreset.gradient,
        iconKey: projIconKey,
        accentHex: stylePreset.accentHex,
        tagLabel: projTagLabel.trim() || `${projCategory} • Project`
      }
    };

    const nextProjects = editingProjectId
      ? data.projects.map((p) => (p.id === editingProjectId ? newProject : p))
      : [newProject, ...data.projects];

    onSave(
      { ...data, projects: nextProjects },
      editingProjectId ? 'Proyek berhasil diperbarui!' : 'Proyek baru berhasil ditambahkan!'
    );
    resetProjectForm();
  };

  const handleDeleteProject = (id: string) => {
    const nextProjects = data.projects.filter((p) => p.id !== id);
    onSave({ ...data, projects: nextProjects }, 'Proyek berhasil dihapus.');
    if (editingProjectId === id) resetProjectForm();
  };

  // ==========================================================================
  // STATE TAB EDUCATION
  // ==========================================================================
  const [editingEduId, setEditingEduId] = useState<string | null>(null);
  const [eduLevel, setEduLevel] = useState<EducationLevel>('Perguruan Tinggi');
  const [eduPeriod, setEduPeriod] = useState('');
  const [eduInstitution, setEduInstitution] = useState('');
  const [eduDegree, setEduDegree] = useState('');
  const [eduLocation, setEduLocation] = useState('Banda Aceh, Indonesia');
  const [eduStatus, setEduStatus] = useState('Mahasiswa Aktif');
  const [eduDesc, setEduDesc] = useState('');
  const [eduCoursesInput, setEduCoursesInput] = useState('');

  const resetEduForm = () => {
    setEditingEduId(null);
    setEduLevel('Perguruan Tinggi');
    setEduPeriod('');
    setEduInstitution('');
    setEduDegree('');
    setEduLocation('Banda Aceh, Indonesia');
    setEduStatus('Mahasiswa Aktif');
    setEduDesc('');
    setEduCoursesInput('');
  };

  const startEditEdu = (edu: EducationItem) => {
    setEditingEduId(edu.id);
    setEduLevel(edu.level || 'Perguruan Tinggi');
    setEduPeriod(edu.period);
    setEduInstitution(edu.institution);
    setEduDegree(edu.degree);
    setEduLocation(edu.location);
    setEduStatus(edu.status);
    setEduDesc(edu.description);
    setEduCoursesInput(edu.courses.join(', '));
  };

  const handleEduLevelChange = (nextLevel: EducationLevel) => {
    setEduLevel(nextLevel);
    if (!editingEduId && (eduStatus === 'Mahasiswa Aktif' || eduStatus === 'Lulus')) {
      setEduStatus(nextLevel === 'Perguruan Tinggi' ? 'Mahasiswa Aktif' : 'Lulus');
    }
  };

  const handleSubmitEdu = (e: FormEvent) => {
    e.preventDefault();
    if (!eduInstitution.trim()) {
      onToast('Data belum lengkap', 'Nama sekolah / institusi wajib diisi.');
      return;
    }

    const courses = eduCoursesInput
      .split(',')
      .map((c) => c.trim())
      .filter(Boolean);

    const newEdu: EducationItem = {
      id: editingEduId || `edu-${Date.now()}`,
      level: eduLevel,
      period: eduPeriod.trim() || '2024 — Sekarang',
      institution: eduInstitution.trim(),
      degree: eduDegree.trim(),
      location: eduLocation.trim() || 'Indonesia',
      status: eduStatus.trim() || (eduLevel === 'Perguruan Tinggi' ? 'Mahasiswa Aktif' : 'Lulus'),
      description: eduDesc.trim() || `Menempuh pendidikan jenjang ${eduLevel}.`,
      courses
    };

    const nextEdu = editingEduId
      ? data.education.map((item) => (item.id === editingEduId ? newEdu : item))
      : [newEdu, ...data.education];

    onSave(
      { ...data, education: nextEdu },
      editingEduId ? 'Riwayat pendidikan diperbarui!' : 'Riwayat pendidikan ditambahkan!'
    );
    resetEduForm();
  };

  const handleDeleteEdu = (id: string) => {
    const nextEdu = data.education.filter((item) => item.id !== id);
    onSave({ ...data, education: nextEdu }, 'Riwayat pendidikan dihapus.');
    if (editingEduId === id) resetEduForm();
  };

  const handleMoveEdu = (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= data.education.length) return;
    const nextEdu = [...data.education];
    const [moved] = nextEdu.splice(index, 1);
    nextEdu.splice(targetIndex, 0, moved);
    onSave({ ...data, education: nextEdu }, 'Urutan riwayat pendidikan diperbarui.');
  };

  // Shared Styling Helpers
  const cardCls = `rounded-2xl border p-6 ${
    isDark
      ? 'bg-[#0D1224]/90 border-slate-800 text-slate-100'
      : 'bg-white border-slate-200 text-slate-900 shadow-sm'
  }`;

  const inputCls = `w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none transition-colors ${
    isDark
      ? 'bg-slate-900/90 border-slate-800 text-white focus:border-blue-500'
      : 'bg-slate-50 border-slate-300 text-slate-900 focus:border-blue-600'
  }`;

  const labelCls = 'block text-xs font-mono uppercase tracking-wider text-slate-400 mb-1.5';

  return (
    <div
      className={`min-h-screen transition-colors duration-300 font-sans antialiased ${
        isDark ? 'bg-[#06080F] text-slate-100' : 'bg-slate-50 text-slate-900'
      }`}
    >
      {/* Top Admin Bar */}
      <header
        className={`sticky top-0 z-40 border-b backdrop-blur-xl ${
          isDark
            ? 'bg-[#06080F]/85 border-slate-800'
            : 'bg-white/90 border-slate-200'
        }`}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onExitAdmin}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                isDark
                  ? 'bg-[#0D1224] hover:bg-slate-800 border-slate-800 text-slate-200'
                  : 'bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-800'
              }`}
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Kembali ke Website</span>
            </button>
            <div className="hidden sm:block">
              <h1 className="font-bold text-base leading-tight">Panel Admin Portofolio</h1>
              <p className="text-[11px] font-mono text-slate-400">
                Kelola Profil, Foto, Keahlian, Proyek &amp; Pendidikan
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label="Ubah tema"
              className={`p-2.5 rounded-xl border transition-colors cursor-pointer ${
                isDark
                  ? 'bg-[#0D1224] border-slate-800 text-amber-400 hover:border-slate-700'
                  : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
                  isDark
                    ? 'bg-[#0D1224] hover:bg-rose-950/50 border-slate-800 text-slate-300 hover:text-rose-300 hover:border-rose-500/40'
                    : 'bg-white hover:bg-rose-50 border-slate-200 text-slate-700 hover:text-rose-600'
                }`}
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Default</span>
              </button>
            ) : (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    onResetDefault();
                    setProfileForm(data.profile);
                    setConfirmReset(false);
                  }}
                  className="px-3 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold cursor-pointer"
                >
                  Ya, Reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className={`px-2.5 py-2 rounded-xl border text-xs cursor-pointer ${
                    isDark ? 'border-slate-700 text-slate-300' : 'border-slate-300 text-slate-700'
                  }`}
                >
                  Batal
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Tabs Navigation */}
        <div
          className={`flex flex-wrap gap-2 p-1.5 rounded-2xl border ${
            isDark ? 'bg-[#0D1224] border-slate-800' : 'bg-white border-slate-200'
          }`}
        >
          {[
            { id: 'profile' as const, label: 'Profil & Foto', icon: User },
            { id: 'skills' as const, label: `Keahlian (${data.skills.length})`, icon: Code2 },
            { id: 'projects' as const, label: `Proyek (${data.projects.length})`, icon: FolderGit2 },
            {
              id: 'education' as const,
              label: `Pendidikan (${data.education.length})`,
              icon: GraduationCap
            }
          ].map((tab) => {
            const TabIcon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  active
                    ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-md'
                    : isDark
                    ? 'text-slate-400 hover:text-white hover:bg-slate-900'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <TabIcon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* ==================================================================
            TAB 1: PROFIL & FOTO
        ================================================================== */}
        {activeTab === 'profile' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Kartu Upload Foto Profil */}
            <div className={`lg:col-span-4 ${cardCls} space-y-5`}>
              <div>
                <h2 className="text-lg font-bold">Foto Profil Hero</h2>
                <p className="text-xs text-slate-400 mt-1">
                  Foto yang Anda unggah di sini akan langsung menggantikan avatar bawaan di halaman
                  utama website.
                </p>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                className="hidden"
              />

              <div className="flex flex-col items-center">
                <div className="w-48 h-48 rounded-3xl bg-gradient-to-b from-blue-500/20 via-indigo-500/15 to-purple-600/25 border border-blue-400/30 overflow-hidden flex items-center justify-center">
                  {profileForm.photoSrc ? (
                    <img
                      src={profileForm.photoSrc}
                      alt={profileForm.fullName}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="text-center p-4">
                      <Camera className="w-10 h-10 text-blue-400 mx-auto mb-2" />
                      <p className="text-xs text-slate-400">
                        Belum ada foto diunggah (menampilkan avatar SVG bawaan)
                      </p>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-center gap-2.5 mt-5 w-full">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white text-xs sm:text-sm font-semibold cursor-pointer"
                  >
                    <Camera className="w-4 h-4" />
                    <span>{profileForm.photoSrc ? 'Ganti Foto' : 'Tambah Foto'}</span>
                  </button>

                  {profileForm.photoSrc && (
                    <button
                      type="button"
                      onClick={handleRemovePhoto}
                      className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                        isDark
                          ? 'bg-slate-900 hover:bg-rose-950/60 border-slate-700 text-rose-400'
                          : 'bg-rose-50 hover:bg-rose-100 border-rose-200 text-rose-600'
                      }`}
                    >
                      <Trash2 className="w-4 h-4" />
                      <span>Hapus</span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Form Edit Identitas & Teks Profil */}
            <form onSubmit={handleSaveProfile} className={`lg:col-span-8 ${cardCls} space-y-4`}>
              <h2 className="text-lg font-bold">Edit Informasi Profil &amp; Kontak</h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Nama Lengkap</label>
                  <input
                    type="text"
                    className={inputCls}
                    value={profileForm.fullName}
                    onChange={(e) => setProfileForm({ ...profileForm, fullName: e.target.value })}
                  />
                </div>
                <div>
                  <label className={labelCls}>Monogram (2 Huruf)</label>
                  <input
                    type="text"
                    maxLength={3}
                    className={inputCls}
                    value={profileForm.monogram}
                    onChange={(e) => setProfileForm({ ...profileForm, monogram: e.target.value })}
                  />
                </div>
                <div>
                  <label className={labelCls}>Profesi / Peran</label>
                  <input
                    type="text"
                    className={inputCls}
                    value={profileForm.profession}
                    onChange={(e) => setProfileForm({ ...profileForm, profession: e.target.value })}
                  />
                </div>
                <div>
                  <label className={labelCls}>Status Ketersediaan</label>
                  <input
                    type="text"
                    className={inputCls}
                    value={profileForm.status}
                    onChange={(e) => setProfileForm({ ...profileForm, status: e.target.value })}
                  />
                </div>
                <div>
                  <label className={labelCls}>Institusi</label>
                  <input
                    type="text"
                    className={inputCls}
                    value={profileForm.institution}
                    onChange={(e) =>
                      setProfileForm({ ...profileForm, institution: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className={labelCls}>Program Studi</label>
                  <input
                    type="text"
                    className={inputCls}
                    value={profileForm.studyProgram}
                    onChange={(e) =>
                      setProfileForm({ ...profileForm, studyProgram: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className={labelCls}>Lokasi</label>
                  <input
                    type="text"
                    className={inputCls}
                    value={profileForm.location}
                    onChange={(e) => setProfileForm({ ...profileForm, location: e.target.value })}
                  />
                </div>
                <div>
                  <label className={labelCls}>Email Resmi</label>
                  <input
                    type="email"
                    className={inputCls}
                    value={profileForm.email}
                    onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className={labelCls}>Peran Animasi Typewriter (pisahkan dengan koma)</label>
                <input
                  type="text"
                  className={inputCls}
                  value={rolesInput}
                  onChange={(e) => setRolesInput(e.target.value)}
                />
              </div>

              <div>
                <label className={labelCls}>Bio Singkat Hero</label>
                <textarea
                  rows={2}
                  className={inputCls}
                  value={profileForm.heroBio}
                  onChange={(e) => setProfileForm({ ...profileForm, heroBio: e.target.value })}
                />
              </div>

              <div>
                <label className={labelCls}>Paragraf Tentang Saya (Intro)</label>
                <textarea
                  rows={3}
                  className={inputCls}
                  value={profileForm.aboutIntro}
                  onChange={(e) => setProfileForm({ ...profileForm, aboutIntro: e.target.value })}
                />
              </div>

              <div>
                <label className={labelCls}>Paragraf Cerita Belajar</label>
                <textarea
                  rows={3}
                  className={inputCls}
                  value={profileForm.aboutStory}
                  onChange={(e) => setProfileForm({ ...profileForm, aboutStory: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className={labelCls}>URL GitHub</label>
                  <input
                    type="url"
                    className={inputCls}
                    value={profileForm.socials.github}
                    onChange={(e) =>
                      setProfileForm({
                        ...profileForm,
                        socials: { ...profileForm.socials, github: e.target.value }
                      })
                    }
                  />
                </div>
                <div>
                  <label className={labelCls}>URL LinkedIn</label>
                  <input
                    type="url"
                    className={inputCls}
                    value={profileForm.socials.linkedin}
                    onChange={(e) =>
                      setProfileForm({
                        ...profileForm,
                        socials: { ...profileForm.socials, linkedin: e.target.value }
                      })
                    }
                  />
                </div>
                <div>
                  <label className={labelCls}>URL Instagram</label>
                  <input
                    type="url"
                    className={inputCls}
                    value={profileForm.socials.instagram}
                    onChange={(e) =>
                      setProfileForm({
                        ...profileForm,
                        socials: { ...profileForm.socials, instagram: e.target.value }
                      })
                    }
                  />
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white text-sm font-semibold shadow-lg shadow-blue-600/20 cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>Simpan Perubahan Profil</span>
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ==================================================================
            TAB 2: KEAHLIAN (SKILLS)
        ================================================================== */}
        {activeTab === 'skills' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <form onSubmit={handleSubmitSkill} className={`lg:col-span-5 ${cardCls} space-y-4`}>
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold">
                  {editingSkillId ? 'Edit Keahlian' : 'Tambah Keahlian Baru'}
                </h2>
                {editingSkillId && (
                  <button
                    type="button"
                    onClick={resetSkillForm}
                    className="text-xs text-slate-400 hover:text-white inline-flex items-center gap-1 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" /> Batal
                  </button>
                )}
              </div>

              <div>
                <label className={labelCls}>Nama Teknologi</label>
                <input
                  type="text"
                  placeholder="Contoh: React, PHP, Figma"
                  className={inputCls}
                  value={skillName}
                  onChange={(e) => setSkillName(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelCls}>Kategori</label>
                  <input
                    type="text"
                    placeholder="Frontend / Backend"
                    className={inputCls}
                    value={skillCategory}
                    onChange={(e) => setSkillCategory(e.target.value)}
                  />
                </div>
                <div>
                  <label className={labelCls}>Tingkat (%)</label>
                  <input
                    type="number"
                    min={1}
                    max={100}
                    className={inputCls}
                    value={skillLevel}
                    onChange={(e) => setSkillLevel(Number(e.target.value))}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelCls}>Ikon</label>
                  <select
                    className={inputCls}
                    value={skillIconKey}
                    onChange={(e) => setSkillIconKey(e.target.value as SkillIconKey)}
                  >
                    {Object.keys(SKILL_ICON_MAP).map((key) => (
                      <option key={key} value={key}>
                        {key}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={labelCls}>Tema Warna</label>
                  <select
                    className={inputCls}
                    value={skillColorIndex}
                    onChange={(e) => setSkillColorIndex(Number(e.target.value))}
                  >
                    {SKILL_COLOR_PRESETS.map((preset, idx) => (
                      <option key={preset.label} value={idx}>
                        {preset.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className={labelCls}>Deskripsi Singkat</label>
                <textarea
                  rows={3}
                  placeholder="Jelaskan pengalaman Anda dengan teknologi ini..."
                  className={inputCls}
                  value={skillDesc}
                  onChange={(e) => setSkillDesc(e.target.value)}
                />
              </div>

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white text-sm font-semibold cursor-pointer"
              >
                {editingSkillId ? <Save className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                <span>{editingSkillId ? 'Simpan Perubahan' : 'Tambah Keahlian'}</span>
              </button>
            </form>

            <div className={`lg:col-span-7 ${cardCls} space-y-4`}>
              <h2 className="text-lg font-bold">Daftar Keahlian ({data.skills.length})</h2>
              <div className="space-y-3">
                {data.skills.map((skill) => {
                  const Icon = SKILL_ICON_MAP[skill.iconKey] || Code2;
                  return (
                    <div
                      key={skill.id}
                      className={`p-4 rounded-xl border flex items-center justify-between gap-4 ${
                        isDark ? 'bg-slate-900/70 border-slate-800' : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${skill.badgeColor}`}
                        >
                          <Icon className="w-5 h-5" />
                        </div>
                        <div className="min-w-0">
                          <div className="font-bold text-sm truncate">
                            {skill.name}{' '}
                            <span className="font-mono text-xs text-blue-400 ml-1">
                              {skill.level}%
                            </span>
                          </div>
                          <div className="text-xs text-slate-400 truncate">
                            {skill.category} · {skill.description}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => startEditSkill(skill)}
                          aria-label={`Edit ${skill.name}`}
                          className="p-2 rounded-lg border border-slate-700/60 hover:border-blue-500 text-slate-300 hover:text-blue-400 cursor-pointer"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteSkill(skill.id)}
                          aria-label={`Hapus ${skill.name}`}
                          className="p-2 rounded-lg border border-slate-700/60 hover:border-rose-500 text-slate-300 hover:text-rose-400 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ==================================================================
            TAB 3: PROYEK (PROJECTS)
        ================================================================== */}
        {activeTab === 'projects' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <form onSubmit={handleSubmitProject} className={`lg:col-span-5 ${cardCls} space-y-4`}>
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold">
                  {editingProjectId ? 'Edit Proyek' : 'Tambah Proyek Baru'}
                </h2>
                {editingProjectId && (
                  <button
                    type="button"
                    onClick={resetProjectForm}
                    className="text-xs text-slate-400 hover:text-white inline-flex items-center gap-1 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" /> Batal
                  </button>
                )}
              </div>

              <div>
                <label className={labelCls}>Judul Proyek</label>
                <input
                  type="text"
                  placeholder="Contoh: Sistem Absensi Mahasiswa"
                  className={inputCls}
                  value={projTitle}
                  onChange={(e) => setProjTitle(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelCls}>Kategori</label>
                  <select
                    className={inputCls}
                    value={projCategory}
                    onChange={(e) => setProjCategory(e.target.value)}
                  >
                    <option value="Web Development">Web Development</option>
                    <option value="Programming">Programming</option>
                  </select>
                </div>
                <div>
                  <label className={labelCls}>Label Tag</label>
                  <input
                    type="text"
                    placeholder="Web Portal • Full-Stack"
                    className={inputCls}
                    value={projTagLabel}
                    onChange={(e) => setProjTagLabel(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelCls}>Ikon Proyek</label>
                  <select
                    className={inputCls}
                    value={projIconKey}
                    onChange={(e) => setProjIconKey(e.target.value as ProjectIconKey)}
                  >
                    {Object.keys(PROJECT_ICON_MAP).map((key) => (
                      <option key={key} value={key}>
                        {key}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={labelCls}>Warna Gradien</label>
                  <select
                    className={inputCls}
                    value={projStyleIndex}
                    onChange={(e) => setProjStyleIndex(Number(e.target.value))}
                  >
                    {PROJECT_STYLE_PRESETS.map((preset, idx) => (
                      <option key={preset.label} value={idx}>
                        {preset.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className={labelCls}>Deskripsi Singkat (Kartu)</label>
                <textarea
                  rows={2}
                  placeholder="Ringkasan singkat proyek..."
                  className={inputCls}
                  value={projShortDesc}
                  onChange={(e) => setProjShortDesc(e.target.value)}
                />
              </div>

              <div>
                <label className={labelCls}>Deskripsi Lengkap (Modal Detail)</label>
                <textarea
                  rows={3}
                  placeholder="Penjelasan lengkap fitur dan tujuan proyek..."
                  className={inputCls}
                  value={projFullDesc}
                  onChange={(e) => setProjFullDesc(e.target.value)}
                />
              </div>

              <div>
                <label className={labelCls}>Teknologi (pisahkan dengan koma)</label>
                <input
                  type="text"
                  placeholder="HTML, CSS, JavaScript, MySQL"
                  className={inputCls}
                  value={projTechInput}
                  onChange={(e) => setProjTechInput(e.target.value)}
                />
              </div>

              <div>
                <label className={labelCls}>Fitur Utama (1 fitur per baris)</label>
                <textarea
                  rows={3}
                  placeholder={'Dashboard ringkas\nValidasi otomatis'}
                  className={inputCls}
                  value={projFeaturesInput}
                  onChange={(e) => setProjFeaturesInput(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className={labelCls}>URL Live Demo</label>
                  <input
                    type="url"
                    className={inputCls}
                    value={projDemoUrl}
                    onChange={(e) => setProjDemoUrl(e.target.value)}
                  />
                </div>
                <div>
                  <label className={labelCls}>URL GitHub Repo</label>
                  <input
                    type="url"
                    className={inputCls}
                    value={projRepoUrl}
                    onChange={(e) => setProjRepoUrl(e.target.value)}
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white text-sm font-semibold cursor-pointer"
              >
                {editingProjectId ? <Save className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                <span>{editingProjectId ? 'Simpan Perubahan' : 'Tambah Proyek'}</span>
              </button>
            </form>

            <div className={`lg:col-span-7 ${cardCls} space-y-4`}>
              <h2 className="text-lg font-bold">Daftar Proyek ({data.projects.length})</h2>
              <div className="space-y-3">
                {data.projects.map((project) => {
                  const Icon = PROJECT_ICON_MAP[project.previewStyle.iconKey] || FolderGit2;
                  return (
                    <div
                      key={project.id}
                      className={`p-4 rounded-xl border flex items-start justify-between gap-4 ${
                        isDark ? 'bg-slate-900/70 border-slate-800' : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-slate-950 border border-slate-700 flex items-center justify-center shrink-0 mt-0.5">
                          <Icon
                            className="w-5 h-5"
                            style={{ color: project.previewStyle.accentHex }}
                          />
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-mono text-blue-400">{project.category}</div>
                          <div className="font-bold text-sm truncate">{project.title}</div>
                          <p className="text-xs text-slate-400 line-clamp-2 mt-0.5">
                            {project.shortDesc}
                          </p>
                          <div className="text-[11px] font-mono text-slate-500 mt-1.5">
                            {project.technologies.join(' · ')}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => startEditProject(project)}
                          aria-label={`Edit ${project.title}`}
                          className="p-2 rounded-lg border border-slate-700/60 hover:border-blue-500 text-slate-300 hover:text-blue-400 cursor-pointer"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteProject(project.id)}
                          aria-label={`Hapus ${project.title}`}
                          className="p-2 rounded-lg border border-slate-700/60 hover:border-rose-500 text-slate-300 hover:text-rose-400 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ==================================================================
            TAB 4: PENDIDIKAN (EDUCATION)
        ================================================================== */}
        {activeTab === 'education' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <form onSubmit={handleSubmitEdu} className={`lg:col-span-5 ${cardCls} space-y-4`}>
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold">
                  {editingEduId ? 'Edit Pendidikan' : 'Tambah Pendidikan Baru'}
                </h2>
                {editingEduId && (
                  <button
                    type="button"
                    onClick={resetEduForm}
                    className="text-xs text-slate-400 hover:text-white inline-flex items-center gap-1 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" /> Batal
                  </button>
                )}
              </div>

              <div>
                <label className={labelCls}>Jenjang Pendidikan</label>
                <select
                  className={inputCls}
                  value={eduLevel}
                  onChange={(e) => handleEduLevelChange(e.target.value as EducationLevel)}
                >
                  {EDUCATION_LEVELS.map((level) => (
                    <option key={level} value={level}>
                      {level}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelCls}>Periode / Tahun</label>
                  <input
                    type="text"
                    placeholder="Contoh: 2012 — 2018"
                    className={inputCls}
                    value={eduPeriod}
                    onChange={(e) => setEduPeriod(e.target.value)}
                  />
                </div>
                <div>
                  <label className={labelCls}>Status</label>
                  <input
                    type="text"
                    placeholder="Lulus / Mahasiswa Aktif"
                    className={inputCls}
                    value={eduStatus}
                    onChange={(e) => setEduStatus(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className={labelCls}>Nama Sekolah / Perguruan Tinggi</label>
                <input
                  type="text"
                  placeholder="Contoh: SDN 1 Banda Aceh / Politeknik Aceh"
                  className={inputCls}
                  value={eduInstitution}
                  onChange={(e) => setEduInstitution(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className={labelCls}>Jurusan / Keterangan (Opsional)</label>
                  <input
                    type="text"
                    placeholder="Prodi TI / IPA / Sekolah Dasar"
                    className={inputCls}
                    value={eduDegree}
                    onChange={(e) => setEduDegree(e.target.value)}
                  />
                </div>
                <div>
                  <label className={labelCls}>Lokasi</label>
                  <input
                    type="text"
                    placeholder="Banda Aceh, Indonesia"
                    className={inputCls}
                    value={eduLocation}
                    onChange={(e) => setEduLocation(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className={labelCls}>Deskripsi</label>
                <textarea
                  rows={3}
                  placeholder="Ceritakan fokus belajar, kegiatan, atau prestasi..."
                  className={inputCls}
                  value={eduDesc}
                  onChange={(e) => setEduDesc(e.target.value)}
                />
              </div>

              <div>
                <label className={labelCls}>Mata Pelajaran / Kuliah (Opsional, pisahkan koma)</label>
                <input
                  type="text"
                  placeholder="Matematika, Pemrograman Web, Basis Data"
                  className={inputCls}
                  value={eduCoursesInput}
                  onChange={(e) => setEduCoursesInput(e.target.value)}
                />
              </div>

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white text-sm font-semibold cursor-pointer"
              >
                {editingEduId ? <Save className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                <span>{editingEduId ? 'Simpan Perubahan' : 'Tambah Pendidikan'}</span>
              </button>
            </form>

            <div className={`lg:col-span-7 ${cardCls} space-y-4`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-bold">
                  Riwayat Pendidikan ({data.education.length})
                </h2>
                <span className="text-xs text-slate-400">
                  Gunakan panah atas/bawah untuk mengatur urutan tampilan
                </span>
              </div>
              <div className="space-y-3">
                {data.education.map((edu, index) => (
                  <div
                    key={edu.id}
                    className={`p-4 rounded-xl border flex items-start justify-between gap-4 ${
                      isDark ? 'bg-slate-900/70 border-slate-800' : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className="text-[11px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-md bg-purple-500/15 text-purple-400 border border-purple-500/25">
                          {edu.level || 'Perguruan Tinggi'}
                        </span>
                        <span className="text-xs font-mono text-blue-400">
                          {edu.period} · {edu.status}
                        </span>
                      </div>
                      <div className="font-bold text-sm mt-0.5">{edu.institution}</div>
                      <div className="text-xs text-purple-400">
                        {edu.degree ? `${edu.degree} (${edu.location})` : edu.location}
                      </div>
                      <p className="text-xs text-slate-400 mt-1.5 line-clamp-2">
                        {edu.description}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleMoveEdu(index, -1)}
                        disabled={index === 0}
                        title="Pindah ke atas"
                        aria-label={`Pindah ${edu.institution} ke atas`}
                        className="p-2 rounded-lg border border-slate-700/60 hover:border-blue-500 text-slate-300 hover:text-blue-400 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                      >
                        <ArrowUp className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMoveEdu(index, 1)}
                        disabled={index === data.education.length - 1}
                        title="Pindah ke bawah"
                        aria-label={`Pindah ${edu.institution} ke bawah`}
                        className="p-2 rounded-lg border border-slate-700/60 hover:border-blue-500 text-slate-300 hover:text-blue-400 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                      >
                        <ArrowDown className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => startEditEdu(edu)}
                        aria-label={`Edit ${edu.institution}`}
                        className="p-2 rounded-lg border border-slate-700/60 hover:border-blue-500 text-slate-300 hover:text-blue-400 cursor-pointer"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteEdu(edu.id)}
                        aria-label={`Hapus ${edu.institution}`}
                        className="p-2 rounded-lg border border-slate-700/60 hover:border-rose-500 text-slate-300 hover:text-rose-400 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
