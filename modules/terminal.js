// ============================================================================
// terminal.js — JeetOS Virtual Filesystem Shell (jsh)
// Supports tokenizer with quoting, | pipes, > / >> redirection, tab complete,
// command history, Ctrl+L / Ctrl+C, man pages, did-you-mean, and Konami code.
// Zero eval/new Function; all output rendered via textContent.
// ============================================================================

import {
  CONFIG,
  PROJECTS,
  SKILLS,
  CREDENTIALS,
  JOURNEY_COMMITS,
  DSA_TOPICS,
  MAN_PAGES,
  FORTUNES,
  buildInitialVFS,
} from '../data.js';
import { logKernel } from './kernel-log.js';
import { playClick } from './theme.js';

const HISTORY_KEY = 'jeet_os_cli_history';

// Tokenize a shell command line into pipeline stages + optional output redirect.
export function tokenizeCommandLine(input) {
  const tokens = [];
  let current = '';
  let quote = null;
  let escaped = false;
  let hasToken = false;

  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    if (escaped) {
      current += ch;
      escaped = false;
      hasToken = true;
      continue;
    }
    if (ch === '\\' && quote !== "'") {
      escaped = true;
      hasToken = true;
      continue;
    }
    if (quote) {
      if (ch === quote) {
        quote = null;
      } else {
        current += ch;
      }
      hasToken = true;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      hasToken = true;
      continue;
    }
    if (ch === '|') {
      if (hasToken) {
        tokens.push({ type: 'word', value: current });
        current = '';
        hasToken = false;
      }
      tokens.push({ type: 'pipe' });
      continue;
    }
    if (ch === '>') {
      if (hasToken) {
        tokens.push({ type: 'word', value: current });
        current = '';
        hasToken = false;
      }
      if (input[i + 1] === '>') {
        tokens.push({ type: 'append' });
        i++;
      } else {
        tokens.push({ type: 'redirect' });
      }
      continue;
    }
    if (/\s/.test(ch)) {
      if (hasToken) {
        tokens.push({ type: 'word', value: current });
        current = '';
        hasToken = false;
      }
      continue;
    }
    current += ch;
    hasToken = true;
  }
  if (quote) {
    return { error: `Unterminated quote (${quote})` };
  }
  if (hasToken) {
    tokens.push({ type: 'word', value: current });
  }

  // Split into pipeline stages and optional redirection
  const stages = [[]];
  let redirect = null;
  for (let i = 0; i < tokens.length; i++) {
    const tok = tokens[i];
    if (tok.type === 'pipe') {
      if (stages[stages.length - 1].length === 0) {
        return { error: 'Syntax error near unexpected token "|"' };
      }
      stages.push([]);
    } else if (tok.type === 'redirect' || tok.type === 'append') {
      const next = tokens[i + 1];
      if (!next || next.type !== 'word') {
        return { error: 'Syntax error: expected target file after redirection' };
      }
      redirect = { mode: tok.type, target: next.value };
      i++;
    } else {
      stages[stages.length - 1].push(tok.value);
    }
  }
  if (stages[stages.length - 1].length === 0 && stages.length > 1) {
    return { error: 'Syntax error: trailing pipe "|"' };
  }
  return { stages, redirect };
}

function levenshtein(a, b) {
  const m = a.length;
  const n = b.length;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)
      );
    }
  }
  return dp[m][n];
}

export function createShellRuntime(osActions = {}) {
  const vfs = buildInitialVFS();
  vfs.tmp = {};
  let cwd = '/';
  const history = [];
  let fortuneIdx = 0;

  const normalizePath = (raw = '') => {
    if (!raw || raw === '~') return '/';
    const base = raw.startsWith('/') ? [] : cwd.split('/').filter(Boolean);
    for (const seg of raw.split('/')) {
      if (!seg || seg === '.') continue;
      if (seg === '..') base.pop();
      else base.push(seg);
    }
    return '/' + base.join('/');
  };

  const getNode = (absPath) => {
    if (absPath === '/') return vfs;
    const parts = absPath.split('/').filter(Boolean);
    let cur = vfs;
    for (const p of parts) {
      if (cur && typeof cur === 'object' && Object.prototype.hasOwnProperty.call(cur, p)) {
        cur = cur[p];
      } else {
        return undefined;
      }
    }
    return cur;
  };

  const writeFile = (rawPath, content, append = false) => {
    const abs = normalizePath(rawPath);
    const parts = abs.split('/').filter(Boolean);
    if (parts.length === 0) return 'Cannot overwrite root directory /';
    const fileName = parts.pop();
    let dir = vfs;
    for (const p of parts) {
      if (!dir[p]) dir[p] = {};
      if (typeof dir[p] !== 'object') return `Not a directory: ${p}`;
      dir = dir[p];
    }
    if (typeof dir[fileName] === 'object') return `Is a directory: ${abs}`;
    dir[fileName] = append ? String(dir[fileName] || '') + content : content;
    return null;
  };

  const readPathText = (rawPath) => {
    const abs = normalizePath(rawPath);
    const node = getNode(abs);
    if (node === undefined) return { error: `cat: ${rawPath}: No such file or directory` };
    if (typeof node === 'string') return { text: node };
    // Directory: concatenate contained files (enables `cat skills | grep C++ | wc -l`)
    const files = Object.keys(node)
      .sort()
      .filter((k) => typeof node[k] === 'string')
      .map((k) => node[k]);
    return { text: files.join('') };
  };

  const COMMAND_LIST = [
    ...Object.keys(MAN_PAGES),
    'sudo',
    'ls',
    'cat',
    'grep',
    'wc',
    'head',
    'tail',
    'sort',
    'uniq',
    'echo',
    'man',
    'tree',
    'cd',
    'pwd',
  ];
  const UNIQUE_CMDS = [...new Set(COMMAND_LIST)].sort();

  const runStage = (args, stdin) => {
    const cmd = args[0];
    const rest = args.slice(1);
    const email = CONFIG.getEmail();

    switch (cmd) {
      case 'help':
        return {
          out: [
            'JeetOS Shell (jsh) — Commands:',
            '  Files:   ls [path], cd <dir>, pwd, cat <path>, tree [path]',
            '  Pipes:   grep [-i|-n|-c] <pat>, head [-n N], tail [-n N], sort [-r|-n], uniq [-c], wc [-l|-w|-c], echo',
            '  Info:    whoami, projects, sih, dsa, skills, credentials, repos, contact, neofetch, git log --oneline',
            '  System:  theme [dark|paper|contrast], lang [en|gu|hi], sound [on|off], open <target>, resume, man <cmd>, history, uptime, date, clear, reboot, fortune',
            '  Try:     cat skills | grep C++ | wc -l',
            '           echo "review note" > /tmp/note.txt && cat /tmp/note.txt (use ; or sequential commands)',
          ].join('\n'),
        };

      case 'pwd':
        return { out: cwd };

      case 'cd': {
        const target = normalizePath(rest[0] || '/');
        const node = getNode(target);
        if (node === undefined) return { err: `cd: ${rest[0]}: No such directory` };
        if (typeof node === 'string') return { err: `cd: ${rest[0]}: Not a directory` };
        cwd = target;
        return { out: '' };
      }

      case 'ls': {
        const flags = new Set(rest.filter((a) => a.startsWith('-')).join('').replace(/-/g, '').split(''));
        const targetArg = rest.find((a) => !a.startsWith('-')) || '.';
        const target = targetArg === '.' ? cwd : normalizePath(targetArg);
        const node = getNode(target);
        if (node === undefined) return { err: `ls: cannot access '${targetArg}': No such file or directory` };
        if (typeof node === 'string') return { out: target };
        const names = Object.keys(node).sort();
        if (flags.has('l')) {
          return {
            out: names
              .map((n) => {
                const isDir = typeof node[n] === 'object';
                const size = isDir ? 4096 : node[n].length;
                return `${isDir ? 'drwxr-xr-x' : '-rw-r--r--'}  jeet  ${String(size).padStart(5, ' ')}  ${n}${isDir ? '/' : ''}`;
              })
              .join('\n'),
          };
        }
        return {
          out: names.map((n) => (typeof node[n] === 'object' ? `${n}/` : n)).join('  '),
        };
      }

      case 'tree': {
        const targetArg = rest[0] || '.';
        const target = targetArg === '.' ? cwd : normalizePath(targetArg);
        const node = getNode(target);
        if (!node || typeof node === 'string') return { err: `tree: ${targetArg}: Not a directory` };
        const lines = [target];
        const walk = (dir, prefix) => {
          const keys = Object.keys(dir).sort();
          keys.forEach((k, idx) => {
            const last = idx === keys.length - 1;
            const isDir = typeof dir[k] === 'object';
            lines.push(`${prefix}${last ? '└── ' : '├── '}${k}${isDir ? '/' : ''}`);
            if (isDir) walk(dir[k], prefix + (last ? '    ' : '│   '));
          });
        };
        walk(node, '');
        return { out: lines.join('\n') };
      }

      case 'cat': {
        if (rest.length === 0) return { out: stdin };
        let combined = '';
        for (const f of rest) {
          const res = readPathText(f);
          if (res.error) return { err: res.error };
          combined += res.text;
        }
        return { out: combined.replace(/\n$/, '') };
      }

      case 'echo':
        return { out: rest.join(' ') };

      case 'grep': {
        const flags = new Set();
        const positional = [];
        for (const a of rest) {
          if (a.startsWith('-') && a.length > 1) {
            a.slice(1).split('').forEach((c) => flags.add(c));
          } else {
            positional.push(a);
          }
        }
        const pattern = positional[0];
        if (!pattern) return { err: 'grep: missing pattern' };
        let text = stdin;
        if (positional[1]) {
          const res = readPathText(positional[1]);
          if (res.error) return { err: res.error };
          text = res.text;
        }
        const lines = text.split(/\r?\n/);
        if (lines.length && lines[lines.length - 1] === '') lines.pop();
        const needle = flags.has('i') ? pattern.toLowerCase() : pattern;
        const matched = [];
        lines.forEach((line, idx) => {
          const hay = flags.has('i') ? line.toLowerCase() : line;
          const hit = hay.includes(needle);
          if (flags.has('v') ? !hit : hit) {
            matched.push(flags.has('n') ? `${idx + 1}:${line}` : line);
          }
        });
        if (flags.has('c')) return { out: String(matched.length) };
        return { out: matched.join('\n') };
      }

      case 'head':
      case 'tail': {
        let count = 10;
        const files = [];
        for (let i = 0; i < rest.length; i++) {
          if (rest[i] === '-n' && rest[i + 1]) {
            count = Math.max(0, parseInt(rest[++i], 10) || 10);
          } else if (/^-\d+$/.test(rest[i])) {
            count = Math.max(0, parseInt(rest[i].slice(1), 10));
          } else {
            files.push(rest[i]);
          }
        }
        let text = stdin;
        if (files[0]) {
          const res = readPathText(files[0]);
          if (res.error) return { err: res.error };
          text = res.text;
        }
        const lines = text.split(/\r?\n/);
        if (lines.length && lines[lines.length - 1] === '') lines.pop();
        const sliced = cmd === 'head' ? lines.slice(0, count) : lines.slice(-count);
        return { out: sliced.join('\n') };
      }

      case 'sort': {
        const flags = new Set(rest.filter((a) => a.startsWith('-')).join('').replace(/-/g, '').split(''));
        const file = rest.find((a) => !a.startsWith('-'));
        let text = stdin;
        if (file) {
          const res = readPathText(file);
          if (res.error) return { err: res.error };
          text = res.text;
        }
        const lines = text.split(/\r?\n/).filter((l, i, arr) => !(i === arr.length - 1 && l === ''));
        lines.sort((a, b) => (flags.has('n') ? parseFloat(a) - parseFloat(b) : a.localeCompare(b)));
        if (flags.has('r')) lines.reverse();
        return { out: lines.join('\n') };
      }

      case 'uniq': {
        const countMode = rest.includes('-c');
        const file = rest.find((a) => !a.startsWith('-'));
        let text = stdin;
        if (file) {
          const res = readPathText(file);
          if (res.error) return { err: res.error };
          text = res.text;
        }
        const lines = text.split(/\r?\n/).filter((l, i, arr) => !(i === arr.length - 1 && l === ''));
        const out = [];
        for (const line of lines) {
          if (out.length && out[out.length - 1].line === line) {
            out[out.length - 1].count++;
          } else {
            out.push({ line, count: 1 });
          }
        }
        return {
          out: out
            .map((e) => (countMode ? `${String(e.count).padStart(4, ' ')} ${e.line}` : e.line))
            .join('\n'),
        };
      }

      case 'wc': {
        const flags = new Set(rest.filter((a) => a.startsWith('-')).join('').replace(/-/g, '').split(''));
        const file = rest.find((a) => !a.startsWith('-'));
        let text = stdin;
        if (file) {
          const res = readPathText(file);
          if (res.error) return { err: res.error };
          text = res.text;
        }
        const trimmed = text.replace(/\n$/, '');
        const lineCount = trimmed === '' ? 0 : trimmed.split(/\r?\n/).length;
        const wordCount = trimmed.trim() === '' ? 0 : trimmed.trim().split(/\s+/).length;
        const byteCount = text.length;
        if (flags.has('l')) return { out: String(lineCount) };
        if (flags.has('w')) return { out: String(wordCount) };
        if (flags.has('c')) return { out: String(byteCount) };
        return { out: `${lineCount}  ${wordCount}  ${byteCount}` };
      }

      case 'man': {
        const topic = rest[0];
        if (!topic) return { err: 'What manual page do you want? Try: man grep' };
        return MAN_PAGES[topic] ? { out: MAN_PAGES[topic] } : { err: `No manual entry for ${topic}` };
      }

      case 'whoami':
        return { out: `${CONFIG.name} — ${CONFIG.tagline} (${CONFIG.education})` };

      case 'projects':
        return {
          out: PROJECTS.map((p) => `[PID ${p.pid}] ${p.title} (${p.statusBadge})`).join('\n'),
        };

      case 'sih':
        return {
          out: PROJECTS.filter((p) => p.statusBadge.includes('SIH'))
            .map(
              (p) =>
                `${p.title}\n  ${p.summary}\n  Repos: ${
                  p.repos.length ? p.repos.map((r) => r.url).join(' | ') : 'none linked'
                }`
            )
            .join('\n\n'),
        };

      case 'dsa':
        osActions.jumpToSection?.('sec-dsalab');
        return {
          out:
            'C++ DSA Lab Paradigms:\n' +
            DSA_TOPICS.map((d) => `  - ${d.label}: ${d.title} [${d.timeComplexity}]`).join('\n'),
        };

      case 'skills':
        return {
          out: SKILLS.map(
            (g) => `[${g.category}]\n` + g.items.map((i) => `  ${i.name} (${i.level}) — ${i.context}`).join('\n')
          ).join('\n\n'),
        };

      case 'credentials':
        return {
          out: CREDENTIALS.map((c) =>
            c.status === 'filled'
              ? `${c.slotCode} | ${c.type.toUpperCase()} | ${c.title} [${c.skills.join(', ')}]`
              : `${c.slotCode} | EMPTY | Awaiting Credential`
          ).join('\n'),
        };

      case 'repos': {
        const lines = [];
        for (const p of PROJECTS) {
          for (const r of p.repos) lines.push(`[${r.role}] ${p.title} -> ${r.url}`);
        }
        return { out: lines.join('\n') };
      }

      case 'contact':
        return {
          out: `Email:    ${email}\nGitHub:   ${CONFIG.github}\nLinkedIn: ${CONFIG.linkedin}`,
        };

      case 'theme': {
        const mode = rest[0];
        if (!mode) return { out: `Active theme options: dark | paper | contrast. Usage: theme paper` };
        if (!['dark', 'paper', 'contrast'].includes(mode)) return { err: `Unknown theme "${mode}". Use dark, paper, or contrast.` };
        osActions.setTheme?.(mode);
        return { out: `Theme set to ${mode}` };
      }

      case 'lang': {
        const code = rest[0];
        if (!code) return { out: `Usage: lang en | gu | hi` };
        if (!['en', 'gu', 'hi'].includes(code)) return { err: `Unsupported locale "${code}". Use en, gu, or hi.` };
        osActions.setLang?.(code);
        return { out: `Locale switched to ${code}` };
      }

      case 'sound': {
        const val = rest[0];
        if (val !== 'on' && val !== 'off') return { out: `Usage: sound on | off` };
        osActions.setSound?.(val === 'on');
        return { out: `UI audio clicks ${val}` };
      }

      case 'neofetch':
        return {
          out: [
            '       _           _   ___  ____  ',
            '      | | ___  ___| |_/ _ \\/ ___| ',
            '   _  | |/ _ \\/ _ \\ __| | | \\___ \\ ',
            '  | |_| |  __/  __/ |_| |_| |___) |',
            '   \\___/ \\___|\\___|\\__|\\___/|____/ ',
            '',
            `  OS:       ${CONFIG.osName} ${CONFIG.kernelRelease}`,
            `  Host:     ${CONFIG.name} (${CONFIG.education})`,
            `  Shell:    jsh (POSIX pipe/VFS subset)`,
            `  Stack:    C++/STL · Linux/Bash · Python/FastAPI · WebRTC · 8085`,
            `  Langs:    ${CONFIG.languages.join(', ')}`,
            `  GitHub:   ${CONFIG.github}`,
          ].join('\n'),
        };

      case 'uptime': {
        const sec = Math.floor((Date.now() - (osActions.bootTimestamp || Date.now())) / 1000);
        return { out: `up ${Math.floor(sec / 60)} min ${sec % 60} sec, 1 user, load average: 0.14, 0.10, 0.08` };
      }

      case 'date':
        return { out: new Date().toString() };

      case 'history':
        return { out: history.map((h, i) => `${String(i + 1).padStart(3, ' ')}  ${h}`).join('\n') };

      case 'open': {
        const t = (rest[0] || '').toLowerCase();
        const map = {
          github: CONFIG.github,
          linkedin: CONFIG.linkedin,
          email: `mailto:${email}`,
          studystack: 'https://github.com/Jeetraval3/studystack-ai',
          jeevansetu: 'https://github.com/The-Forgery/jeevansetu-backend',
          sehatsetu: 'https://github.com/The-Forgery/SehatSetu-back-front',
          tests: './tests.html',
        };
        if (t === 'resume') {
          osActions.openResume?.();
          return { out: 'Opening Resume.sh drawer...' };
        }
        if (map[t]) {
          if (map[t].startsWith('mailto:')) window.location.href = map[t];
          else window.open(map[t], '_blank', 'noopener,noreferrer');
          return { out: `Opening ${map[t]}...` };
        }
        return { err: `Unknown target "${rest[0] || ''}". Try: github, linkedin, email, studystack, jeevansetu, sehatsetu, resume, tests` };
      }

      case 'resume':
        osActions.openResume?.();
        return { out: 'Launched Resume.sh drawer.' };

      case 'fortune': {
        const msg = FORTUNES[fortuneIdx % FORTUNES.length];
        fortuneIdx++;
        return { out: msg };
      }

      case 'sudo':
        if (rest.join(' ').toLowerCase() === 'hire jeet') {
          osActions.jumpToSection?.('sec-contact');
          logKernel('sudo', 'hire jeet -> unlocked direct connect options', 'ok');
          return {
            out: `[sudo] password for recruiter: ********\nAccess granted. Jumping to #sec-contact.\nDirect email: ${email} | GitHub: ${CONFIG.github} | LinkedIn: ${CONFIG.linkedin}`,
          };
        }
        return { err: `sudo: command not permitted (${rest.join(' ')})` };

      case 'git':
        if (rest[0] === 'log') {
          return {
            out: JOURNEY_COMMITS.map((c) => `${c.hash} (${c.branch}) ${c.title} [${c.date}]`).join('\n'),
          };
        }
        return { err: 'Try: git log --oneline' };

      case 'reboot':
        osActions.reboot?.();
        return { out: 'Rebooting JeetOS...' };

      case 'clear':
        return { clear: true, out: '' };

      default: {
        let best = null;
        let bestDist = Infinity;
        for (const candidate of UNIQUE_CMDS) {
          const d = levenshtein(cmd, candidate);
          if (d < bestDist) {
            bestDist = d;
            best = candidate;
          }
        }
        const hint = best && bestDist <= 3 ? ` Did you mean '${best}'?` : ` Type 'help' for commands.`;
        return { err: `jsh: ${cmd}: command not found.${hint}` };
      }
    }
  };

  const execute = (rawLine) => {
    const line = String(rawLine || '').trim();
    if (!line) return { out: '', err: null, clear: false };
    history.push(line);
    const parsed = tokenizeCommandLine(line);
    if (parsed.error) return { out: '', err: parsed.error };

    let pipeData = '';
    for (const stage of parsed.stages) {
      if (stage.length === 0) continue;
      const res = runStage(stage, pipeData);
      if (res.clear) return { out: '', err: null, clear: true };
      if (res.err) return { out: '', err: res.err };
      pipeData = res.out ? res.out + '\n' : '';
    }

    if (parsed.redirect) {
      const writeErr = writeFile(parsed.redirect.target, pipeData, parsed.redirect.mode === 'append');
      if (writeErr) return { out: '', err: writeErr };
      return { out: '', err: null };
    }
    return { out: pipeData.replace(/\n$/, ''), err: null };
  };

  const complete = (fragment) => {
    const parts = fragment.split(/\s+/);
    if (parts.length <= 1) {
      const prefix = parts[0] || '';
      return UNIQUE_CMDS.filter((c) => c.startsWith(prefix));
    }
    const last = parts[parts.length - 1];
    const slashIdx = last.lastIndexOf('/');
    const dirPart = slashIdx >= 0 ? last.slice(0, slashIdx + 1) : '';
    const namePrefix = slashIdx >= 0 ? last.slice(slashIdx + 1) : last;
    const dirAbs = dirPart ? normalizePath(dirPart) : cwd;
    const node = getNode(dirAbs);
    if (!node || typeof node !== 'object') return [];
    return Object.keys(node)
      .filter((k) => k.startsWith(namePrefix))
      .map((k) => dirPart + k + (typeof node[k] === 'object' ? '/' : ''));
  };

  return {
    execute,
    complete,
    getCwd: () => cwd,
    getHistory: () => [...history],
  };
}

function mountTerminalInstance(container, shell, { compact = false } = {}) {
  if (!container) return null;
  container.textContent = '';

  const output = document.createElement('div');
  output.className = 'term-output';
  output.setAttribute('role', 'log');
  output.setAttribute('aria-live', 'polite');

  const row = document.createElement('div');
  row.className = 'term-input-row';

  const promptEl = document.createElement('span');
  promptEl.className = 'term-prompt';
  const updatePrompt = () => {
    promptEl.textContent = `jeet@os:${shell.getCwd()}$`;
  };
  updatePrompt();

  const input = document.createElement('input');
  input.type = 'text';
  input.id = compact ? 'term-input-hero' : 'term-input-full';
  input.name = input.id;
  input.className = 'term-input';
  input.setAttribute('aria-label', compact ? 'Hero mini terminal command input' : 'Full VFS terminal command input');
  input.setAttribute('autocapitalize', 'off');
  input.setAttribute('autocomplete', 'off');
  input.setAttribute('spellcheck', 'false');
  input.placeholder = compact ? "Try 'help', 'ls', 'cat skills | grep C++ | wc -l'" : "Type 'help' or press Tab to autocomplete...";

  row.append(promptEl, input);

  // Touch-friendly soft-keyboard helper bar for mobile
  const quickBar = document.createElement('div');
  quickBar.className = 'tabs-bar';
  for (const snippet of ['help', 'ls', 'cat skills | grep C++ | wc -l', 'neofetch', 'git log --oneline']) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn-chip';
    btn.textContent = snippet;
    btn.addEventListener('click', () => runAndPrint(snippet));
    quickBar.appendChild(btn);
  }

  container.append(output, row, quickBar);

  const appendLine = (text, cls = '') => {
    if (text === '') return;
    const div = document.createElement('div');
    if (cls) div.className = cls;
    div.textContent = text;
    output.appendChild(div);
    output.scrollTop = output.scrollHeight;
  };

  appendLine(`JeetOS v4.2026 — Type 'help' or 'man ls'. Pipes (|), > redirection, and Tab completion enabled.`, 'term-line-ok');

  let histIdx = -1;

  const runAndPrint = (cmdText) => {
    const promptSnap = promptEl.textContent;
    appendLine(`${promptSnap} ${cmdText}`, 'term-line-cmd');
    const res = shell.execute(cmdText);
    updatePrompt();
    if (res.clear) {
      output.textContent = '';
    } else if (res.err) {
      appendLine(res.err, 'term-line-err');
      logKernel('cli', `${cmdText} -> error`, 'warn');
    } else if (res.out) {
      appendLine(res.out);
      logKernel('cli', cmdText, 'info');
    }
    histIdx = shell.getHistory().length;
  };

  input.addEventListener('keydown', (e) => {
    playClick(480, 0.01);
    if (e.key === 'Enter') {
      e.preventDefault();
      const val = input.value;
      input.value = '';
      if (val.trim()) runAndPrint(val);
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const matches = shell.complete(input.value);
      if (matches.length === 1) {
        const parts = input.value.split(/\s+/);
        parts[parts.length - 1] = matches[0];
        input.value = parts.join(' ');
      } else if (matches.length > 1) {
        appendLine(matches.join('  '), 'term-line-warn');
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      const h = shell.getHistory();
      if (h.length === 0) return;
      if (histIdx < 0 || histIdx > h.length) histIdx = h.length;
      histIdx = Math.max(0, histIdx - 1);
      input.value = h[histIdx] || '';
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      const h = shell.getHistory();
      histIdx = Math.min(h.length, histIdx + 1);
      input.value = histIdx < h.length ? h[histIdx] : '';
    } else if (e.ctrlKey && e.key.toLowerCase() === 'l') {
      e.preventDefault();
      output.textContent = '';
    } else if (e.ctrlKey && e.key.toLowerCase() === 'c') {
      e.preventDefault();
      appendLine(`${promptEl.textContent} ${input.value}^C`, 'term-line-warn');
      input.value = '';
    }
  });

  return { runAndPrint, appendLine, focus: () => input.focus() };
}

export function initTerminals(osActions) {
  const shell = createShellRuntime(osActions);
  const mini = mountTerminalInstance(document.getElementById('hero-terminal-mount'), shell, { compact: true });
  const fullEl = document.getElementById('full-terminal-mount');
  const full = mountTerminalInstance(fullEl, shell, { compact: false });

  const fsBtn = document.getElementById('term-fullscreen-btn');
  if (fsBtn && fullEl) {
    fsBtn.addEventListener('click', () => {
      const next = !fullEl.classList.contains('is-fullscreen');
      fullEl.classList.toggle('is-fullscreen', next);
      fsBtn.textContent = next ? 'Exit Fullscreen' : 'Toggle Fullscreen';
      if (next) full?.focus();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && fullEl.classList.contains('is-fullscreen')) {
        fullEl.classList.remove('is-fullscreen');
        fsBtn.textContent = 'Toggle Fullscreen';
      }
    });
  }

  window.addEventListener('jeet:run-cli', (e) => {
    const cmd = e.detail?.cmd;
    if (cmd) full?.runAndPrint(cmd);
  });

  // Hidden Konami Code listener
  const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
  let kPos = 0;
  document.addEventListener('keydown', (e) => {
    const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (key === KONAMI[kPos]) {
      kPos++;
      if (kPos === KONAMI.length) {
        kPos = 0;
        const msg = 'KONAMI EASTER EGG: [RING-0 UNLOCKED] Built from transistors to pixels with zero external runtime deps.';
        mini?.appendLine(msg, 'term-line-ok');
        full?.appendLine(msg, 'term-line-ok');
        logKernel('konami', 'secret sequence detected -> ring-0 greeting printed', 'ok');
      }
    } else {
      kPos = key === KONAMI[0] ? 1 : 0;
    }
  });
}
