// ============================================================================
// app.js — JeetOS Kernel Bootstrap, Boot Sequence, Scroll-Spy & Module Loader
// Isolates every subsystem in try/catch so a widget fault never breaks the OS.
// ============================================================================

import { CONFIG, PROJECTS, CREDENTIALS, PROCESSES } from './data.js';
import { logKernel, mountKernelGutter } from './modules/kernel-log.js';
import { initDialogLightDismissFallback, initShortcuts, announce } from './modules/a11y.js';
import { initThemeAndSound, setTheme, cycleTheme, setSound, playClick, runWithViewTransition } from './modules/theme.js';
import { initI18n, setLang } from './modules/i18n.js';
import { initPalette } from './modules/palette.js';

const BOOT_SESSION_KEY = 'jeet_os_booted';
const READER_KEY = 'jeet_os_reader';
const bootTimestamp = Date.now();

// Safe dynamic loader for Phase 3–7 modules so Phase 2 shell runs standalone too.
async function safeMount(label, loader) {
  try {
    return await loader();
  } catch (err) {
    logKernel('mod', `${label} skipped/fault: ${err?.message || err}`, 'warn');
    return null;
  }
}

function populateIdentityAndSEO() {
  const email = CONFIG.getEmail();
  const taglineEl = document.getElementById('hero-tagline');
  if (taglineEl) taglineEl.textContent = `${CONFIG.tagline} · ${CONFIG.education}`;

  const philEl = document.getElementById('about-philosophy');
  if (philEl) philEl.textContent = CONFIG.philosophy;

  const prjCountEl = document.getElementById('stat-projects-count');
  if (prjCountEl) prjCountEl.textContent = `${PROJECTS.length} Blueprints`;

  const filledCreds = CREDENTIALS.filter((c) => c.status === 'filled').length;
  const credCountEl = document.getElementById('stat-creds-count');
  if (credCountEl) credCountEl.textContent = `${filledCreds} / ${CREDENTIALS.length} Slots`;

  const footerEmail = document.getElementById('footer-email-link');
  if (footerEmail) {
    footerEmail.href = `mailto:${email}`;
    footerEmail.textContent = email;
  }

  // Dynamic JSON-LD Person schema (keeps email assembled at runtime)
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: CONFIG.name,
    description: `${CONFIG.tagline} — ${CONFIG.education}`,
    email: `mailto:${email}`,
    sameAs: [CONFIG.github, CONFIG.linkedin],
    affiliation: {
      '@type': 'CollegeOrUniversity',
      name: 'GLS University',
    },
    knowsLanguage: CONFIG.languages,
    hasCredential: CREDENTIALS.filter((c) => c.status === 'filled').map((c) => ({
      '@type': 'EducationalOccupationalCredential',
      name: c.title,
      credentialCategory: c.type,
      ...(c.issuer ? { recognizedBy: { '@type': 'Organization', name: c.issuer } } : {}),
    })),
  };
  const ldScript = document.createElement('script');
  ldScript.type = 'application/ld+json';
  ldScript.textContent = JSON.stringify(ld);
  document.head.appendChild(ldScript);
}

function runBootSequence({ force = false } = {}) {
  const screen = document.getElementById('boot-screen');
  const logEl = document.getElementById('boot-log');
  const skipBtn = document.getElementById('boot-skip-btn');
  if (!screen || !logEl) return Promise.resolve();

  let alreadyBooted = false;
  try {
    alreadyBooted = sessionStorage.getItem(BOOT_SESSION_KEY) === '1';
  } catch {
    // ignore
  }
  if (!force && alreadyBooted) {
    logKernel('boot', 'session warm resume (POST skipped)', 'info');
    return Promise.resolve();
  }

  const lines = [
    `[0.000] BIOS POST OK — ${CONFIG.osName} ${CONFIG.kernelRelease}`,
    `[0.140] CPU: 8085/x64 virtual ALU · RAM: VFS mounted at /`,
    `[0.290] Identity: ${CONFIG.name} (${CONFIG.education})`,
    `[0.440] Drivers: scheduler, paging, logic-gates, cpp-dsa, pcie-vault`,
    `[0.620] Grounded repos: studystack-ai, jeevansetu-backend, SehatSetu-back-front`,
    `[0.780] systemd-ready -> launching workspace...`,
  ];

  return new Promise((resolve) => {
    let finished = false;
    let idx = 0;
    logEl.textContent = '';
    screen.hidden = false;

    const finish = (skipped) => {
      if (finished) return;
      finished = true;
      screen.hidden = true;
      window.removeEventListener('keydown', onAnyKey);
      screen.removeEventListener('click', onSkipClick);
      try {
        sessionStorage.setItem(BOOT_SESSION_KEY, '1');
      } catch {
        // ignore
      }
      logKernel('boot', skipped ? 'boot sequence skipped by user' : 'boot complete (0.8s)', 'ok');
      resolve();
    };

    const onAnyKey = (e) => {
      if (e.key === 'Tab') return;
      finish(true);
    };
    const onSkipClick = () => finish(true);

    window.addEventListener('keydown', onAnyKey, { once: true });
    screen.addEventListener('click', onSkipClick, { once: true });
    if (skipBtn) skipBtn.addEventListener('click', () => finish(true), { once: true });

    const step = () => {
      if (finished) return;
      if (idx < lines.length) {
        logEl.textContent += (idx > 0 ? '\n' : '') + lines[idx++];
        setTimeout(step, 110);
      } else {
        setTimeout(() => finish(false), 160);
      }
    };
    step();
  });
}

function initScrollSpyAndProgress() {
  const navLinks = [...document.querySelectorAll('[data-nav-sec]')];
  const sections = [...document.querySelectorAll('.os-section')];
  const seen = new Set();

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            const pid = entry.target.getAttribute('data-pid');
            navLinks.forEach((a) => {
              a.classList.toggle('is-active', a.getAttribute('data-nav-sec') === id);
            });
            if (!seen.has(id)) {
              seen.add(id);
              logKernel('proc', `entered PID ${pid} (#${id})`, 'info');
            }
          }
        }
      },
      { rootMargin: '-25% 0px -60% 0px', threshold: 0.01 }
    );
    sections.forEach((s) => io.observe(s));
  }

  // Scroll-progress fallback if CSS animation-timeline: scroll() is unavailable
  const bar = document.getElementById('scroll-progress');
  if (bar && !CSS.supports('animation-timeline', 'scroll()')) {
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const pct = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      bar.style.setProperty('transform', `scaleX(${pct})`);
    };
    window.addEventListener('scroll', update, { passive: true });
    update();
  }
}

function initReaderMode() {
  const btn = document.getElementById('reader-toggle-btn');
  const apply = (on, silent = false) => {
    document.documentElement.classList.toggle('reader-mode', on);
    if (btn) btn.setAttribute('aria-pressed', String(on));
    try {
      localStorage.setItem(READER_KEY, on ? '1' : '0');
    } catch {
      // ignore
    }
    if (!silent) {
      logKernel('ui', `reader mode ${on ? 'enabled' : 'disabled'}`, 'info');
      announce(`Reader mode ${on ? 'enabled' : 'disabled'}`);
    }
  };
  let saved = false;
  try {
    saved = localStorage.getItem(READER_KEY) === '1';
  } catch {
    // ignore
  }
  apply(saved, true);
  if (btn) {
    btn.addEventListener('click', () => {
      playClick(500);
      const next = !document.documentElement.classList.contains('reader-mode');
      runWithViewTransition(() => apply(next));
    });
  }
  return {
    toggle: () => apply(!document.documentElement.classList.contains('reader-mode')),
  };
}

function startUptimeTicker() {
  const chip = document.getElementById('sys-uptime-chip');
  if (!chip) return;
  const tick = () => {
    const sec = Math.floor((Date.now() - bootTimestamp) / 1000);
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    chip.textContent = `UP ${m}:${s}`;
  };
  tick();
  setInterval(tick, 1000);
}

async function bootstrap() {
  logKernel('kernel', `JeetOS ${CONFIG.kernelRelease} boot starting`, 'info');
  populateIdentityAndSEO();
  initDialogLightDismissFallback();
  initThemeAndSound();
  initI18n();

  mountKernelGutter(document.getElementById('klog-list'), document.getElementById('klog-clear-btn'));
  startUptimeTicker();

  const readerCtrl = initReaderMode();
  await runBootSequence();
  initScrollSpyAndProgress();

  // Wire hero buttons
  const copyEmailBtn = document.getElementById('hero-copy-email');
  if (copyEmailBtn) {
    copyEmailBtn.addEventListener('click', async () => {
      const email = CONFIG.getEmail();
      try {
        await navigator.clipboard.writeText(email);
        copyEmailBtn.textContent = 'Copied!';
        logKernel('clip', `copied email ${email}`, 'ok');
        setTimeout(() => { copyEmailBtn.textContent = 'Copy Email'; }, 1600);
      } catch {
        window.location.href = `mailto:${email}`;
      }
    });
  }

  // Controller registry shared across palette, terminal, and UI triggers
  const osActions = {
    bootTimestamp,
    processes: PROCESSES,
    jumpToSection(id) {
      const target = document.getElementById(id);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        logKernel('nav', `jumped to #${id}`, 'info');
      }
    },
    selectBlueprint(projId) {
      osActions.jumpToSection('sec-blueprints');
      window.dispatchEvent(new CustomEvent('jeet:select-blueprint', { detail: { projId } }));
    },
    openCredential(credId) {
      osActions.jumpToSection('sec-credentials');
      window.dispatchEvent(new CustomEvent('jeet:open-credential', { detail: { credId } }));
    },
    runCommand(cmdStr) {
      osActions.jumpToSection('sec-terminal');
      window.dispatchEvent(new CustomEvent('jeet:run-cli', { detail: { cmd: cmdStr } }));
    },
    openResume() {
      window.dispatchEvent(new CustomEvent('jeet:open-resume'));
    },
    setTheme,
    cycleTheme,
    setLang,
    setSound,
    toggleReader: () => readerCtrl.toggle(),
    reboot: () => runBootSequence({ force: true }),
  };

  const palette = initPalette(osActions);

  const shortcutBtn = document.getElementById('shortcut-trigger-btn');
  const shortcutDlg = document.getElementById('shortcut-dialog');
  const openShortcuts = () => shortcutDlg && !shortcutDlg.open && shortcutDlg.showModal();
  if (shortcutBtn) shortcutBtn.addEventListener('click', openShortcuts);

  const mobileCmdBtn = document.getElementById('mobile-cmd-btn');
  if (mobileCmdBtn) mobileCmdBtn.addEventListener('click', () => palette.open());

  // Close wire for inspector/credential/resume dialogs
  for (const dlg of document.querySelectorAll('dialog.os-dialog')) {
    const closeBtn = dlg.querySelector('[data-close-dialog]');
    if (closeBtn) closeBtn.addEventListener('click', () => dlg.close());
  }

  initShortcuts({
    openPalette: () => palette.open(),
    focusTerminal: () => {
      const inp = document.querySelector('#full-terminal-mount .term-input, #hero-terminal-mount .term-input');
      inp?.focus();
    },
    openShortcuts,
    closeTopOverlay: () => {
      for (const dlg of document.querySelectorAll('dialog[open]')) {
        dlg.close();
      }
    },
  });

  // Hero Resume.sh button (works even before Phase 7 via fallback dispatch)
  const heroResumeBtn = document.getElementById('hero-resume-btn');
  if (heroResumeBtn) {
    heroResumeBtn.addEventListener('click', () => osActions.openResume());
  }

  // Mount Phase 3–7 modules safely (missing modules during earlier phases simply log & skip)
  await safeMount('terminal', async () => {
    const { initTerminals } = await import('./modules/terminal.js');
    initTerminals(osActions);
  });
  await safeMount('blueprint', async () => {
    const { initBlueprint } = await import('./modules/blueprint.js');
    initBlueprint(osActions);
  });
  await safeMount('oslab', async () => {
    const { initOSLab } = await import('./modules/oslab.js');
    initOSLab(osActions);
  });
  await safeMount('dsalab', async () => {
    const el = document.getElementById('dsalab-mount');
    let mounted = false;
    const load = async () => {
      if (mounted) return;
      mounted = true;
      const { initDSALab } = await import('./modules/dsa-lab.js');
      initDSALab(osActions);
    };
    if (el && 'IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        if (entries[0]?.isIntersecting) { io.disconnect(); load(); }
      }, { rootMargin: '500px 0px' });
      io.observe(el);
    } else {
      await load();
    }
  });
  await safeMount('credentials', async () => {
    const { initCredentials } = await import('./modules/credentials.js');
    initCredentials(osActions);
  });
  // Lazy-load resume.js only when Resume.sh is opened
  window.addEventListener('jeet:open-resume', async () => {
    if (!window.__jeetResumeInit) {
      window.__jeetResumeInit = true;
      const { initResume } = await import('./modules/resume.js');
      initResume(osActions);
      window.dispatchEvent(new CustomEvent('jeet:open-resume'));
    }
  }, { once: true });
  await safeMount('extras', async () => {
    const { initJourneyAndContact } = await import('./modules/journey-contact.js');
    initJourneyAndContact(osActions);
  });

  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
}

bootstrap();
