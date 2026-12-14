// ============================================================================
// kernel-log.js — Live dmesg-style event stream & gutter renderer
// ============================================================================

const bootEpoch = performance.now();
const entries = [];
const listeners = new Set();
const MAX_ENTRIES = 120;

export function logKernel(facility, message, level = 'info') {
  const ts = ((performance.now() - bootEpoch) / 1000).toFixed(3).padStart(7, ' ');
  const entry = {
    ts,
    facility: String(facility).toUpperCase(),
    message: String(message),
    level,
    time: new Date().toLocaleTimeString([], { hour12: false }),
  };
  entries.push(entry);
  if (entries.length > MAX_ENTRIES) entries.shift();
  for (const fn of listeners) {
    try {
      fn(entry, entries);
    } catch {
      // isolate subscriber errors
    }
  }
  return entry;
}

export function getKernelEntries() {
  return [...entries];
}

export function onKernelLog(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function mountKernelGutter(listEl, clearBtn) {
  if (!listEl) return;

  const appendRow = (entry) => {
    const li = document.createElement('li');
    li.className = `klog-item klog-${entry.level}`;

    const tsSpan = document.createElement('span');
    tsSpan.className = 'klog-ts';
    tsSpan.textContent = `[${entry.ts}]`;

    const facSpan = document.createElement('span');
    facSpan.className = 'klog-fac';
    facSpan.textContent = entry.facility;

    const msgSpan = document.createElement('span');
    msgSpan.className = 'klog-msg';
    msgSpan.textContent = entry.message;

    li.append(tsSpan, facSpan, msgSpan);
    listEl.appendChild(li);
    while (listEl.children.length > 45) {
      listEl.removeChild(listEl.firstChild);
    }
    listEl.scrollTop = listEl.scrollHeight;
  };

  for (const e of entries) appendRow(e);
  onKernelLog((entry) => appendRow(entry));

  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      listEl.textContent = '';
      logKernel('dmesg', 'ring buffer cleared by user', 'info');
    });
  }
}
