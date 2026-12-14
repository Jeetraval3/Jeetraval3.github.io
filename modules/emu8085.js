// ============================================================================
// emu8085.js — Mini 8085 Microprocessor Emulator & Two-Pass Assembler
// Supports: MVI, MOV, LDA, STA, ADD, SUB, INR, DCR, ANA, ORA, XRA, CMP,
//           JMP, JZ, JNZ, JC, JNC, HLT
// Registers: A, B, C, D, E, H, L + M ((H<<8)|L)
// Flags: S, Z, AC, P, CY (accurate 8085 parity & INR/DCR CY preservation)
// ============================================================================

import { EMU8085_PRESETS } from '../data.js';
import { logKernel } from './kernel-log.js';
import { escapeHTML } from './a11y.js';

const REGS = ['A', 'B', 'C', 'D', 'E', 'H', 'L', 'M'];

function parseByteOrAddr(tok) {
  const s = String(tok || '').trim().toUpperCase();
  if (/^[0-9A-F]+H$/.test(s)) return parseInt(s.slice(0, -1), 16);
  if (/^0X[0-9A-F]+$/.test(s)) return parseInt(s.slice(2), 16);
  if (/^\d+$/.test(s)) return parseInt(s, 10);
  return NaN;
}

export function assemble8085(source) {
  const lines = String(source || '').split(/\r?\n/);
  const labels = {};
  const ir = [];
  const errors = [];

  lines.forEach((rawLine, idx) => {
    const lineNo = idx + 1;
    const clean = rawLine.split(';')[0].trim();
    if (!clean) return;

    let body = clean;
    if (body.includes(':')) {
      const parts = body.split(':');
      const label = parts[0].trim().toUpperCase();
      if (!/^[A-Z_][A-Z0-9_]*$/.test(label)) {
        errors.push(`Line ${lineNo}: Invalid label "${label}"`);
        return;
      }
      labels[label] = ir.length;
      body = parts.slice(1).join(':').trim();
      if (!body) return;
    }

    const spaceIdx = body.search(/\s/);
    const op = (spaceIdx === -1 ? body : body.slice(0, spaceIdx)).toUpperCase();
    const argStr = spaceIdx === -1 ? '' : body.slice(spaceIdx + 1).trim();
    const args = argStr ? argStr.split(',').map((a) => a.trim().toUpperCase()) : [];

    ir.push({ lineNo, op, args, raw: clean });
  });

  // Validate instructions
  const validOps = new Set([
    'MVI', 'MOV', 'LDA', 'STA', 'ADD', 'SUB', 'INR', 'DCR',
    'ANA', 'ORA', 'XRA', 'CMP', 'JMP', 'JZ', 'JNZ', 'JC', 'JNC', 'HLT',
  ]);
  for (const ins of ir) {
    if (!validOps.has(ins.op)) {
      errors.push(`Line ${ins.lineNo}: Unsupported opcode "${ins.op}"`);
      continue;
    }
    if (ins.op === 'HLT' && ins.args.length !== 0) {
      errors.push(`Line ${ins.lineNo}: HLT takes no operands`);
    } else if (ins.op === 'MVI') {
      if (ins.args.length !== 2 || !REGS.includes(ins.args[0]) || Number.isNaN(parseByteOrAddr(ins.args[1]))) {
        errors.push(`Line ${ins.lineNo}: MVI expects <reg>, <8-bit value>`);
      }
    } else if (ins.op === 'MOV') {
      if (ins.args.length !== 2 || !REGS.includes(ins.args[0]) || !REGS.includes(ins.args[1])) {
        errors.push(`Line ${ins.lineNo}: MOV expects <dst>, <src>`);
      }
    } else if (['LDA', 'STA'].includes(ins.op)) {
      if (ins.args.length !== 1 || Number.isNaN(parseByteOrAddr(ins.args[0]))) {
        errors.push(`Line ${ins.lineNo}: ${ins.op} expects <16-bit address>`);
      }
    } else if (['ADD', 'SUB', 'INR', 'DCR', 'ANA', 'ORA', 'XRA', 'CMP'].includes(ins.op)) {
      if (ins.args.length !== 1 || !REGS.includes(ins.args[0])) {
        errors.push(`Line ${ins.lineNo}: ${ins.op} expects single register/M`);
      }
    } else if (['JMP', 'JZ', 'JNZ', 'JC', 'JNC'].includes(ins.op)) {
      const target = ins.args[0];
      if (ins.args.length !== 1 || (labels[target] === undefined && Number.isNaN(parseByteOrAddr(target)))) {
        errors.push(`Line ${ins.lineNo}: Unknown jump label "${target || ''}"`);
      }
    }
  }

  return { ir, labels, errors };
}

function parityEven(byte) {
  let ones = 0;
  for (let i = 0; i < 8; i++) ones += (byte >> i) & 1;
  return ones % 2 === 0 ? 1 : 0;
}

export function createCPU8085(assembled) {
  const state = {
    regs: { A: 0, B: 0, C: 0, D: 0, E: 0, H: 0, L: 0 },
    flags: { S: 0, Z: 0, AC: 0, P: 0, CY: 0 },
    pc: 0,
    halted: false,
    cycles: 0,
    mem: new Uint8Array(64),
    lastWrittenAddr: -1,
  };

  const getMAddr = () => ((state.regs.H << 8) | state.regs.L) & 0x3f;
  const readR = (r) => (r === 'M' ? state.mem[getMAddr()] : state.regs[r]);
  const writeR = (r, v) => {
    const b = v & 0xff;
    if (r === 'M') {
      const addr = getMAddr();
      state.mem[addr] = b;
      state.lastWrittenAddr = addr;
    } else {
      state.regs[r] = b;
    }
  };

  const setSZP = (val) => {
    const b = val & 0xff;
    state.flags.S = (b & 0x80) ? 1 : 0;
    state.flags.Z = b === 0 ? 1 : 0;
    state.flags.P = parityEven(b);
  };

  const step = () => {
    if (state.halted || state.pc >= assembled.ir.length) {
      state.halted = true;
      return false;
    }
    const ins = assembled.ir[state.pc];
    state.cycles++;
    state.lastWrittenAddr = -1;

    switch (ins.op) {
      case 'MVI':
        writeR(ins.args[0], parseByteOrAddr(ins.args[1]));
        state.pc++;
        break;
      case 'MOV':
        writeR(ins.args[0], readR(ins.args[1]));
        state.pc++;
        break;
      case 'LDA': {
        const addr = parseByteOrAddr(ins.args[0]) & 0x3f;
        state.regs.A = state.mem[addr];
        state.pc++;
        break;
      }
      case 'STA': {
        const addr = parseByteOrAddr(ins.args[0]) & 0x3f;
        state.mem[addr] = state.regs.A;
        state.lastWrittenAddr = addr;
        state.pc++;
        break;
      }
      case 'ADD': {
        const a = state.regs.A;
        const v = readR(ins.args[0]);
        const sum = a + v;
        state.flags.AC = ((a & 0x0f) + (v & 0x0f)) > 0x0f ? 1 : 0;
        state.flags.CY = sum > 0xff ? 1 : 0;
        state.regs.A = sum & 0xff;
        setSZP(state.regs.A);
        state.pc++;
        break;
      }
      case 'SUB': {
        const a = state.regs.A;
        const v = readR(ins.args[0]);
        const diff = a - v;
        state.flags.AC = (a & 0x0f) < (v & 0x0f) ? 1 : 0;
        state.flags.CY = a < v ? 1 : 0;
        state.regs.A = diff & 0xff;
        setSZP(state.regs.A);
        state.pc++;
        break;
      }
      case 'CMP': {
        const a = state.regs.A;
        const v = readR(ins.args[0]);
        const diff = (a - v) & 0xff;
        state.flags.AC = (a & 0x0f) < (v & 0x0f) ? 1 : 0;
        state.flags.CY = a < v ? 1 : 0;
        setSZP(diff);
        state.pc++;
        break;
      }
      case 'INR': {
        // 8085 INR updates S, Z, P, AC but preserves CY
        const cur = readR(ins.args[0]);
        const next = (cur + 1) & 0xff;
        state.flags.AC = (cur & 0x0f) === 0x0f ? 1 : 0;
        writeR(ins.args[0], next);
        setSZP(next);
        state.pc++;
        break;
      }
      case 'DCR': {
        // 8085 DCR updates S, Z, P, AC but preserves CY
        const cur = readR(ins.args[0]);
        const next = (cur - 1) & 0xff;
        state.flags.AC = (cur & 0x0f) === 0x00 ? 1 : 0;
        writeR(ins.args[0], next);
        setSZP(next);
        state.pc++;
        break;
      }
      case 'ANA': {
        const res = state.regs.A & readR(ins.args[0]);
        state.regs.A = res & 0xff;
        state.flags.CY = 0;
        state.flags.AC = 1;
        setSZP(state.regs.A);
        state.pc++;
        break;
      }
      case 'ORA': {
        const res = state.regs.A | readR(ins.args[0]);
        state.regs.A = res & 0xff;
        state.flags.CY = 0;
        state.flags.AC = 0;
        setSZP(state.regs.A);
        state.pc++;
        break;
      }
      case 'XRA': {
        const res = state.regs.A ^ readR(ins.args[0]);
        state.regs.A = res & 0xff;
        state.flags.CY = 0;
        state.flags.AC = 0;
        setSZP(state.regs.A);
        state.pc++;
        break;
      }
      case 'JMP':
      case 'JZ':
      case 'JNZ':
      case 'JC':
      case 'JNC': {
        const take =
          ins.op === 'JMP' ||
          (ins.op === 'JZ' && state.flags.Z === 1) ||
          (ins.op === 'JNZ' && state.flags.Z === 0) ||
          (ins.op === 'JC' && state.flags.CY === 1) ||
          (ins.op === 'JNC' && state.flags.CY === 0);
        if (take) {
          const lbl = assembled.labels[ins.args[0]];
          state.pc = lbl !== undefined ? lbl : parseByteOrAddr(ins.args[0]);
        } else {
          state.pc++;
        }
        break;
      }
      case 'HLT':
        state.halted = true;
        break;
    }
    return !state.halted;
  };

  const run = (maxSteps = 2000) => {
    let steps = 0;
    while (!state.halted && steps < maxSteps) {
      step();
      steps++;
    }
    return steps;
  };

  return { state, step, run };
}

export function mount8085(container) {
  container.innerHTML = `
    <div class="hero-actions">
      <label for="emu-preset" class="mono-label">Preset</label>
      <select id="emu-preset" name="emu-preset" class="input-mono">
        ${EMU8085_PRESETS.map((p, i) => `<option value="${i}">${escapeHTML(p.name)}</option>`).join('')}
      </select>
      <button type="button" id="emu-asm" class="btn btn-sm">Assemble</button>
      <button type="button" id="emu-step" class="btn btn-sm">Step</button>
      <button type="button" id="emu-run" class="btn btn-sm btn-primary">Run</button>
      <button type="button" id="emu-reset" class="btn btn-sm">Reset</button>
    </div>
    <div class="lab-grid-2">
      <div>
        <label for="emu-src" class="mono-label">8085 Assembly Source</label>
        <textarea id="emu-src" name="emu-src" rows="12" class="input-mono w-full mt-2">${escapeHTML(EMU8085_PRESETS[0].code)}</textarea>
        <pre id="emu-errors" class="term-line-err mt-2"></pre>
      </div>
      <div>
        <h3 class="panel-title">REGISTERS &amp; FLAGS</h3>
        <div id="emu-regs" class="hero-stats"></div>
        <div id="emu-flags" class="tabs-bar mt-2"></div>
        <p id="emu-pc" class="mono-label mt-2"></p>
        <h3 class="panel-title mt-2">64-BYTE MEMORY (0000H–003FH)</h3>
        <div id="emu-mem" class="code-view"></div>
      </div>
    </div>
  `;

  const presetEl = container.querySelector('#emu-preset');
  const srcEl = container.querySelector('#emu-src');
  const errEl = container.querySelector('#emu-errors');
  const regsEl = container.querySelector('#emu-regs');
  const flagsEl = container.querySelector('#emu-flags');
  const pcEl = container.querySelector('#emu-pc');
  const memEl = container.querySelector('#emu-mem');

  let assembled = null;
  let cpu = null;

  const hex2 = (v) => v.toString(16).toUpperCase().padStart(2, '0');

  const renderCPU = () => {
    const s = cpu.state;
    regsEl.innerHTML = ['A', 'B', 'C', 'D', 'E', 'H', 'L']
      .map((r) => `<div class="stat-cell"><span class="stat-k">REG ${r}</span><span class="stat-v">${hex2(s.regs[r])}H (${s.regs[r]})</span></div>`)
      .join('');

    flagsEl.innerHTML = Object.entries(s.flags)
      .map(([k, v]) => `<span class="badge-mono ${v ? 'badge-emerald' : ''}">${k}: ${v}</span>`)
      .join('');

    const curLine = assembled.ir[s.pc] ? assembled.ir[s.pc].raw : (s.halted ? 'HALTED' : 'END');
    pcEl.textContent = `PC: ${s.pc}   |   CYCLES: ${s.cycles}   |   NEXT: ${curLine}`;

    let memRows = '';
    for (let row = 0; row < 64; row += 8) {
      const bytes = [];
      for (let c = 0; c < 8; c++) {
        const addr = row + c;
        const b = hex2(s.mem[addr]);
        bytes.push(addr === s.lastWrittenAddr ? `<span class="tok-num">[${b}]</span>` : b);
      }
      memRows += `<span class="code-line">00${hex2(row)}H:  ${bytes.join('  ')}</span>`;
    }
    memEl.innerHTML = memRows;
  };

  const assembleAndReset = () => {
    assembled = assemble8085(srcEl.value);
    if (assembled.errors.length) {
      errEl.textContent = assembled.errors.join('\n');
    } else {
      errEl.textContent = '';
    }
    cpu = createCPU8085(assembled);
    renderCPU();
  };

  presetEl.addEventListener('change', () => {
    srcEl.value = EMU8085_PRESETS[parseInt(presetEl.value, 10)].code;
    assembleAndReset();
  });
  container.querySelector('#emu-asm').addEventListener('click', () => {
    assembleAndReset();
    logKernel('8085', `assembled ${assembled.ir.length} instructions (${assembled.errors.length} errors)`, assembled.errors.length ? 'err' : 'ok');
  });
  container.querySelector('#emu-step').addEventListener('click', () => {
    if (!cpu) assembleAndReset();
    if (!assembled.errors.length) cpu.step();
    renderCPU();
  });
  container.querySelector('#emu-run').addEventListener('click', () => {
    assembleAndReset();
    if (!assembled.errors.length) {
      cpu.run();
      renderCPU();
      logKernel('8085', `ran program -> A=${hex2(cpu.state.regs.A)}H, Z=${cpu.state.flags.Z}, CY=${cpu.state.flags.CY}`, 'ok');
    }
  });
  container.querySelector('#emu-reset').addEventListener('click', assembleAndReset);

  assembleAndReset();
}
