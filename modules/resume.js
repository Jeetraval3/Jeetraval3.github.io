// ============================================================================
// resume.js — Resume.sh Modal Drawer rendered from data.js + Print + vCard
// ============================================================================

import { CONFIG, EDUCATION, PROJECTS, SKILLS, CREDENTIALS, I18N } from '../data.js';
import { logKernel } from './kernel-log.js';
import { escapeHTML } from './a11y.js';

export function buildVCardText() {
  const email = CONFIG.getEmail();
  return [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `FN:${CONFIG.name}`,
    `N:Raval;Jeet;;;`,
    `TITLE:${CONFIG.tagline}`,
    `ORG:GLS University (B.Tech CSE)`,
    `EMAIL;TYPE=INTERNET:${email}`,
    `URL:${CONFIG.github}`,
    `X-SOCIALPROFILE;TYPE=linkedin:${CONFIG.linkedin}`,
    `NOTE:${CONFIG.education} | Languages: ${CONFIG.languages.join(', ')}`,
    'END:VCARD',
  ].join('\r\n');
}

export function buildPlainTextResume() {
  const email = CONFIG.getEmail();
  const lines = [
    `${CONFIG.name} — ${CONFIG.tagline}`,
    `${EDUCATION.degree}, ${EDUCATION.year} — ${EDUCATION.institution}`,
    `Email: ${email} | GitHub: ${CONFIG.github} | LinkedIn: ${CONFIG.linkedin}`,
    `Languages: ${CONFIG.languages.join(', ')}`,
    '',
    'SUMMARY',
    I18N.en.shortBio,
    '',
    'PROJECTS',
    ...PROJECTS.map(
      (p) =>
        `- ${p.title} [${p.statusBadge}]: ${p.summary}${
          p.repos.length ? ` (${p.repos.map((r) => r.url).join(', ')})` : ''
        }`
    ),
    '',
    'SKILLS',
    ...SKILLS.map((g) => `${g.category}: ${g.items.map((i) => `${i.name} (${i.level})`).join(', ')}`),
    '',
    'CREDENTIALS',
    ...CREDENTIALS.filter((c) => c.status === 'filled').map((c) => `- ${c.title} (${c.type})`),
    '',
    'COURSEWORK',
    EDUCATION.coursework.join(' · '),
  ];
  return lines.join('\n');
}

export function downloadVCard() {
  const blob = new Blob([buildVCardText()], { type: 'text/vcard;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'Jeet_Raval.vcf';
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  logKernel('io', 'generated and downloaded Jeet_Raval.vcf', 'ok');
}

export function initResume() {
  const dlg = document.getElementById('resume-dialog');
  const body = document.getElementById('resume-dialog-body');
  if (!dlg || !body) return;

  const renderResume = () => {
    const email = CONFIG.getEmail();
    const filledCreds = CREDENTIALS.filter((c) => c.status === 'filled');

    body.innerHTML = `
      <div class="hero-actions no-print">
        <button type="button" id="res-print" class="btn btn-sm btn-primary">Print / Save PDF</button>
        <button type="button" id="res-copy-email" class="btn btn-sm">Copy Email</button>
        <button type="button" id="res-copy-gh" class="btn btn-sm">Copy GitHub</button>
        <button type="button" id="res-copy-li" class="btn btn-sm">Copy LinkedIn</button>
        <button type="button" id="res-copy-txt" class="btn btn-sm">Copy Plain Text</button>
        <button type="button" id="res-vcf" class="btn btn-sm btn-accent">Download .vcf</button>
      </div>

      <article class="panel mt-2">
        <h2 class="section-title">${escapeHTML(CONFIG.name)}</h2>
        <p class="mono-label">${escapeHTML(CONFIG.tagline)} · ${escapeHTML(CONFIG.education)}</p>
        <p class="brand-meta">
          Email: <a href="mailto:${escapeHTML(email)}">${escapeHTML(email)}</a> ·
          GitHub: <a href="${escapeHTML(CONFIG.github)}" target="_blank" rel="noopener noreferrer">${escapeHTML(CONFIG.github)}</a> ·
          LinkedIn: <a href="${escapeHTML(CONFIG.linkedin)}" target="_blank" rel="noopener noreferrer">LinkedIn</a> ·
          Languages: ${escapeHTML(CONFIG.languages.join(', '))}
        </p>

        <h3 class="panel-title mt-2">PROFILE</h3>
        <p>${escapeHTML(I18N.en.shortBio)}</p>

        <h3 class="panel-title mt-2">EDUCATION &amp; COURSEWORK</h3>
        <p><strong>${escapeHTML(EDUCATION.institution)}</strong> — ${escapeHTML(EDUCATION.degree)} (${escapeHTML(EDUCATION.year)})</p>
        <p class="brand-meta">${escapeHTML(EDUCATION.coursework.join(' · '))}</p>

        <h3 class="panel-title mt-2">PROJECTS</h3>
        <ul>
          ${PROJECTS.map(
            (p) => `<li><strong>${escapeHTML(p.title)}</strong> <em>[${escapeHTML(p.statusBadge)}]</em> — ${escapeHTML(p.summary)}${
              p.repos.length
                ? ` (${p.repos.map((r) => `<a href="${escapeHTML(r.url)}" target="_blank" rel="noopener noreferrer">${escapeHTML(r.label)}</a>`).join(' · ')})`
                : ''
            }</li>`
          ).join('')}
        </ul>

        <h3 class="panel-title mt-2">SKILLS</h3>
        <ul>
          ${SKILLS.map((g) => `<li><strong>${escapeHTML(g.category)}:</strong> ${escapeHTML(g.items.map((i) => `${i.name} [${i.level}]`).join(', '))}</li>`).join('')}
        </ul>

        <h3 class="panel-title mt-2">CREDENTIALS</h3>
        <ul>
          ${filledCreds.map((c) => `<li>${escapeHTML(c.title)} (${escapeHTML(c.type)})${c.issuer ? ` — ${escapeHTML(c.issuer)}` : ''}</li>`).join('')}
        </ul>
      </article>
    `;

    const bindCopy = (id, text, label) => {
      const btn = body.querySelector(id);
      if (!btn) return;
      btn.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(text);
          const orig = btn.textContent;
          btn.textContent = 'Copied!';
          logKernel('clip', `copied ${label}`, 'ok');
          setTimeout(() => { btn.textContent = orig; }, 1400);
        } catch {
          // ignore
        }
      });
    };

    body.querySelector('#res-print')?.addEventListener('click', () => window.print());
    body.querySelector('#res-vcf')?.addEventListener('click', downloadVCard);
    bindCopy('#res-copy-email', email, 'email');
    bindCopy('#res-copy-gh', CONFIG.github, 'GitHub URL');
    bindCopy('#res-copy-li', CONFIG.linkedin, 'LinkedIn URL');
    bindCopy('#res-copy-txt', buildPlainTextResume(), 'plain-text resume');
  };

  window.addEventListener('jeet:open-resume', () => {
    renderResume();
    if (!dlg.open) dlg.showModal();
    logKernel('resume', 'opened Resume.sh drawer', 'info');
  });
}
