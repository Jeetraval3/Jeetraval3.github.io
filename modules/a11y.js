// ============================================================================
// a11y.js — Escaping, dialog closedby fallback, live announcements, shortcuts
// ============================================================================

export function escapeHTML(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function announce(message) {
  const el = document.getElementById('sr-announcer');
  if (!el) return;
  el.textContent = '';
  requestAnimationFrame(() => {
    el.textContent = String(message);
  });
}

// Per Modern Web Guidance: progressive-enhancement light-dismiss fallback when
// HTMLDialogElement.prototype.closedBy is unsupported (e.g. Safari).
export function initDialogLightDismissFallback() {
  if ('closedBy' in HTMLDialogElement.prototype) return;
  const isOutside = (e, dialog) => {
    const r = dialog.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };
  for (const dialog of document.querySelectorAll('dialog[closedby="any"]')) {
    let pressedOutside = false;
    dialog.addEventListener('pointerdown', (e) => {
      pressedOutside = isOutside(e, dialog);
    });
    dialog.addEventListener('pointerup', (e) => {
      if (pressedOutside && isOutside(e, dialog)) dialog.close();
    });
  }
}

export function isTypingTarget(el) {
  if (!el) return false;
  const tag = el.tagName;
  return (
    tag === 'INPUT' ||
    tag === 'TEXTAREA' ||
    tag === 'SELECT' ||
    el.isContentEditable
  );
}

export function initShortcuts({ openPalette, focusTerminal, openShortcuts, closeTopOverlay }) {
  const sheetDialog = document.getElementById('shortcut-dialog');
  if (sheetDialog) {
    const closeBtn = sheetDialog.querySelector('[data-close-dialog]');
    if (closeBtn) closeBtn.addEventListener('click', () => sheetDialog.close());
  }

  document.addEventListener('keydown', (e) => {
    // Ctrl+K or Cmd+K toggles Command Palette
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      openPalette?.();
      return;
    }

    if (e.key === 'Escape') {
      closeTopOverlay?.();
      return;
    }

    // Ignore plain-key shortcuts while typing inside inputs/textareas/selects
    if (isTypingTarget(document.activeElement)) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;

    if (e.key === '/') {
      e.preventDefault();
      openPalette?.();
    } else if (e.key === '?' || (e.shiftKey && e.key === '/')) {
      e.preventDefault();
      openShortcuts?.();
    } else if (e.key === '`') {
      e.preventDefault();
      focusTerminal?.();
    }
  });
}
