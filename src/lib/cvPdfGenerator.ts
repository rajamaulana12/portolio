import { jsPDF } from 'jspdf';
import { EDUCATION_LEVEL_LABELS, UI_TEXT, type Language } from '../data/i18n';
import type { PortfolioData } from '../data/portfolioStore';

export type CvTemplateId = 'modern-sidebar' | 'minimalist-ats' | 'cobalt-header';
export type CvAccentId = 'cobalt' | 'emerald' | 'slate';
export type CvDownloadFormat = 'pdf' | 'txt';

export interface CvPalette {
  id: CvAccentId;
  primaryRgb: [number, number, number];
  softBgRgb: [number, number, number];
  hex: string;
  sidebarHex: string;
}

export const CV_PALETTES: Record<CvAccentId, CvPalette> = {
  cobalt: {
    id: 'cobalt',
    primaryRgb: [37, 99, 235],
    softBgRgb: [239, 246, 255],
    hex: '#2563EB',
    sidebarHex: '#0F172A'
  },
  emerald: {
    id: 'emerald',
    primaryRgb: [5, 150, 105],
    softBgRgb: [236, 253, 245],
    hex: '#059669',
    sidebarHex: '#062019'
  },
  slate: {
    id: 'slate',
    primaryRgb: [30, 41, 59],
    softBgRgb: [241, 245, 249],
    hex: '#1E293B',
    sidebarHex: '#111827'
  }
};

function sanitizePdfText(value: string): string {
  return (value || '')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u2022/g, '-')
    .replace(/\u00B7/g, '|')
    .replace(/[^\x20-\x7E\xA0-\xFF\n]/g, '')
    .trim();
}

function formatShortUrl(url: string): string {
  return sanitizePdfText(url)
    .replace(/^https?:\/\//i, '')
    .replace(/^www\./i, '')
    .replace(/\/$/, '');
}

async function prepareSquareJpegForPdf(dataUrl: string | null): Promise<string | null> {
  if (!dataUrl || !dataUrl.startsWith('data:image/')) return null;

  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const size = 360;
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(null);
        return;
      }

      const srcW = img.width || size;
      const srcH = img.height || size;
      const minSide = Math.min(srcW, srcH);
      const sx = (srcW - minSide) / 2;
      const sy = (srcH - minSide) / 2;

      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, size, size);
      ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
      resolve(canvas.toDataURL('image/jpeg', 0.9));
    };
    img.onerror = () => resolve(null);
    img.src = dataUrl;
  });
}

function drawMonogramBadge(
  doc: jsPDF,
  monogram: string,
  x: number,
  y: number,
  size: number,
  accentRgb: [number, number, number]
) {
  doc.setFillColor(...accentRgb);
  doc.roundedRect(x, y, size, size, 4, 4, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(size * 0.95);
  doc.text(sanitizePdfText(monogram).toUpperCase() || 'CV', x + size / 2, y + size * 0.62, {
    align: 'center'
  });
}

export function generateCvTxt(data: PortfolioData, lang: Language): string {
  const t = UI_TEXT[lang].cvModal;
  const levelLabels = EDUCATION_LEVEL_LABELS[lang];
  const { profile, skills, projects, education } = data;

  return `${t.docTitle} - ${profile.fullName.toUpperCase()}
============================================================
${t.docName}        : ${profile.fullName}
${t.docProfession}  : ${profile.profession}
${t.docInstitution} : ${profile.institution} - ${profile.studyProgram}
${t.docLocation}    : ${profile.location}
${t.docEmail}       : ${profile.email}
GitHub      : ${profile.socials.github}
LinkedIn    : ${profile.socials.linkedin}
Instagram   : ${profile.socials.instagram}

${t.docProfileSummary}
------------------------------------------------------------
${profile.aboutIntro}

${t.docSkills}
------------------------------------------------------------
${skills.map((s) => `- ${s.name} (${s.category}) - ${s.level}%`).join('\n')}

${t.docEducation}
------------------------------------------------------------
${education
  .map(
    (e) =>
      `- [${levelLabels[e.level] || t.docEducationFallback}] ${e.institution}${
        e.degree ? ` - ${e.degree}` : ''
      } (${e.period}) [${e.status}]`
  )
  .join('\n')}

${t.docProjects}
------------------------------------------------------------
${projects
  .map(
    (p, idx) =>
      `${idx + 1}. ${p.title} (${p.technologies.join(', ')})\n   ${p.shortDesc}`
  )
  .join('\n\n')}
`;
}

export async function generateCvPdf(
  data: PortfolioData,
  lang: Language,
  template: CvTemplateId,
  accent: CvAccentId
): Promise<string> {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const palette = CV_PALETTES[accent];
  const t = UI_TEXT[lang].cvModal;
  const levelLabels = EDUCATION_LEVEL_LABELS[lang];
  const { profile, skills, projects, education } = data;
  const jpegPhoto = await prepareSquareJpegForPdf(profile.photoSrc);

  const pageWidth = 210;
  const pageHeight = 297;

  // ==========================================================================
  // TEMPLATE 1: MODERN SIDEBAR (2-COLUMN EXECUTIVE)
  // ==========================================================================
  if (template === 'modern-sidebar') {
    const sidebarW = 68;
    const sidebarBg: [number, number, number] =
      accent === 'emerald' ? [6, 32, 25] : accent === 'slate' ? [17, 24, 39] : [15, 23, 42];

    const paintSidebarBg = () => {
      doc.setFillColor(...sidebarBg);
      doc.rect(0, 0, sidebarW, pageHeight, 'F');
    };

    paintSidebarBg();

    // Photo or Monogram in Sidebar
    const photoSize = 32;
    const photoX = (sidebarW - photoSize) / 2;
    if (jpegPhoto) {
      doc.setDrawColor(...palette.primaryRgb);
      doc.setLineWidth(0.8);
      doc.roundedRect(photoX - 0.8, 15.2, photoSize + 1.6, photoSize + 1.6, 4, 4, 'S');
      doc.addImage(jpegPhoto, 'JPEG', photoX, 16, photoSize, photoSize);
    } else {
      drawMonogramBadge(doc, profile.monogram, photoX, 16, photoSize, palette.primaryRgb);
    }

    let sy = 57;
    const sx = 8;
    const sw = sidebarW - 16;

    const sidebarHeading = (title: string) => {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(148, 163, 184);
      doc.text(sanitizePdfText(title).toUpperCase(), sx, sy);
      sy += 2;
      doc.setDrawColor(...palette.primaryRgb);
      doc.setLineWidth(0.5);
      doc.line(sx, sy, sx + 16, sy);
      sy += 5;
    };

    // Contact Info
    sidebarHeading(t.contactLabel);
    const contactEntries = [
      { label: t.docEmail, value: profile.email },
      { label: t.docLocation, value: profile.location },
      { label: t.docInstitution, value: profile.institution },
      { label: t.focusLabel, value: profile.focusArea }
    ];
    contactEntries.forEach((entry) => {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.5);
      doc.setTextColor(148, 163, 184);
      doc.text(sanitizePdfText(entry.label), sx, sy);
      sy += 3.6;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      doc.setTextColor(241, 245, 249);
      const lines = doc.splitTextToSize(sanitizePdfText(entry.value), sw);
      doc.text(lines, sx, sy);
      sy += lines.length * 4 + 2.5;
    });

    sy += 3;
    sidebarHeading(t.linksLabel);
    [
      { name: 'GitHub', url: profile.socials.github },
      { name: 'LinkedIn', url: profile.socials.linkedin },
      { name: 'Instagram', url: profile.socials.instagram }
    ]
      .filter((l) => Boolean(l.url))
      .forEach((link) => {
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(7.5);
        doc.setTextColor(148, 163, 184);
        doc.text(link.name, sx, sy);
        sy += 3.5;

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        doc.setTextColor(203, 213, 225);
        const lines = doc.splitTextToSize(formatShortUrl(link.url), sw);
        doc.text(lines, sx, sy);
        sy += lines.length * 3.8 + 2.2;
      });

    sy += 3;
    sidebarHeading(t.skillsLabel);
    skills.slice(0, 8).forEach((skill) => {
      if (sy > pageHeight - 16) return;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(248, 250, 252);
      doc.text(sanitizePdfText(skill.name), sx, sy);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(148, 163, 184);
      doc.text(`${skill.level}%`, sx + sw, sy, { align: 'right' });
      sy += 2.2;

      doc.setFillColor(51, 65, 85);
      doc.roundedRect(sx, sy, sw, 1.8, 0.8, 0.8, 'F');
      doc.setFillColor(...palette.primaryRgb);
      doc.roundedRect(sx, sy, Math.max(4, (sw * skill.level) / 100), 1.8, 0.8, 0.8, 'F');
      sy += 5.5;
    });

    // Main Column (Right)
    const mx = sidebarW + 10;
    const mw = pageWidth - mx - 12;
    let my = 19;

    const checkMainPage = (needed: number) => {
      if (my + needed > pageHeight - 14) {
        doc.addPage();
        paintSidebarBg();
        my = 18;
      }
    };

    const mainSectionTitle = (title: string) => {
      checkMainPage(14);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(...palette.primaryRgb);
      doc.text(sanitizePdfText(title).toUpperCase(), mx, my);
      my += 2;
      doc.setDrawColor(226, 232, 240);
      doc.setLineWidth(0.35);
      doc.line(mx, my, mx + mw, my);
      my += 5.5;
    };

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(21);
    doc.setTextColor(15, 23, 42);
    const nameLines = doc.splitTextToSize(sanitizePdfText(profile.fullName), mw);
    doc.text(nameLines, mx, my);
    my += nameLines.length * 8;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(...palette.primaryRgb);
    doc.text(sanitizePdfText(`${profile.profession} | ${profile.institution}`), mx, my);
    my += 5;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(100, 116, 139);
    doc.text(sanitizePdfText(`${profile.studyProgram} - ${profile.status}`), mx, my);
    my += 9;

    // Summary
    mainSectionTitle(t.docProfileSummary);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.2);
    doc.setTextColor(51, 65, 85);
    const introLines = doc.splitTextToSize(sanitizePdfText(profile.aboutIntro), mw);
    checkMainPage(introLines.length * 4.5 + 4);
    doc.text(introLines, mx, my);
    my += introLines.length * 4.4 + 6;

    // Education
    mainSectionTitle(t.docEducation);
    education.forEach((edu) => {
      const levelName = levelLabels[edu.level] || edu.level;
      const descLines = edu.description
        ? doc.splitTextToSize(sanitizePdfText(edu.description), mw)
        : [];
      checkMainPage(14 + descLines.length * 4);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      doc.setTextColor(15, 23, 42);
      doc.text(sanitizePdfText(edu.institution), mx, my);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(...palette.primaryRgb);
      doc.text(sanitizePdfText(edu.period), mx + mw, my, { align: 'right' });
      my += 4.2;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      doc.setTextColor(71, 85, 105);
      const subLine = [levelName, edu.degree, edu.status].filter(Boolean).join(' | ');
      doc.text(sanitizePdfText(subLine), mx, my);
      my += 4.2;

      if (descLines.length > 0) {
        doc.setFontSize(8.3);
        doc.setTextColor(100, 116, 139);
        doc.text(descLines, mx, my);
        my += descLines.length * 3.9;
      }
      my += 3.5;
    });

    // Projects
    my += 2;
    mainSectionTitle(t.docProjects);
    projects.forEach((proj) => {
      const shortLines = doc.splitTextToSize(sanitizePdfText(proj.shortDesc), mw);
      checkMainPage(16 + shortLines.length * 4);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      doc.setTextColor(15, 23, 42);
      const titleLines = doc.splitTextToSize(sanitizePdfText(proj.title), mw - 30);
      doc.text(titleLines, mx, my);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.8);
      doc.setTextColor(...palette.primaryRgb);
      doc.text(sanitizePdfText(proj.category), mx + mw, my, { align: 'right' });
      my += titleLines.length * 4.2;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.3);
      doc.setTextColor(71, 85, 105);
      doc.text(shortLines, mx, my);
      my += shortLines.length * 3.9 + 1.2;

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.8);
      doc.setTextColor(100, 116, 139);
      doc.text(sanitizePdfText(`Stack: ${proj.technologies.join(', ')}`), mx, my);
      my += 5.5;
    });
  }

  // ==========================================================================
  // TEMPLATE 2: MINIMALIST ATS (CLEAN EDITORIAL SINGLE-COLUMN)
  // ==========================================================================
  if (template === 'minimalist-ats') {
    const margin = 16;
    const cw = pageWidth - margin * 2;
    let y = 18;

    const checkPage = (needed: number) => {
      if (y + needed > pageHeight - 14) {
        doc.addPage();
        y = 18;
      }
    };

    const sectionTitle = (label: string) => {
      checkPage(14);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(...palette.primaryRgb);
      doc.text(sanitizePdfText(label).toUpperCase(), margin, y);
      y += 1.8;
      doc.setDrawColor(...palette.primaryRgb);
      doc.setLineWidth(0.4);
      doc.line(margin, y, margin + cw, y);
      y += 5.5;
    };

    // Header
    const textMaxW = jpegPhoto ? cw - 28 : cw;
    if (jpegPhoto) {
      doc.addImage(jpegPhoto, 'JPEG', margin + cw - 22, 14, 22, 22);
    }

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(22);
    doc.setTextColor(15, 23, 42);
    doc.text(sanitizePdfText(profile.fullName), margin, y);
    y += 6.5;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(...palette.primaryRgb);
    doc.text(
      sanitizePdfText(`${profile.profession} - ${profile.institution}`),
      margin,
      y
    );
    y += 5;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(71, 85, 105);
    const contactLine = [
      profile.email,
      profile.location,
      formatShortUrl(profile.socials.github),
      formatShortUrl(profile.socials.linkedin)
    ]
      .filter(Boolean)
      .join('  |  ');
    const contactLines = doc.splitTextToSize(sanitizePdfText(contactLine), textMaxW);
    doc.text(contactLines, margin, y);
    y += Math.max(contactLines.length * 4.2, jpegPhoto ? 9 : 4) + 5;

    // Summary
    sectionTitle(t.docProfileSummary);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(30, 41, 59);
    const summaryLines = doc.splitTextToSize(sanitizePdfText(profile.aboutIntro), cw);
    checkPage(summaryLines.length * 4.5 + 4);
    doc.text(summaryLines, margin, y);
    y += summaryLines.length * 4.5 + 6;

    // Education
    sectionTitle(t.docEducation);
    education.forEach((edu) => {
      const levelName = levelLabels[edu.level] || edu.level;
      const descLines = edu.description
        ? doc.splitTextToSize(sanitizePdfText(edu.description), cw)
        : [];
      checkPage(14 + descLines.length * 4);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(15, 23, 42);
      doc.text(sanitizePdfText(`${edu.institution} (${levelName})`), margin, y);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      doc.setTextColor(71, 85, 105);
      doc.text(sanitizePdfText(`${edu.period} | ${edu.status}`), margin + cw, y, {
        align: 'right'
      });
      y += 4.4;

      if (edu.degree) {
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8.7);
        doc.setTextColor(...palette.primaryRgb);
        doc.text(sanitizePdfText(`${edu.degree} - ${edu.location}`), margin, y);
        y += 4.2;
      }

      if (descLines.length > 0) {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.7);
        doc.setTextColor(71, 85, 105);
        doc.text(descLines, margin, y);
        y += descLines.length * 4;
      }
      y += 4;
    });

    // Skills
    sectionTitle(t.docSkills);
    const skillText = skills
      .map((s) => `${sanitizePdfText(s.name)} (${sanitizePdfText(s.category)}, ${s.level}%)`)
      .join('  |  ');
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(30, 41, 59);
    const skillLines = doc.splitTextToSize(skillText, cw);
    checkPage(skillLines.length * 4.5 + 6);
    doc.text(skillLines, margin, y);
    y += skillLines.length * 4.5 + 6;

    // Projects
    sectionTitle(t.docProjects);
    projects.forEach((proj) => {
      const descLines = doc.splitTextToSize(sanitizePdfText(proj.shortDesc), cw);
      checkPage(16 + descLines.length * 4);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(15, 23, 42);
      doc.text(sanitizePdfText(proj.title), margin, y);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.3);
      doc.setTextColor(...palette.primaryRgb);
      doc.text(sanitizePdfText(proj.technologies.join(', ')), margin + cw, y, {
        align: 'right'
      });
      y += 4.4;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.8);
      doc.setTextColor(51, 65, 85);
      doc.text(descLines, margin, y);
      y += descLines.length * 4 + 1.5;

      proj.features.slice(0, 2).forEach((feat) => {
        const featLines = doc.splitTextToSize(`- ${sanitizePdfText(feat)}`, cw - 4);
        checkPage(featLines.length * 3.9);
        doc.setFontSize(8.3);
        doc.setTextColor(100, 116, 139);
        doc.text(featLines, margin + 3, y);
        y += featLines.length * 3.8;
      });
      y += 3.5;
    });
  }

  // ==========================================================================
  // TEMPLATE 3: COBALT HEADER (EXECUTIVE TOP BANNER + 2-COLUMN BODY)
  // ==========================================================================
  if (template === 'cobalt-header') {
    const bannerH = 44;
    const bannerBg: [number, number, number] =
      accent === 'emerald' ? [6, 32, 25] : accent === 'slate' ? [17, 24, 39] : [15, 23, 42];

    doc.setFillColor(...bannerBg);
    doc.rect(0, 0, pageWidth, bannerH, 'F');
    doc.setFillColor(...palette.primaryRgb);
    doc.rect(0, bannerH, pageWidth, 1.5, 'F');

    const photoSize = 26;
    if (jpegPhoto) {
      doc.addImage(jpegPhoto, 'JPEG', 14, 9, photoSize, photoSize);
    } else {
      drawMonogramBadge(doc, profile.monogram, 14, 9, photoSize, palette.primaryRgb);
    }

    const hx = 46;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(20);
    doc.setTextColor(255, 255, 255);
    doc.text(sanitizePdfText(profile.fullName), hx, 16);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(191, 219, 254);
    doc.text(
      sanitizePdfText(`${profile.profession}  |  ${profile.institution}`),
      hx,
      22.5
    );

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(203, 213, 225);
    doc.text(
      sanitizePdfText(`${profile.email}   |   ${profile.location}`),
      hx,
      29.5
    );
    doc.text(
      sanitizePdfText(
        [formatShortUrl(profile.socials.github), formatShortUrl(profile.socials.linkedin)]
          .filter(Boolean)
          .join('   |   ')
      ),
      hx,
      34.5
    );

    // Two-column layout below banner
    const leftX = 14;
    const leftW = 114;
    const rightX = 136;
    const rightW = 60;
    let ly = 54;
    let ry = 54;

    const leftHeading = (title: string) => {
      if (ly + 14 > pageHeight - 14) {
        doc.addPage();
        ly = 18;
      }
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      doc.setTextColor(...palette.primaryRgb);
      doc.text(sanitizePdfText(title).toUpperCase(), leftX, ly);
      ly += 1.8;
      doc.setDrawColor(226, 232, 240);
      doc.setLineWidth(0.35);
      doc.line(leftX, ly, leftX + leftW, ly);
      ly += 5.2;
    };

    const rightHeading = (title: string) => {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.setTextColor(...palette.primaryRgb);
      doc.text(sanitizePdfText(title).toUpperCase(), rightX, ry);
      ry += 1.8;
      doc.setDrawColor(226, 232, 240);
      doc.setLineWidth(0.35);
      doc.line(rightX, ry, rightX + rightW, ry);
      ry += 5.2;
    };

    // Left: Summary
    leftHeading(t.docProfileSummary);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.8);
    doc.setTextColor(51, 65, 85);
    const introLines = doc.splitTextToSize(sanitizePdfText(profile.aboutIntro), leftW);
    doc.text(introLines, leftX, ly);
    ly += introLines.length * 4.1 + 6;

    // Left: Projects
    leftHeading(t.docProjects);
    projects.forEach((proj) => {
      const descLines = doc.splitTextToSize(sanitizePdfText(proj.shortDesc), leftW);
      if (ly + 14 + descLines.length * 4 > pageHeight - 14) {
        doc.addPage();
        ly = 18;
      }
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.2);
      doc.setTextColor(15, 23, 42);
      doc.text(sanitizePdfText(proj.title), leftX, ly);
      ly += 4;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.2);
      doc.setTextColor(71, 85, 105);
      doc.text(descLines, leftX, ly);
      ly += descLines.length * 3.8 + 1.2;

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.6);
      doc.setTextColor(...palette.primaryRgb);
      doc.text(sanitizePdfText(proj.technologies.join(' | ')), leftX, ly);
      ly += 5.2;
    });

    // Left: Education
    ly += 2;
    leftHeading(t.docEducation);
    education.forEach((edu) => {
      const levelName = levelLabels[edu.level] || edu.level;
      if (ly + 14 > pageHeight - 14) {
        doc.addPage();
        ly = 18;
      }
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.2);
      doc.setTextColor(15, 23, 42);
      doc.text(sanitizePdfText(edu.institution), leftX, ly);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.8);
      doc.setTextColor(100, 116, 139);
      doc.text(sanitizePdfText(edu.period), leftX + leftW, ly, { align: 'right' });
      ly += 4;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.2);
      doc.setTextColor(71, 85, 105);
      doc.text(
        sanitizePdfText([levelName, edu.degree, edu.status].filter(Boolean).join(' | ')),
        leftX,
        ly
      );
      ly += 5.4;
    });

    // Right Column: Focus & Skills
    rightHeading(t.focusLabel);
    doc.setFillColor(...palette.softBgRgb);
    doc.roundedRect(rightX, ry - 1, rightW, 14, 2, 2, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.8);
    doc.setTextColor(15, 23, 42);
    doc.text(sanitizePdfText(profile.focusArea), rightX + 3, ry + 4.5);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.8);
    doc.setTextColor(71, 85, 105);
    doc.text(sanitizePdfText(profile.status), rightX + 3, ry + 9.5);
    ry += 20;

    rightHeading(t.skillsLabel);
    skills.slice(0, 10).forEach((skill) => {
      if (ry > pageHeight - 18) return;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(15, 23, 42);
      doc.text(sanitizePdfText(skill.name), rightX, ry);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.8);
      doc.setTextColor(100, 116, 139);
      doc.text(`${skill.level}%`, rightX + rightW, ry, { align: 'right' });
      ry += 2.2;

      doc.setFillColor(226, 232, 240);
      doc.roundedRect(rightX, ry, rightW, 1.8, 0.8, 0.8, 'F');
      doc.setFillColor(...palette.primaryRgb);
      doc.roundedRect(rightX, ry, Math.max(4, (rightW * skill.level) / 100), 1.8, 0.8, 0.8, 'F');
      ry += 6;
    });
  }

  const safeFileBase =
    sanitizePdfText(profile.fullName).replace(/\s+/g, '_') || 'Curriculum_Vitae';
  const fileName = `CV_${safeFileBase}.pdf`;
  doc.save(fileName);
  return fileName;
}
