// ============================================================================
// journey-contact.js — git log --graph Timeline, Off-Clock Threads, Contact Dock
// ============================================================================

import { CONFIG, EDUCATION, JOURNEY_COMMITS } from '../data.js';
import { logKernel } from './kernel-log.js';
import { escapeHTML } from './a11y.js';

export function initJourneyAndContact() {
  const journeyMount = document.getElementById('journey-mount');
  const contactMount = document.getElementById('contact-mount');
  const offclockMount = document.getElementById('offclock-mount');

  if (journeyMount) {
    journeyMount.innerHTML = `
      <div class="panel">
        <h3 class="panel-title">ACADEMIC PROCESS // ${escapeHTML(EDUCATION.institution.toUpperCase())}</h3>
        <p><strong>${escapeHTML(EDUCATION.degree)}</strong> — ${escapeHTML(EDUCATION.year)}</p>
        <p class="brand-meta">Coursework: ${escapeHTML(EDUCATION.coursework.join(' · '))}</p>
      </div>
      <ol class="git-graph-list">
        ${JOURNEY_COMMITS.map(
          (c) => `
          <li class="git-commit${c.editableSlot ? ' is-editable' : ''}">
            <span class="git-dot" aria-hidden="true"></span>
            <div>
              <div class="bp-repos">
                <span class="badge-mono">${escapeHTML(c.hash)}</span>
                <span class="badge-mono badge-cyan">${escapeHTML(c.branch)}</span>
                <span class="badge-mono ${c.editableSlot ? 'badge-amber' : 'badge-emerald'}">${escapeHTML(c.date)}</span>
              </div>
              <strong class="mt-2">${escapeHTML(c.title)}</strong>
              <p class="brand-meta">${escapeHTML(c.details)}</p>
            </div>
          </li>`
        ).join('')}
      </ol>
    `;
  }

  if (contactMount) {
    const email = CONFIG.getEmail();
    contactMount.innerHTML = `
      <div class="lab-grid-2">
        <div class="panel">
          <h3 class="panel-title">DIRECT CHANNELS (ZERO TRACKING · ZERO COST)</h3>
          <div class="hero-actions">
            <a href="mailto:${escapeHTML(email)}" class="btn btn-sm btn-primary">Email: ${escapeHTML(email)}</a>
            <a href="${escapeHTML(CONFIG.github)}" target="_blank" rel="noopener noreferrer" class="btn btn-sm">GitHub</a>
            <a href="${escapeHTML(CONFIG.linkedin)}" target="_blank" rel="noopener noreferrer" class="btn btn-sm">LinkedIn</a>
            <button type="button" id="contact-copy-email" class="btn btn-sm">Copy Email</button>
            <button type="button" id="contact-copy-url" class="btn btn-sm">Copy Page Link</button>
            <button type="button" id="contact-vcf" class="btn btn-sm btn-accent">Download .vcf</button>
          </div>
          <p class="brand-meta">Spoken languages: ${escapeHTML(CONFIG.languages.join(' · '))}</p>
        </div>

        <form id="contact-compose-form" class="panel">
          <h3 class="panel-title">COMPOSE MAILTO (NO BACKEND)</h3>
          <label for="compose-subj" class="mono-label">Subject</label>
          <input id="compose-subj" name="compose-subj" type="text" class="input-mono w-full mt-2" value="Connecting regarding engineering opportunities">
          <label for="compose-body" class="mono-label mt-2">Message Template</label>
          <textarea id="compose-body" name="compose-body" rows="3" class="input-mono w-full mt-2">Hi Jeet, saw JeetOS and would like to connect about...</textarea>
          <div class="hero-actions mt-2">
            <button type="submit" class="btn btn-sm btn-primary">Launch Mail Client</button>
          </div>
        </form>
      </div>
    `;

    contactMount.querySelector('#contact-copy-email')?.addEventListener('click', async (e) => {
      try {
        await navigator.clipboard.writeText(email);
        e.currentTarget.textContent = 'Copied!';
        logKernel('clip', `copied ${email}`, 'ok');
        setTimeout(() => { e.currentTarget.textContent = 'Copy Email'; }, 1400);
      } catch {
        // ignore
      }
    });

    contactMount.querySelector('#contact-copy-url')?.addEventListener('click', async (e) => {
      try {
        await navigator.clipboard.writeText(window.location.href);
        e.currentTarget.textContent = 'Copied!';
        setTimeout(() => { e.currentTarget.textContent = 'Copy Page Link'; }, 1400);
      } catch {
        // ignore
      }
    });

    contactMount.querySelector('#contact-vcf')?.addEventListener('click', async () => {
      const { downloadVCard } = await import('./resume.js');
      downloadVCard();
    });

    contactMount.querySelector('#contact-compose-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const subj = encodeURIComponent(contactMount.querySelector('#compose-subj').value.trim());
      const body = encodeURIComponent(contactMount.querySelector('#compose-body').value.trim());
      logKernel('io', `opened mailto: compose for ${email}`, 'info');
      window.location.href = `mailto:${email}?subject=${subj}&body=${body}`;
    });
  }

  if (offclockMount) {
    offclockMount.innerHTML = `
      <div class="panel">
        <h3 class="panel-title">BACKGROUND THREADS (OFF-CLOCK DAEMONS)</h3>
        <table class="data-table">
          <thead><tr><th>PID</th><th>Nice</th><th>Thread</th><th>Activity</th><th>State</th></tr></thead>
          <tbody>
            ${CONFIG.offClock
              .map(
                (t) =>
                  `<tr><td>${t.pid}</td><td>${t.nice}</td><td>${escapeHTML(t.thread)}</td><td>${escapeHTML(t.label)}</td><td><span class="badge-mono">${escapeHTML(t.state)}</span></td></tr>`
              )
              .join('')}
          </tbody>
        </table>
      </div>
    `;
  }
}
