import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import type { User as FirebaseUser } from 'firebase/auth';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Award,
  Camera,
  Cloud,
  CloudOff,
  Code2,
  ExternalLink,
  Eye,
  EyeOff,
  FolderGit2,
  GraduationCap,
  Image as ImageIcon,
  Inbox,
  KeyRound,
  Languages,
  Loader2,
  Lock,
  LogOut,
  Mail,
  MailOpen,
  Pencil,
  Plus,
  RotateCcw,
  Save,
  ShieldAlert,
  Sun,
  Moon,
  Trash2,
  UploadCloud,
  User,
  X
} from 'lucide-react';
import {
  EDUCATION_LEVEL_LABELS,
  UI_TEXT,
  type Language
} from '../data/i18n';
import {
  compressCertificateImageFileToDataUrl,
  compressImageFileToDataUrl,
  EDUCATION_LEVELS,
  PROJECT_ICON_MAP,
  PROJECT_STYLE_PRESETS,
  SKILL_COLOR_PRESETS,
  SKILL_ICON_MAP,
  type CertificateItem,
  type ContactMessageItem,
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
  certificates: CertificateItem[];
  contactMessages: ContactMessageItem[];
  isDark: boolean;
  lang: Language;
  authUser: FirebaseUser | null;
  isAuthChecking: boolean;
  isAuthorized: boolean;
  adminSessionChecked: boolean;
  adminNeedsSetup: boolean;
  adminCredentialAuthenticated: boolean;
  adminCredentialUsername: string | null;
  adminManagedByEnv: boolean;
  onCredentialSetup: (username: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  onCredentialLogin: (username: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  onCredentialChange: (
    currentPassword: string,
    newUsername: string,
    newPassword: string
  ) => Promise<{ ok: boolean; error?: string }>;
  onCredentialLogout: () => Promise<void>;
  onRecoverWithGoogle: (
    newUsername?: string,
    newPassword?: string
  ) => Promise<{ ok: boolean; resetSaved?: boolean; error?: string }>;
  hasCloudData: boolean;
  hasUnsyncedLocal: boolean;
  isSavingCloud: boolean;
  onSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onSyncLocalToCloud: () => Promise<void>;
  onToggleTheme: () => void;
  onToggleLang: () => void;
  onSave: (nextData: PortfolioData, message?: string) => void | Promise<void>;
  onSaveCertificate: (cert: CertificateItem, isEdit: boolean) => Promise<void>;
  onDeleteCertificate: (certId: string) => Promise<void>;
  onToggleMessageRead: (messageId: string, nextIsRead: boolean) => Promise<void>;
  onDeleteMessage: (messageId: string) => Promise<void>;
  onResetDefault: () => void | Promise<void>;
  onExitAdmin: () => void;
  onToast: (title: string, subtitle: string) => void;
}

type AdminTab = 'profile' | 'skills' | 'projects' | 'education' | 'certificates' | 'inbox';

export default function AdminPage({
  data,
  certificates,
  contactMessages,
  isDark,
  lang,
  authUser,
  isAuthChecking,
  isAuthorized,
  adminSessionChecked,
  adminNeedsSetup,
  adminCredentialAuthenticated,
  adminCredentialUsername,
  adminManagedByEnv,
  onCredentialSetup,
  onCredentialLogin,
  onCredentialChange,
  onCredentialLogout,
  onRecoverWithGoogle,
  hasCloudData,
  hasUnsyncedLocal,
  isSavingCloud,
  onSignIn,
  onSignOut,
  onSyncLocalToCloud,
  onToggleTheme,
  onToggleLang,
  onSave,
  onSaveCertificate,
  onDeleteCertificate,
  onToggleMessageRead,
  onDeleteMessage,
  onResetDefault,
  onExitAdmin,
  onToast
}: AdminPageProps) {
  const t = UI_TEXT[lang].admin;
  const levelLabels = EDUCATION_LEVEL_LABELS[lang];
  const [activeTab, setActiveTab] = useState<AdminTab>('profile');
  const [confirmReset, setConfirmReset] = useState(false);
  const unreadMessagesCount = contactMessages.filter((msg) => !msg.isRead).length;

  // ==========================================================================
  // STATE LOGIN USERNAME & PASSWORD + PENGATURAN KEAMANAN
  // ==========================================================================
  const [setupUsername, setSetupUsername] = useState('');
  const [setupPassword, setSetupPassword] = useState('');
  const [setupConfirmPassword, setSetupConfirmPassword] = useState('');
  const [showSetupUser, setShowSetupUser] = useState(false);
  const [showSetupPass, setShowSetupPass] = useState(false);
  const [setupError, setSetupError] = useState('');

  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginUser, setShowLoginUser] = useState(false);
  const [showLoginPass, setShowLoginPass] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [isSubmittingCreds, setIsSubmittingCreds] = useState(false);

  const [currentCredPassword, setCurrentCredPassword] = useState('');
  const [newCredUsername, setNewCredUsername] = useState(adminCredentialUsername || '');
  const [newCredPassword, setNewCredPassword] = useState('');
  const [confirmNewCredPassword, setConfirmNewCredPassword] = useState('');
  const [showChangeUser, setShowChangeUser] = useState(false);
  const [showChangePass, setShowChangePass] = useState(false);
  const [changeCredError, setChangeCredError] = useState('');
  const [isChangingCreds, setIsChangingCreds] = useState(false);

  const [isRecoveryMode, setIsRecoveryMode] = useState(false);
  const [recoverUsername, setRecoverUsername] = useState('');
  const [recoverPassword, setRecoverPassword] = useState('');
  const [recoverConfirmPassword, setRecoverConfirmPassword] = useState('');
  const [showRecoverUser, setShowRecoverUser] = useState(false);
  const [showRecoverPass, setShowRecoverPass] = useState(false);
  const [recoverError, setRecoverError] = useState('');
  const [isRecovering, setIsRecovering] = useState(false);

  useEffect(() => {
    if (adminCredentialUsername) {
      setNewCredUsername((prev) => prev || adminCredentialUsername);
    }
  }, [adminCredentialUsername]);

  const handleSetupSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSetupError('');
    const trimmedUser = setupUsername.trim();
    if (trimmedUser.length < 3 || !/^[a-zA-Z0-9._-]+$/.test(trimmedUser)) {
      setSetupError(t.auth.setupUsernameErr);
      return;
    }
    if (setupPassword.length < 6) {
      setSetupError(t.auth.setupPasswordErr);
      return;
    }
    if (setupPassword !== setupConfirmPassword) {
      setSetupError(t.auth.setupMismatchErr);
      return;
    }

    setIsSubmittingCreds(true);
    try {
      const result = await onCredentialSetup(trimmedUser, setupPassword);
      if (!result.ok) {
        setSetupError(result.error || t.auth.loginFailedTitle);
      } else {
        setSetupPassword('');
        setSetupConfirmPassword('');
      }
    } finally {
      setIsSubmittingCreds(false);
    }
  };

  const handleLoginSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoginError('');
    if (!loginUsername.trim() || !loginPassword) {
      setLoginError(t.auth.loginSubtitle);
      return;
    }
    setIsSubmittingCreds(true);
    try {
      const result = await onCredentialLogin(loginUsername.trim(), loginPassword);
      if (!result.ok) {
        setLoginError(result.error || t.auth.loginFailedTitle);
      } else {
        setLoginPassword('');
      }
    } finally {
      setIsSubmittingCreds(false);
    }
  };

  const handleChangeCredentialsSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setChangeCredError('');
    const trimmedNewUser = newCredUsername.trim();
    if (!currentCredPassword) {
      setChangeCredError(t.auth.setupPasswordErr);
      return;
    }
    if (trimmedNewUser.length < 3 || !/^[a-zA-Z0-9._-]+$/.test(trimmedNewUser)) {
      setChangeCredError(t.auth.setupUsernameErr);
      return;
    }
    if (newCredPassword.length < 6) {
      setChangeCredError(t.auth.setupPasswordErr);
      return;
    }
    if (newCredPassword !== confirmNewCredPassword) {
      setChangeCredError(t.auth.setupMismatchErr);
      return;
    }

    setIsChangingCreds(true);
    try {
      const result = await onCredentialChange(currentCredPassword, trimmedNewUser, newCredPassword);
      if (!result.ok) {
        setChangeCredError(result.error || t.auth.loginFailedTitle);
      } else {
        setCurrentCredPassword('');
        setNewCredPassword('');
        setConfirmNewCredPassword('');
        onToast(t.auth.credentialsUpdatedTitle, '•'.repeat(Math.max(6, trimmedNewUser.length)));
      }
    } finally {
      setIsChangingCreds(false);
    }
  };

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

  const handlePhotoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      onToast(t.messages.invalidFileTitle, t.messages.invalidFileDesc);
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      onToast(t.messages.fileTooLargeTitle, t.messages.fileTooLargeDesc);
      return;
    }

    try {
      const compressedDataUrl = await compressImageFileToDataUrl(file);
      if (!compressedDataUrl) {
        onToast(t.messages.invalidFileTitle, t.messages.invalidFileDesc);
        return;
      }
      const updatedProfile = { ...profileForm, photoSrc: compressedDataUrl };
      setProfileForm(updatedProfile);
      await onSave({ ...data, profile: updatedProfile }, t.messages.photoSaved);
    } catch {
      onToast(t.messages.invalidFileTitle, t.messages.invalidFileDesc);
    }
  };

  const handleRemovePhoto = () => {
    const updatedProfile = { ...profileForm, photoSrc: null };
    setProfileForm(updatedProfile);
    onSave({ ...data, profile: updatedProfile }, t.messages.photoRemoved);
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
    onSave({ ...data, profile: updatedProfile }, t.messages.profileSaved);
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
      onToast(t.messages.skillRequiredTitle, t.messages.skillRequiredDesc);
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
      editingSkillId ? t.messages.skillUpdated : t.messages.skillAdded
    );
    resetSkillForm();
  };

  const handleDeleteSkill = (id: string) => {
    const nextSkills = data.skills.filter((s) => s.id !== id);
    onSave({ ...data, skills: nextSkills }, t.messages.skillDeleted);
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
      onToast(t.messages.projRequiredTitle, t.messages.projRequiredDesc);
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
      editingProjectId ? t.messages.projUpdated : t.messages.projAdded
    );
    resetProjectForm();
  };

  const handleDeleteProject = (id: string) => {
    const nextProjects = data.projects.filter((p) => p.id !== id);
    onSave({ ...data, projects: nextProjects }, t.messages.projDeleted);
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
      onToast(t.messages.eduRequiredTitle, t.messages.eduRequiredDesc);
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
      editingEduId ? t.messages.eduUpdated : t.messages.eduAdded
    );
    resetEduForm();
  };

  const handleDeleteEdu = (id: string) => {
    const nextEdu = data.education.filter((item) => item.id !== id);
    onSave({ ...data, education: nextEdu }, t.messages.eduDeleted);
    if (editingEduId === id) resetEduForm();
  };

  const handleMoveEdu = (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= data.education.length) return;
    const nextEdu = [...data.education];
    const [moved] = nextEdu.splice(index, 1);
    nextEdu.splice(targetIndex, 0, moved);
    onSave({ ...data, education: nextEdu }, t.messages.eduMoved);
  };

  // ==========================================================================
  // STATE TAB SERTIFIKAT (CERTIFICATES)
  // ==========================================================================
  const certFileInputRef = useRef<HTMLInputElement>(null);
  const [editingCertId, setEditingCertId] = useState<string | null>(null);
  const [certTitle, setCertTitle] = useState('');
  const [certIssuer, setCertIssuer] = useState('');
  const [certIssueDate, setCertIssueDate] = useState('');
  const [certCategory, setCertCategory] = useState('Web Development');
  const [certCredentialId, setCertCredentialId] = useState('');
  const [certCredentialUrl, setCertCredentialUrl] = useState('');
  const [certDescription, setCertDescription] = useState('');
  const [certImageSrc, setCertImageSrc] = useState<string | null>(null);
  const [certSortOrder, setCertSortOrder] = useState<number | null>(null);
  const [isProcessingCertImage, setIsProcessingCertImage] = useState(false);

  const certCategories = [
    'Web Development',
    'Programming',
    'Database',
    'Kompetisi / Seminar',
    'Lainnya'
  ];

  const resetCertForm = () => {
    setEditingCertId(null);
    setCertTitle('');
    setCertIssuer('');
    setCertIssueDate('');
    setCertCategory('Web Development');
    setCertCredentialId('');
    setCertCredentialUrl('');
    setCertDescription('');
    setCertImageSrc(null);
    setCertSortOrder(null);
  };

  const startEditCert = (cert: CertificateItem) => {
    setEditingCertId(cert.id);
    setCertTitle(cert.title);
    setCertIssuer(cert.issuer);
    setCertIssueDate(cert.issueDate);
    setCertCategory(cert.category || 'Web Development');
    setCertCredentialId(cert.credentialId);
    setCertCredentialUrl(cert.credentialUrl);
    setCertDescription(cert.description);
    setCertImageSrc(cert.imageSrc);
    setCertSortOrder(cert.sortOrder);
  };

  const handleCertImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      onToast(t.messages.invalidFileTitle, t.messages.invalidFileDesc);
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      onToast(t.messages.fileTooLargeTitle, t.messages.certTooLargeDesc);
      return;
    }

    setIsProcessingCertImage(true);
    try {
      const compressed = await compressCertificateImageFileToDataUrl(file);
      if (!compressed) {
        onToast(t.messages.invalidFileTitle, t.messages.invalidFileDesc);
        return;
      }
      setCertImageSrc(compressed);
      onToast(t.messages.certImageReady, file.name);
    } catch {
      onToast(t.messages.invalidFileTitle, t.messages.invalidFileDesc);
    } finally {
      setIsProcessingCertImage(false);
    }
  };

  const handleSubmitCert = async (e: FormEvent) => {
    e.preventDefault();
    if (!certTitle.trim() || !certIssuer.trim()) {
      onToast(t.messages.certRequiredTitle, t.messages.certRequiredDesc);
      return;
    }

    const certItem: CertificateItem = {
      id: editingCertId || `cert-${Date.now()}`,
      title: certTitle.trim(),
      issuer: certIssuer.trim(),
      issueDate: certIssueDate.trim(),
      category: certCategory.trim() || 'Web Development',
      credentialId: certCredentialId.trim(),
      credentialUrl: certCredentialUrl.trim(),
      description: certDescription.trim(),
      imageSrc: certImageSrc,
      sortOrder: editingCertId && certSortOrder !== null ? certSortOrder : Date.now()
    };

    await onSaveCertificate(certItem, Boolean(editingCertId));
    resetCertForm();
  };

  const handleDeleteCert = async (certId: string) => {
    await onDeleteCertificate(certId);
    if (editingCertId === certId) resetCertForm();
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
              <span>{t.backToSite}</span>
            </button>
            <div className="hidden sm:block">
              <h1 className="font-bold text-base leading-tight">{t.title}</h1>
              <p className="text-[11px] font-mono text-slate-400">{t.subtitle}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {adminCredentialAuthenticated && authUser && isAuthorized && (
              <div
                className={`hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-mono ${
                  hasCloudData
                    ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-400'
                    : 'bg-amber-500/10 border-amber-500/25 text-amber-400'
                }`}
              >
                {isSavingCloud ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>{t.savingLabel}</span>
                  </>
                ) : hasCloudData ? (
                  <>
                    <Cloud className="w-3.5 h-3.5" />
                    <span>{t.cloudSynced}</span>
                  </>
                ) : (
                  <>
                    <CloudOff className="w-3.5 h-3.5" />
                    <span>{t.cloudNotSyncedYet}</span>
                  </>
                )}
              </div>
            )}

            <button
              type="button"
              onClick={onToggleLang}
              aria-label={UI_TEXT[lang].nav.switchLanguage}
              title={UI_TEXT[lang].nav.switchLanguage}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-mono font-semibold transition-colors cursor-pointer ${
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
              onClick={onToggleTheme}
              aria-label={t.themeAria}
              className={`p-2.5 rounded-xl border transition-colors cursor-pointer ${
                isDark
                  ? 'bg-[#0D1224] border-slate-800 text-amber-400 hover:border-slate-700'
                  : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {adminCredentialAuthenticated && authUser && isAuthorized && (
              <>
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
                    <span className="hidden sm:inline">{t.resetBtn}</span>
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
                      {t.confirmResetBtn}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className={`px-2.5 py-2 rounded-xl border text-xs cursor-pointer ${
                        isDark ? 'border-slate-700 text-slate-300' : 'border-slate-300 text-slate-700'
                      }`}
                    >
                      {t.cancelBtn}
                    </button>
                  </div>
                )}

                <button
                  type="button"
                  onClick={onSignOut}
                  title={authUser.email || t.signOutBtn}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
                    isDark
                      ? 'bg-[#0D1224] hover:bg-slate-800 border-slate-800 text-slate-300'
                      : 'bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-700'
                  }`}
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{t.signOutBtn}</span>
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {!adminSessionChecked || isAuthChecking ? (
        <main className="max-w-lg mx-auto px-4 py-24 text-center">
          <div className={cardCls}>
            <Loader2 className="w-8 h-8 text-blue-400 animate-spin mx-auto mb-3" />
            <p className="text-sm text-slate-400">{t.auth.checking}</p>
          </div>
        </main>
      ) : adminNeedsSetup ? (
        <main className="max-w-md mx-auto px-4 py-16">
          <form onSubmit={handleSetupSubmit} className={`${cardCls} space-y-5 p-8`}>
            <div className="text-center space-y-2">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-600/20 to-purple-600/20 border border-blue-500/30 text-blue-400 flex items-center justify-center mx-auto mb-3">
                <KeyRound className="w-7 h-7" />
              </div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-xs font-mono text-blue-400">
                {t.auth.stepOneBadge}
              </span>
              <h2 className="text-2xl font-bold">{t.auth.setupTitle}</h2>
              <p className={`text-sm leading-relaxed ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                {t.auth.setupSubtitle}
              </p>
            </div>

            {setupError && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-medium">
                {setupError}
              </div>
            )}

            <div>
              <label className={labelCls}>{t.auth.usernameLabel}</label>
              <div className="relative">
                <input
                  type={showSetupUser ? 'text' : 'password'}
                  autoComplete="username"
                  placeholder={t.auth.usernamePlaceholder}
                  className={`${inputCls} pr-10`}
                  value={setupUsername}
                  onChange={(e) => setSetupUsername(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowSetupUser(!showSetupUser)}
                  aria-label={showSetupUser ? t.auth.hidePassAria : t.auth.showPassAria}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 cursor-pointer"
                >
                  {showSetupUser ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className={labelCls}>{t.auth.passwordLabel}</label>
              <div className="relative">
                <input
                  type={showSetupPass ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder={t.auth.passwordPlaceholder}
                  className={`${inputCls} pr-10`}
                  value={setupPassword}
                  onChange={(e) => setSetupPassword(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowSetupPass(!showSetupPass)}
                  aria-label={showSetupPass ? t.auth.hidePassAria : t.auth.showPassAria}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 cursor-pointer"
                >
                  {showSetupPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className={labelCls}>{t.auth.confirmPasswordLabel}</label>
              <input
                type={showSetupPass ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder={t.auth.confirmPasswordPlaceholder}
                className={inputCls}
                value={setupConfirmPassword}
                onChange={(e) => setSetupConfirmPassword(e.target.value)}
              />
            </div>

            <button
              type="submit"
              disabled={isSubmittingCreds}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 disabled:opacity-60 text-white text-sm font-semibold shadow-lg shadow-blue-600/25 cursor-pointer"
            >
              {isSubmittingCreds ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <KeyRound className="w-4 h-4" />
              )}
              <span>{t.auth.setupSubmitBtn}</span>
            </button>
          </form>
        </main>
      ) : !adminCredentialAuthenticated ? (
        <main className="max-w-md mx-auto px-4 py-16">
          {!isRecoveryMode ? (
            <form onSubmit={handleLoginSubmit} className={`${cardCls} space-y-5 p-8`}>
              <div className="text-center space-y-2">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-600/20 to-purple-600/20 border border-blue-500/30 text-blue-400 flex items-center justify-center mx-auto mb-3">
                  <Lock className="w-7 h-7" />
                </div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-xs font-mono text-blue-400">
                  {t.auth.badge}
                </span>
                <h2 className="text-2xl font-bold">{t.auth.loginTitle}</h2>
                <p className={`text-sm leading-relaxed ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                  {t.auth.loginSubtitle}
                </p>
              </div>

              {loginError && (
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-medium">
                  {loginError}
                </div>
              )}

              <div>
                <label className={labelCls}>{t.auth.usernameLabel}</label>
                <div className="relative">
                  <input
                    type={showLoginUser ? 'text' : 'password'}
                    autoComplete="username"
                    placeholder={t.auth.usernamePlaceholder}
                    className={`${inputCls} pr-10`}
                    value={loginUsername}
                    onChange={(e) => setLoginUsername(e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => setShowLoginUser(!showLoginUser)}
                    aria-label={showLoginUser ? t.auth.hidePassAria : t.auth.showPassAria}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 cursor-pointer"
                  >
                    {showLoginUser ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className={labelCls}>{t.auth.passwordLabel}</label>
                <div className="relative">
                  <input
                    type={showLoginPass ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder={t.auth.passwordPlaceholder}
                    className={`${inputCls} pr-10`}
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => setShowLoginPass(!showLoginPass)}
                    aria-label={showLoginPass ? t.auth.hidePassAria : t.auth.showPassAria}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 cursor-pointer"
                  >
                    {showLoginPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmittingCreds}
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 disabled:opacity-60 text-white text-sm font-semibold shadow-lg shadow-blue-600/25 cursor-pointer"
              >
                {isSubmittingCreds ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Lock className="w-4 h-4" />
                )}
                <span>{t.auth.loginSubmitBtn}</span>
              </button>

              <div className="text-center pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setRecoverError('');
                    setLoginError('');
                    setIsRecoveryMode(true);
                  }}
                  className="text-xs font-medium text-blue-400 hover:text-blue-300 underline-offset-4 hover:underline cursor-pointer"
                >
                  {t.auth.forgotCredsLink}
                </button>
              </div>
            </form>
          ) : (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setRecoverError('');
                const trimmedUser = recoverUsername.trim();
                if (trimmedUser.length < 3 || !/^[a-zA-Z0-9._-]+$/.test(trimmedUser)) {
                  setRecoverError(t.auth.setupUsernameErr);
                  return;
                }
                if (recoverPassword.length < 6) {
                  setRecoverError(t.auth.setupPasswordErr);
                  return;
                }
                if (recoverPassword !== recoverConfirmPassword) {
                  setRecoverError(t.auth.setupMismatchErr);
                  return;
                }
                setIsRecovering(true);
                try {
                  const res = await onRecoverWithGoogle(trimmedUser, recoverPassword);
                  if (!res.ok) {
                    setRecoverError(res.error || t.auth.loginFailedTitle);
                  } else {
                    setRecoverUsername('');
                    setRecoverPassword('');
                    setRecoverConfirmPassword('');
                    setIsRecoveryMode(false);
                  }
                } finally {
                  setIsRecovering(false);
                }
              }}
              className={`${cardCls} space-y-5 p-8`}
            >
              <div className="text-center space-y-2">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-500/20 to-blue-600/20 border border-amber-500/30 text-amber-400 flex items-center justify-center mx-auto mb-3">
                  <KeyRound className="w-7 h-7" />
                </div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-xs font-mono text-amber-400">
                  {t.auth.recoveryBadge}
                </span>
                <h2 className="text-2xl font-bold">{t.auth.recoveryTitle}</h2>
                <p className={`text-sm leading-relaxed ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                  {t.auth.recoveryFileDesc}
                </p>
              </div>

              {recoverError && (
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-medium">
                  {recoverError}
                </div>
              )}

              <div>
                <label className={labelCls}>{t.auth.newUsernameLabel}</label>
                <div className="relative">
                  <input
                    type={showRecoverUser ? 'text' : 'password'}
                    autoComplete="username"
                    placeholder={t.auth.usernamePlaceholder}
                    className={`${inputCls} pr-10`}
                    value={recoverUsername}
                    onChange={(e) => setRecoverUsername(e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => setShowRecoverUser(!showRecoverUser)}
                    aria-label={showRecoverUser ? t.auth.hidePassAria : t.auth.showPassAria}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 cursor-pointer"
                  >
                    {showRecoverUser ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className={labelCls}>{t.auth.newPasswordLabel}</label>
                <div className="relative">
                  <input
                    type={showRecoverPass ? 'text' : 'password'}
                    autoComplete="new-password"
                    placeholder={t.auth.passwordPlaceholder}
                    className={`${inputCls} pr-10`}
                    value={recoverPassword}
                    onChange={(e) => setRecoverPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => setShowRecoverPass(!showRecoverPass)}
                    aria-label={showRecoverPass ? t.auth.hidePassAria : t.auth.showPassAria}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 cursor-pointer"
                  >
                    {showRecoverPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className={labelCls}>{t.auth.confirmNewPasswordLabel}</label>
                <input
                  type={showRecoverPass ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder={t.auth.confirmPasswordPlaceholder}
                  className={inputCls}
                  value={recoverConfirmPassword}
                  onChange={(e) => setRecoverConfirmPassword(e.target.value)}
                />
              </div>

              <button
                type="submit"
                disabled={isRecovering}
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 disabled:opacity-60 text-white text-sm font-semibold shadow-lg shadow-blue-600/25 cursor-pointer"
              >
                {isRecovering ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Cloud className="w-4 h-4" />
                )}
                <span>{t.auth.recoveryFileSubmitBtn}</span>
              </button>

              <div className="text-center pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setRecoverError('');
                    setIsRecoveryMode(false);
                  }}
                  className={`inline-flex items-center gap-1.5 text-xs font-medium cursor-pointer ${
                    isDark ? 'text-slate-400 hover:text-slate-200' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>{t.auth.backToLoginBtn}</span>
                </button>
              </div>
            </form>
          )}
        </main>
      ) : !authUser ? (
        <main className="max-w-lg mx-auto px-4 py-20">
          <div className={`${cardCls} text-center space-y-5 p-8`}>
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-600/20 to-purple-600/20 border border-blue-500/30 text-blue-400 flex items-center justify-center mx-auto">
              <Cloud className="w-7 h-7" />
            </div>
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-xs font-mono text-emerald-400">
                {t.auth.stepTwoBadge}
              </span>
              <h2 className="text-2xl font-bold">{t.auth.stepTwoTitle}</h2>
              <p className={`text-sm leading-relaxed ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                {t.auth.stepTwoSubtitle}
              </p>
            </div>
            <button
              type="button"
              onClick={onSignIn}
              className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white text-sm font-semibold shadow-lg shadow-blue-600/25 cursor-pointer"
            >
              <Cloud className="w-4 h-4" />
              <span>{t.auth.googleBtn}</span>
            </button>
            <button
              type="button"
              onClick={onCredentialLogout}
              className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border text-xs font-medium cursor-pointer ${
                isDark
                  ? 'border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                  : 'border-slate-200 text-slate-600 hover:bg-slate-100'
              }`}
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{t.auth.lockGateBtn}</span>
            </button>
          </div>
        </main>
      ) : !isAuthorized ? (
        <main className="max-w-lg mx-auto px-4 py-20">
          <div className={`${cardCls} text-center space-y-5 p-8`}>
            <div className="w-14 h-14 rounded-2xl bg-rose-500/15 border border-rose-500/30 text-rose-400 flex items-center justify-center mx-auto">
              <ShieldAlert className="w-7 h-7" />
            </div>
            <div className="space-y-2">
              <h2 className="text-xl font-bold">{t.auth.unauthorizedTitle}</h2>
              <p className="text-xs font-mono text-blue-400">{authUser.email}</p>
              <p className={`text-sm leading-relaxed ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                {t.auth.unauthorizedDesc}
              </p>
            </div>
            <button
              type="button"
              onClick={onSignOut}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-sm font-semibold cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>{t.auth.switchAccountBtn}</span>
            </button>
          </div>
        </main>
      ) : (
        <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
          {/* Banner migrasi jika ada perubahan lokal yang belum tersinkron ke Cloud */}
          {!hasCloudData && hasUnsyncedLocal && (
            <div
              className={`rounded-2xl border p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                isDark
                  ? 'bg-blue-950/35 border-blue-500/40 text-slate-100'
                  : 'bg-blue-50 border-blue-200 text-slate-900'
              }`}
            >
              <div className="space-y-1">
                <div className="font-bold text-sm sm:text-base flex items-center gap-2 text-blue-400">
                  <UploadCloud className="w-4 h-4 shrink-0" />
                  <span>{t.auth.localBannerTitle}</span>
                </div>
                <p className={`text-xs sm:text-sm ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                  {t.auth.localBannerDesc}
                </p>
              </div>
              <button
                type="button"
                disabled={isSavingCloud}
                onClick={onSyncLocalToCloud}
                className="shrink-0 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 disabled:opacity-60 text-white text-xs sm:text-sm font-semibold cursor-pointer"
              >
                {isSavingCloud ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <UploadCloud className="w-4 h-4" />
                )}
                <span>{t.auth.syncLocalBtn}</span>
              </button>
            </div>
          )}

          {/* Tabs Navigation */}
          <div
            className={`flex flex-wrap gap-2 p-1.5 rounded-2xl border ${
              isDark ? 'bg-[#0D1224] border-slate-800' : 'bg-white border-slate-200'
            }`}
          >
          {[
            { id: 'profile' as const, label: t.tabs.profile, icon: User },
            { id: 'skills' as const, label: `${t.tabs.skills} (${data.skills.length})`, icon: Code2 },
            { id: 'projects' as const, label: `${t.tabs.projects} (${data.projects.length})`, icon: FolderGit2 },
            {
              id: 'education' as const,
              label: `${t.tabs.education} (${data.education.length})`,
              icon: GraduationCap
            },
            {
              id: 'certificates' as const,
              label: `${t.tabs.certificates} (${certificates.length})`,
              icon: Award
            },
            {
              id: 'inbox' as const,
              label:
                unreadMessagesCount > 0
                  ? `${t.tabs.inbox} (${unreadMessagesCount} / ${contactMessages.length})`
                  : `${t.tabs.inbox} (${contactMessages.length})`,
              icon: Inbox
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
                <h2 className="text-lg font-bold">{t.profile.photoTitle}</h2>
                <p className="text-xs text-slate-400 mt-1">{t.profile.photoDesc}</p>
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
                      <p className="text-xs text-slate-400">{t.profile.noPhoto}</p>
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
                    <span>{profileForm.photoSrc ? t.profile.changePhoto : t.profile.addPhoto}</span>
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
                      <span>{t.profile.removePhoto}</span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Form Edit Identitas & Teks Profil */}
            <form onSubmit={handleSaveProfile} className={`lg:col-span-8 ${cardCls} space-y-4`}>
              <h2 className="text-lg font-bold">{t.profile.formTitle}</h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>{t.profile.fullName}</label>
                  <input
                    type="text"
                    className={inputCls}
                    value={profileForm.fullName}
                    onChange={(e) => setProfileForm({ ...profileForm, fullName: e.target.value })}
                  />
                </div>
                <div>
                  <label className={labelCls}>{t.profile.monogram}</label>
                  <input
                    type="text"
                    maxLength={3}
                    className={inputCls}
                    value={profileForm.monogram}
                    onChange={(e) => setProfileForm({ ...profileForm, monogram: e.target.value })}
                  />
                </div>
                <div>
                  <label className={labelCls}>{t.profile.profession}</label>
                  <input
                    type="text"
                    className={inputCls}
                    value={profileForm.profession}
                    onChange={(e) => setProfileForm({ ...profileForm, profession: e.target.value })}
                  />
                </div>
                <div>
                  <label className={labelCls}>{t.profile.status}</label>
                  <input
                    type="text"
                    className={inputCls}
                    value={profileForm.status}
                    onChange={(e) => setProfileForm({ ...profileForm, status: e.target.value })}
                  />
                </div>
                <div>
                  <label className={labelCls}>{t.profile.institution}</label>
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
                  <label className={labelCls}>{t.profile.studyProgram}</label>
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
                  <label className={labelCls}>{t.profile.location}</label>
                  <input
                    type="text"
                    className={inputCls}
                    value={profileForm.location}
                    onChange={(e) => setProfileForm({ ...profileForm, location: e.target.value })}
                  />
                </div>
                <div>
                  <label className={labelCls}>{t.profile.email}</label>
                  <input
                    type="email"
                    className={inputCls}
                    value={profileForm.email}
                    onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className={labelCls}>{t.profile.roles}</label>
                <input
                  type="text"
                  className={inputCls}
                  value={rolesInput}
                  onChange={(e) => setRolesInput(e.target.value)}
                />
              </div>

              <div>
                <label className={labelCls}>{t.profile.heroBio}</label>
                <textarea
                  rows={2}
                  className={inputCls}
                  value={profileForm.heroBio}
                  onChange={(e) => setProfileForm({ ...profileForm, heroBio: e.target.value })}
                />
              </div>

              <div>
                <label className={labelCls}>{t.profile.aboutIntro}</label>
                <textarea
                  rows={3}
                  className={inputCls}
                  value={profileForm.aboutIntro}
                  onChange={(e) => setProfileForm({ ...profileForm, aboutIntro: e.target.value })}
                />
              </div>

              <div>
                <label className={labelCls}>{t.profile.aboutStory}</label>
                <textarea
                  rows={3}
                  className={inputCls}
                  value={profileForm.aboutStory}
                  onChange={(e) => setProfileForm({ ...profileForm, aboutStory: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className={labelCls}>{t.profile.githubUrl}</label>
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
                  <label className={labelCls}>{t.profile.linkedinUrl}</label>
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
                  <label className={labelCls}>{t.profile.instagramUrl}</label>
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
                  <span>{t.profile.saveBtn}</span>
                </button>
              </div>
            </form>

            {/* Kartu Pengaturan Keamanan Username & Password Admin */}
            <div className={`lg:col-span-12 ${cardCls} space-y-4`}>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h2 className="text-lg font-bold flex items-center gap-2">
                    <KeyRound className="w-4 h-4 text-blue-400" />
                    <span>{t.auth.securityCardTitle}</span>
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">{t.auth.securityCardDesc}</p>
                </div>
                {adminCredentialUsername && (
                  <div className="text-xs font-mono text-blue-400">
                    {t.auth.currentUserLabel}:{' '}
                    <span className="font-semibold tracking-widest">
                      {showChangeUser
                        ? adminCredentialUsername
                        : '•'.repeat(Math.max(6, adminCredentialUsername.length))}
                    </span>
                  </div>
                )}
              </div>

              <form
                onSubmit={handleChangeCredentialsSubmit}
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end"
              >
                {changeCredError && (
                  <div className="sm:col-span-2 lg:col-span-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-medium">
                    {changeCredError}
                  </div>
                )}

                <div>
                  <label className={labelCls}>{t.auth.currentPasswordLabel}</label>
                  <input
                    type={showChangePass ? 'text' : 'password'}
                    autoComplete="current-password"
                    className={inputCls}
                    value={currentCredPassword}
                    onChange={(e) => setCurrentCredPassword(e.target.value)}
                  />
                </div>

                <div>
                  <label className={labelCls}>{t.auth.newUsernameLabel}</label>
                  <div className="relative">
                    <input
                      type={showChangeUser ? 'text' : 'password'}
                      autoComplete="username"
                      className={`${inputCls} pr-10`}
                      value={newCredUsername}
                      onChange={(e) => setNewCredUsername(e.target.value)}
                    />
                    <button
                      type="button"
                      onClick={() => setShowChangeUser(!showChangeUser)}
                      aria-label={showChangeUser ? t.auth.hidePassAria : t.auth.showPassAria}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 cursor-pointer"
                    >
                      {showChangeUser ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className={labelCls}>{t.auth.newPasswordLabel}</label>
                  <div className="relative">
                    <input
                      type={showChangePass ? 'text' : 'password'}
                      autoComplete="new-password"
                      className={`${inputCls} pr-10`}
                      value={newCredPassword}
                      onChange={(e) => setNewCredPassword(e.target.value)}
                    />
                    <button
                      type="button"
                      onClick={() => setShowChangePass(!showChangePass)}
                      aria-label={showChangePass ? t.auth.hidePassAria : t.auth.showPassAria}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 cursor-pointer"
                    >
                      {showChangePass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className={labelCls}>{t.auth.confirmNewPasswordLabel}</label>
                  <input
                    type={showChangePass ? 'text' : 'password'}
                    autoComplete="new-password"
                    className={inputCls}
                    value={confirmNewCredPassword}
                    onChange={(e) => setConfirmNewCredPassword(e.target.value)}
                  />
                </div>

                <div className="sm:col-span-2 lg:col-span-4 flex flex-wrap items-center gap-3">
                  <button
                    type="submit"
                    disabled={isChangingCreds}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white text-xs sm:text-sm font-semibold disabled:opacity-60 cursor-pointer"
                  >
                    {isChangingCreds ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <KeyRound className="w-4 h-4 text-blue-400" />
                    )}
                    <span>{t.auth.changeCredentialsBtn}</span>
                  </button>

                  <button
                    type="button"
                    disabled={isChangingCreds}
                    onClick={async () => {
                      setChangeCredError('');
                      const trimmedNewUser = newCredUsername.trim();
                      if (trimmedNewUser.length < 3 || !/^[a-zA-Z0-9._-]+$/.test(trimmedNewUser)) {
                        setChangeCredError(t.auth.setupUsernameErr);
                        return;
                      }
                      if (newCredPassword.length < 6) {
                        setChangeCredError(t.auth.setupPasswordErr);
                        return;
                      }
                      if (newCredPassword !== confirmNewCredPassword) {
                        setChangeCredError(t.auth.setupMismatchErr);
                        return;
                      }
                      setIsChangingCreds(true);
                      try {
                        const result = await onRecoverWithGoogle(trimmedNewUser, newCredPassword);
                        if (!result.ok) {
                          setChangeCredError(result.error || t.auth.loginFailedTitle);
                        } else {
                          setCurrentCredPassword('');
                          setNewCredPassword('');
                          setConfirmNewCredPassword('');
                        }
                      } finally {
                        setIsChangingCreds(false);
                      }
                    }}
                    className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border text-xs sm:text-sm font-semibold disabled:opacity-60 cursor-pointer ${
                      isDark
                        ? 'bg-blue-500/10 hover:bg-blue-500/20 border-blue-500/30 text-blue-300'
                        : 'bg-blue-50 hover:bg-blue-100 border-blue-200 text-blue-700'
                    }`}
                  >
                    <Cloud className="w-4 h-4" />
                    <span>{t.auth.resetViaGoogleBtn}</span>
                  </button>
                </div>
              </form>
            </div>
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
                  {editingSkillId ? t.skills.editTitle : t.skills.addTitle}
                </h2>
                {editingSkillId && (
                  <button
                    type="button"
                    onClick={resetSkillForm}
                    className="text-xs text-slate-400 hover:text-white inline-flex items-center gap-1 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" /> {t.cancelBtn}
                  </button>
                )}
              </div>

              <div>
                <label className={labelCls}>{t.skills.name}</label>
                <input
                  type="text"
                  placeholder={t.skills.namePlaceholder}
                  className={inputCls}
                  value={skillName}
                  onChange={(e) => setSkillName(e.target.value)}
                />
              </div>

              <div>
                <label className={labelCls}>{t.skills.category}</label>
                <input
                  type="text"
                  placeholder={t.skills.categoryPlaceholder}
                  className={inputCls}
                  value={skillCategory}
                  onChange={(e) => setSkillCategory(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelCls}>{t.skills.icon}</label>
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
                  <label className={labelCls}>{t.skills.colorTheme}</label>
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
                <label className={labelCls}>{t.skills.description}</label>
                <textarea
                  rows={3}
                  placeholder={t.skills.descPlaceholder}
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
                <span>{editingSkillId ? t.skills.saveBtn : t.skills.addBtn}</span>
              </button>
            </form>

            <div className={`lg:col-span-7 ${cardCls} space-y-4`}>
              <h2 className="text-lg font-bold">
                {t.skills.listTitle} ({data.skills.length})
              </h2>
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
                          <div className="font-bold text-sm truncate">{skill.name}</div>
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
                          aria-label={`Delete ${skill.name}`}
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
                  {editingProjectId ? t.projects.editTitle : t.projects.addTitle}
                </h2>
                {editingProjectId && (
                  <button
                    type="button"
                    onClick={resetProjectForm}
                    className="text-xs text-slate-400 hover:text-white inline-flex items-center gap-1 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" /> {t.cancelBtn}
                  </button>
                )}
              </div>

              <div>
                <label className={labelCls}>{t.projects.title}</label>
                <input
                  type="text"
                  placeholder={t.projects.titlePlaceholder}
                  className={inputCls}
                  value={projTitle}
                  onChange={(e) => setProjTitle(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelCls}>{t.projects.category}</label>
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
                  <label className={labelCls}>{t.projects.tagLabel}</label>
                  <input
                    type="text"
                    placeholder={t.projects.tagPlaceholder}
                    className={inputCls}
                    value={projTagLabel}
                    onChange={(e) => setProjTagLabel(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelCls}>{t.projects.icon}</label>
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
                  <label className={labelCls}>{t.projects.gradient}</label>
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
                <label className={labelCls}>{t.projects.shortDesc}</label>
                <textarea
                  rows={2}
                  placeholder={t.projects.shortDescPlaceholder}
                  className={inputCls}
                  value={projShortDesc}
                  onChange={(e) => setProjShortDesc(e.target.value)}
                />
              </div>

              <div>
                <label className={labelCls}>{t.projects.fullDesc}</label>
                <textarea
                  rows={3}
                  placeholder={t.projects.fullDescPlaceholder}
                  className={inputCls}
                  value={projFullDesc}
                  onChange={(e) => setProjFullDesc(e.target.value)}
                />
              </div>

              <div>
                <label className={labelCls}>{t.projects.tech}</label>
                <input
                  type="text"
                  placeholder="HTML, CSS, JavaScript, MySQL"
                  className={inputCls}
                  value={projTechInput}
                  onChange={(e) => setProjTechInput(e.target.value)}
                />
              </div>

              <div>
                <label className={labelCls}>{t.projects.features}</label>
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
                  <label className={labelCls}>{t.projects.demoUrl}</label>
                  <input
                    type="url"
                    className={inputCls}
                    value={projDemoUrl}
                    onChange={(e) => setProjDemoUrl(e.target.value)}
                  />
                </div>
                <div>
                  <label className={labelCls}>{t.projects.repoUrl}</label>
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
                <span>{editingProjectId ? t.projects.saveBtn : t.projects.addBtn}</span>
              </button>
            </form>

            <div className={`lg:col-span-7 ${cardCls} space-y-4`}>
              <h2 className="text-lg font-bold">
                {t.projects.listTitle} ({data.projects.length})
              </h2>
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
                          aria-label={`Delete ${project.title}`}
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
                  {editingEduId ? t.education.editTitle : t.education.addTitle}
                </h2>
                {editingEduId && (
                  <button
                    type="button"
                    onClick={resetEduForm}
                    className="text-xs text-slate-400 hover:text-white inline-flex items-center gap-1 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" /> {t.cancelBtn}
                  </button>
                )}
              </div>

              <div>
                <label className={labelCls}>{t.education.level}</label>
                <select
                  className={inputCls}
                  value={eduLevel}
                  onChange={(e) => handleEduLevelChange(e.target.value as EducationLevel)}
                >
                  {EDUCATION_LEVELS.map((level) => (
                    <option key={level} value={level}>
                      {levelLabels[level]}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelCls}>{t.education.period}</label>
                  <input
                    type="text"
                    placeholder={t.education.periodPlaceholder}
                    className={inputCls}
                    value={eduPeriod}
                    onChange={(e) => setEduPeriod(e.target.value)}
                  />
                </div>
                <div>
                  <label className={labelCls}>{t.education.status}</label>
                  <input
                    type="text"
                    placeholder={t.education.statusPlaceholder}
                    className={inputCls}
                    value={eduStatus}
                    onChange={(e) => setEduStatus(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className={labelCls}>{t.education.institution}</label>
                <input
                  type="text"
                  placeholder={t.education.institutionPlaceholder}
                  className={inputCls}
                  value={eduInstitution}
                  onChange={(e) => setEduInstitution(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className={labelCls}>{t.education.degree}</label>
                  <input
                    type="text"
                    placeholder={t.education.degreePlaceholder}
                    className={inputCls}
                    value={eduDegree}
                    onChange={(e) => setEduDegree(e.target.value)}
                  />
                </div>
                <div>
                  <label className={labelCls}>{t.education.location}</label>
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
                <label className={labelCls}>{t.education.description}</label>
                <textarea
                  rows={3}
                  placeholder={t.education.descPlaceholder}
                  className={inputCls}
                  value={eduDesc}
                  onChange={(e) => setEduDesc(e.target.value)}
                />
              </div>

              <div>
                <label className={labelCls}>{t.education.courses}</label>
                <input
                  type="text"
                  placeholder={t.education.coursesPlaceholder}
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
                <span>{editingEduId ? t.education.saveBtn : t.education.addBtn}</span>
              </button>
            </form>

            <div className={`lg:col-span-7 ${cardCls} space-y-4`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-bold">
                  {t.education.listTitle} ({data.education.length})
                </h2>
                <span className="text-xs text-slate-400">{t.education.orderHint}</span>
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
                          {levelLabels[edu.level || 'Perguruan Tinggi']}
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
                        title={t.education.moveUpTitle}
                        aria-label={`${t.education.moveUpTitle} ${edu.institution}`}
                        className="p-2 rounded-lg border border-slate-700/60 hover:border-blue-500 text-slate-300 hover:text-blue-400 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                      >
                        <ArrowUp className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMoveEdu(index, 1)}
                        disabled={index === data.education.length - 1}
                        title={t.education.moveDownTitle}
                        aria-label={`${t.education.moveDownTitle} ${edu.institution}`}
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
                        aria-label={`Delete ${edu.institution}`}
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

        {/* ==================================================================
            TAB 5: SERTIFIKAT (CERTIFICATES)
        ================================================================== */}
        {activeTab === 'certificates' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <form onSubmit={handleSubmitCert} className={`lg:col-span-5 ${cardCls} space-y-4`}>
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold">
                  {editingCertId ? t.certificates.editTitle : t.certificates.addTitle}
                </h2>
                {editingCertId && (
                  <button
                    type="button"
                    onClick={resetCertForm}
                    className="text-xs text-slate-400 hover:text-white inline-flex items-center gap-1 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" /> {t.cancelBtn}
                  </button>
                )}
              </div>

              {/* Area Upload & Preview Gambar Sertifikat */}
              <div>
                <label className={labelCls}>{t.certificates.imageLabel}</label>
                <input
                  ref={certFileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleCertImageUpload}
                  className="hidden"
                />

                <div
                  className={`rounded-2xl border overflow-hidden ${
                    isDark ? 'bg-slate-950/70 border-slate-800' : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <div className="aspect-[16/10] w-full flex items-center justify-center overflow-hidden">
                    {isProcessingCertImage ? (
                      <div className="flex flex-col items-center gap-2 text-blue-400 p-4">
                        <Loader2 className="w-7 h-7 animate-spin" />
                        <span className="text-xs font-mono">...</span>
                      </div>
                    ) : certImageSrc ? (
                      <img
                        src={certImageSrc}
                        alt={certTitle || 'Preview'}
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <button
                        type="button"
                        onClick={() => certFileInputRef.current?.click()}
                        className="w-full h-full flex flex-col items-center justify-center gap-2 p-6 text-center hover:bg-blue-500/5 transition-colors cursor-pointer"
                      >
                        <div className="w-11 h-11 rounded-xl bg-blue-500/15 border border-blue-500/25 text-blue-400 flex items-center justify-center">
                          <ImageIcon className="w-5 h-5" />
                        </div>
                        <span className="text-xs font-medium text-slate-400">
                          {t.certificates.noImage}
                        </span>
                      </button>
                    )}
                  </div>

                  <div
                    className={`px-3 py-2.5 border-t flex flex-wrap items-center gap-2 ${
                      isDark ? 'border-slate-800' : 'border-slate-200'
                    }`}
                  >
                    <button
                      type="button"
                      disabled={isProcessingCertImage}
                      onClick={() => certFileInputRef.current?.click()}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-blue-600/15 hover:bg-blue-600/25 border border-blue-500/30 text-blue-400 text-xs font-semibold cursor-pointer disabled:opacity-50"
                    >
                      <UploadCloud className="w-3.5 h-3.5" />
                      <span>
                        {certImageSrc ? t.certificates.changeBtn : t.certificates.uploadBtn}
                      </span>
                    </button>

                    {certImageSrc && (
                      <button
                        type="button"
                        onClick={() => setCertImageSrc(null)}
                        className={`inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl border text-xs font-semibold cursor-pointer ${
                          isDark
                            ? 'border-slate-700 text-rose-400 hover:bg-rose-950/50'
                            : 'border-rose-200 text-rose-600 hover:bg-rose-50'
                        }`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>{t.certificates.removeBtn}</span>
                      </button>
                    )}
                  </div>
                </div>
                <p className="text-[11px] text-slate-400 mt-1.5">{t.certificates.imageHint}</p>
              </div>

              <div>
                <label className={labelCls}>{t.certificates.title}</label>
                <input
                  type="text"
                  placeholder={t.certificates.titlePlaceholder}
                  className={inputCls}
                  value={certTitle}
                  onChange={(e) => setCertTitle(e.target.value)}
                />
              </div>

              <div>
                <label className={labelCls}>{t.certificates.issuer}</label>
                <input
                  type="text"
                  placeholder={t.certificates.issuerPlaceholder}
                  className={inputCls}
                  value={certIssuer}
                  onChange={(e) => setCertIssuer(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelCls}>{t.certificates.issueDate}</label>
                  <input
                    type="text"
                    placeholder={t.certificates.issueDatePlaceholder}
                    className={inputCls}
                    value={certIssueDate}
                    onChange={(e) => setCertIssueDate(e.target.value)}
                  />
                </div>
                <div>
                  <label className={labelCls}>{t.certificates.category}</label>
                  <select
                    className={inputCls}
                    value={certCategory}
                    onChange={(e) => setCertCategory(e.target.value)}
                  >
                    {certCategories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className={labelCls}>{t.certificates.credentialId}</label>
                  <input
                    type="text"
                    placeholder={t.certificates.credentialIdPlaceholder}
                    className={inputCls}
                    value={certCredentialId}
                    onChange={(e) => setCertCredentialId(e.target.value)}
                  />
                </div>
                <div>
                  <label className={labelCls}>{t.certificates.credentialUrl}</label>
                  <input
                    type="url"
                    placeholder={t.certificates.credentialUrlPlaceholder}
                    className={inputCls}
                    value={certCredentialUrl}
                    onChange={(e) => setCertCredentialUrl(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className={labelCls}>{t.certificates.description}</label>
                <textarea
                  rows={2}
                  placeholder={t.certificates.descPlaceholder}
                  className={inputCls}
                  value={certDescription}
                  onChange={(e) => setCertDescription(e.target.value)}
                />
              </div>

              <button
                type="submit"
                disabled={isSavingCloud || isProcessingCertImage}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 disabled:opacity-60 text-white text-sm font-semibold cursor-pointer"
              >
                {isSavingCloud ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : editingCertId ? (
                  <Save className="w-4 h-4" />
                ) : (
                  <Plus className="w-4 h-4" />
                )}
                <span>{editingCertId ? t.certificates.saveBtn : t.certificates.addBtn}</span>
              </button>
            </form>

            <div className={`lg:col-span-7 ${cardCls} space-y-4`}>
              <h2 className="text-lg font-bold">
                {t.certificates.listTitle} ({certificates.length})
              </h2>

              {certificates.length === 0 ? (
                <div
                  className={`p-8 rounded-xl border border-dashed text-center space-y-2 ${
                    isDark ? 'border-slate-800 text-slate-400' : 'border-slate-300 text-slate-600'
                  }`}
                >
                  <Award className="w-8 h-8 text-blue-400 mx-auto opacity-80" />
                  <p className="text-sm">{t.certificates.emptyList}</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {certificates.map((cert) => (
                    <div
                      key={cert.id}
                      className={`p-4 rounded-xl border flex items-start justify-between gap-4 ${
                        isDark ? 'bg-slate-900/70 border-slate-800' : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      <div className="flex items-start gap-3.5 min-w-0">
                        <div
                          className={`w-20 h-14 rounded-lg border overflow-hidden shrink-0 flex items-center justify-center ${
                            isDark ? 'bg-slate-950 border-slate-800' : 'bg-white border-slate-200'
                          }`}
                        >
                          {cert.imageSrc ? (
                            <img
                              src={cert.imageSrc}
                              alt={cert.title}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <Award className="w-5 h-5 text-blue-400" />
                          )}
                        </div>

                        <div className="min-w-0">
                          <div className="text-xs font-mono text-blue-400 truncate">
                            {[cert.issuer, cert.issueDate, cert.category].filter(Boolean).join(' · ')}
                          </div>
                          <div className="font-bold text-sm truncate mt-0.5">{cert.title}</div>
                          {cert.credentialId && (
                            <div className="text-[11px] font-mono text-slate-400 mt-0.5 truncate">
                              ID: {cert.credentialId}
                            </div>
                          )}
                          {cert.credentialUrl && (
                            <a
                              href={cert.credentialUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-[11px] text-purple-400 hover:underline mt-1"
                            >
                              <ExternalLink className="w-3 h-3" />
                              <span>URL Verifikasi</span>
                            </a>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => startEditCert(cert)}
                          aria-label={`Edit ${cert.title}`}
                          className="p-2 rounded-lg border border-slate-700/60 hover:border-blue-500 text-slate-300 hover:text-blue-400 cursor-pointer"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteCert(cert.id)}
                          aria-label={`Delete ${cert.title}`}
                          className="p-2 rounded-lg border border-slate-700/60 hover:border-rose-500 text-slate-300 hover:text-rose-400 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ==================================================================
            TAB 6: PESAN MASUK (INBOX KONTAK)
        ================================================================== */}
        {activeTab === 'inbox' && (
          <div className={`${cardCls} space-y-5`}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold flex items-center gap-2">
                  <Inbox className="w-5 h-5 text-blue-400" />
                  <span>
                    {t.inbox.title} ({contactMessages.length})
                  </span>
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">{t.inbox.subtitle}</p>
              </div>
              {unreadMessagesCount > 0 && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/15 border border-blue-500/30 text-xs font-semibold text-blue-400 self-start sm:self-auto">
                  {unreadMessagesCount} {t.inbox.unreadCountLabel}
                </span>
              )}
            </div>

            {contactMessages.length === 0 ? (
              <div
                className={`p-10 rounded-xl border border-dashed text-center space-y-2 ${
                  isDark ? 'border-slate-800 text-slate-400' : 'border-slate-300 text-slate-600'
                }`}
              >
                <Inbox className="w-9 h-9 text-blue-400 mx-auto opacity-80" />
                <p className="text-sm">{t.inbox.emptyList}</p>
              </div>
            ) : (
              <div className="space-y-3">
                {contactMessages.map((msg) => {
                  const formattedDate = new Intl.DateTimeFormat(
                    lang === 'id' ? 'id-ID' : 'en-US',
                    {
                      dateStyle: 'medium',
                      timeStyle: 'short'
                    }
                  ).format(new Date(msg.createdAtMs));
                  const mailtoHref = `mailto:${encodeURIComponent(
                    msg.senderEmail
                  )}?subject=${encodeURIComponent(`Re: ${msg.subject}`)}`;

                  return (
                    <div
                      key={msg.id}
                      className={`p-4 sm:p-5 rounded-xl border transition-colors space-y-3 ${
                        !msg.isRead
                          ? isDark
                            ? 'bg-blue-950/25 border-blue-500/40'
                            : 'bg-blue-50/80 border-blue-200'
                          : isDark
                          ? 'bg-slate-900/70 border-slate-800'
                          : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                                !msg.isRead
                                  ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                                  : isDark
                                  ? 'bg-slate-800 text-slate-400 border border-slate-700'
                                  : 'bg-slate-200 text-slate-600 border border-slate-300'
                              }`}
                            >
                              {msg.isRead ? t.inbox.statusRead : t.inbox.statusUnread}
                            </span>
                            <span className="font-bold text-sm sm:text-base truncate">
                              {msg.senderName}
                            </span>
                            <span className="text-xs font-mono text-blue-400 truncate">
                              {msg.senderEmail}
                            </span>
                          </div>
                          <div className="text-xs font-semibold text-slate-300 dark:text-slate-200">
                            <span className={isDark ? 'text-slate-200' : 'text-slate-800'}>
                              {msg.subject}
                            </span>
                          </div>
                        </div>

                        <span className="text-[11px] font-mono text-slate-400 shrink-0">
                          {formattedDate}
                        </span>
                      </div>

                      <p
                        className={`text-sm leading-relaxed whitespace-pre-wrap break-words rounded-lg p-3 border ${
                          isDark
                            ? 'bg-slate-950/60 border-slate-800/80 text-slate-200'
                            : 'bg-white border-slate-200 text-slate-700'
                        }`}
                      >
                        {msg.message}
                      </p>

                      <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                        <a
                          href={mailtoHref}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors ${
                            isDark
                              ? 'border-blue-500/30 bg-blue-500/10 text-blue-300 hover:bg-blue-500/20'
                              : 'border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100'
                          }`}
                        >
                          <Mail className="w-3.5 h-3.5" />
                          <span>{t.inbox.replyEmailBtn}</span>
                        </a>

                        <button
                          type="button"
                          onClick={() => onToggleMessageRead(msg.id, !msg.isRead)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer ${
                            isDark
                              ? 'border-slate-700 text-slate-300 hover:border-blue-500 hover:text-blue-400'
                              : 'border-slate-300 text-slate-700 hover:border-blue-500 hover:text-blue-600'
                          }`}
                        >
                          {msg.isRead ? (
                            <Mail className="w-3.5 h-3.5" />
                          ) : (
                            <MailOpen className="w-3.5 h-3.5" />
                          )}
                          <span>
                            {msg.isRead ? t.inbox.markUnreadBtn : t.inbox.markReadBtn}
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() => onDeleteMessage(msg.id)}
                          aria-label={`${t.inbox.deleteBtn} ${msg.subject}`}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700/60 hover:border-rose-500 text-rose-400 text-xs font-semibold cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>{t.inbox.deleteBtn}</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
        </main>
      )}
    </div>
  );
}
