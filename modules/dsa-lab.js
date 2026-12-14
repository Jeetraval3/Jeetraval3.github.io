// ============================================================================
// dsa-lab.js — C++ Algorithms & Complexity Lab
// 6 Paradigm Tabs: DP (Knapsack/LCS + Memo vs Tab), Greedy, Bit Manipulation,
// Backtracking (N-Queens), Two Pointers, STL (unordered_map + priority_queue)
// ============================================================================

import { DSA_TOPICS } from '../data.js';
import { logKernel } from './kernel-log.js';
import { escapeHTML } from './a11y.js';
import { playClick } from './theme.js';

const SVG_NS = 'http://www.w3.org/2000/svg';

// Dependency-free C++ syntax highlighter (outputs escaped HTML spans).
export function highlightCpp(code) {
  const lines = String(code || '').split('\n');
  const kwRe = /\b(int|void|bool|const|auto|return|for|while|if|else|break|unsigned|true|false)\b/g;
  const typeRe = /\b(vector|pair|unordered_map|priority_queue|greater|max|abs|sort|string)\b/g;

  return lines
    .map((line) => {
      const commentIdx = line.indexOf('//');
      const mainPart = commentIdx >= 0 ? line.slice(0, commentIdx) : line;
      const commentPart = commentIdx >= 0 ? line.slice(commentIdx) : '';

      let escaped = escapeHTML(mainPart);
      escaped = escaped.replace(/\b(\d+)\b/g, '<span class="tok-num">$1</span>');
      escaped = escaped.replace(kwRe, '<span class="tok-kw">$1</span>');
      escaped = escaped.replace(typeRe, '<span class="tok-type">$1</span>');
      if (commentPart) {
        escaped += `<span class="tok-cm">${escapeHTML(commentPart)}</span>`;
      }
      return `<span class="code-line">${escaped}</span>`;
    })
    .join('');
}

// ----------------------------------------------------------------------------
// Step-by-step JS implementations mirroring the C++ algorithms
// ----------------------------------------------------------------------------
function buildDPFrames(problem = 'knapsack', mode = 'tabulation') {
  const frames = [];
  if (problem === 'knapsack') {
    const W = 5;
    const wt = [1, 2, 3];
    const val = [6, 10, 12];
    const n = wt.length;
    const dp = Array.from({ length: n + 1 }, () => Array(W + 1).fill(mode === 'memo' ? null : 0));

    if (mode === 'tabulation') {
      frames.push({ kind: 'table', title: '0/1 Knapsack (Tabulation)', grid: dp.map((r) => [...r]), active: [0, 0], note: 'Initialized dp[0..n][0..W] = 0' });
      for (let i = 1; i <= n; i++) {
        for (let w = 0; w <= W; w++) {
          dp[i][w] = dp[i - 1][w];
          if (wt[i - 1] <= w) {
            dp[i][w] = Math.max(dp[i][w], val[i - 1] + dp[i - 1][w - wt[i - 1]]);
          }
          frames.push({
            kind: 'table',
            title: '0/1 Knapsack (Tabulation)',
            grid: dp.map((r) => [...r]),
            active: [i, w],
            note: `Item ${i} (wt=${wt[i - 1]}, val=${val[i - 1]}), cap=${w} -> dp[${i}][${w}] = ${dp[i][w]}`,
          });
        }
      }
    } else {
      const solve = (i, w) => {
        if (i === 0 || w === 0) {
          dp[i][w] = 0;
          frames.push({ kind: 'table', title: '0/1 Knapsack (Memoization)', grid: dp.map((r) => [...r]), active: [i, w], note: `Base case dp[${i}][${w}] = 0` });
          return 0;
        }
        if (dp[i][w] !== null) {
          frames.push({ kind: 'table', title: '0/1 Knapsack (Memoization)', grid: dp.map((r) => [...r]), active: [i, w], note: `Memo cache HIT dp[${i}][${w}] = ${dp[i][w]}` });
          return dp[i][w];
        }
        let res = solve(i - 1, w);
        if (wt[i - 1] <= w) res = Math.max(res, val[i - 1] + solve(i - 1, w - wt[i - 1]));
        dp[i][w] = res;
        frames.push({ kind: 'table', title: '0/1 Knapsack (Memoization)', grid: dp.map((r) => [...r]), active: [i, w], note: `Memoized dp[${i}][${w}] = ${res}` });
        return res;
      };
      solve(n, W);
    }
  } else {
    // LCS ("ABCBD", "BDCAB")
    const s1 = 'ABCB';
    const s2 = 'BDCA';
    const m = s1.length;
    const n = s2.length;
    const dp = Array.from({ length: m + 1 }, () => Array(n + 1).fill(mode === 'memo' ? null : 0));
    if (mode === 'tabulation') {
      for (let i = 1; i <= m; i++) {
        for (let j = 1; j <= n; j++) {
          dp[i][j] = s1[i - 1] === s2[j - 1] ? 1 + dp[i - 1][j - 1] : Math.max(dp[i - 1][j], dp[i][j - 1]);
          frames.push({
            kind: 'table',
            title: `LCS ("${s1}" vs "${s2}", Tabulation)`,
            grid: dp.map((r) => [...r]),
            active: [i, j],
            note: `s1[${i - 1}]='${s1[i - 1]}' vs s2[${j - 1}]='${s2[j - 1]}' -> dp[${i}][${j}] = ${dp[i][j]}`,
          });
        }
      }
    } else {
      const lcs = (i, j) => {
        if (i === 0 || j === 0) {
          dp[i][j] = 0;
          return 0;
        }
        if (dp[i][j] !== null) {
          frames.push({ kind: 'table', title: `LCS ("${s1}" vs "${s2}", Memoization)`, grid: dp.map((r) => [...r]), active: [i, j], note: `Memo HIT dp[${i}][${j}] = ${dp[i][j]}` });
          return dp[i][j];
        }
        dp[i][j] = s1[i - 1] === s2[j - 1] ? 1 + lcs(i - 1, j - 1) : Math.max(lcs(i - 1, j), lcs(i, j - 1));
        frames.push({ kind: 'table', title: `LCS ("${s1}" vs "${s2}", Memoization)`, grid: dp.map((r) => [...r]), active: [i, j], note: `Memoized dp[${i}][${j}] = ${dp[i][j]}` });
        return dp[i][j];
      };
      lcs(m, n);
    }
  }
  return frames;
}

function buildGreedyFrames() {
  const intervals = [
    { id: 'A1', s: 1, e: 4 },
    { id: 'A2', s: 3, e: 5 },
    { id: 'A3', s: 0, e: 6 },
    { id: 'A4', s: 5, e: 7 },
    { id: 'A5', s: 3, e: 9 },
    { id: 'A6', s: 8, e: 9 },
  ].sort((a, b) => a.e - b.e);
  const frames = [];
  let lastEnd = -1;
  const picked = new Set();
  const rejected = new Set();

  frames.push({ kind: 'greedy', intervals, picked: new Set(), rejected: new Set(), cur: null, note: 'Sorted intervals by earliest finish time e.' });
  for (const iv of intervals) {
    if (iv.s >= lastEnd) {
      picked.add(iv.id);
      lastEnd = iv.e;
      frames.push({ kind: 'greedy', intervals, picked: new Set(picked), rejected: new Set(rejected), cur: iv.id, note: `ACCEPT ${iv.id} [${iv.s}, ${iv.e}] (start >= ${lastEnd === iv.e ? 'prevEnd' : lastEnd})` });
    } else {
      rejected.add(iv.id);
      frames.push({ kind: 'greedy', intervals, picked: new Set(picked), rejected: new Set(rejected), cur: iv.id, note: `SKIP ${iv.id} [${iv.s}, ${iv.e}] (overlaps lastEnd=${lastEnd})` });
    }
  }
  return frames;
}

function buildBitFrames(startVal = 45) {
  let n = Math.max(0, Math.min(255, startVal));
  let bits = 0;
  const frames = [{ kind: 'bit', n, bits, note: `Initial n = ${n} (0b${n.toString(2).padStart(8, '0')})` }];
  while (n > 0) {
    const prev = n;
    n = n & (n - 1);
    bits++;
    frames.push({
      kind: 'bit',
      n,
      bits,
      note: `n &= (n - 1): ${prev} & ${prev - 1} = ${n} (0b${n.toString(2).padStart(8, '0')}) -> bits=${bits}`,
    });
  }
  return frames;
}

function buildNQueensFrames(n = 4) {
  const frames = [];
  const cols = Array(n).fill(-1);
  let solved = false;

  const solve = (r) => {
    if (solved) return;
    if (r === n) {
      solved = true;
      frames.push({ kind: 'queens', n, cols: [...cols], tryCell: null, status: 'solved', note: `Solution found: [${cols.join(', ')}]` });
      return;
    }
    for (let c = 0; c < n; c++) {
      if (solved) return;
      let ok = true;
      for (let pr = 0; pr < r; pr++) {
        if (cols[pr] === c || Math.abs(cols[pr] - c) === r - pr) { ok = false; break; }
      }
      frames.push({
        kind: 'queens',
        n,
        cols: [...cols],
        tryCell: [r, c],
        status: ok ? 'place' : 'conflict',
        note: ok ? `Row ${r}, Col ${c}: safe -> place Queen` : `Row ${r}, Col ${c}: diagonal/column attack -> prune`,
      });
      if (ok) {
        cols[r] = c;
        solve(r + 1);
        if (!solved) {
          cols[r] = -1;
          frames.push({ kind: 'queens', n, cols: [...cols], tryCell: [r, c], status: 'backtrack', note: `Backtrack from Row ${r}, Col ${c}` });
        }
      }
    }
  };
  solve(0);
  return frames;
}

function buildTwoPointerFrames() {
  const arr = [2, 4, 7, 11, 15, 19, 24];
  const target = 26;
  let l = 0;
  let r = arr.length - 1;
  const frames = [];

  while (l < r) {
    const sum = arr[l] + arr[r];
    if (sum === target) {
      frames.push({ kind: 'twoptr', arr, target, l, r, found: true, note: `arr[${l}]+arr[${r}] = ${arr[l]}+${arr[r]} = ${sum} == ${target} (FOUND)` });
      break;
    }
    frames.push({
      kind: 'twoptr',
      arr,
      target,
      l,
      r,
      found: false,
      note: sum < target ? `${arr[l]}+${arr[r]}=${sum} < ${target} -> ++l` : `${arr[l]}+${arr[r]}=${sum} > ${target} -> --r`,
    });
    if (sum < target) l++;
    else r--;
  }
  return frames;
}

function buildSTLFrames() {
  const nums = [5, 1, 5, 2, 5, 3, 2, 7, 2];
  const k = 2;
  const freq = new Map();
  const frames = [];

  for (const x of nums) {
    freq.set(x, (freq.get(x) || 0) + 1);
    frames.push({ kind: 'stl', phase: 'map', freq: new Map(freq), heap: [], note: `unordered_map: ++freq[${x}] -> ${freq.get(x)}` });
  }
  const heap = [];
  for (const [val, cnt] of freq.entries()) {
    heap.push({ cnt, val });
    heap.sort((a, b) => a.cnt - b.cnt || a.val - b.val);
    let popped = null;
    if (heap.length > k) popped = heap.shift();
    frames.push({
      kind: 'stl',
      phase: 'heap',
      freq: new Map(freq),
      heap: [...heap],
      note: popped
        ? `min-heap pushed {cnt:${cnt}, val:${val}}, popped smallest {cnt:${popped.cnt}, val:${popped.val}}`
        : `min-heap pushed {cnt:${cnt}, val:${val}} (size <= ${k})`,
    });
  }
  return frames;
}

export function initDSALab() {
  const mount = document.getElementById('dsalab-mount');
  if (!mount) return;

  let activeIdx = 0;
  let dpProblem = 'knapsack';
  let dpMode = 'tabulation';
  let bitSeed = 45;
  let frames = [];
  let frameIdx = 0;
  let playTimer = null;
  let speedMs = 450;
  let growthN = 16;
  let logScale = false;

  mount.innerHTML = `
    <div id="dsa-tabs" class="tabs-bar" role="tablist" aria-label="C++ DSA Paradigms"></div>
    <div class="lab-grid-2">
      <div class="panel">
        <div class="section-head">
          <h3 id="dsa-code-title" class="panel-title">C++ IMPLEMENTATION</h3>
          <button type="button" id="dsa-copy-btn" class="btn-chip">Copy C++</button>
        </div>
        <pre id="dsa-code" class="code-view"></pre>
      </div>
      <div class="panel">
        <div class="section-head">
          <h3 class="panel-title">STEP-THROUGH VISUALIZER</h3>
          <div id="dsa-subcontrols" class="bp-repos"></div>
        </div>
        <div class="hero-actions">
          <button type="button" id="dsa-back" class="btn-chip">◀ Back</button>
          <button type="button" id="dsa-play" class="btn-chip btn-primary">▶ Play</button>
          <button type="button" id="dsa-step" class="btn-chip">Step ▶</button>
          <button type="button" id="dsa-reset" class="btn-chip">Reset</button>
          <label for="dsa-speed" class="mono-label">Speed</label>
          <input id="dsa-speed" name="dsa-speed" type="range" min="120" max="1000" step="40" value="450">
        </div>
        <div id="dsa-viz" class="mt-2"></div>
        <p id="dsa-note" class="badge-mono badge-cyan mt-2"></p>
      </div>
    </div>
    <div class="panel">
      <div class="section-head">
        <h3 class="panel-title">COMPLEXITY &amp; ASYMPTOTIC GROWTH COMPARISON</h3>
        <div class="hero-actions">
          <label for="dsa-n" class="mono-label">Input n = <span id="dsa-n-val">16</span></label>
          <input id="dsa-n" name="dsa-n" type="range" min="4" max="24" value="16">
          <button type="button" id="dsa-log-toggle" class="btn-chip" aria-pressed="false">Scale: LINEAR</button>
        </div>
      </div>
      <div class="lab-grid-2">
        <div id="dsa-cx-info"></div>
        <svg id="dsa-chart" viewBox="0 0 420 160" class="bp-svg" role="img" aria-label="Time complexity comparison chart"></svg>
      </div>
    </div>
  `;

  const tabsEl = mount.querySelector('#dsa-tabs');
  const codeTitle = mount.querySelector('#dsa-code-title');
  const codeEl = mount.querySelector('#dsa-code');
  const copyBtn = mount.querySelector('#dsa-copy-btn');
  const subEl = mount.querySelector('#dsa-subcontrols');
  const vizEl = mount.querySelector('#dsa-viz');
  const noteEl = mount.querySelector('#dsa-note');
  const playBtn = mount.querySelector('#dsa-play');
  const speedEl = mount.querySelector('#dsa-speed');
  const nEl = mount.querySelector('#dsa-n');
  const nValEl = mount.querySelector('#dsa-n-val');
  const logBtn = mount.querySelector('#dsa-log-toggle');
  const cxInfo = mount.querySelector('#dsa-cx-info');
  const chartSvg = mount.querySelector('#dsa-chart');

  const stopPlay = () => {
    if (playTimer) { clearInterval(playTimer); playTimer = null; }
    playBtn.textContent = '▶ Play';
  };

  const renderFrame = () => {
    const f = frames[frameIdx];
    if (!f) return;
    noteEl.textContent = `[Step ${frameIdx + 1}/${frames.length}] ${f.note}`;
    vizEl.textContent = '';

    if (f.kind === 'table') {
      const h = document.createElement('p');
      h.className = 'mono-label';
      h.textContent = f.title;
      const tbl = document.createElement('table');
      tbl.className = 'data-table mt-2';
      const tbody = document.createElement('tbody');
      f.grid.forEach((row, ri) => {
        const tr = document.createElement('tr');
        row.forEach((val, ci) => {
          const td = document.createElement('td');
          td.textContent = val === null ? '·' : String(val);
          if (f.active && f.active[0] === ri && f.active[1] === ci) td.className = 'is-selected-row';
          tr.appendChild(td);
        });
        tbody.appendChild(tr);
      });
      tbl.appendChild(tbody);
      vizEl.append(h, tbl);
    } else if (f.kind === 'greedy') {
      const tbl = document.createElement('table');
      tbl.className = 'data-table';
      tbl.innerHTML = '<thead><tr><th>ID</th><th>Start</th><th>End</th><th>Decision</th></tr></thead><tbody></tbody>';
      const tb = tbl.querySelector('tbody');
      for (const iv of f.intervals) {
        const tr = document.createElement('tr');
        if (f.cur === iv.id) tr.className = 'is-selected-row';
        const state = f.picked.has(iv.id) ? 'PICKED' : f.rejected.has(iv.id) ? 'SKIPPED' : 'PENDING';
        tr.innerHTML = `<td>${iv.id}</td><td>${iv.s}</td><td>${iv.e}</td><td><span class="badge-mono ${state === 'PICKED' ? 'badge-emerald' : state === 'SKIPPED' ? 'badge-danger' : ''}">${state}</span></td>`;
        tb.appendChild(tr);
      }
      vizEl.appendChild(tbl);
    } else if (f.kind === 'bit') {
      const row = document.createElement('div');
      row.className = 'hero-stats';
      const bitsStr = f.n.toString(2).padStart(8, '0');
      [...bitsStr].forEach((b, idx) => {
        const cell = document.createElement('button');
        cell.type = 'button';
        cell.className = `stat-cell ${b === '1' ? 'is-selected-row' : ''}`;
        cell.innerHTML = `<span class="stat-k">BIT ${7 - idx}</span><span class="stat-v">${b}</span>`;
        cell.title = 'Click to flip this bit';
        cell.addEventListener('click', () => {
          bitSeed = bitSeed ^ (1 << (7 - idx));
          rebuildFrames();
        });
        row.appendChild(cell);
      });
      vizEl.appendChild(row);
    } else if (f.kind === 'queens') {
      const tbl = document.createElement('table');
      tbl.className = 'data-table';
      const tb = document.createElement('tbody');
      for (let r = 0; r < f.n; r++) {
        const tr = document.createElement('tr');
        for (let c = 0; c < f.n; c++) {
          const td = document.createElement('td');
          const hasQ = f.cols[r] === c;
          const isTry = f.tryCell && f.tryCell[0] === r && f.tryCell[1] === c;
          td.textContent = hasQ ? 'Q' : isTry ? '?' : '·';
          if (hasQ || (isTry && f.status === 'place')) td.className = 'is-selected-row';
          tr.appendChild(td);
        }
        tb.appendChild(tr);
      }
      tbl.appendChild(tb);
      vizEl.appendChild(tbl);
    } else if (f.kind === 'twoptr') {
      const row = document.createElement('div');
      row.className = 'hero-stats';
      f.arr.forEach((v, idx) => {
        const cell = document.createElement('div');
        cell.className = `stat-cell ${idx === f.l || idx === f.r ? 'is-selected-row' : ''}`;
        const ptr = idx === f.l && idx === f.r ? 'L,R' : idx === f.l ? 'L' : idx === f.r ? 'R' : `[${idx}]`;
        cell.innerHTML = `<span class="stat-k">${ptr}</span><span class="stat-v">${v}</span>`;
        row.appendChild(cell);
      });
      vizEl.appendChild(row);
    } else if (f.kind === 'stl') {
      const mapEl = document.createElement('p');
      mapEl.className = 'mono-label';
      mapEl.textContent = 'unordered_map: ' + [...f.freq.entries()].map(([k, v]) => `${k}=>${v}`).join(', ');
      const heapEl = document.createElement('p');
      heapEl.className = 'mono-label mt-2';
      heapEl.textContent = 'min-heap (top-2): ' + (f.heap.length ? f.heap.map((x) => `(cnt:${x.cnt}, val:${x.val})`).join(' ') : '(building map)');
      vizEl.append(mapEl, heapEl);
    }
  };

  const renderChart = () => {
    const topic = DSA_TOPICS[activeIdx];
    nValEl.textContent = String(growthN);
    cxInfo.innerHTML = `
      <dl class="tldr-dl">
        <dt>OPTIMIZED</dt><dd>${escapeHTML(topic.timeComplexity)} · Space ${escapeHTML(topic.spaceComplexity)}</dd>
        <dt>BRUTE FORCE</dt><dd>${escapeHTML(topic.bruteComplexity)}</dd>
        <dt>WHY FASTER</dt><dd>${escapeHTML(topic.comparisonNote)}</dd>
      </dl>
    `;

    chartSvg.textContent = '';
    const W = 420;
    const H = 160;
    const pad = 24;

    const optFn = (n) => {
      if (topic.id === 'dp') return n * 5;
      if (topic.id === 'greedy' || topic.id === 'stl') return n * Math.log2(Math.max(2, n));
      if (topic.id === 'bit') return Math.log2(Math.max(2, n));
      if (topic.id === 'backtrack') return Math.min(20000, Math.pow(1.6, n));
      return n;
    };
    const bruteFn = (n) => {
      if (topic.id === 'twopointer' || topic.id === 'stl') return n * n;
      if (topic.id === 'bit') return 32;
      return Math.pow(2, Math.min(n, 20));
    };

    const ptsOpt = [];
    const ptsBrute = [];
    for (let x = 2; x <= growthN; x++) {
      ptsOpt.push({ x, y: optFn(x) });
      ptsBrute.push({ x, y: bruteFn(x) });
    }
    const transformY = (v) => (logScale ? Math.log10(Math.max(1, v)) : v);
    const maxY = Math.max(1, ...ptsOpt.map((p) => transformY(p.y)), ...ptsBrute.map((p) => transformY(p.y)));

    const toSvg = (pts) =>
      pts
        .map((p) => {
          const sx = pad + ((p.x - 2) / Math.max(1, growthN - 2)) * (W - pad * 2);
          const sy = H - pad - (transformY(p.y) / maxY) * (H - pad * 2);
          return `${sx.toFixed(1)},${sy.toFixed(1)}`;
        })
        .join(' ');

    const makePoly = (pts, stroke) => {
      const pl = document.createElementNS(SVG_NS, 'polyline');
      pl.setAttribute('fill', 'none');
      pl.setAttribute('stroke', stroke);
      pl.setAttribute('stroke-width', '2');
      pl.setAttribute('points', toSvg(pts));
      return pl;
    };
    chartSvg.append(makePoly(ptsBrute, '#F59E0B'), makePoly(ptsOpt, '#10B981'));

    const leg = document.createElementNS(SVG_NS, 'text');
    leg.setAttribute('x', String(pad));
    leg.setAttribute('y', '16');
    leg.setAttribute('fill', '#94A3B8');
    leg.setAttribute('font-family', 'JetBrains Mono, monospace');
    leg.setAttribute('font-size', '10');
    leg.textContent = `GREEN: Optimized (${topic.timeComplexity})  |  AMBER: Brute (${topic.bruteComplexity})`;
    chartSvg.appendChild(leg);
  };

  const rebuildFrames = () => {
    stopPlay();
    const topic = DSA_TOPICS[activeIdx];
    subEl.textContent = '';

    if (topic.id === 'dp') {
      const probBtn = document.createElement('button');
      probBtn.type = 'button';
      probBtn.className = 'btn-chip';
      probBtn.textContent = dpProblem === 'knapsack' ? 'Problem: 0/1 Knapsack' : 'Problem: LCS';
      probBtn.addEventListener('click', () => {
        dpProblem = dpProblem === 'knapsack' ? 'lcs' : 'knapsack';
        rebuildFrames();
      });

      const modeBtn = document.createElement('button');
      modeBtn.type = 'button';
      modeBtn.className = 'btn-chip btn-accent';
      modeBtn.textContent = dpMode === 'tabulation' ? 'Mode: Tabulation' : 'Mode: Memoization';
      modeBtn.addEventListener('click', () => {
        dpMode = dpMode === 'tabulation' ? 'memo' : 'tabulation';
        rebuildFrames();
      });
      subEl.append(probBtn, modeBtn);
      frames = buildDPFrames(dpProblem, dpMode);
    } else if (topic.id === 'greedy') {
      frames = buildGreedyFrames();
    } else if (topic.id === 'bit') {
      frames = buildBitFrames(bitSeed);
    } else if (topic.id === 'backtrack') {
      frames = buildNQueensFrames(4);
    } else if (topic.id === 'twopointer') {
      frames = buildTwoPointerFrames();
    } else {
      frames = buildSTLFrames();
    }

    frameIdx = 0;
    renderFrame();
  };

  const loadTopic = (idx) => {
    activeIdx = idx;
    const topic = DSA_TOPICS[idx];
    for (const btn of tabsEl.querySelectorAll('[role="tab"]')) {
      btn.setAttribute('aria-selected', String(Number(btn.dataset.idx) === idx));
    }
    codeTitle.textContent = `C++ // ${topic.title}`;
    codeEl.innerHTML = highlightCpp(topic.cppCode);
    rebuildFrames();
    renderChart();
    logKernel('dsa', `loaded ${topic.label} (${topic.timeComplexity})`, 'info');
  };

  DSA_TOPICS.forEach((t, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'tab-btn';
    btn.setAttribute('role', 'tab');
    btn.dataset.idx = String(idx);
    btn.setAttribute('aria-selected', String(idx === 0));
    btn.textContent = t.label;
    btn.addEventListener('click', () => {
      playClick(540);
      loadTopic(idx);
    });
    tabsEl.appendChild(btn);
  });

  copyBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(DSA_TOPICS[activeIdx].cppCode);
      copyBtn.textContent = 'Copied!';
      setTimeout(() => { copyBtn.textContent = 'Copy C++'; }, 1400);
    } catch {
      // ignore
    }
  });

  const stepForward = () => {
    if (frameIdx < frames.length - 1) { frameIdx++; renderFrame(); }
    else stopPlay();
  };
  const stepBack = () => {
    stopPlay();
    if (frameIdx > 0) { frameIdx--; renderFrame(); }
  };

  mount.querySelector('#dsa-step').addEventListener('click', stepForward);
  mount.querySelector('#dsa-back').addEventListener('click', stepBack);
  mount.querySelector('#dsa-reset').addEventListener('click', () => { stopPlay(); frameIdx = 0; renderFrame(); });
  playBtn.addEventListener('click', () => {
    if (playTimer) { stopPlay(); return; }
    if (frameIdx >= frames.length - 1) frameIdx = 0;
    playBtn.textContent = '❚❚ Pause';
    playTimer = setInterval(stepForward, speedMs);
  });
  speedEl.addEventListener('input', () => {
    speedMs = 1120 - parseInt(speedEl.value, 10);
    if (playTimer) {
      stopPlay();
      playBtn.textContent = '❚❚ Pause';
      playTimer = setInterval(stepForward, speedMs);
    }
  });

  nEl.addEventListener('input', () => {
    growthN = parseInt(nEl.value, 10) || 16;
    renderChart();
  });
  logBtn.addEventListener('click', () => {
    logScale = !logScale;
    logBtn.setAttribute('aria-pressed', String(logScale));
    logBtn.textContent = logScale ? 'Scale: LOG10' : 'Scale: LINEAR';
    renderChart();
  });

  // Keyboard shortcuts when inside DSA section
  mount.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT') return;
    if (e.key === 'ArrowRight') { e.preventDefault(); stepForward(); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); stepBack(); }
  });

  loadTopic(0);
}
