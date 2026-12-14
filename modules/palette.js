// ============================================================================
// palette.js — Fuzzy Command Palette (Ctrl+K or "/") using native <dialog>
// ============================================================================

import { CONFIG, PROJECTS, CREDENTIALS, PROCESSES, MAN_PAGES, SKILLS } from '../data.js';
import { escapeHTML } from './a11y.js';
import { logKernel } from './kernel-log.js';

const RECENT_KEY = 'jeet_os_palette_recent';

function fuzzyMatch(query, target) {
  if (!query) return { score: 1, ranges: [] };
  const q = query.toLowerCase();
  const t = target.toLowerCase();
  const idx = t.indexOf(q);
  if (idx !== -1) {
    return { score: 100 - idx, ranges: [[idx, idx + q.length]] };
  }
  let qi = 0;
  const ranges = [];
  let score = 0;
  for (let ti = 0; ti < t.length && qi < q.length; ti++) {
    if (t[ti] === q[qi]) {
      ranges.push([ti, ti + 1]);
      score += ti === 0 || t[ti - 1] === ' ' || t[ti - 1] === '/' ? 12 : 5;
      qi++;
    }
  }
  if (qi < q.length) return null;
  return { score, ranges };
}

function highlightMatches(text, ranges) {
  if (!ranges || ranges.length === 0) return escapeHTML(text);
  const chars = [...text];
  const marks = new Set();
  for (const [s, e] of ranges) {
    for (let i = s; i < e; i++) marks.add(i);
  }
  let out = '';
  let inMark = false;
  for (let i = 0; i < chars.length; i++) {
    if (marks.has(i) && !inMark) {
      out += '<mark>';
      inMark = true;
    } else if (!marks.has(i) && inMark) {
      out += '</mark>';
      inMark = false;
    }
    out += escapeHTML(chars[i]);
  }
  if (inMark) out += '</mark>';
  return out;
}

export function initPalette(actions) {
  const dialog = document.getElementById('palette-dialog');
  const input = document.getElementById('palette-input');
  const list = document.getElementById('palette-results');
  const closeBtn = document.getElementById('palette-close');
  if (!dialog || !input || !list) return { open: () => {}, close: () => {} };

  let activeIndex = 0;
  let currentResults = [];

  const getRecent = () => {
    try {
      const raw = localStorage.getItem(RECENT_KEY);
      const arr = JSON.parse(raw || '[]');
      return Array.isArray(arr) ? arr : [];
    } catch {
      return [];
    }
  };

  const pushRecent = (id) => {
    try {
      const next = [id, ...getRecent().filter((x) => x !== id)].slice(0, 5);
      localStorage.setItem(RECENT_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const buildItems = () => {
    const items = [];
    for (const p of PROCESSES) {
      items.push({
        id: `sec:${p.sectionId}`,
        kind: 'SECTION',
        title: `${p.cmd} (PID ${p.pid})`,
        sub: `Jump to #${p.sectionId}`,
        run: () => actions.jumpToSection(p.sectionId),
      });
    }
    for (const proj of PROJECTS) {
      items.push({
        id: `prj:${proj.id}`,
        kind: 'BLUEPRINT',
        title: proj.title,
        sub: `${proj.statusBadge} · ${proj.stack.slice(0, 3).join(', ')}`,
        run: () => actions.selectBlueprint(proj.id),
      });
      for (const r of proj.repos) {
        items.push({
          id: `repo:${r.url}`,
          kind: 'REPO',
          title: `${r.label} (${r.role})`,
          sub: r.url,
          run: () => window.open(r.url, '_blank', 'noopener,noreferrer'),
        });
      }
    }
    for (const c of CREDENTIALS.filter((x) => x.status === 'filled')) {
      items.push({
        id: `cred:${c.id}`,
        kind: 'CREDENTIAL',
        title: c.title,
        sub: `${c.slotCode} · ${c.skills.join(', ')}`,
        run: () => actions.openCredential(c.id),
      });
    }
    for (const cmd of Object.keys(MAN_PAGES)) {
      items.push({
        id: `cmd:${cmd}`,
        kind: 'CLI CMD',
        title: cmd,
        sub: MAN_PAGES[cmd],
        run: () => actions.runCommand(cmd === 'git' ? 'git log --oneline' : cmd),
      });
    }
    for (const group of SKILLS) {
      for (const sk of group.items) {
        items.push({
          id: `skill:${sk.name}`,
          kind: 'SKILL',
          title: `${sk.name} [${sk.level}]`,
          sub: sk.context,
          run: () => actions.jumpToSection('sec-credentials'),
        });
      }
    }
    items.push(
      {
        id: 'act:resume',
        kind: 'ACTION',
        title: 'Open Resume.sh Drawer',
        sub: 'Print / PDF / Copy / vCard',
        run: () => actions.openResume(),
      },
      {
        id: 'act:theme',
        kind: 'ACTION',
        title: 'Cycle Theme (Dark / Paper / Contrast)',
        sub: 'Switch color system',
        run: () => actions.cycleTheme(),
      },
      {
        id: 'act:reader',
        kind: 'ACTION',
        title: 'Toggle Reader Mode',
        sub: 'Flat accessible linear view',
        run: () => actions.toggleReader(),
      },
      {
        id: 'link:github',
        kind: 'LINK',
        title: 'GitHub Profile — Jeetraval3',
        sub: CONFIG.github,
        run: () => window.open(CONFIG.github, '_blank', 'noopener,noreferrer'),
      },
      {
        id: 'link:linkedin',
        kind: 'LINK',
        title: 'LinkedIn Profile — Jeet Raval',
        sub: CONFIG.linkedin,
        run: () => window.open(CONFIG.linkedin, '_blank', 'noopener,noreferrer'),
      },
      {
        id: 'link:email',
        kind: 'LINK',
        title: `Email — ${CONFIG.getEmail()}`,
        sub: 'Open mail client',
        run: () => {
          window.location.href = `mailto:${CONFIG.getEmail()}`;
        },
      }
    );
    return items;
  };

  const render = (query) => {
    const all = buildItems();
    const recents = getRecent();
    let matched = [];

    if (!query.trim()) {
      const recentItems = recents
        .map((id) => all.find((x) => x.id === id))
        .filter(Boolean)
        .map((item) => ({ item, score: 999, ranges: [], recent: true }));
      const rest = all
        .filter((x) => !recents.includes(x.id))
        .slice(0, 14)
        .map((item) => ({ item, score: 1, ranges: [], recent: false }));
      matched = [...recentItems, ...rest];
    } else {
      for (const item of all) {
        const mTitle = fuzzyMatch(query, item.title);
        const mSub = fuzzyMatch(query, item.sub);
        if (mTitle || mSub) {
          matched.push({
            item,
            score: (mTitle ? mTitle.score * 2 : 0) + (mSub ? mSub.score : 0),
            ranges: mTitle ? mTitle.ranges : [],
            recent: false,
          });
        }
      }
      matched.sort((a, b) => b.score - a.score);
      matched = matched.slice(0, 18);
    }

    currentResults = matched;
    if (activeIndex >= matched.length) activeIndex = 0;

    list.textContent = '';
    if (matched.length === 0) {
      const li = document.createElement('li');
      li.className = 'palette-empty';
      li.textContent = `No matches for "${query}". Try a project, command, or credential.`;
      list.appendChild(li);
      return;
    }

    matched.forEach((entry, idx) => {
      const li = document.createElement('li');
      li.className = `palette-item${idx === activeIndex ? ' is-selected' : ''}`;
      li.setAttribute('role', 'option');
      li.setAttribute('aria-selected', String(idx === activeIndex));
      li.id = `pal-opt-${idx}`;

      const badge = document.createElement('span');
      badge.className = 'palette-kind';
      badge.textContent = entry.recent ? `RECENT · ${entry.item.kind}` : entry.item.kind;

      const main = document.createElement('div');
      main.className = 'palette-main';

      const titleEl = document.createElement('span');
      titleEl.className = 'palette-title';
      titleEl.innerHTML = highlightMatches(entry.item.title, entry.ranges);

      const subEl = document.createElement('span');
      subEl.className = 'palette-sub';
      subEl.textContent = entry.item.sub;

      main.append(titleEl, subEl);
      li.append(badge, main);

      li.addEventListener('click', () => execute(idx));
      li.addEventListener('mouseenter', () => {
        activeIndex = idx;
        updateSelection();
      });
      list.appendChild(li);
    });
    input.setAttribute('aria-activedescendant', `pal-opt-${activeIndex}`);
  };

  const updateSelection = () => {
    const opts = list.querySelectorAll('.palette-item');
    opts.forEach((el, idx) => {
      const sel = idx === activeIndex;
      el.classList.toggle('is-selected', sel);
      el.setAttribute('aria-selected', String(sel));
      if (sel) {
        el.scrollIntoView({ block: 'nearest' });
        input.setAttribute('aria-activedescendant', el.id);
      }
    });
  };

  const execute = (idx) => {
    const entry = currentResults[idx];
    if (!entry) return;
    pushRecent(entry.item.id);
    dialog.close();
    logKernel('palette', `executed [${entry.item.kind}] ${entry.item.title}`, 'info');
    entry.item.run();
  };

  input.addEventListener('input', () => {
    activeIndex = 0;
    render(input.value);
  });

  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || (e.key === 'Tab' && !e.shiftKey)) {
      if (currentResults.length > 0) {
        e.preventDefault();
        activeIndex = (activeIndex + 1) % currentResults.length;
        updateSelection();
      }
    } else if (e.key === 'ArrowUp' || (e.key === 'Tab' && e.shiftKey)) {
      if (currentResults.length > 0) {
        e.preventDefault();
        activeIndex = (activeIndex - 1 + currentResults.length) % currentResults.length;
        updateSelection();
      }
    } else if (e.key === 'Enter') {
      e.preventDefault();
      execute(activeIndex);
    }
  });

  if (closeBtn) closeBtn.addEventListener('click', () => dialog.close());

  const open = () => {
    if (dialog.open) {
      dialog.close();
      return;
    }
    input.value = '';
    activeIndex = 0;
    render('');
    dialog.showModal();
    input.focus();
  };

  const triggerBtn = document.getElementById('palette-trigger-btn');
  if (triggerBtn) triggerBtn.addEventListener('click', open);

  return { open, close: () => dialog.open && dialog.close() };
}
