// ============================================================================
// blueprint.js — Interactive Architecture Blueprint Canvas & Project Labs
// Includes draggable SVG nodes, rAF packet loop (off-screen/hidden paused),
// Inspector modal, Request Tracer, Failure Injection, Nyay Setu walkthrough,
// DIY Voice Room + Firmware panel, and Linux grep|sort|uniq-c + Cron parser.
// ============================================================================

import { PROJECTS } from '../data.js';
import { logKernel } from './kernel-log.js';
import { escapeHTML, prefersReducedMotion } from './a11y.js';
import { playClick } from './theme.js';

const SVG_NS = 'http://www.w3.org/2000/svg';

// Exported for self-tests (/tests.html): parses 5-field cron & returns next N Date objects.
export function parseCronField(field, min, max) {
  const values = new Set();
  const parts = String(field || '').trim().split(',');
  if (!parts[0]) throw new Error('Empty cron field');

  for (const part of parts) {
    const [rangeStr, stepStr] = part.split('/');
    const step = stepStr !== undefined ? parseInt(stepStr, 10) : 1;
    if (!Number.isInteger(step) || step <= 0) throw new Error(`Invalid step in "${part}"`);

    let start = min;
    let end = max;
    if (rangeStr !== '*') {
      if (rangeStr.includes('-')) {
        const [a, b] = rangeStr.split('-').map((n) => parseInt(n, 10));
        if (!Number.isInteger(a) || !Number.isInteger(b) || a < min || b > max || a > b) {
          throw new Error(`Invalid range "${part}"`);
        }
        start = a;
        end = b;
      } else {
        const v = parseInt(rangeStr, 10);
        if (!Number.isInteger(v) || v < min || v > max) {
          throw new Error(`Value out of bounds "${part}"`);
        }
        start = v;
        end = stepStr !== undefined ? max : v;
      }
    }
    for (let x = start; x <= end; x += step) values.add(x);
  }
  return values;
}

export function explainAndNextCronRuns(expr, fromDate = new Date(), count = 5) {
  const fields = String(expr || '').trim().split(/\s+/);
  if (fields.length !== 5) {
    return { error: 'Expected 5 cron fields: minute hour day-of-month month day-of-week' };
  }
  try {
    const mins = parseCronField(fields[0], 0, 59);
    const hours = parseCronField(fields[1], 0, 23);
    const doms = parseCronField(fields[2], 1, 31);
    const months = parseCronField(fields[3], 1, 12);
    const dows = parseCronField(fields[4], 0, 6);

    const domWild = fields[2] === '*';
    const dowWild = fields[4] === '*';
    const runs = [];
    const cursor = new Date(fromDate.getTime());
    cursor.setSeconds(0, 0);
    cursor.setMinutes(cursor.getMinutes() + 1);

    // Search up to 366 days ahead (527,040 minutes max)
    const maxSteps = 527040;
    for (let i = 0; i < maxSteps && runs.length < count; i++) {
      const m = cursor.getMinutes();
      const h = cursor.getHours();
      const dom = cursor.getDate();
      const mon = cursor.getMonth() + 1;
      const dow = cursor.getDay();

      const domOk = doms.has(dom);
      const dowOk = dows.has(dow);
      const dayMatch = domWild && dowWild ? true : domWild ? dowOk : dowWild ? domOk : domOk || dowOk;

      if (mins.has(m) && hours.has(h) && months.has(mon) && dayMatch) {
        runs.push(new Date(cursor.getTime()));
      }
      cursor.setMinutes(cursor.getMinutes() + 1);
    }

    const summary = `Minute [${fields[0]}], Hour [${fields[1]}], Day [${fields[2]}], Month [${fields[3]}], Weekday [${fields[4]}]`;
    return { error: null, summary, runs };
  } catch (err) {
    return { error: err.message };
  }
}

function createGithubSVG() {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('width', '14');
  svg.setAttribute('height', '14');
  svg.setAttribute('viewBox', '0 0 16 16');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('fill', 'currentColor');
  const p = document.createElementNS(SVG_NS, 'path');
  p.setAttribute(
    'd',
    'M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z'
  );
  svg.appendChild(p);
  return svg;
}

function openNodeInspector(project, node) {
  const dlg = document.getElementById('inspector-dialog');
  const title = document.getElementById('inspector-title');
  const body = document.getElementById('inspector-body');
  if (!dlg || !body || !title) return;

  title.textContent = `${project.dwgNo} // ${node.label}`;
  body.innerHTML = `
    <p class="badge-mono badge-cyan">${escapeHTML(node.sub)}</p>
    <dl class="tldr-dl">
      <dt>PURPOSE</dt><dd>${escapeHTML(node.purpose)}</dd>
      <dt>STACK</dt><dd>${escapeHTML(node.stack)}</dd>
      <dt>RESPONSIBILITIES</dt><dd>${escapeHTML(node.responsibilities)}</dd>
      <dt>INPUTS / OUTPUTS</dt><dd>${escapeHTML(node.io)}</dd>
      <dt>TRADE-OFFS</dt><dd>${escapeHTML(node.tradeoffs)}</dd>
      <dt>FAILURE MODES</dt><dd>${escapeHTML(node.failureModes)}</dd>
      <dt>SECURITY / PRIVACY</dt><dd>${escapeHTML(node.security)}</dd>
      <dt>IMPROVE NEXT</dt><dd>${escapeHTML(node.improveNext)}</dd>
    </dl>
  `;
  dlg.showModal();
  logKernel('arch', `inspected node "${node.label}" in ${project.id}`, 'info');
}

export function initBlueprint() {
  const mount = document.getElementById('blueprint-mount');
  if (!mount) return;

  let activeProjectIdx = 0;
  const nodePositions = new Map();
  let failureInjected = false;
  let tracingTimer = null;
  let activeTraceNodeId = null;
  let rafId = null;
  let isVisible = true;
  let packetPhase = 0;

  const getPos = (proj, node) => {
    const key = `${proj.id}:${node.id}`;
    return nodePositions.get(key) || { x: node.x, y: node.y };
  };

  const setPos = (proj, node, x, y) => {
    nodePositions.set(`${proj.id}:${node.id}`, {
      x: Math.max(10, Math.min(820, x)),
      y: Math.max(15, Math.min(255, y)),
    });
  };

  const resetLayout = (proj) => {
    for (const n of proj.nodes) {
      nodePositions.delete(`${proj.id}:${n.id}`);
    }
    logKernel('arch', `reset node layout for ${proj.id}`, 'info');
    renderProject();
  };

  // Root shell inside #blueprint-mount
  const tabBar = document.createElement('div');
  tabBar.className = 'tabs-bar';
  tabBar.setAttribute('role', 'tablist');
  tabBar.setAttribute('aria-label', 'Project architecture blueprints');

  const stage = document.createElement('div');
  mount.append(tabBar, stage);

  const buildTabs = () => {
    tabBar.textContent = '';
    PROJECTS.forEach((p, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'tab-btn';
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', String(idx === activeProjectIdx));
      btn.textContent = `PID ${p.pid} · ${p.title.split('—')[0].trim()}`;
      btn.addEventListener('click', () => {
        playClick(540);
        activeProjectIdx = idx;
        failureInjected = false;
        activeTraceNodeId = null;
        if (tracingTimer) { clearInterval(tracingTimer); tracingTimer = null; }
        buildTabs();
        renderProject();
        logKernel('arch', `loaded blueprint ${p.dwgNo} (${p.id})`, 'info');
      });
      tabBar.appendChild(btn);
    });
  };

  const renderSpecialLab = (proj, container) => {
    if (!proj.specialLab) return;

    if (proj.specialLab === 'nyay-walkthrough') {
      const panel = document.createElement('div');
      panel.className = 'panel';
      panel.innerHTML = `
        <h3 class="panel-title">NYAY SETU // INTERACTIVE CASE WALKTHROUGH &amp; VERIFICATION GATE</h3>
        <div class="hero-actions">
          <label for="nyay-case-sel" class="sr-only">Select sample citizen case</label>
          <select id="nyay-case-sel" class="input-mono">
            <option value="wage">Unpaid daily-wage dispute (missing written contract)</option>
            <option value="consumer">Defective farm pump warranty refusal</option>
            <option value="tenant">Sudden eviction notice without statutory period</option>
          </select>
          <button type="button" id="nyay-run-btn" class="btn btn-sm btn-primary">Run AI Draft</button>
          <button type="button" id="nyay-approve-btn" class="btn btn-sm">Approve Gate</button>
          <button type="button" id="nyay-reject-btn" class="btn btn-sm btn-danger">Reject Draft</button>
          <button type="button" id="nyay-escalate-btn" class="btn btn-sm btn-hw">Escalate to Legal Aid</button>
        </div>
        <p id="nyay-status" class="mono-label">GATE STATE: Awaiting AI intake draft</p>
        <p id="nyay-output" class="long-bio"></p>
      `;
      container.appendChild(panel);

      const cases = {
        wage: 'Draft pathway: Collect work-day logs/UPI receipts -> Labour Commissioner conciliation notice -> District Legal Services Authority (DLSA) free aid check.',
        consumer: 'Draft pathway: Preserve invoice + photo evidence -> Written defect notice (15 days) -> e-Daakhil consumer grievance checklist.',
        tenant: 'Draft pathway: Review rent receipts & local Rent Control notice window -> Urgent stay/mediation guidance (requires counselor verification).',
      };
      const sel = panel.querySelector('#nyay-case-sel');
      const statusEl = panel.querySelector('#nyay-status');
      const outEl = panel.querySelector('#nyay-output');
      let drafted = false;

      panel.querySelector('#nyay-run-btn').addEventListener('click', () => {
        drafted = true;
        statusEl.textContent = 'GATE STATE: PENDING HUMAN VERIFICATION (AI draft ready)';
        outEl.textContent = cases[sel.value];
        logKernel('nyay', `AI processed "${sel.value}" -> awaiting verification gate`, 'info');
      });
      panel.querySelector('#nyay-approve-btn').addEventListener('click', () => {
        if (!drafted) { statusEl.textContent = 'GATE STATE: Run AI Draft first.'; return; }
        statusEl.textContent = 'GATE STATE: APPROVED -> Action checklist released to citizen.';
        logKernel('nyay', 'human gate APPROVED -> guided action issued', 'ok');
      });
      panel.querySelector('#nyay-reject-btn').addEventListener('click', () => {
        if (!drafted) { statusEl.textContent = 'GATE STATE: Run AI Draft first.'; return; }
        statusEl.textContent = 'GATE STATE: REJECTED -> Draft blocked; returned for missing jurisdiction facts.';
        logKernel('nyay', 'human gate REJECTED draft for revision', 'warn');
      });
      panel.querySelector('#nyay-escalate-btn').addEventListener('click', () => {
        statusEl.textContent = 'GATE STATE: ESCALATED -> Routed directly to human Legal Aid Counselor.';
        logKernel('nyay', 'human gate ESCALATED case to legal-aid queue', 'hw');
      });
    }

    if (proj.specialLab === 'voice-room') {
      const panel = document.createElement('div');
      panel.className = 'panel';
      const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
      panel.innerHTML = `
        <h3 class="panel-title">VIRTUAL ROOM AUTOMATION // VOICE OR TYPED HARDWARE CONTROL</h3>
        <div class="lab-grid-2">
          <div>
            <div class="hero-actions">
              <label for="voice-cmd-inp" class="sr-only">Room lighting command</label>
              <input id="voice-cmd-inp" type="text" class="input-mono" placeholder='e.g. "desk on", "main off", "night mode"' value="desk on">
              <button type="button" id="voice-send-btn" class="btn btn-sm btn-hw">Send Command</button>
              <button type="button" id="voice-mic-btn" class="btn btn-sm"${SpeechRec ? '' : ' disabled'}>${SpeechRec ? 'Speak (Mic)' : 'Mic N/A (Type)'}</button>
            </div>
            <div class="hero-actions">
              <button type="button" class="btn-chip" data-rcmd="main on">Main ON</button>
              <button type="button" class="btn-chip" data-rcmd="desk on">Desk ON</button>
              <button type="button" class="btn-chip" data-rcmd="night mode">Night Mode</button>
              <button type="button" class="btn-chip" data-rcmd="all off">All OFF</button>
            </div>
            <div id="room-zones" class="hero-stats">
              <div class="stat-cell" data-zone="main"><span class="stat-k">RELAY 1 · MAIN</span><span class="stat-v">OFF</span></div>
              <div class="stat-cell" data-zone="desk"><span class="stat-k">RELAY 2 · DESK</span><span class="stat-v">OFF</span></div>
              <div class="stat-cell" data-zone="ambient"><span class="stat-k">RELAY 3 · NIGHT</span><span class="stat-v">OFF</span></div>
            </div>
            <p id="voice-fb" class="badge-mono badge-amber">Ready — no commercial hub required.</p>
          </div>
          <pre class="code-view"><code><span class="code-line">// MCU Relay Firmware Pseudo-Code (Zero-Hub Serial Control)</span><span class="code-line">void onSerialCmd(String cmd) {</span><span class="code-line">  if (cmd == "RELAY1:ON")  digitalWrite(PIN_MAIN, ACTIVE);</span><span class="code-line">  if (cmd == "RELAY2:ON")  digitalWrite(PIN_DESK, ACTIVE);</span><span class="code-line">  if (cmd == "NIGHT:MODE") { setRelay(1, LOW); setRelay(3, HIGH); }</span><span class="code-line">  if (cmd == "ALL:OFF")    disableAllRelaysSafely();</span><span class="code-line">}</span></code></pre>
        </div>
      `;
      container.appendChild(panel);

      const state = { main: false, desk: false, ambient: false };
      const updateZones = (msg) => {
        for (const z of ['main', 'desk', 'ambient']) {
          const cell = panel.querySelector(`[data-zone="${z}"]`);
          const val = cell.querySelector('.stat-v');
          val.textContent = state[z] ? 'ON (230V)' : 'OFF';
          cell.style.setProperty('border-color', state[z] ? 'var(--accent-hw)' : 'var(--border-hairline)');
        }
        panel.querySelector('#voice-fb').textContent = msg;
      };

      const applyVoiceCmd = (raw) => {
        const c = String(raw || '').toLowerCase();
        let matched = false;
        if (c.includes('all off')) { state.main = state.desk = state.ambient = false; matched = true; }
        else if (c.includes('all on')) { state.main = state.desk = state.ambient = true; matched = true; }
        else if (c.includes('night')) { state.main = false; state.desk = false; state.ambient = true; matched = true; }
        if (c.includes('main')) { state.main = c.includes('off') ? false : c.includes('on') ? true : !state.main; matched = true; }
        if (c.includes('desk')) { state.desk = c.includes('off') ? false : c.includes('on') ? true : !state.desk; matched = true; }
        if (c.includes('ambient')) { state.ambient = c.includes('off') ? false : c.includes('on') ? true : !state.ambient; matched = true; }

        if (!matched) {
          updateZones(`Ignored unrecognized command "${raw}" (safe relay guard).`);
          return;
        }
        updateZones(`Amber path active -> Voice -> Intent -> MCU GPIO -> Relay [${raw}]`);
        logKernel('hw', `voice-room executed "${raw}"`, 'warn');
        // Pulse amber trace across blueprint nodes
        panel.closest('.mount-slot')?.querySelectorAll('.bp-edge').forEach((e) => e.classList.add('is-lit'));
        setTimeout(() => {
          panel.closest('.mount-slot')?.querySelectorAll('.bp-edge').forEach((e) => e.classList.remove('is-lit'));
        }, 900);
      };

      const inp = panel.querySelector('#voice-cmd-inp');
      panel.querySelector('#voice-send-btn').addEventListener('click', () => applyVoiceCmd(inp.value));
      for (const b of panel.querySelectorAll('[data-rcmd]')) {
        b.addEventListener('click', () => {
          inp.value = b.getAttribute('data-rcmd');
          applyVoiceCmd(inp.value);
        });
      }
      if (SpeechRec) {
        panel.querySelector('#voice-mic-btn').addEventListener('click', () => {
          const rec = new SpeechRec();
          rec.lang = 'en-IN';
          rec.onresult = (ev) => {
            const transcript = ev.results?.[0]?.[0]?.transcript || '';
            inp.value = transcript;
            applyVoiceCmd(transcript);
          };
          rec.onerror = () => updateZones('Speech mic blocked/error — use typed input.');
          rec.start();
        });
      }
    }

    if (proj.specialLab === 'linux-pipeline') {
      const panel = document.createElement('div');
      panel.className = 'panel';
      panel.innerHTML = `
        <h3 class="panel-title">LIVE POSIX PIPELINE (grep | sort | uniq -c) &amp; CRONTAB EXPLAINER</h3>
        <div class="lab-grid-2">
          <div>
            <label for="pipe-src" class="mono-label">Input Lines</label>
            <textarea id="pipe-src" class="input-mono w-full" rows="5">WARN disk_io latency
INFO boot ok
WARN auth retry
ERROR eth0 drop
WARN auth retry
WARN disk_io latency
WARN auth retry</textarea>
            <div class="hero-actions mt-2">
              <label for="pipe-pat" class="sr-only">grep pattern</label>
              <input id="pipe-pat" type="text" class="input-mono" value="WARN" placeholder="grep pattern">
              <button type="button" id="pipe-run-btn" class="btn btn-sm btn-primary">Run Pipeline</button>
            </div>
            <pre id="pipe-out" class="code-view"></pre>
          </div>
          <div>
            <label for="cron-expr" class="mono-label">5-Field Cron Expression</label>
            <div class="hero-actions mt-2">
              <input id="cron-expr" type="text" class="input-mono" value="*/15 9-17 * * 1-5" placeholder="m h dom mon dow">
              <button type="button" id="cron-run-btn" class="btn btn-sm">Explain + Next 5</button>
            </div>
            <p id="cron-summary" class="mono-label"></p>
            <ol id="cron-runs" class="klog-list"></ol>
          </div>
        </div>
      `;
      container.appendChild(panel);

      const runPipe = () => {
        const lines = panel.querySelector('#pipe-src').value.split(/\r?\n/).filter(Boolean);
        const pat = panel.querySelector('#pipe-pat').value;
        const grepped = pat ? lines.filter((l) => l.includes(pat)) : [...lines];
        const sorted = [...grepped].sort((a, b) => a.localeCompare(b));
        const counts = new Map();
        for (const l of sorted) counts.set(l, (counts.get(l) || 0) + 1);
        const uniq = [...counts.entries()].map(([line, c]) => `${String(c).padStart(4, ' ')} ${line}`);
        panel.querySelector('#pipe-out').textContent =
          `[1. grep "${pat}"] (${grepped.length} lines)\n` +
          grepped.join('\n') +
          `\n\n[2. sort | uniq -c]\n` +
          uniq.join('\n');
        logKernel('linux', `pipeline grep "${pat}" | sort | uniq -c -> ${uniq.length} buckets`, 'info');
      };

      const runCron = () => {
        const expr = panel.querySelector('#cron-expr').value;
        const res = explainAndNextCronRuns(expr, new Date(), 5);
        const sumEl = panel.querySelector('#cron-summary');
        const listEl = panel.querySelector('#cron-runs');
        listEl.textContent = '';
        if (res.error) {
          sumEl.textContent = `ERROR: ${res.error}`;
          return;
        }
        sumEl.textContent = res.summary;
        res.runs.forEach((d, idx) => {
          const li = document.createElement('li');
          li.className = 'klog-item';
          li.textContent = `#${idx + 1}  ${d.toLocaleString()}`;
          listEl.appendChild(li);
        });
      };

      panel.querySelector('#pipe-run-btn').addEventListener('click', runPipe);
      panel.querySelector('#cron-run-btn').addEventListener('click', runCron);
      runPipe();
      runCron();
    }
  };

  const renderProject = () => {
    const proj = PROJECTS[activeProjectIdx];
    stage.textContent = '';

    // 1. Header with status badge, repo buttons + copy-link, and controls
    const header = document.createElement('div');
    header.className = 'bp-header';

    const info = document.createElement('div');
    const title = document.createElement('h3');
    title.style.margin = '0 0 6px';
    title.textContent = proj.title;

    const metaRow = document.createElement('div');
    metaRow.className = 'bp-repos';

    const statusBadge = document.createElement('span');
    statusBadge.className = `badge-mono ${proj.statusBadge.includes('hardware') ? 'badge-amber' : 'badge-emerald'}`;
    statusBadge.textContent = proj.statusBadge;
    metaRow.appendChild(statusBadge);

    const dwgBadge = document.createElement('span');
    dwgBadge.className = 'badge-mono';
    dwgBadge.textContent = `${proj.dwgNo} · PID ${proj.pid}`;
    metaRow.appendChild(dwgBadge);

    const summary = document.createElement('p');
    summary.className = 'hero-bio';
    summary.style.margin = '8px 0';
    summary.textContent = proj.summary;

    const stackLine = document.createElement('div');
    stackLine.className = 'bp-repos';
    for (const s of proj.stack) {
      const tag = document.createElement('span');
      tag.className = 'badge-mono badge-cyan';
      tag.textContent = s;
      stackLine.appendChild(tag);
    }

    const detailsNote = document.createElement('p');
    detailsNote.className = 'brand-meta';
    detailsNote.style.margin = '8px 0 0';
    detailsNote.style.fontFamily = 'var(--font-mono)';
    detailsNote.style.fontSize = '0.76rem';
    const extraParts = [];
    if (proj.myRole) extraParts.push(`Role: ${proj.myRole}`);
    if (proj.teammates) extraParts.push(`Team: ${proj.teammates}`);
    detailsNote.textContent = extraParts.length
      ? extraParts.join(' · ')
      : 'Role / demo links: details coming soon (editable in data.js)';

    info.append(title, metaRow, summary, stackLine, detailsNote);

    const controls = document.createElement('div');
    controls.className = 'bp-repos';

    for (const r of proj.repos) {
      const a = document.createElement('a');
      a.href = r.url;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.className = 'btn btn-sm';
      a.append(createGithubSVG(), document.createTextNode(`${r.label} [${r.role}]`));

      const copyBtn = document.createElement('button');
      copyBtn.type = 'button';
      copyBtn.className = 'btn-chip';
      copyBtn.textContent = 'Copy URL';
      copyBtn.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(r.url);
          copyBtn.textContent = 'Copied!';
          logKernel('clip', `copied repo URL ${r.url}`, 'ok');
          setTimeout(() => { copyBtn.textContent = 'Copy URL'; }, 1400);
        } catch {
          copyBtn.textContent = r.url;
        }
      });
      controls.append(a, copyBtn);
    }

    const traceBtn = document.createElement('button');
    traceBtn.type = 'button';
    traceBtn.className = 'btn btn-sm btn-primary';
    traceBtn.textContent = 'Trace Request';

    const failBtn = document.createElement('button');
    failBtn.type = 'button';
    failBtn.className = `btn btn-sm ${failureInjected ? 'btn-danger' : 'btn-hw'}`;
    failBtn.setAttribute('aria-pressed', String(failureInjected));
    failBtn.textContent = failureInjected ? 'Restore Node' : 'Inject Failure';

    const resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.className = 'btn btn-sm';
    resetBtn.textContent = 'Reset Layout';
    resetBtn.addEventListener('click', () => resetLayout(proj));

    controls.append(traceBtn, failBtn, resetBtn);
    header.append(info, controls);
    stage.appendChild(header);

    // Failure alert banner
    const failBanner = document.createElement('div');
    failBanner.className = 'badge-mono badge-danger';
    failBanner.hidden = !failureInjected;
    failBanner.textContent = `FAULT INJECTED: ${proj.failureMessage}`;
    stage.appendChild(failBanner);

    // 2. Interactive SVG Blueprint Canvas
    const wrap = document.createElement('div');
    wrap.className = 'bp-canvas-wrap';

    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', '0 0 920 310');
    svg.setAttribute('class', 'bp-svg');
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', `${proj.title} architecture diagram`);

    const defs = document.createElementNS(SVG_NS, 'defs');
    const marker = document.createElementNS(SVG_NS, 'marker');
    marker.setAttribute('id', 'bp-arrow');
    marker.setAttribute('viewBox', '0 0 10 10');
    marker.setAttribute('refX', '9');
    marker.setAttribute('refY', '5');
    marker.setAttribute('markerWidth', '6');
    marker.setAttribute('markerHeight', '6');
    marker.setAttribute('orient', 'auto-start-reverse');
    const mPath = document.createElementNS(SVG_NS, 'path');
    mPath.setAttribute('d', 'M 0 1 L 10 5 L 0 9 z');
    mPath.setAttribute('fill', '#64748B');
    marker.appendChild(mPath);
    defs.appendChild(marker);
    svg.appendChild(defs);

    const edgeLayer = document.createElementNS(SVG_NS, 'g');
    const packetLayer = document.createElementNS(SVG_NS, 'g');
    const nodeLayer = document.createElementNS(SVG_NS, 'g');
    svg.append(edgeLayer, packetLayer, nodeLayer);

    const coordsEl = document.createElement('div');
    coordsEl.className = 'bp-coords';
    coordsEl.textContent = 'X: 000  Y: 000';
    wrap.append(svg, coordsEl);
    stage.appendChild(wrap);

    svg.addEventListener('pointermove', (e) => {
      const rect = svg.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const sx = Math.round(((e.clientX - rect.left) / rect.width) * 920);
      const sy = Math.round(((e.clientY - rect.top) / rect.height) * 310);
      coordsEl.textContent = `X: ${String(sx).padStart(3, '0')}  Y: ${String(sy).padStart(3, '0')}`;
    });

    const packetDots = [];

    const drawGraph = () => {
      edgeLayer.textContent = '';
      packetLayer.textContent = '';
      nodeLayer.textContent = '';
      packetDots.length = 0;

      const nodeW = 168;
      const nodeH = 54;

      // Draw Edges
      for (const edge of proj.edges) {
        const fromNode = proj.nodes.find((n) => n.id === edge.from);
        const toNode = proj.nodes.find((n) => n.id === edge.to);
        if (!fromNode || !toNode) continue;
        const p1 = getPos(proj, fromNode);
        const p2 = getPos(proj, toNode);
        const x1 = p1.x + nodeW / 2;
        const y1 = p1.y + nodeH / 2;
        const x2 = p2.x + nodeW / 2;
        const y2 = p2.y + nodeH / 2;

        const path = document.createElementNS(SVG_NS, 'path');
        const mx = (x1 + x2) / 2;
        path.setAttribute('d', `M ${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`);
        const isLit =
          (failureInjected && edge.fallback) ||
          (activeTraceNodeId && (edge.from === activeTraceNodeId || edge.to === activeTraceNodeId));
        path.setAttribute('class', `bp-edge${edge.fallback ? ' is-fallback' : ''}${isLit ? ' is-lit' : ''}`);
        path.setAttribute('marker-end', 'url(#bp-arrow)');
        edgeLayer.appendChild(path);

        const lbl = document.createElementNS(SVG_NS, 'text');
        lbl.setAttribute('x', String(mx));
        lbl.setAttribute('y', String((y1 + y2) / 2 - 6));
        lbl.setAttribute('text-anchor', 'middle');
        lbl.setAttribute('fill', '#94A3B8');
        lbl.setAttribute('font-family', 'JetBrains Mono, monospace');
        lbl.setAttribute('font-size', '10');
        lbl.textContent = edge.label;
        edgeLayer.appendChild(lbl);

        // Data packet dot
        const brokenEdge =
          failureInjected &&
          (edge.from === proj.failureTargetNodeId || edge.to === proj.failureTargetNodeId) &&
          !edge.fallback;
        if (!brokenEdge) {
          const dot = document.createElementNS(SVG_NS, 'circle');
          dot.setAttribute('r', '3.5');
          dot.setAttribute('fill', edge.fallback ? '#F59E0B' : '#38BDF8');
          packetLayer.appendChild(dot);
          packetDots.push({ dot, path, offset: packetDots.length * 0.19 });
        }
      }

      // Draw Draggable Nodes
      for (const node of proj.nodes) {
        const pos = getPos(proj, node);
        const g = document.createElementNS(SVG_NS, 'g');
        const isFailed = failureInjected && node.id === proj.failureTargetNodeId;
        const isActive = activeTraceNodeId === node.id;
        g.setAttribute('class', `bp-node${isFailed ? ' is-failed' : ''}${isActive ? ' is-active' : ''}`);
        g.setAttribute('transform', `translate(${pos.x}, ${pos.y})`);
        g.setAttribute('tabindex', '0');
        g.setAttribute('role', 'button');
        g.setAttribute('aria-label', `Inspect ${node.label}`);

        const rect = document.createElementNS(SVG_NS, 'rect');
        rect.setAttribute('width', String(nodeW));
        rect.setAttribute('height', String(nodeH));
        rect.setAttribute('rx', '4');

        const t1 = document.createElementNS(SVG_NS, 'text');
        t1.setAttribute('x', '10');
        t1.setAttribute('y', '22');
        t1.setAttribute('fill', 'currentColor');
        t1.setAttribute('font-family', 'JetBrains Mono, monospace');
        t1.setAttribute('font-size', '11');
        t1.setAttribute('font-weight', '700');
        t1.textContent = node.label.slice(0, 24);

        const t2 = document.createElementNS(SVG_NS, 'text');
        t2.setAttribute('x', '10');
        t2.setAttribute('y', '39');
        t2.setAttribute('fill', '#94A3B8');
        t2.setAttribute('font-family', 'JetBrains Mono, monospace');
        t2.setAttribute('font-size', '9.5');
        t2.textContent = (isFailed ? 'FAULTED' : node.sub).slice(0, 26);

        g.append(rect, t1, t2);
        nodeLayer.appendChild(g);

        // Pointer drag + click-to-inspect
        let dragging = false;
        let moved = false;
        let startX = 0;
        let startY = 0;
        let origPos = pos;

        g.addEventListener('pointerdown', (e) => {
          dragging = true;
          moved = false;
          startX = e.clientX;
          startY = e.clientY;
          origPos = getPos(proj, node);
          g.setPointerCapture?.(e.pointerId);
        });
        g.addEventListener('pointermove', (e) => {
          if (!dragging) return;
          const rectBox = svg.getBoundingClientRect();
          const dx = ((e.clientX - startX) / (rectBox.width || 920)) * 920;
          const dy = ((e.clientY - startY) / (rectBox.height || 310)) * 310;
          if (Math.abs(dx) > 4 || Math.abs(dy) > 4) moved = true;
          setPos(proj, node, origPos.x + dx, origPos.y + dy);
          drawGraph();
        });
        g.addEventListener('pointerup', () => {
          if (!dragging) return;
          dragging = false;
          if (!moved) openNodeInspector(proj, node);
        });
        g.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openNodeInspector(proj, node);
          }
        });
      }
    };

    drawGraph();

    // Trace request button
    traceBtn.addEventListener('click', () => {
      if (tracingTimer) clearInterval(tracingTimer);
      let step = 0;
      const runStep = () => {
        if (step >= proj.nodes.length) {
          activeTraceNodeId = null;
          clearInterval(tracingTimer);
          tracingTimer = null;
          drawGraph();
          logKernel('trace', `${proj.id} request trace complete`, 'ok');
          return;
        }
        const n = proj.nodes[step++];
        activeTraceNodeId = n.id;
        drawGraph();
        logKernel('trace', `[${proj.id}] -> ${n.label}: ${n.purpose.slice(0, 72)}`, 'info');
      };
      runStep();
      tracingTimer = setInterval(runStep, 850);
    });

    // Failure injection toggle
    failBtn.addEventListener('click', () => {
      failureInjected = !failureInjected;
      failBanner.hidden = !failureInjected;
      failBtn.setAttribute('aria-pressed', String(failureInjected));
      failBtn.textContent = failureInjected ? 'Restore Node' : 'Inject Failure';
      failBtn.className = `btn btn-sm ${failureInjected ? 'btn-danger' : 'btn-hw'}`;
      drawGraph();
      logKernel(
        'fault',
        failureInjected ? `${proj.id} faulted "${proj.failureTargetNodeId}": ${proj.failureMessage}` : `${proj.id} node restored`,
        failureInjected ? 'err' : 'ok'
      );
    });

    // 3. Mobile vertical stepped flow
    const mobileFlow = document.createElement('div');
    mobileFlow.className = 'bp-mobile-flow';
    proj.nodes.forEach((n, idx) => {
      const stepBtn = document.createElement('button');
      stepBtn.type = 'button';
      stepBtn.className = 'panel';
      stepBtn.style.textAlign = 'left';
      stepBtn.innerHTML = `<span class="badge-mono">${idx + 1}</span> <strong>${escapeHTML(n.label)}</strong><br><span class="brand-meta">${escapeHTML(n.sub)}</span>`;
      stepBtn.addEventListener('click', () => openNodeInspector(proj, n));
      mobileFlow.appendChild(stepBtn);
    });
    stage.appendChild(mobileFlow);

    // 4. Accessible text/table alternative
    const details = document.createElement('details');
    details.className = 'panel';
    const sum = document.createElement('summary');
    sum.className = 'mono-label';
    sum.style.cursor = 'pointer';
    sum.textContent = 'Accessible Architecture Table (Nodes & Data Flows)';
    const table = document.createElement('table');
    table.className = 'data-table';
    table.style.marginTop = '10px';
    table.innerHTML = `
      <thead><tr><th>Node</th><th>Role / Stack</th><th>Purpose</th><th>Inspect</th></tr></thead>
      <tbody></tbody>
    `;
    const tbody = table.querySelector('tbody');
    proj.nodes.forEach((n) => {
      const tr = document.createElement('tr');
      tr.innerHTML = `<td>${escapeHTML(n.label)}</td><td>${escapeHTML(n.sub)}</td><td>${escapeHTML(n.purpose)}</td><td></td>`;
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn-chip';
      b.textContent = 'Inspect';
      b.addEventListener('click', () => openNodeInspector(proj, n));
      tr.lastElementChild.appendChild(b);
      tbody.appendChild(tr);
    });
    details.append(sum, table);
    stage.appendChild(details);

    // 5. Special Interactive Lab (Nyay Setu / Voice Room / Linux Pipeline)
    renderSpecialLab(proj, stage);

    // Packet animation loop (pauses when offscreen, tab hidden, or reduced motion)
    if (rafId) cancelAnimationFrame(rafId);
    const animatePackets = () => {
      if (isVisible && !document.hidden && !prefersReducedMotion()) {
        packetPhase = (packetPhase + 0.008) % 1;
        for (const item of packetDots) {
          const len = item.path.getTotalLength();
          if (len > 0) {
            const pt = item.path.getPointAtLength(((packetPhase + item.offset) % 1) * len);
            item.dot.setAttribute('cx', pt.x.toFixed(1));
            item.dot.setAttribute('cy', pt.y.toFixed(1));
          }
        }
      }
      rafId = requestAnimationFrame(animatePackets);
    };
    rafId = requestAnimationFrame(animatePackets);
  };

  // Pause rAF loop when blueprint section is offscreen
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      isVisible = Boolean(entries[0]?.isIntersecting);
    });
    io.observe(mount);
  }

  window.addEventListener('jeet:select-blueprint', (e) => {
    const idx = PROJECTS.findIndex((p) => p.id === e.detail?.projId);
    if (idx >= 0) {
      activeProjectIdx = idx;
      buildTabs();
      renderProject();
    }
  });

  buildTabs();
  renderProject();
}
