// ============================================================================
// tests.js — Vanilla Assertion Test Suite for JeetOS Subsystems
// ============================================================================

import { CONFIG, PROJECTS, CREDENTIALS, EMU8085_PRESETS } from './data.js';
import { simulateScheduling } from './modules/scheduler.js';
import { simulatePaging } from './modules/paging.js';
import { assemble8085, createCPU8085 } from './modules/emu8085.js';
import { explainAndNextCronRuns } from './modules/blueprint.js';
import { createShellRuntime } from './modules/terminal.js';

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

function assertEqual(actual, expected, msg) {
  if (actual !== expected) {
    throw new Error(`${msg} (expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)})`);
  }
}

export function runAllTests() {
  const results = [];
  const test = (suite, name, fn) => {
    try {
      fn();
      results.push({ suite, name, pass: true, detail: 'OK' });
    } catch (err) {
      results.push({ suite, name, pass: false, detail: err.message });
    }
  };

  // 1. CPU Scheduler Textbook Cases
  const textbookProcs = [
    { id: 'P1', arrival: 0, burst: 5, priority: 2 },
    { id: 'P2', arrival: 1, burst: 3, priority: 1 },
    { id: 'P3', arrival: 2, burst: 8, priority: 4 },
    { id: 'P4', arrival: 3, burst: 6, priority: 3 },
  ];

  test('Scheduler', 'FCFS textbook averages (WT=5.75, TAT=11.25)', () => {
    const res = simulateScheduling(textbookProcs, 'FCFS');
    assertEqual(res.avgWait, 5.75, 'FCFS avgWait');
    assertEqual(res.avgTurnaround, 11.25, 'FCFS avgTurnaround');
  });

  test('Scheduler', 'SJF non-preemptive averages (WT=5.25, TAT=10.75)', () => {
    const res = simulateScheduling(textbookProcs, 'SJF');
    assertEqual(res.avgWait, 5.25, 'SJF avgWait');
    assertEqual(res.avgTurnaround, 10.75, 'SJF avgTurnaround');
  });

  test('Scheduler', 'SRTF preemptive averages (WT=5, TAT=10.5)', () => {
    const res = simulateScheduling(textbookProcs, 'SRTF');
    assertEqual(res.avgWait, 5, 'SRTF avgWait');
    assertEqual(res.avgTurnaround, 10.5, 'SRTF avgTurnaround');
  });

  test('Scheduler', 'Round Robin q=2 averages (WT=9.75, TAT=15.25, RT=2)', () => {
    const res = simulateScheduling(textbookProcs, 'RR', 2);
    assertEqual(res.avgWait, 9.75, 'RR avgWait');
    assertEqual(res.avgTurnaround, 15.25, 'RR avgTurnaround');
    assertEqual(res.avgResponse, 2, 'RR avgResponse');
  });

  test('Scheduler', 'Priority preemptive vs non-preemptive', () => {
    const np = simulateScheduling(textbookProcs, 'PRIORITY_NP');
    const pr = simulateScheduling(textbookProcs, 'PRIORITY_P');
    assertEqual(np.avgWait, 5.25, 'Priority NP avgWait');
    assertEqual(pr.avgWait, 5, 'Priority P avgWait');
  });

  // 2. Page Replacement & Belady's Anomaly
  const beladyRef = ['1', '2', '3', '4', '1', '2', '5', '1', '2', '3', '4', '5'];

  test('Paging', "Belady's Anomaly (FIFO 3 frames = 9 faults < 4 frames = 10 faults)", () => {
    const f3 = simulatePaging(beladyRef, 3, 'FIFO');
    const f4 = simulatePaging(beladyRef, 4, 'FIFO');
    assertEqual(f3.faults, 9, 'FIFO 3 frames faults');
    assertEqual(f4.faults, 10, 'FIFO 4 frames faults');
    assert(f4.faults > f3.faults, '4 frames must exceed 3 frames under FIFO');
  });

  test('Paging', 'LRU & Optimal reduce faults vs FIFO at 4 frames', () => {
    const lru = simulatePaging(beladyRef, 4, 'LRU');
    const opt = simulatePaging(beladyRef, 4, 'OPT');
    assertEqual(lru.faults, 8, 'LRU 4 frames faults');
    assertEqual(opt.faults, 6, 'OPT 4 frames faults');
  });

  // 3. 8085 Emulator Flag & Instruction Behavior
  test('8085', 'ADD sets CY, Z, P, AC accurately on 0xFF + 0x01', () => {
    const asm = assemble8085('MVI A, FFH\nMVI B, 01H\nADD B\nHLT');
    assertEqual(asm.errors.length, 0, 'Assembler errors');
    const cpu = createCPU8085(asm);
    cpu.run();
    assertEqual(cpu.state.regs.A, 0, 'A wraps to 0');
    assertEqual(cpu.state.flags.CY, 1, 'CY=1');
    assertEqual(cpu.state.flags.Z, 1, 'Z=1');
    assertEqual(cpu.state.flags.AC, 1, 'AC=1');
    assertEqual(cpu.state.flags.P, 1, 'P=1 (0 has even parity)');
  });

  test('8085', 'INR preserves CY flag while updating Z and AC', () => {
    const asm = assemble8085('MVI A, FFH\nMVI B, 02H\nADD B\nINR A\nHLT');
    const cpu = createCPU8085(asm);
    cpu.run();
    assertEqual(cpu.state.flags.CY, 1, 'CY preserved after INR');
    assertEqual(cpu.state.regs.A, 2, 'A=2 after FF+2=1, INR=2');
  });

  test('8085', 'SUB and CMP borrow/zero flags', () => {
    const asm = assemble8085('MVI A, 05H\nMVI B, 08H\nCMP B\nSUB B\nHLT');
    const cpu = createCPU8085(asm);
    cpu.step(); // MVI A
    cpu.step(); // MVI B
    cpu.step(); // CMP B
    assertEqual(cpu.state.regs.A, 5, 'CMP leaves A unchanged');
    assertEqual(cpu.state.flags.CY, 1, 'CMP sets CY when A < B');
    cpu.step(); // SUB B
    assertEqual(cpu.state.regs.A, 253, 'SUB wraps 5-8 -> 0xFD (253)');
    assertEqual(cpu.state.flags.S, 1, 'S=1 for 0xFD');
  });

  test('8085', 'All 4 presets assemble cleanly and Sum 1..5 = 15', () => {
    for (const p of EMU8085_PRESETS) {
      const asm = assemble8085(p.code);
      assertEqual(asm.errors.length, 0, `Preset ${p.id} errors`);
    }
    const sumAsm = assemble8085(EMU8085_PRESETS[1].code);
    const cpu = createCPU8085(sumAsm);
    cpu.run();
    assertEqual(cpu.state.regs.A, 15, 'Sum 1..5 in A');
    assertEqual(cpu.state.mem[0x32], 15, 'Sum stored at 0032H');
  });

  // 4. Cron Parser
  test('Cron', 'Parses */15 9-17 * * 1-5 and produces 5 future weekday runs', () => {
    const base = new Date('2026-12-14T08:50:00');
    const res = explainAndNextCronRuns('*/15 9-17 * * 1-5', base, 5);
    assertEqual(res.error, null, 'Cron error');
    assertEqual(res.runs.length, 5, '5 runs returned');
    assertEqual(res.runs[0].getHours(), 9, 'First run hour 9');
    assertEqual(res.runs[0].getMinutes(), 0, 'First run minute 00');
    assertEqual(res.runs[1].getMinutes(), 15, 'Second run minute 15');
  });

  test('Cron', 'Rejects malformed 4-field cron expression', () => {
    const res = explainAndNextCronRuns('* * * *');
    assert(Boolean(res.error), 'Expected error on 4 fields');
  });

  // 5. CLI Pipes & Virtual Filesystem
  test('CLI', 'cat skills | grep C++ | wc -l returns 1', () => {
    const sh = createShellRuntime();
    const res = sh.execute('cat skills | grep C++ | wc -l');
    assertEqual(res.err, null, 'No pipe error');
    assertEqual(res.out.trim(), '1', 'Line count for C++');
  });

  test('CLI', 'Quoted echo > /tmp/note.txt redirects and cat reads it back', () => {
    const sh = createShellRuntime();
    const w = sh.execute('echo "systems | engineering" > /tmp/note.txt');
    assertEqual(w.err, null, 'Redirect write error');
    const r = sh.execute('cat /tmp/note.txt');
    assertEqual(r.out, 'systems | engineering', 'Read back redirected file');
  });

  test('CLI', 'Unknown command suggests closest match', () => {
    const sh = createShellRuntime();
    const res = sh.execute('neofetc');
    assert(res.err && res.err.includes("Did you mean 'neofetch'"), 'Did you mean suggestion');
  });

  // 6. data.js Schema Validator
  const allowedStatuses = new Set([
    'SIH 2026 build',
    'personal project',
    'prototype',
    'startup concept',
    'working hardware',
    'coursework',
  ]);

  test('data.js', 'CONFIG email assembles validly and identity matches', () => {
    assertEqual(CONFIG.name, 'Jeet Raval', 'Name');
    assertEqual(CONFIG.getEmail(), 'Jeetraval358@gmail.com', 'Assembled email');
  });

  test('data.js', 'Every project has valid statusBadge, PID, and valid HTTPS repo URLs', () => {
    assertEqual(PROJECTS.length, 6, '6 projects');
    for (const p of PROJECTS) {
      assert(allowedStatuses.has(p.statusBadge), `Invalid statusBadge on ${p.id}: ${p.statusBadge}`);
      assert(Array.isArray(p.repos), `repos[] missing on ${p.id}`);
      for (const r of p.repos) {
        assert(/^https:\/\/github\.com\/[^/\s]+\/[^/\s]+/.test(r.url), `Malformed repo URL: ${r.url}`);
        assert(Boolean(r.role), `Missing role on repo ${r.url}`);
      }
    }
  });

  test('data.js', 'Credentials schema valid (6 slots: 4 filled, 2 empty)', () => {
    assertEqual(CREDENTIALS.length, 6, '6 credential slots');
    const filled = CREDENTIALS.filter((c) => c.status === 'filled');
    const empty = CREDENTIALS.filter((c) => c.status === 'empty');
    assertEqual(filled.length, 4, '4 filled credentials');
    assertEqual(empty.length, 2, '2 empty slots');
    for (const c of CREDENTIALS) {
      assert(['certificate', 'badge'].includes(c.type), `Invalid credential type on ${c.id}`);
      assert(['filled', 'empty'].includes(c.status), `Invalid status on ${c.id}`);
      assert(Array.isArray(c.skills), `skills[] missing on ${c.id}`);
      if (c.status === 'filled') assert(Boolean(c.title), `Missing title on filled ${c.id}`);
    }
  });

  return results;
}

function renderResults() {
  const results = runAllTests();
  const tbody = document.getElementById('test-results-body');
  const sumEl = document.getElementById('test-summary');
  const badgeEl = document.getElementById('test-badge');
  if (!tbody) return;

  tbody.textContent = '';
  let passed = 0;
  for (const r of results) {
    if (r.pass) passed++;
    const tr = document.createElement('tr');
    const td1 = document.createElement('td');
    td1.textContent = r.suite;
    const td2 = document.createElement('td');
    td2.textContent = r.name;
    const td3 = document.createElement('td');
    const badge = document.createElement('span');
    badge.className = `badge-mono ${r.pass ? 'badge-emerald' : 'badge-danger'}`;
    badge.textContent = r.pass ? 'PASS' : 'FAIL';
    td3.appendChild(badge);
    const td4 = document.createElement('td');
    td4.textContent = r.detail;
    tr.append(td1, td2, td3, td4);
    tbody.appendChild(tr);
  }

  const allOk = passed === results.length;
  sumEl.textContent = `PASSED ${passed} / ${results.length} ASSERTIONS`;
  badgeEl.textContent = allOk ? 'ALL PASS' : 'FAILED';
  document.title = `(${passed}/${results.length}) JeetOS Self-Test Suite`;
}

document.getElementById('rerun-tests')?.addEventListener('click', renderResults);
renderResults();
