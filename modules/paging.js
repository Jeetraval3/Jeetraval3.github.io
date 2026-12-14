// ============================================================================
// paging.js — Page Replacement Simulator (FIFO, LRU, Optimal + Belady's Anomaly)
// ============================================================================

import { PAGING_PRESETS } from '../data.js';
import { logKernel } from './kernel-log.js';
import { escapeHTML } from './a11y.js';

export function simulatePaging(refs, frameCount = 3, algo = 'FIFO') {
  const cap = Math.max(1, Math.min(8, parseInt(frameCount, 10) || 3));
  const steps = [];
  const frames = [];
  let fifoPtr = 0;
  const lastUsed = new Map();
  let faults = 0;
  let hits = 0;

  refs.forEach((page, idx) => {
    const hit = frames.includes(page);
    if (hit) {
      hits++;
      lastUsed.set(page, idx);
    } else {
      faults++;
      if (frames.length < cap) {
        frames.push(page);
      } else if (algo === 'FIFO') {
        frames[fifoPtr] = page;
        fifoPtr = (fifoPtr + 1) % cap;
      } else if (algo === 'LRU') {
        let lruIdx = 0;
        let minStep = Infinity;
        frames.forEach((f, fi) => {
          const seen = lastUsed.get(f) ?? -1;
          if (seen < minStep) {
            minStep = seen;
            lruIdx = fi;
          }
        });
        frames[lruIdx] = page;
      } else if (algo === 'OPT') {
        let victimIdx = 0;
        let farthest = -1;
        frames.forEach((f, fi) => {
          const nextIdx = refs.indexOf(f, idx + 1);
          if (nextIdx === -1) {
            farthest = Infinity;
            victimIdx = fi;
          } else if (nextIdx > farthest) {
            farthest = nextIdx;
            victimIdx = fi;
          }
        });
        frames[victimIdx] = page;
      }
      lastUsed.set(page, idx);
    }
    steps.push({
      step: idx + 1,
      page,
      frames: [...frames],
      hit,
    });
  });

  return { steps, faults, hits, total: refs.length };
}

export function mountPaging(container) {
  container.innerHTML = `
    <div class="hero-actions">
      <label for="page-algo" class="mono-label">Policy</label>
      <select id="page-algo" name="page-algo" class="input-mono">
        <option value="FIFO">FIFO</option>
        <option value="LRU">LRU (Least Recently Used)</option>
        <option value="OPT">Optimal (Belady MIN)</option>
      </select>
      <label for="page-frames" class="mono-label">Frames</label>
      <input id="page-frames" name="page-frames" type="number" min="1" max="7" value="3" class="input-mono input-sm-num">
      <label for="page-refs" class="mono-label">Ref String</label>
      <input id="page-refs" name="page-refs" type="text" class="input-mono" value="${escapeHTML(PAGING_PRESETS[0].refs)}">
      <button type="button" id="page-run" class="btn btn-sm btn-primary">Simulate</button>
      <button type="button" id="page-belady" class="btn btn-sm btn-hw">Belady's Anomaly (3 vs 4)</button>
    </div>
    <p id="page-summary" class="mono-label"></p>
    <p id="page-belady-note" class="badge-mono badge-amber" hidden></p>
    <div class="table-scroll">
      <table class="data-table">
        <thead id="page-head"></thead>
        <tbody id="page-body"></tbody>
      </table>
    </div>
  `;

  const algoEl = container.querySelector('#page-algo');
  const framesEl = container.querySelector('#page-frames');
  const refsEl = container.querySelector('#page-refs');
  const sumEl = container.querySelector('#page-summary');
  const beladyNote = container.querySelector('#page-belady-note');
  const headEl = container.querySelector('#page-head');
  const bodyEl = container.querySelector('#page-body');

  const parseRefs = () =>
    refsEl.value
      .split(/[\s,]+/)
      .map((x) => x.trim())
      .filter(Boolean);

  const run = () => {
    const refs = parseRefs();
    const f = Math.max(1, Math.min(7, parseInt(framesEl.value, 10) || 3));
    const algo = algoEl.value;
    const res = simulatePaging(refs, f, algo);
    const rate = res.total ? ((res.hits / res.total) * 100).toFixed(1) : '0.0';
    sumEl.textContent = `POLICY: ${algo}  |  FRAMES: ${f}  |  PAGE FAULTS: ${res.faults}  |  HITS: ${res.hits}/${res.total} (${rate}%)`;

    headEl.innerHTML = `<tr><th>Step</th><th>Ref</th>${Array.from({ length: f }, (_, i) => `<th>F${i}</th>`).join('')}<th>Status</th></tr>`;
    bodyEl.textContent = '';
    for (const s of res.steps) {
      const tr = document.createElement('tr');
      const cells = Array.from({ length: f }, (_, i) => `<td>${s.frames[i] !== undefined ? escapeHTML(s.frames[i]) : '—'}</td>`).join('');
      tr.innerHTML = `<td>${s.step}</td><td><strong>${escapeHTML(s.page)}</strong></td>${cells}<td><span class="badge-mono ${s.hit ? 'badge-emerald' : 'badge-amber'}">${s.hit ? 'HIT' : 'FAULT'}</span></td>`;
      bodyEl.appendChild(tr);
    }
    logKernel('paging', `${algo} (${f} frames) -> ${res.faults} faults / ${res.hits} hits`, 'info');
  };

  container.querySelector('#page-run').addEventListener('click', () => {
    beladyNote.hidden = true;
    run();
  });
  algoEl.addEventListener('change', run);
  framesEl.addEventListener('change', run);

  container.querySelector('#page-belady').addEventListener('click', () => {
    algoEl.value = 'FIFO';
    refsEl.value = PAGING_PRESETS[0].refs;
    const refs = parseRefs();
    const r3 = simulatePaging(refs, 3, 'FIFO');
    const r4 = simulatePaging(refs, 4, 'FIFO');
    framesEl.value = '4';
    run();
    beladyNote.hidden = false;
    beladyNote.textContent = `BELADY'S ANOMALY DEMO: FIFO with 3 frames = ${r3.faults} faults; increasing to 4 frames = ${r4.faults} faults!`;
    logKernel('paging', `Belady check: 3f=${r3.faults} vs 4f=${r4.faults} faults`, 'warn');
  });

  run();
}
