// ============================================================================
// logiclab.js — Digital Logic Gate Simulator
// Supports drag-and-place AND/OR/NOT/NAND/NOR/XOR, IN switches, OUT probes,
// wiring, live propagation, auto-generated truth table, and 4 classic presets.
// ============================================================================

import { LOGIC_PRESETS } from '../data.js';
import { logKernel } from './kernel-log.js';
import { escapeHTML } from './a11y.js';

const SVG_NS = 'http://www.w3.org/2000/svg';

function evalGate(type, ins) {
  const a = Boolean(ins[0]);
  const b = Boolean(ins[1]);
  switch (type) {
    case 'AND': return a && b ? 1 : 0;
    case 'OR': return a || b ? 1 : 0;
    case 'NOT': return !a ? 1 : 0;
    case 'NAND': return !(a && b) ? 1 : 0;
    case 'NOR': return !(a || b) ? 1 : 0;
    case 'XOR': return a !== b ? 1 : 0;
    case 'OUT': return a ? 1 : 0;
    default: return 0;
  }
}

function buildPreset(id) {
  if (id === 'half-adder') {
    return {
      nodes: [
        { id: 'A', type: 'IN', label: 'A', x: 40, y: 60, val: 1 },
        { id: 'B', type: 'IN', label: 'B', x: 40, y: 170, val: 1 },
        { id: 'G1', type: 'XOR', label: 'XOR', x: 250, y: 60, val: 0 },
        { id: 'G2', type: 'AND', label: 'AND', x: 250, y: 170, val: 0 },
        { id: 'SUM', type: 'OUT', label: 'SUM', x: 470, y: 60, val: 0 },
        { id: 'CARRY', type: 'OUT', label: 'CARRY', x: 470, y: 170, val: 0 },
      ],
      wires: [
        { from: 'A', to: 'G1', pin: 0 },
        { from: 'B', to: 'G1', pin: 1 },
        { from: 'A', to: 'G2', pin: 0 },
        { from: 'B', to: 'G2', pin: 1 },
        { from: 'G1', to: 'SUM', pin: 0 },
        { from: 'G2', to: 'CARRY', pin: 0 },
      ],
    };
  }
  if (id === 'full-adder') {
    return {
      nodes: [
        { id: 'A', type: 'IN', label: 'A', x: 30, y: 35, val: 1 },
        { id: 'B', type: 'IN', label: 'B', x: 30, y: 115, val: 0 },
        { id: 'CIN', type: 'IN', label: 'Cin', x: 30, y: 205, val: 1 },
        { id: 'X1', type: 'XOR', label: 'XOR1', x: 185, y: 55, val: 0 },
        { id: 'A1', type: 'AND', label: 'AND1', x: 185, y: 145, val: 0 },
        { id: 'X2', type: 'XOR', label: 'XOR2', x: 350, y: 55, val: 0 },
        { id: 'A2', type: 'AND', label: 'AND2', x: 350, y: 145, val: 0 },
        { id: 'OR1', type: 'OR', label: 'OR', x: 500, y: 180, val: 0 },
        { id: 'SUM', type: 'OUT', label: 'SUM', x: 640, y: 55, val: 0 },
        { id: 'COUT', type: 'OUT', label: 'Cout', x: 640, y: 180, val: 0 },
      ],
      wires: [
        { from: 'A', to: 'X1', pin: 0 },
        { from: 'B', to: 'X1', pin: 1 },
        { from: 'A', to: 'A1', pin: 0 },
        { from: 'B', to: 'A1', pin: 1 },
        { from: 'X1', to: 'X2', pin: 0 },
        { from: 'CIN', to: 'X2', pin: 1 },
        { from: 'X1', to: 'A2', pin: 0 },
        { from: 'CIN', to: 'A2', pin: 1 },
        { from: 'A2', to: 'OR1', pin: 0 },
        { from: 'A1', to: 'OR1', pin: 1 },
        { from: 'X2', to: 'SUM', pin: 0 },
        { from: 'OR1', to: 'COUT', pin: 0 },
      ],
    };
  }
  if (id === 'mux-2to1') {
    return {
      nodes: [
        { id: 'D0', type: 'IN', label: 'D0', x: 35, y: 40, val: 0 },
        { id: 'SEL', type: 'IN', label: 'Sel', x: 35, y: 125, val: 1 },
        { id: 'D1', type: 'IN', label: 'D1', x: 35, y: 210, val: 1 },
        { id: 'N1', type: 'NOT', label: 'NOT', x: 185, y: 95, val: 0 },
        { id: 'A1', type: 'AND', label: 'AND0', x: 340, y: 50, val: 0 },
        { id: 'A2', type: 'AND', label: 'AND1', x: 340, y: 190, val: 0 },
        { id: 'OR1', type: 'OR', label: 'OR', x: 495, y: 120, val: 0 },
        { id: 'Y', type: 'OUT', label: 'Y', x: 640, y: 120, val: 0 },
      ],
      wires: [
        { from: 'SEL', to: 'N1', pin: 0 },
        { from: 'D0', to: 'A1', pin: 0 },
        { from: 'N1', to: 'A1', pin: 1 },
        { from: 'D1', to: 'A2', pin: 0 },
        { from: 'SEL', to: 'A2', pin: 1 },
        { from: 'A1', to: 'OR1', pin: 0 },
        { from: 'A2', to: 'OR1', pin: 1 },
        { from: 'OR1', to: 'Y', pin: 0 },
      ],
    };
  }
  // SR Latch (NOR-based)
  return {
    nodes: [
      { id: 'R', type: 'IN', label: 'R', x: 45, y: 60, val: 0 },
      { id: 'S', type: 'IN', label: 'S', x: 45, y: 185, val: 1 },
      { id: 'NOR1', type: 'NOR', label: 'NOR_Q', x: 260, y: 65, val: 1 },
      { id: 'NOR2', type: 'NOR', label: 'NOR_Qb', x: 260, y: 180, val: 0 },
      { id: 'Q', type: 'OUT', label: 'Q', x: 500, y: 65, val: 1 },
      { id: 'QB', type: 'OUT', label: 'Qbar', x: 500, y: 180, val: 0 },
    ],
    wires: [
      { from: 'R', to: 'NOR1', pin: 0 },
      { from: 'NOR2', to: 'NOR1', pin: 1 },
      { from: 'NOR1', to: 'NOR2', pin: 0 },
      { from: 'S', to: 'NOR2', pin: 1 },
      { from: 'NOR1', to: 'Q', pin: 0 },
      { from: 'NOR2', to: 'QB', pin: 0 },
    ],
  };
}

function propagate(nodes, wires) {
  const byId = new Map(nodes.map((n) => [n.id, n]));
  for (let pass = 0; pass < 12; pass++) {
    let changed = false;
    for (const node of nodes) {
      if (node.type === 'IN') continue;
      const ins = [0, 0];
      for (const w of wires) {
        if (w.to === node.id) {
          const src = byId.get(w.from);
          if (src) ins[w.pin] = src.val;
        }
      }
      const next = evalGate(node.type, ins);
      if (next !== node.val) {
        node.val = next;
        changed = true;
      }
    }
    if (!changed) break;
  }
}

export function mountLogicLab(container) {
  let circuit = buildPreset('half-adder');
  let pendingFrom = null;
  let nextCounter = 1;

  container.innerHTML = `
    <div class="hero-actions">
      <label for="logic-preset" class="mono-label">Preset</label>
      <select id="logic-preset" name="logic-preset" class="input-mono">
        ${LOGIC_PRESETS.map((p) => `<option value="${p.id}">${escapeHTML(p.name)}</option>`).join('')}
      </select>
      <span class="mono-label">Add Gate:</span>
      ${['IN', 'AND', 'OR', 'NOT', 'NAND', 'NOR', 'XOR', 'OUT']
        .map((g) => `<button type="button" class="btn-chip" data-add-gate="${g}">+${g}</button>`)
        .join('')}
      <button type="button" id="logic-clear" class="btn btn-sm">Clear</button>
    </div>
    <p id="logic-hint" class="mono-label">Click an IN switch to toggle 0/1. Drag gates to move. Click a gate output dot then a target input dot to wire.</p>
    <div class="lab-grid-2">
      <div class="bp-canvas-wrap">
        <svg id="logic-svg" viewBox="0 0 760 270" class="bp-svg" aria-label="Digital logic gate circuit canvas"></svg>
      </div>
      <div>
        <h3 class="panel-title">AUTO TRUTH TABLE</h3>
        <div class="table-scroll">
          <table class="data-table">
            <thead id="logic-tt-head"></thead>
            <tbody id="logic-tt-body"></tbody>
          </table>
        </div>
      </div>
    </div>
  `;

  const svg = container.querySelector('#logic-svg');
  const presetEl = container.querySelector('#logic-preset');
  const ttHead = container.querySelector('#logic-tt-head');
  const ttBody = container.querySelector('#logic-tt-body');
  const hintEl = container.querySelector('#logic-hint');

  const renderTruthTable = () => {
    const inputs = circuit.nodes.filter((n) => n.type === 'IN');
    const outputs = circuit.nodes.filter((n) => n.type === 'OUT');
    ttHead.innerHTML = `<tr>${inputs.map((i) => `<th>${escapeHTML(i.label)}</th>`).join('')}${outputs.map((o) => `<th>${escapeHTML(o.label)}</th>`).join('')}</tr>`;
    ttBody.textContent = '';

    if (inputs.length === 0 || outputs.length === 0 || inputs.length > 4) {
      ttBody.innerHTML = `<tr><td colspan="${Math.max(1, inputs.length + outputs.length)}">Add 1–4 IN switches and >=1 OUT probe to compute truth table.</td></tr>`;
      return;
    }

    const savedVals = inputs.map((i) => i.val);
    const combos = 1 << inputs.length;
    for (let mask = 0; mask < combos; mask++) {
      inputs.forEach((inp, idx) => {
        inp.val = (mask >> (inputs.length - 1 - idx)) & 1;
      });
      propagate(circuit.nodes, circuit.wires);
      const tr = document.createElement('tr');
      const isCurrent = inputs.every((inp, idx) => inp.val === savedVals[idx]);
      if (isCurrent) tr.classList.add('is-selected-row');
      tr.innerHTML =
        inputs.map((i) => `<td>${i.val}</td>`).join('') +
        outputs.map((o) => `<td><strong>${o.val}</strong></td>`).join('');
      ttBody.appendChild(tr);
    }
    inputs.forEach((inp, idx) => { inp.val = savedVals[idx]; });
    propagate(circuit.nodes, circuit.wires);
  };

  const renderCanvas = () => {
    propagate(circuit.nodes, circuit.wires);
    svg.textContent = '';
    const byId = new Map(circuit.nodes.map((n) => [n.id, n]));

    const wireG = document.createElementNS(SVG_NS, 'g');
    const nodeG = document.createElementNS(SVG_NS, 'g');
    svg.append(wireG, nodeG);

    const wBox = 96;
    const hBox = 44;

    // Draw wires (click wire to remove)
    circuit.wires.forEach((w, idx) => {
      const from = byId.get(w.from);
      const to = byId.get(w.to);
      if (!from || !to) return;
      const x1 = from.x + wBox;
      const y1 = from.y + hBox / 2;
      const x2 = to.x;
      const singlePin = to.type === 'NOT' || to.type === 'OUT';
      const y2 = singlePin ? to.y + hBox / 2 : to.y + (w.pin === 0 ? 13 : 31);
      const mx = (x1 + x2) / 2;
      const p = document.createElementNS(SVG_NS, 'path');
      p.setAttribute('d', `M ${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`);
      p.setAttribute('fill', 'none');
      p.setAttribute('stroke', from.val ? '#10B981' : '#475569');
      p.setAttribute('stroke-width', from.val ? '2.5' : '1.5');
      p.addEventListener('click', () => {
        circuit.wires.splice(idx, 1);
        renderCanvas();
        renderTruthTable();
      });
      wireG.appendChild(p);
    });

    // Draw nodes
    for (const node of circuit.nodes) {
      const g = document.createElementNS(SVG_NS, 'g');
      g.setAttribute('transform', `translate(${node.x}, ${node.y})`);
      g.setAttribute('class', 'bp-node');
      if (node.type === 'IN') {
        g.setAttribute('tabindex', '0');
        g.setAttribute('role', 'button');
        g.setAttribute('aria-label', `Toggle input ${node.label} (currently ${node.val})`);
        g.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            node.val = node.val ? 0 : 1;
            renderCanvas();
            renderTruthTable();
            logKernel('logic', `toggled input ${node.label} = ${node.val}`, 'info');
          }
        });
      }

      const rect = document.createElementNS(SVG_NS, 'rect');
      rect.setAttribute('width', String(wBox));
      rect.setAttribute('height', String(hBox));
      rect.setAttribute('rx', '4');
      rect.setAttribute('stroke', node.val ? '#10B981' : '#334155');

      const lbl = document.createElementNS(SVG_NS, 'text');
      lbl.setAttribute('x', '48');
      lbl.setAttribute('y', '20');
      lbl.setAttribute('text-anchor', 'middle');
      lbl.setAttribute('fill', 'currentColor');
      lbl.setAttribute('font-family', 'JetBrains Mono, monospace');
      lbl.setAttribute('font-size', '11');
      lbl.setAttribute('font-weight', '700');
      lbl.textContent = node.label;

      const valTxt = document.createElementNS(SVG_NS, 'text');
      valTxt.setAttribute('x', '48');
      valTxt.setAttribute('y', '35');
      valTxt.setAttribute('text-anchor', 'middle');
      valTxt.setAttribute('fill', node.val ? '#10B981' : '#94A3B8');
      valTxt.setAttribute('font-family', 'JetBrains Mono, monospace');
      valTxt.setAttribute('font-size', '10');
      valTxt.textContent = `${node.type} = ${node.val}`;

      g.append(rect, lbl, valTxt);

      // Input pins
      if (node.type !== 'IN') {
        const pinCount = node.type === 'NOT' || node.type === 'OUT' ? 1 : 2;
        for (let pi = 0; pi < pinCount; pi++) {
          const cy = pinCount === 1 ? hBox / 2 : pi === 0 ? 13 : 31;
          const pin = document.createElementNS(SVG_NS, 'circle');
          pin.setAttribute('cx', '0');
          pin.setAttribute('cy', String(cy));
          pin.setAttribute('r', '5.5');
          pin.setAttribute('fill', '#38BDF8');
          pin.addEventListener('pointerdown', (e) => {
            e.stopPropagation();
            if (pendingFrom && pendingFrom !== node.id) {
              circuit.wires = circuit.wires.filter((w) => !(w.to === node.id && w.pin === pi));
              circuit.wires.push({ from: pendingFrom, to: node.id, pin: pi });
              pendingFrom = null;
              hintEl.textContent = 'Wired! Click IN switches or drag gates.';
              renderCanvas();
              renderTruthTable();
            }
          });
          g.appendChild(pin);
        }
      }

      // Output pin
      if (node.type !== 'OUT') {
        const outPin = document.createElementNS(SVG_NS, 'circle');
        outPin.setAttribute('cx', String(wBox));
        outPin.setAttribute('cy', String(hBox / 2));
        outPin.setAttribute('r', '5.5');
        outPin.setAttribute('fill', pendingFrom === node.id ? '#F59E0B' : '#10B981');
        outPin.addEventListener('pointerdown', (e) => {
          e.stopPropagation();
          pendingFrom = node.id;
          hintEl.textContent = `Wiring from "${node.label}" — now click an input dot (blue) on another gate.`;
          renderCanvas();
        });
        g.appendChild(outPin);
      }

      // Drag node & toggle IN switch on tap
      let dragging = false;
      let moved = false;
      let sx = 0;
      let sy = 0;
      let ox = node.x;
      let oy = node.y;

      g.addEventListener('pointerdown', (e) => {
        dragging = true;
        moved = false;
        sx = e.clientX;
        sy = e.clientY;
        ox = node.x;
        oy = node.y;
        g.setPointerCapture?.(e.pointerId);
      });
      g.addEventListener('pointermove', (e) => {
        if (!dragging) return;
        const r = svg.getBoundingClientRect();
        const dx = ((e.clientX - sx) / (r.width || 760)) * 760;
        const dy = ((e.clientY - sy) / (r.height || 270)) * 270;
        if (Math.abs(dx) > 4 || Math.abs(dy) > 4) moved = true;
        node.x = Math.max(8, Math.min(655, ox + dx));
        node.y = Math.max(8, Math.min(218, oy + dy));
        renderCanvas();
      });
      g.addEventListener('pointerup', () => {
        if (!dragging) return;
        dragging = false;
        if (!moved && node.type === 'IN') {
          node.val = node.val ? 0 : 1;
          renderCanvas();
          renderTruthTable();
          logKernel('logic', `toggled input ${node.label} = ${node.val}`, 'info');
        }
      });

      nodeG.appendChild(g);
    }
  };

  presetEl.addEventListener('change', () => {
    circuit = buildPreset(presetEl.value);
    pendingFrom = null;
    renderCanvas();
    renderTruthTable();
    logKernel('logic', `loaded preset "${presetEl.value}"`, 'info');
  });

  for (const btn of container.querySelectorAll('[data-add-gate]')) {
    btn.addEventListener('click', () => {
      const type = btn.getAttribute('data-add-gate');
      const id = `${type}_${nextCounter++}`;
      circuit.nodes.push({
        id,
        type,
        label: id,
        x: 120 + (nextCounter * 28) % 420,
        y: 50 + (nextCounter * 23) % 150,
        val: 0,
      });
      renderCanvas();
      renderTruthTable();
    });
  }

  container.querySelector('#logic-clear').addEventListener('click', () => {
    circuit = { nodes: [], wires: [] };
    pendingFrom = null;
    renderCanvas();
    renderTruthTable();
  });

  renderCanvas();
  renderTruthTable();
}
