import { useState } from 'react';
import {
  Check,
  Download,
  FileCode,
  FileText,
  Globe,
  Loader2,
  Mail,
  MapPin,
  Printer,
  X
} from 'lucide-react';
import { EDUCATION_LEVEL_LABELS, UI_TEXT, type Language } from '../data/i18n';
import type { PortfolioData } from '../data/portfolioStore';
import {
  CV_PALETTES,
  generateCvPdf,
  generateCvTxt,
  type CvAccentId,
  type CvDownloadFormat,
  type CvTemplateId
} from '../lib/cvPdfGenerator';

interface CvModalProps {
  isOpen: boolean;
  onClose: () => void;
  isDark: boolean;
  data: PortfolioData;
  lang: Language;
  onDownloaded: (fileName: string) => void;
}

function cleanDisplayUrl(url: string): string {
  return (url || '')
    .replace(/^https?:\/\//i, '')
    .replace(/^www\./i, '')
    .replace(/\/$/, '');
}

export default function CvModal({
  isOpen,
  onClose,
  isDark,
  data,
  lang,
  onDownloaded
}: CvModalProps) {
  const [template, setTemplate] = useState<CvTemplateId>('modern-sidebar');
  const [accent, setAccent] = useState<CvAccentId>('cobalt');
  const [format, setFormat] = useState<CvDownloadFormat>('pdf');
  const [isExporting, setIsExporting] = useState(false);

  if (!isOpen) return null;

  const tCv = UI_TEXT[lang].cvModal;
  const levelLabels = EDUCATION_LEVEL_LABELS[lang];
  const palette = CV_PALETTES[accent];
  const { profile, skills, projects, education } = data;

  const templates: { id: CvTemplateId; label: string }[] = [
    { id: 'modern-sidebar', label: tCv.templates.modernSidebar },
    { id: 'minimalist-ats', label: tCv.templates.minimalistAts },
    { id: 'cobalt-header', label: tCv.templates.cobaltHeader }
  ];

  const accents: { id: CvAccentId; label: string; dotHex: string }[] = [
    { id: 'cobalt', label: tCv.accents.cobalt, dotHex: '#2563EB' },
    { id: 'emerald', label: tCv.accents.emerald, dotHex: '#059669' },
    { id: 'slate', label: tCv.accents.slate, dotHex: '#1E293B' }
  ];

  const handleDownload = async () => {
    if (isExporting) return;
    setIsExporting(true);

    try {
      if (format === 'pdf') {
        const fileName = await generateCvPdf(data, lang, template, accent);
        onDownloaded(fileName);
        onClose();
      } else {
        const content = generateCvTxt(data, lang);
        const safeName = profile.fullName.replace(/\s+/g, '_') || 'Curriculum_Vitae';
        const fileName = `CV_${safeName}.txt`;
        const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = fileName;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        onDownloaded(fileName);
        onClose();
      }
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/80 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`relative w-full max-w-5xl max-h-[94vh] flex flex-col rounded-2xl border overflow-hidden shadow-2xl ${
          isDark
            ? 'bg-[#0D1224] border-slate-800 text-slate-100'
            : 'bg-slate-50 border-slate-200 text-slate-900'
        }`}
      >
        {/* Top Modal Header + Template Switcher */}
        <div
          className={`px-4 sm:px-6 py-4 border-b flex flex-col lg:flex-row lg:items-center justify-between gap-3 ${
            isDark ? 'bg-[#090D1C] border-slate-800' : 'bg-white border-slate-200'
          }`}
        >
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="text-xs font-mono text-blue-500">{tCv.badge}</div>
              <h3 className="text-base sm:text-lg font-bold tracking-tight">{tCv.modalTitle}</h3>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label={tCv.closeAria}
              className={`lg:hidden p-2 rounded-xl border transition-colors cursor-pointer ${
                isDark
                  ? 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                  : 'bg-slate-100 border-slate-200 text-slate-600 hover:text-slate-900'
              }`}
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Template Segmented Control */}
            <div
              className={`inline-flex items-center p-1 rounded-xl border overflow-x-auto max-w-full ${
                isDark ? 'bg-slate-900/90 border-slate-800' : 'bg-slate-100 border-slate-200'
              }`}
              role="tablist"
              aria-label={tCv.templateLabel}
            >
              {templates.map((item) => {
                const active = template === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setTemplate(item.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                      active
                        ? 'bg-blue-600 text-white shadow-sm'
                        : isDark
                        ? 'text-slate-400 hover:text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>

            {/* Accent Color Picker */}
            <div
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border ${
                isDark ? 'bg-slate-900/90 border-slate-800' : 'bg-slate-100 border-slate-200'
              }`}
              aria-label={tCv.accentLabel}
            >
              {accents.map((item) => {
                const active = accent === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    title={item.label}
                    aria-label={item.label}
                    onClick={() => setAccent(item.id)}
                    className={`w-6 h-6 rounded-full flex items-center justify-center transition-transform cursor-pointer ${
                      active ? 'ring-2 ring-offset-2 ring-blue-500 scale-105' : 'opacity-75 hover:opacity-100'
                    }`}
                    style={{ backgroundColor: item.dotHex }}
                  >
                    {active && <Check className="w-3.5 h-3.5 text-white" />}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label={tCv.closeAria}
              className={`hidden lg:inline-flex p-2 rounded-xl border transition-colors cursor-pointer ${
                isDark
                  ? 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                  : 'bg-slate-100 border-slate-200 text-slate-600 hover:text-slate-900'
              }`}
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable A4 Preview Stage */}
        <div
          className={`flex-1 overflow-y-auto p-3 sm:p-6 ${
            isDark ? 'bg-[#070B16]' : 'bg-slate-200/70'
          }`}
        >
          <div
            id="cv-print-sheet"
            className="mx-auto max-w-[794px] bg-white text-slate-900 rounded-xl shadow-2xl border border-slate-200 overflow-hidden"
          >
            {/* ==============================================================
                TEMPLATE 1 PREVIEW: MODERN SIDEBAR
            ============================================================== */}
            {template === 'modern-sidebar' && (
              <div className="grid grid-cols-1 md:grid-cols-12 min-h-[760px]">
                {/* Left Sidebar */}
                <aside
                  className="md:col-span-4 text-slate-100 p-6 space-y-6"
                  style={{ backgroundColor: palette.sidebarHex }}
                >
                  <div className="flex flex-col items-center text-center pt-1">
                    {profile.photoSrc ? (
                      <img
                        src={profile.photoSrc}
                        alt={profile.fullName}
                        referrerPolicy="no-referrer"
                        className="w-24 h-24 rounded-2xl object-cover border-2 shadow-lg"
                        style={{ borderColor: palette.hex }}
                      />
                    ) : (
                      <div
                        className="w-24 h-24 rounded-2xl flex items-center justify-center text-2xl font-bold text-white shadow-lg"
                        style={{ backgroundColor: palette.hex }}
                      >
                        {profile.monogram}
                      </div>
                    )}
                  </div>

                  {/* Contact */}
                  <div className="space-y-2.5">
                    <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 pb-1 border-b border-slate-700/80">
                      {tCv.contactLabel}
                    </h4>
                    <div className="space-y-2 text-xs">
                      <div className="flex items-start gap-2 text-slate-200 break-all">
                        <Mail className="w-3.5 h-3.5 shrink-0 mt-0.5 text-slate-400" />
                        <span>{profile.email}</span>
                      </div>
                      <div className="flex items-start gap-2 text-slate-200">
                        <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5 text-slate-400" />
                        <span>{profile.location}</span>
                      </div>
                      <div className="flex items-start gap-2 text-slate-300">
                        <Globe className="w-3.5 h-3.5 shrink-0 mt-0.5 text-slate-400" />
                        <span>{profile.institution}</span>
                      </div>
                    </div>
                  </div>

                  {/* Links */}
                  <div className="space-y-2">
                    <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 pb-1 border-b border-slate-700/80">
                      {tCv.linksLabel}
                    </h4>
                    <div className="space-y-1.5 text-xs text-slate-300">
                      {profile.socials.github && (
                        <div className="truncate">
                          <span className="text-slate-400">GitHub · </span>
                          {cleanDisplayUrl(profile.socials.github)}
                        </div>
                      )}
                      {profile.socials.linkedin && (
                        <div className="truncate">
                          <span className="text-slate-400">LinkedIn · </span>
                          {cleanDisplayUrl(profile.socials.linkedin)}
                        </div>
                      )}
                      {profile.socials.instagram && (
                        <div className="truncate">
                          <span className="text-slate-400">Instagram · </span>
                          {cleanDisplayUrl(profile.socials.instagram)}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Skills */}
                  <div className="space-y-2.5">
                    <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 pb-1 border-b border-slate-700/80">
                      {tCv.skillsLabel}
                    </h4>
                    <div className="space-y-2.5">
                      {skills.map((skill) => (
                        <div key={skill.id} className="space-y-1">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-medium text-slate-100">{skill.name}</span>
                            <span className="font-mono tabular-nums text-slate-400">
                              {skill.level}%
                            </span>
                          </div>
                          <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                            <div
                              className="h-full rounded-full"
                              style={{ width: `${skill.level}%`, backgroundColor: palette.hex }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </aside>

                {/* Right Main Body */}
                <div className="md:col-span-8 p-6 sm:p-8 space-y-6">
                  <header className="pb-4 border-b border-slate-200">
                    <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
                      {profile.fullName}
                    </h1>
                    <p className="text-sm font-semibold mt-1" style={{ color: palette.hex }}>
                      {profile.profession} · {profile.institution}
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                      {profile.studyProgram} · {profile.status}
                    </p>
                  </header>

                  <section className="space-y-1.5">
                    <h4
                      className="text-xs font-bold uppercase tracking-wider"
                      style={{ color: palette.hex }}
                    >
                      {tCv.docProfileSummary}
                    </h4>
                    <p className="text-xs sm:text-[13px] leading-relaxed text-slate-700">
                      {profile.aboutIntro}
                    </p>
                  </section>

                  <section className="space-y-3">
                    <h4
                      className="text-xs font-bold uppercase tracking-wider pb-1 border-b border-slate-200"
                      style={{ color: palette.hex }}
                    >
                      {tCv.docEducation}
                    </h4>
                    <div className="space-y-3">
                      {education.map((edu) => (
                        <div key={edu.id} className="space-y-0.5">
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <div className="text-sm font-bold text-slate-900">
                              {edu.institution}
                            </div>
                            <div
                              className="text-xs font-medium tabular-nums"
                              style={{ color: palette.hex }}
                            >
                              {edu.period}
                            </div>
                          </div>
                          <div className="text-xs text-slate-600">
                            {[levelLabels[edu.level] || edu.level, edu.degree, edu.status]
                              .filter(Boolean)
                              .join(' · ')}
                          </div>
                          {edu.description && (
                            <p className="text-xs text-slate-500 leading-relaxed pt-0.5">
                              {edu.description}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </section>

                  <section className="space-y-3">
                    <h4
                      className="text-xs font-bold uppercase tracking-wider pb-1 border-b border-slate-200"
                      style={{ color: palette.hex }}
                    >
                      {tCv.docProjects}
                    </h4>
                    <div className="space-y-3.5">
                      {projects.map((proj) => (
                        <div key={proj.id} className="space-y-1">
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <div className="text-sm font-bold text-slate-900">{proj.title}</div>
                            <span className="text-[11px] font-medium text-slate-500">
                              {proj.technologies.join(' · ')}
                            </span>
                          </div>
                          <p className="text-xs text-slate-600 leading-relaxed">{proj.shortDesc}</p>
                        </div>
                      ))}
                    </div>
                  </section>
                </div>
              </div>
            )}

            {/* ==============================================================
                TEMPLATE 2 PREVIEW: MINIMALIST ATS (SINGLE COLUMN)
            ============================================================== */}
            {template === 'minimalist-ats' && (
              <div className="p-6 sm:p-10 space-y-6">
                <header
                  className="pb-4 border-b-2 flex items-start justify-between gap-4"
                  style={{ borderColor: palette.hex }}
                >
                  <div className="space-y-1.5">
                    <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
                      {profile.fullName}
                    </h1>
                    <p className="text-sm font-semibold" style={{ color: palette.hex }}>
                      {profile.profession} · {profile.institution}
                    </p>
                    <p className="text-xs text-slate-600 flex flex-wrap gap-x-2 gap-y-1">
                      <span>{profile.email}</span>
                      <span aria-hidden="true">|</span>
                      <span>{profile.location}</span>
                      {profile.socials.github && (
                        <>
                          <span aria-hidden="true">|</span>
                          <span>{cleanDisplayUrl(profile.socials.github)}</span>
                        </>
                      )}
                      {profile.socials.linkedin && (
                        <>
                          <span aria-hidden="true">|</span>
                          <span>{cleanDisplayUrl(profile.socials.linkedin)}</span>
                        </>
                      )}
                    </p>
                  </div>

                  {profile.photoSrc && (
                    <img
                      src={profile.photoSrc}
                      alt={profile.fullName}
                      referrerPolicy="no-referrer"
                      className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl object-cover border border-slate-200 shrink-0"
                    />
                  )}
                </header>

                <section className="space-y-1.5">
                  <h4
                    className="text-xs font-bold uppercase tracking-wider pb-1 border-b border-slate-200"
                    style={{ color: palette.hex }}
                  >
                    {tCv.docProfileSummary}
                  </h4>
                  <p className="text-xs sm:text-[13px] leading-relaxed text-slate-700">
                    {profile.aboutIntro}
                  </p>
                </section>

                <section className="space-y-2.5">
                  <h4
                    className="text-xs font-bold uppercase tracking-wider pb-1 border-b border-slate-200"
                    style={{ color: palette.hex }}
                  >
                    {tCv.docEducation}
                  </h4>
                  <div className="space-y-2.5">
                    {education.map((edu) => (
                      <div key={edu.id} className="space-y-0.5">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <div className="text-sm font-bold text-slate-900">
                            {edu.institution} ·{' '}
                            <span className="font-medium text-slate-600">
                              {levelLabels[edu.level] || edu.level}
                            </span>
                          </div>
                          <div className="text-xs text-slate-600 tabular-nums">
                            {edu.period} · {edu.status}
                          </div>
                        </div>
                        {edu.degree && (
                          <div className="text-xs font-medium" style={{ color: palette.hex }}>
                            {edu.degree} — {edu.location}
                          </div>
                        )}
                        {edu.description && (
                          <p className="text-xs text-slate-600 leading-relaxed">{edu.description}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </section>

                <section className="space-y-2">
                  <h4
                    className="text-xs font-bold uppercase tracking-wider pb-1 border-b border-slate-200"
                    style={{ color: palette.hex }}
                  >
                    {tCv.docSkills}
                  </h4>
                  <p className="text-xs text-slate-700 leading-relaxed tabular-nums">
                    {skills
                      .map((s) => `${s.name} (${s.category}, ${s.level}%)`)
                      .join('  ·  ')}
                  </p>
                </section>

                <section className="space-y-3">
                  <h4
                    className="text-xs font-bold uppercase tracking-wider pb-1 border-b border-slate-200"
                    style={{ color: palette.hex }}
                  >
                    {tCv.docProjects}
                  </h4>
                  <div className="space-y-3">
                    {projects.map((proj) => (
                      <div key={proj.id} className="space-y-1">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <div className="text-sm font-bold text-slate-900">{proj.title}</div>
                          <span className="text-xs font-medium" style={{ color: palette.hex }}>
                            {proj.technologies.join(', ')}
                          </span>
                        </div>
                        <p className="text-xs text-slate-700 leading-relaxed">{proj.shortDesc}</p>
                        <ul className="space-y-0.5 pl-4 list-disc text-xs text-slate-500">
                          {proj.features.slice(0, 2).map((feat, i) => (
                            <li key={i}>{feat}</li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            )}

            {/* ==============================================================
                TEMPLATE 3 PREVIEW: COBALT EXECUTIVE HEADER
            ============================================================== */}
            {template === 'cobalt-header' && (
              <div>
                {/* Full-width Header Banner */}
                <header
                  className="text-white px-6 sm:px-8 py-6 border-b-4 flex flex-col sm:flex-row sm:items-center gap-5"
                  style={{
                    backgroundColor: palette.sidebarHex,
                    borderBottomColor: palette.hex
                  }}
                >
                  {profile.photoSrc ? (
                    <img
                      src={profile.photoSrc}
                      alt={profile.fullName}
                      referrerPolicy="no-referrer"
                      className="w-20 h-20 rounded-xl object-cover border-2 shrink-0"
                      style={{ borderColor: palette.hex }}
                    />
                  ) : (
                    <div
                      className="w-20 h-20 rounded-xl flex items-center justify-center text-2xl font-bold text-white shrink-0"
                      style={{ backgroundColor: palette.hex }}
                    >
                      {profile.monogram}
                    </div>
                  )}

                  <div className="space-y-1 min-w-0">
                    <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                      {profile.fullName}
                    </h1>
                    <p className="text-sm text-blue-200 font-medium">
                      {profile.profession} · {profile.institution}
                    </p>
                    <div className="text-xs text-slate-300 flex flex-wrap gap-x-3 gap-y-1 pt-1">
                      <span>{profile.email}</span>
                      <span>·</span>
                      <span>{profile.location}</span>
                      {profile.socials.github && (
                        <>
                          <span>·</span>
                          <span>{cleanDisplayUrl(profile.socials.github)}</span>
                        </>
                      )}
                    </div>
                  </div>
                </header>

                {/* Two-column Body */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 p-6 sm:p-8">
                  <div className="md:col-span-8 space-y-6">
                    <section className="space-y-1.5">
                      <h4
                        className="text-xs font-bold uppercase tracking-wider pb-1 border-b border-slate-200"
                        style={{ color: palette.hex }}
                      >
                        {tCv.docProfileSummary}
                      </h4>
                      <p className="text-xs sm:text-[13px] leading-relaxed text-slate-700">
                        {profile.aboutIntro}
                      </p>
                    </section>

                    <section className="space-y-3">
                      <h4
                        className="text-xs font-bold uppercase tracking-wider pb-1 border-b border-slate-200"
                        style={{ color: palette.hex }}
                      >
                        {tCv.docProjects}
                      </h4>
                      <div className="space-y-3">
                        {projects.map((proj) => (
                          <div key={proj.id} className="space-y-1">
                            <div className="text-sm font-bold text-slate-900">{proj.title}</div>
                            <p className="text-xs text-slate-600 leading-relaxed">
                              {proj.shortDesc}
                            </p>
                            <div className="text-[11px] font-medium" style={{ color: palette.hex }}>
                              {proj.technologies.join(' · ')}
                            </div>
                          </div>
                        ))}
                      </div>
                    </section>

                    <section className="space-y-3">
                      <h4
                        className="text-xs font-bold uppercase tracking-wider pb-1 border-b border-slate-200"
                        style={{ color: palette.hex }}
                      >
                        {tCv.docEducation}
                      </h4>
                      <div className="space-y-2.5">
                        {education.map((edu) => (
                          <div key={edu.id} className="space-y-0.5">
                            <div className="flex flex-wrap items-baseline justify-between gap-2">
                              <div className="text-sm font-bold text-slate-900">
                                {edu.institution}
                              </div>
                              <div className="text-xs text-slate-500 tabular-nums">{edu.period}</div>
                            </div>
                            <div className="text-xs text-slate-600">
                              {[levelLabels[edu.level] || edu.level, edu.degree, edu.status]
                                .filter(Boolean)
                                .join(' · ')}
                            </div>
                          </div>
                        ))}
                      </div>
                    </section>
                  </div>

                  <aside className="md:col-span-4 space-y-6">
                    <section className="space-y-2">
                      <h4
                        className="text-xs font-bold uppercase tracking-wider pb-1 border-b border-slate-200"
                        style={{ color: palette.hex }}
                      >
                        {tCv.focusLabel}
                      </h4>
                      <div className="p-3 rounded-xl bg-slate-100 space-y-0.5">
                        <div className="text-xs font-bold text-slate-900">{profile.focusArea}</div>
                        <div className="text-xs text-slate-600">{profile.status}</div>
                      </div>
                    </section>

                    <section className="space-y-2.5">
                      <h4
                        className="text-xs font-bold uppercase tracking-wider pb-1 border-b border-slate-200"
                        style={{ color: palette.hex }}
                      >
                        {tCv.skillsLabel}
                      </h4>
                      <div className="space-y-2.5">
                        {skills.map((skill) => (
                          <div key={skill.id} className="space-y-1">
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-semibold text-slate-800">{skill.name}</span>
                              <span className="font-mono tabular-nums text-slate-500">
                                {skill.level}%
                              </span>
                            </div>
                            <div className="h-1.5 w-full rounded-full bg-slate-200 overflow-hidden">
                              <div
                                className="h-full rounded-full"
                                style={{ width: `${skill.level}%`, backgroundColor: palette.hex }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </section>
                  </aside>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Bottom Export Bar: Format Choice + PDF/TXT Download + Print */}
        <div
          className={`px-4 sm:px-6 py-4 border-t flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
            isDark ? 'bg-[#090D1C] border-slate-800' : 'bg-white border-slate-200'
          }`}
        >
          <div className="flex items-center gap-3">
            <span className="text-xs font-medium text-slate-400 whitespace-nowrap">
              {tCv.formatLabel}:
            </span>
            <div
              className={`inline-flex items-center p-1 rounded-xl border ${
                isDark ? 'bg-slate-900 border-slate-800' : 'bg-slate-100 border-slate-200'
              }`}
              role="radiogroup"
              aria-label={tCv.formatLabel}
            >
              <button
                type="button"
                role="radio"
                aria-checked={format === 'pdf'}
                onClick={() => setFormat('pdf')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                  format === 'pdf'
                    ? 'bg-blue-600 text-white shadow-sm'
                    : isDark
                    ? 'text-slate-400 hover:text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>{tCv.formats.pdf}</span>
              </button>
              <button
                type="button"
                role="radio"
                aria-checked={format === 'txt'}
                onClick={() => setFormat('txt')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                  format === 'txt'
                    ? 'bg-blue-600 text-white shadow-sm'
                    : isDark
                    ? 'text-slate-400 hover:text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <FileCode className="w-3.5 h-3.5" />
                <span>{tCv.formats.txt}</span>
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => window.print()}
              className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                isDark
                  ? 'bg-slate-900 hover:bg-slate-800 border-slate-700 text-slate-200'
                  : 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-800'
              }`}
            >
              <Printer className="w-4 h-4" />
              <span>{tCv.printBtn}</span>
            </button>

            <button
              type="button"
              disabled={isExporting}
              onClick={handleDownload}
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 disabled:opacity-60 text-white text-xs sm:text-sm font-semibold shadow-lg shadow-blue-600/20 whitespace-nowrap shrink-0 transition-all cursor-pointer"
            >
              {isExporting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>{tCv.generatingPdf}</span>
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" />
                  <span>{format === 'pdf' ? tCv.downloadPdfBtn : tCv.downloadTxtBtn}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
