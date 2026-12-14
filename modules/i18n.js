// ============================================================================
// i18n.js — EN | ગુજરાતી | हिन्दी Language Switcher with English fallback
// ============================================================================

import { I18N } from '../data.js';
import { logKernel } from './kernel-log.js';
import { announce } from './a11y.js';

const LANG_KEY = 'jeet_os_lang';
const SUPPORTED = ['en', 'gu', 'hi'];
let currentLang = 'en';
const subscribers = new Set();

export function getLang() {
  return currentLang;
}

export function t(path) {
  const lookup = (obj) =>
    path.split('.').reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : undefined), obj);
  const val = lookup(I18N[currentLang]);
  if (val !== undefined && val !== '') return val;
  return lookup(I18N.en) ?? '';
}

export function onLangChange(fn) {
  subscribers.add(fn);
  return () => subscribers.delete(fn);
}

export function applyTranslations() {
  for (const el of document.querySelectorAll('[data-i18n]')) {
    const key = el.getAttribute('data-i18n');
    const val = t(key);
    if (typeof val === 'string') el.textContent = val;
  }

  const tldrList = document.getElementById('tldr-list');
  const items = t('tldrItems');
  if (tldrList && Array.isArray(items)) {
    tldrList.textContent = '';
    for (const item of items) {
      const dt = document.createElement('dt');
      dt.textContent = item.label;
      const dd = document.createElement('dd');
      dd.textContent = item.value;
      tldrList.append(dt, dd);
    }
  }

  for (const btn of document.querySelectorAll('[data-lang-choice]')) {
    const code = btn.getAttribute('data-lang-choice');
    const active = code === currentLang;
    btn.setAttribute('aria-pressed', String(active));
    btn.classList.toggle('is-active', active);
  }
}

export function setLang(code, { silent = false } = {}) {
  const next = SUPPORTED.includes(code) ? code : 'en';
  currentLang = next;
  document.documentElement.setAttribute('lang', next);
  try {
    localStorage.setItem(LANG_KEY, next);
  } catch {
    // ignore
  }
  applyTranslations();
  for (const fn of subscribers) {
    try {
      fn(next);
    } catch {
      // isolate subscriber error
    }
  }
  if (!silent) {
    logKernel('i18n', `locale set to ${next} (${I18N[next].langName})`, 'info');
    announce(`Language switched to ${I18N[next].langName}`);
  }
  return next;
}

export function initI18n() {
  let saved = 'en';
  try {
    const s = localStorage.getItem(LANG_KEY);
    if (s && SUPPORTED.includes(s)) saved = s;
  } catch {
    // ignore
  }

  for (const btn of document.querySelectorAll('[data-lang-choice]')) {
    btn.addEventListener('click', () => {
      setLang(btn.getAttribute('data-lang-choice'));
    });
  }

  setLang(saved, { silent: true });
}
