// ============================================================================
// scheduler.js — CPU Scheduler Simulator
// Algorithms: FCFS, SJF, SRTF, RR, Priority (Non-Preemptive & Preemptive)
// Lower priority number = higher priority.
// ============================================================================

import { SCHEDULER_DEFAULT_PROCESSES } from '../data.js';
import { logKernel } from './kernel-log.js';
import { escapeHTML, prefersReducedMotion } from './a11y.js';

export function simulateScheduling(inputProcesses, algo = 'FCFS', quantum = 2) {
  const procs = inputProcesses
    .map((p, idx) => ({
      id: String(p.id || `P${idx + 1}`),
      arrival: Math.max(0, Number(p.arrival) || 0),
      burst: Math.max(1, Number(p.burst) || 1),
      priority: Number.isFinite(Number(p.priority)) ? Number(p.priority) : 1,
      remaining: Math.max(1, Number(p.burst) || 1),
      firstStart: null,
      completion: 0,
      order: idx,
    }))
    .sort((a, b) => a.arrival - b.arrival || a.order - b.order);

  const gantt = [];
  const pushGantt = (pid, start, end) => {
    if (start >= end) return;
    const prev = gantt[gantt.length - 1];
    if (prev && prev.id === pid && prev.end === start) {
      prev.end = end;
    } else {
      gantt.push({ id: pid, start, end });
    }
  };

  const n = procs.length;
  if (n === 0) {
    return { gantt: [], rows: [], avgWait: 0, avgTurnaround: 0, avgResponse: 0 };
  }

  if (algo === 'FCFS' || algo === 'SJF' || algo === 'PRIORITY_NP') {
    let time = 0;
    const done = new Set();
    while (done.size < n) {
      const ready = procs.filter((p) => !done.has(p.id) && p.arrival <= time);
      if (ready.length === 0) {
        const nextArr = Math.min(...procs.filter((p) => !done.has(p.id)).map((p) => p.arrival));
        pushGantt('IDLE', time, nextArr);
        time = nextArr;
        continue;
      }
      ready.sort((a, b) => {
        if (algo === 'SJF') return a.burst - b.burst || a.arrival - b.arrival || a.order - b.order;
        if (algo === 'PRIORITY_NP') return a.priority - b.priority || a.arrival - b.arrival || a.order - b.order;
        return a.arrival - b.arrival || a.order - b.order;
      });
      const cur = ready[0];
      cur.firstStart = time;
      const end = time + cur.burst;
      pushGantt(cur.id, time, end);
      cur.completion = end;
      cur.remaining = 0;
      time = end;
      done.add(cur.id);
    }
  } else if (algo === 'SRTF' || algo === 'PRIORITY_P') {
    let time = 0;
    let completed = 0;
    while (completed < n) {
      const ready = procs.filter((p) => p.remaining > 0 && p.arrival <= time);
      if (ready.length === 0) {
        const nextArr = Math.min(...procs.filter((p) => p.remaining > 0).map((p) => p.arrival));
        pushGantt('IDLE', time, nextArr);
        time = nextArr;
        continue;
      }
      ready.sort((a, b) => {
        if (algo === 'SRTF') return a.remaining - b.remaining || a.arrival - b.arrival || a.order - b.order;
        return a.priority - b.priority || a.arrival - b.arrival || a.order - b.order;
      });
      const cur = ready[0];
      if (cur.firstStart === null) cur.firstStart = time;
      pushGantt(cur.id, time, time + 1);
      cur.remaining -= 1;
      time += 1;
      if (cur.remaining === 0) {
        cur.completion = time;
        completed++;
      }
    }
  } else if (algo === 'RR') {
    const q = Math.max(1, parseInt(quantum, 10) || 2);
    let time = 0;
    const queue = [];
    const inQueue = new Set();
    let completed = 0;

    const enqueueArrivals = (t) => {
      for (const p of procs) {
        if (p.remaining > 0 && p.arrival <= t && !inQueue.has(p.id)) {
          queue.push(p);
          inQueue.add(p.id);
        }
      }
    };

    enqueueArrivals(time);
    while (completed < n) {
      if (queue.length === 0) {
        const nextArr = Math.min(...procs.filter((p) => p.remaining > 0).map((p) => p.arrival));
        pushGantt('IDLE', time, nextArr);
        time = nextArr;
        enqueueArrivals(time);
        continue;
      }
      const cur = queue.shift();
      if (cur.firstStart === null) cur.firstStart = time;
      const runFor = Math.min(q, cur.remaining);
      const start = time;
      const end = time + runFor;
      pushGantt(cur.id, start, end);
      cur.remaining -= runFor;
      time = end;
      enqueueArrivals(time);
      if (cur.remaining > 0) {
        queue.push(cur);
      } else {
        cur.completion = time;
        completed++;
      }
    }
  }

  const rows = procs.map((p) => {
    const turnaround = p.completion - p.arrival;
    const waiting = turnaround - p.burst;
    const response = (p.firstStart ?? p.arrival) - p.arrival;
    return {
      id: p.id,
      arrival: p.arrival,
      burst: p.burst,
      priority: p.priority,
      completion: p.completion,
      turnaround,
      waiting,
      response,
    };
  });

  const avgWait = +(rows.reduce((s, r) => s + r.waiting, 0) / n).toFixed(2);
  const avgTurnaround = +(rows.reduce((s, r) => s + r.turnaround, 0) / n).toFixed(2);
  const avgResponse = +(rows.reduce((s, r) => s + r.response, 0) / n).toFixed(2);

  return { gantt, rows, avgWait, avgTurnaround, avgResponse };
}

export function mountScheduler(container) {
  let processes = SCHEDULER_DEFAULT_PROCESSES.map((p) => ({ ...p }));
  let algo = 'RR';
  let quantum = 2;
  let animTimer = null;

  container.innerHTML = `
    <div class="hero-actions">
      <label for="sched-algo" class="mono-label">Algorithm</label>
      <select id="sched-algo" name="sched-algo" class="input-mono">
        <option value="FCFS">FCFS (Non-Preemptive)</option>
        <option value="SJF">SJF (Non-Preemptive)</option>
        <option value="SRTF">SRTF (Preemptive SJF)</option>
        <option value="RR" selected>Round Robin</option>
        <option value="PRIORITY_NP">Priority (Non-Preemptive, 1=high)</option>
        <option value="PRIORITY_P">Priority (Preemptive, 1=high)</option>
      </select>
      <label for="sched-q" class="mono-label">Quantum</label>
      <input id="sched-q" name="sched-q" type="number" min="1" max="20" value="2" class="input-mono input-sm-num">
      <button type="button" id="sched-run" class="btn btn-sm btn-primary">Simulate</button>
      <button type="button" id="sched-add" class="btn btn-sm">+ Process</button>
      <button type="button" id="sched-reset" class="btn btn-sm">Reset</button>
    </div>

    <div class="lab-grid-2">
      <div>
        <h3 class="panel-title">PROCESS TABLE</h3>
        <table class="data-table">
          <thead><tr><th>PID</th><th>Arrival</th><th>Burst</th><th>Priority</th><th>Del</th></tr></thead>
          <tbody id="sched-proc-body"></tbody>
        </table>
      </div>
      <div>
        <h3 class="panel-title">ALGORITHM COMPARISON (CURRENT WORKLOAD)</h3>
        <table class="data-table">
          <thead><tr><th>Algo</th><th>Avg Wait</th><th>Avg TAT</th><th>Avg Resp</th></tr></thead>
          <tbody id="sched-cmp-body"></tbody>
        </table>
      </div>
    </div>

    <div class="panel">
      <h3 class="panel-title">ANIMATED GANTT TIMELINE</h3>
      <div id="sched-gantt" class="tabs-bar" aria-label="CPU Gantt Chart"></div>
      <p id="sched-avgs" class="mono-label mt-2"></p>
      <details class="mt-2">
        <summary class="mono-label">Accessible Gantt Table &amp; Per-Process Metrics</summary>
        <div class="lab-grid-2 mt-2">
          <table class="data-table">
            <thead><tr><th>PID</th><th>AT</th><th>BT</th><th>CT</th><th>TAT</th><th>WT</th><th>RT</th></tr></thead>
            <tbody id="sched-metrics-body"></tbody>
          </table>
          <table class="data-table">
            <thead><tr><th>Slice</th><th>Start</th><th>End</th><th>Duration</th></tr></thead>
            <tbody id="sched-gantt-table"></tbody>
          </table>
        </div>
      </details>
    </div>
  `;

  // Remove inline style from #sched-q to respect strict style-src 'self'
  const qInput = container.querySelector('#sched-q');
  qInput.removeAttribute('style');
  qInput.classList.add('input-sm-num');

  const procBody = container.querySelector('#sched-proc-body');
  const cmpBody = container.querySelector('#sched-cmp-body');
  const ganttEl = container.querySelector('#sched-gantt');
  const avgsEl = container.querySelector('#sched-avgs');
  const metricsBody = container.querySelector('#sched-metrics-body');
  const ganttTableBody = container.querySelector('#sched-gantt-table');
  const algoSel = container.querySelector('#sched-algo');

  const renderTable = () => {
    procBody.textContent = '';
    processes.forEach((p, idx) => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${escapeHTML(p.id)}</td>
        <td><input id="p-at-${idx}" name="p-at-${idx}" aria-label="${escapeHTML(p.id)} arrival" type="number" min="0" max="99" value="${p.arrival}" class="input-mono input-sm-num"></td>
        <td><input id="p-bt-${idx}" name="p-bt-${idx}" aria-label="${escapeHTML(p.id)} burst" type="number" min="1" max="99" value="${p.burst}" class="input-mono input-sm-num"></td>
        <td><input id="p-pr-${idx}" name="p-pr-${idx}" aria-label="${escapeHTML(p.id)} priority" type="number" min="1" max="20" value="${p.priority}" class="input-mono input-sm-num"></td>
        <td><button type="button" class="btn-chip" aria-label="Remove ${escapeHTML(p.id)}">x</button></td>
      `;
      const inputs = tr.querySelectorAll('input');
      inputs[0].addEventListener('change', (e) => { p.arrival = Math.max(0, parseInt(e.target.value, 10) || 0); runSim(); });
      inputs[1].addEventListener('change', (e) => { p.burst = Math.max(1, parseInt(e.target.value, 10) || 1); runSim(); });
      inputs[2].addEventListener('change', (e) => { p.priority = Math.max(1, parseInt(e.target.value, 10) || 1); runSim(); });
      tr.querySelector('button').addEventListener('click', () => {
        if (processes.length > 1) {
          processes.splice(idx, 1);
          renderTable();
          runSim();
        }
      });
      procBody.appendChild(tr);
    });
  };

  const runSim = () => {
    algo = algoSel.value;
    quantum = Math.max(1, parseInt(qInput.value, 10) || 2);
    const res = simulateScheduling(processes, algo, quantum);

    avgsEl.textContent = `AVG WAIT: ${res.avgWait}   |   AVG TURNAROUND: ${res.avgTurnaround}   |   AVG RESPONSE: ${res.avgResponse}`;

    metricsBody.textContent = '';
    for (const r of res.rows) {
      const tr = document.createElement('tr');
      tr.innerHTML = `<td>${escapeHTML(r.id)}</td><td>${r.arrival}</td><td>${r.burst}</td><td>${r.completion}</td><td>${r.turnaround}</td><td>${r.waiting}</td><td>${r.response}</td>`;
      metricsBody.appendChild(tr);
    }

    ganttTableBody.textContent = '';
    for (const g of res.gantt) {
      const tr = document.createElement('tr');
      tr.innerHTML = `<td>${escapeHTML(g.id)}</td><td>${g.start}</td><td>${g.end}</td><td>${g.end - g.start}</td>`;
      ganttTableBody.appendChild(tr);
    }

    // Animated Gantt slice reveal
    if (animTimer) clearInterval(animTimer);
    ganttEl.textContent = '';
    const appendSlice = (g) => {
      const block = document.createElement('div');
      block.className = `badge-mono ${g.id === 'IDLE' ? '' : 'badge-emerald'}`;
      block.textContent = `${g.id} [${g.start}-${g.end}]`;
      ganttEl.appendChild(block);
    };
    if (prefersReducedMotion()) {
      res.gantt.forEach(appendSlice);
    } else {
      let i = 0;
      animTimer = setInterval(() => {
        if (i >= res.gantt.length) { clearInterval(animTimer); animTimer = null; return; }
        appendSlice(res.gantt[i++]);
      }, 90);
    }

    // Side-by-side comparison
    cmpBody.textContent = '';
    for (const [key, label] of [
      ['FCFS', 'FCFS'],
      ['SJF', 'SJF'],
      ['SRTF', 'SRTF'],
      ['RR', `RR (q=${quantum})`],
      ['PRIORITY_NP', 'Priority NP'],
      ['PRIORITY_P', 'Priority P'],
    ]) {
      const c = simulateScheduling(processes, key, quantum);
      const tr = document.createElement('tr');
      if (key === algo) tr.classList.add('is-selected-row');
      tr.innerHTML = `<td>${escapeHTML(label)}</td><td>${c.avgWait}</td><td>${c.avgTurnaround}</td><td>${c.avgResponse}</td>`;
      cmpBody.appendChild(tr);
    }

    logKernel('sched', `${algo} simulated (${processes.length} procs, avgWT=${res.avgWait})`, 'info');
  };

  container.querySelector('#sched-run').addEventListener('click', runSim);
  algoSel.addEventListener('change', runSim);
  qInput.addEventListener('change', runSim);
  container.querySelector('#sched-add').addEventListener('click', () => {
    const nextNum = processes.length + 1;
    processes.push({ id: `P${nextNum}`, arrival: nextNum - 1, burst: 4, priority: 2 });
    renderTable();
    runSim();
  });
  container.querySelector('#sched-reset').addEventListener('click', () => {
    processes = SCHEDULER_DEFAULT_PROCESSES.map((p) => ({ ...p }));
    renderTable();
    runSim();
  });

  renderTable();
  runSim();
}
