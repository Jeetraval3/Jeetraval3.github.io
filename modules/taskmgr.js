// ============================================================================
// taskmgr.js — Live JeetOS Task Manager
// Real FPS (paused when offscreen/hidden), DOM node count, JS heap (where
// supported), uptime, scroll depth %, and live section PID table.
// ============================================================================

import { PROCESSES } from '../data.js';
import { escapeHTML } from './a11y.js';

export function mountTaskManager(container, osActions = {}) {
  container.innerHTML = `
    <div id="tm-stats" class="hero-stats">
      <div class="stat-cell"><span class="stat-k">RENDER FPS</span><span id="tm-fps" class="stat-v">--</span></div>
      <div class="stat-cell"><span class="stat-k">DOM NODES</span><span id="tm-dom" class="stat-v">--</span></div>
      <div class="stat-cell"><span class="stat-k">JS HEAP</span><span id="tm-heap" class="stat-v">--</span></div>
      <div class="stat-cell"><span class="stat-k">SCROLL / UPTIME</span><span id="tm-scroll" class="stat-v">--</span></div>
    </div>
    <table class="data-table mt-2">
      <thead><tr><th>PID</th><th>TTY</th><th>Nice</th><th>State</th><th>Command</th><th>Action</th></tr></thead>
      <tbody id="tm-proc-body"></tbody>
    </table>
  `;

  const fpsEl = container.querySelector('#tm-fps');
  const domEl = container.querySelector('#tm-dom');
  const heapEl = container.querySelector('#tm-heap');
  const scrollEl = container.querySelector('#tm-scroll');
  const procBody = container.querySelector('#tm-proc-body');

  for (const p of PROCESSES) {
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${p.pid}</td><td>${escapeHTML(p.tty)}</td><td>${p.nice}</td><td><span class="badge-mono badge-emerald">${escapeHTML(p.state)}</span></td><td>${escapeHTML(p.cmd)}</td><td></td>`;
    const jumpBtn = document.createElement('button');
    jumpBtn.type = 'button';
    jumpBtn.className = 'btn-chip';
    jumpBtn.textContent = 'Focus';
    jumpBtn.addEventListener('click', () => osActions.jumpToSection?.(p.sectionId));
    tr.lastElementChild.appendChild(jumpBtn);
    procBody.appendChild(tr);
  }

  let visible = true;
  let frames = 0;
  let lastSample = performance.now();
  let lastFps = 60;

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      visible = Boolean(entries[0]?.isIntersecting);
    });
    io.observe(container);
  }

  const tickStats = () => {
    domEl.textContent = String(document.getElementsByTagName('*').length);
    if (performance.memory && Number.isFinite(performance.memory.usedJSHeapSize)) {
      const usedMB = (performance.memory.usedJSHeapSize / (1024 * 1024)).toFixed(1);
      const totalMB = (performance.memory.totalJSHeapSize / (1024 * 1024)).toFixed(1);
      heapEl.textContent = `${usedMB} / ${totalMB} MB`;
    } else {
      heapEl.textContent = 'N/A (non-Chromium)';
    }
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const pct = maxScroll > 0 ? Math.round((window.scrollY / maxScroll) * 100) : 0;
    const sec = Math.floor((Date.now() - (osActions.bootTimestamp || Date.now())) / 1000);
    scrollEl.textContent = `${pct}% · ${sec}s`;
  };

  const loop = (now) => {
    if (visible && !document.hidden) {
      frames++;
      if (now - lastSample >= 500) {
        lastFps = Math.round((frames * 1000) / (now - lastSample));
        fpsEl.textContent = `${lastFps} fps`;
        frames = 0;
        lastSample = now;
        tickStats();
      }
    }
    requestAnimationFrame(loop);
  };
  tickStats();
  requestAnimationFrame(loop);
}
