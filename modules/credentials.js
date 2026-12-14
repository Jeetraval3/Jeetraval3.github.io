// ============================================================================
// credentials.js — PCIe Motherboard Credentials Vault & Honest Skills Matrix
// 6 expansion slots (4 filled, 2 empty), All/Certificates/Badges filter,
// neutral generated SVG hexagon badge fallback (never imitating any logo),
// conditional Verify/Open buttons, and Skills Matrix.
// ============================================================================

import { CREDENTIALS, SKILLS } from '../data.js';
import { logKernel } from './kernel-log.js';
import { escapeHTML } from './a11y.js';
import { t, onLangChange } from './i18n.js';

const SVG_NS = 'http://www.w3.org/2000/svg';

function createNeutralHexBadge() {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('width', '54');
  svg.setAttribute('height', '54');
  svg.setAttribute('viewBox', '0 0 64 64');
  svg.setAttribute('aria-hidden', 'true');

  const poly = document.createElementNS(SVG_NS, 'polygon');
  poly.setAttribute('points', '32,4 58,18 58,46 32,60 6,46 6,18');
  poly.setAttribute('fill', '#0E131B');
  poly.setAttribute('stroke', '#38BDF8');
  poly.setAttribute('stroke-width', '2.5');

  const txt = document.createElementNS(SVG_NS, 'text');
  txt.setAttribute('x', '32');
  txt.setAttribute('y', '36');
  txt.setAttribute('text-anchor', 'middle');
  txt.setAttribute('fill', '#38BDF8');
  txt.setAttribute('font-family', 'JetBrains Mono, monospace');
  txt.setAttribute('font-size', '11');
  txt.setAttribute('font-weight', '700');
  txt.textContent = 'BADGE';

  svg.append(poly, txt);
  return svg;
}

export function initCredentials() {
  const credMount = document.getElementById('credentials-mount');
  const skillsMount = document.getElementById('skills-mount');
  if (!credMount) return;

  let filter = 'all';
  let editHints = false;

  const openInspector = (cred) => {
    const dlg = document.getElementById('credential-dialog');
    const titleEl = document.getElementById('cred-dialog-title');
    const bodyEl = document.getElementById('cred-dialog-body');
    if (!dlg || !titleEl || !bodyEl) return;

    if (cred.status === 'empty') {
      titleEl.textContent = `${cred.slotCode} — ${t('credentialLabels.emptyLabel')}`;
      bodyEl.innerHTML = `
        <p>${escapeHTML(t('credentialLabels.emptyHint'))}</p>
        <p class="mono-label mt-2">See README.md &rarr; "How to add a credential in 2 minutes".</p>
      `;
      dlg.showModal();
      return;
    }

    titleEl.textContent = cred.title;
    bodyEl.textContent = '';

    const meta = document.createElement('dl');
    meta.className = 'tldr-dl';
    const addRow = (k, v) => {
      if (!v && !editHints) return;
      const dt = document.createElement('dt');
      dt.textContent = k;
      const dd = document.createElement('dd');
      dd.textContent = v || 'add later (TODO_JEET)';
      meta.append(dt, dd);
    };

    addRow('SLOT', cred.slotCode);
    addRow('TYPE', cred.type.toUpperCase());
    addRow('ISSUER', cred.issuer);
    addRow('ISSUED ON', cred.issuedOn);
    addRow('CREDENTIAL ID', cred.credentialId);
    addRow('SKILLS', cred.skills.join(', '));

    bodyEl.appendChild(meta);

    if (cred.type === 'badge') {
      const wrap = document.createElement('div');
      wrap.className = 'mt-2';
      if (cred.imageUrl) {
        const img = document.createElement('img');
        img.src = cred.imageUrl;
        img.alt = `${cred.title} graphic`;
        img.width = 72;
        img.height = 72;
        img.addEventListener('error', () => img.replaceWith(createNeutralHexBadge()));
        wrap.appendChild(img);
      } else {
        wrap.appendChild(createNeutralHexBadge());
      }
      bodyEl.appendChild(wrap);
    }

    const actions = document.createElement('div');
    actions.className = 'hero-actions mt-2';
    if (cred.verifyUrl) {
      const a = document.createElement('a');
      a.href = cred.verifyUrl;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.className = 'btn btn-sm btn-primary';
      a.textContent = t('credentialLabels.verifyBtn');
      actions.appendChild(a);
    }
    const certDoc = cred.imageUrl || cred.pdfUrl;
    if (certDoc) {
      const a = document.createElement('a');
      a.href = certDoc;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.className = 'btn btn-sm';
      a.textContent = t('credentialLabels.openBtn');
      actions.appendChild(a);
    }
    if (actions.children.length > 0) bodyEl.appendChild(actions);

    dlg.showModal();
    logKernel('vault', `inspected ${cred.id} (${cred.slotCode})`, 'info');
  };

  const renderBoard = () => {
    credMount.textContent = '';

    const head = document.createElement('div');
    head.className = 'section-head';

    const titleWrap = document.createElement('div');
    const h3 = document.createElement('h3');
    h3.className = 'panel-title';
    h3.textContent = t('credentialLabels.heading');
    const sub = document.createElement('p');
    sub.className = 'brand-meta';
    sub.textContent = t('credentialLabels.sub');
    titleWrap.append(h3, sub);

    const filterRow = document.createElement('div');
    filterRow.className = 'hero-actions';
    for (const [val, lblKey] of [
      ['all', 'credentialLabels.filterAll'],
      ['certificate', 'credentialLabels.filterCerts'],
      ['badge', 'credentialLabels.filterBadges'],
    ]) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `btn-chip${filter === val ? ' is-active' : ''}`;
      b.setAttribute('aria-pressed', String(filter === val));
      b.textContent = t(lblKey);
      b.addEventListener('click', () => {
        filter = val;
        renderBoard();
      });
      filterRow.appendChild(b);
    }

    const hintToggle = document.createElement('button');
    hintToggle.type = 'button';
    hintToggle.className = `btn-chip${editHints ? ' is-active' : ''}`;
    hintToggle.setAttribute('aria-pressed', String(editHints));
    hintToggle.textContent = editHints ? 'Edit Hints: ON' : 'Edit Hints: OFF';
    hintToggle.addEventListener('click', () => {
      editHints = !editHints;
      renderBoard();
    });
    filterRow.appendChild(hintToggle);

    head.append(titleWrap, filterRow);
    credMount.appendChild(head);

    const board = document.createElement('div');
    board.className = 'pcie-board';

    const visible = CREDENTIALS.filter((c) => {
      if (filter === 'all') return true;
      return c.status === 'filled' && c.type === filter;
    });

    for (const cred of visible) {
      const slot = document.createElement('button');
      slot.type = 'button';
      const accentCls =
        cred.status === 'empty'
          ? 'is-empty'
          : cred.accent === 'amber'
          ? 'is-amber'
          : cred.accent === 'cyan'
          ? 'is-cyan'
          : 'is-emerald';
      slot.className = `pcie-slot ${accentCls}`;

      const top = document.createElement('div');
      top.className = 'bp-repos';
      const slotCode = document.createElement('span');
      slotCode.className = 'badge-mono';
      slotCode.textContent = cred.slotCode;
      top.appendChild(slotCode);

      if (cred.status === 'filled') {
        const typeBadge = document.createElement('span');
        typeBadge.className = `badge-mono ${cred.accent === 'amber' ? 'badge-amber' : 'badge-cyan'}`;
        typeBadge.textContent = cred.type === 'badge' ? t('credentialLabels.typeBadge') : t('credentialLabels.typeCert');
        top.appendChild(typeBadge);
        if (cred.tag) {
          const tagBadge = document.createElement('span');
          tagBadge.className = 'badge-mono badge-amber';
          tagBadge.textContent = cred.tag.toUpperCase();
          top.appendChild(tagBadge);
        }
      }

      const title = document.createElement('strong');
      title.textContent = cred.status === 'filled' ? cred.title : t('credentialLabels.emptyLabel');

      slot.append(top, title);

      if (cred.status === 'filled') {
        if (cred.type === 'badge') {
          const badgeBox = document.createElement('div');
          if (cred.imageUrl) {
            const img = document.createElement('img');
            img.src = cred.imageUrl;
            img.alt = cred.title;
            img.width = 54;
            img.height = 54;
            img.addEventListener('error', () => img.replaceWith(createNeutralHexBadge()));
            badgeBox.appendChild(img);
          } else {
            badgeBox.appendChild(createNeutralHexBadge());
          }
          slot.appendChild(badgeBox);
        }
        if (cred.issuer) {
          const iss = document.createElement('span');
          iss.className = 'brand-meta';
          iss.textContent = cred.issuer;
          slot.appendChild(iss);
        } else if (editHints) {
          const iss = document.createElement('span');
          iss.className = 'brand-meta';
          iss.textContent = 'Issuer: add later (TODO_JEET)';
          slot.appendChild(iss);
        }
        const sk = document.createElement('span');
        sk.className = 'mono-label';
        sk.textContent = cred.skills.join(' · ');
        slot.appendChild(sk);
      } else {
        const hint = document.createElement('span');
        hint.className = 'brand-meta';
        hint.textContent = 'Add yours — see README.md';
        slot.appendChild(hint);
      }

      const pins = document.createElement('div');
      pins.className = 'pcie-pins';
      pins.setAttribute('aria-hidden', 'true');
      slot.appendChild(pins);

      slot.addEventListener('click', () => openInspector(cred));
      board.appendChild(slot);
    }

    credMount.appendChild(board);
  };

  if (skillsMount) {
    skillsMount.textContent = '';
    const h3 = document.createElement('h3');
    h3.className = 'panel-title mt-2';
    h3.textContent = 'CAPABILITY & SKILLS MATRIX (HONEST LEVELS — NO PERCENTAGE BARS)';
    const grid = document.createElement('div');
    grid.className = 'skills-grid';
    for (const group of SKILLS) {
      const card = document.createElement('div');
      card.className = 'panel';
      const gh = document.createElement('h4');
      gh.className = 'mono-label';
      gh.textContent = group.category;
      card.appendChild(gh);
      for (const item of group.items) {
        const row = document.createElement('div');
        row.className = 'skill-row';
        const left = document.createElement('div');
        const nm = document.createElement('strong');
        nm.textContent = item.name;
        const ctx = document.createElement('div');
        ctx.className = 'brand-meta';
        ctx.textContent = item.context;
        left.append(nm, ctx);

        const lvl = document.createElement('span');
        lvl.className = `badge-mono ${item.level === 'Strong' ? 'badge-emerald' : item.level === 'Comfortable' ? 'badge-cyan' : 'badge-amber'}`;
        lvl.textContent = item.level;

        row.append(left, lvl);
        card.appendChild(row);
      }
      grid.appendChild(card);
    }
    skillsMount.append(h3, grid);
  }

  window.addEventListener('jeet:open-credential', (e) => {
    const found = CREDENTIALS.find((c) => c.id === e.detail?.credId);
    if (found) openInspector(found);
  });

  onLangChange(renderBoard);
  renderBoard();
}
