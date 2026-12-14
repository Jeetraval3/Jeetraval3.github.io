// ============================================================================
// theme.js — Dark / Paper / Contrast themes + View Transitions + UI Click Audio
// ============================================================================

import { logKernel } from './kernel-log.js';
import { prefersReducedMotion, announce } from './a11y.js';

const THEME_KEY = 'jeet_os_theme';
const SOUND_KEY = 'jeet_os_sound';
const THEMES = ['dark', 'paper', 'contrast'];

let currentTheme = 'dark';
let soundEnabled = false;
let audioCtx = null;

export function runWithViewTransition(updateFn) {
  if (document.startViewTransition && !prefersReducedMotion()) {
    return document.startViewTransition(updateFn);
  }
  updateFn();
  return null;
}

export function getTheme() {
  return currentTheme;
}

export function setTheme(nextTheme, { silent = false } = {}) {
  const normalized = THEMES.includes(nextTheme) ? nextTheme : 'dark';
  const apply = () => {
    currentTheme = normalized;
    document.documentElement.setAttribute('data-theme', normalized);
    const scheme = normalized === 'paper' ? 'light' : 'dark';
    document.documentElement.style.colorScheme = scheme;
    try {
      localStorage.setItem(THEME_KEY, normalized);
    } catch {
      // ignore storage quota errors
    }
    const labelEl = document.getElementById('theme-btn-label');
    if (labelEl) labelEl.textContent = normalized.toUpperCase();
  };

  if (silent) {
    apply();
  } else {
    runWithViewTransition(apply);
    logKernel('theme', `switched palette to "${normalized}"`, 'info');
    announce(`Theme changed to ${normalized}`);
  }
  return normalized;
}

export function cycleTheme() {
  const idx = THEMES.indexOf(currentTheme);
  return setTheme(THEMES[(idx + 1) % THEMES.length]);
}

export function isSoundEnabled() {
  return soundEnabled;
}

export function setSound(on, { silent = false } = {}) {
  soundEnabled = Boolean(on);
  try {
    localStorage.setItem(SOUND_KEY, soundEnabled ? 'on' : 'off');
  } catch {
    // ignore
  }
  const btn = document.getElementById('sound-toggle-btn');
  if (btn) {
    btn.setAttribute('aria-pressed', String(soundEnabled));
    const lbl = btn.querySelector('.dock-btn-val');
    if (lbl) lbl.textContent = soundEnabled ? 'ON' : 'OFF';
  }
  if (!silent) {
    logKernel('audio', `UI key clicks ${soundEnabled ? 'enabled' : 'muted'}`, 'info');
    if (soundEnabled) playClick(660, 0.02);
  }
  return soundEnabled;
}

export function playClick(freq = 520, duration = 0.016) {
  if (!soundEnabled) return;
  try {
    const AudioContextCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextCtor) return;
    if (!audioCtx) audioCtx = new AudioContextCtor();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    gain.gain.setValueAtTime(0.035, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
  } catch {
    // ignore Web Audio restriction
  }
}

export function initThemeAndSound() {
  let savedTheme = null;
  let savedSound = null;
  try {
    savedTheme = localStorage.getItem(THEME_KEY);
    savedSound = localStorage.getItem(SOUND_KEY);
  } catch {
    // ignore
  }

  if (savedTheme && THEMES.includes(savedTheme)) {
    setTheme(savedTheme, { silent: true });
  } else {
    const mqLight = window.matchMedia('(prefers-color-scheme: light)');
    setTheme(mqLight.matches ? 'paper' : 'dark', { silent: true });
    mqLight.addEventListener('change', (e) => {
      try {
        if (!localStorage.getItem(THEME_KEY)) {
          setTheme(e.matches ? 'paper' : 'dark');
        }
      } catch {
        setTheme(e.matches ? 'paper' : 'dark');
      }
    });
  }

  setSound(savedSound === 'on', { silent: true });

  const themeBtn = document.getElementById('theme-toggle-btn');
  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      playClick(580);
      cycleTheme();
    });
  }

  const soundBtn = document.getElementById('sound-toggle-btn');
  if (soundBtn) {
    soundBtn.addEventListener('click', () => setSound(!soundEnabled));
  }
}
