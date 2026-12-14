// ============================================================================
// oslab.js — Tabbed OS & Hardware Coursework Lab Shell
// ============================================================================

import { logKernel } from './kernel-log.js';
import { playClick } from './theme.js';

export function initOSLab(osActions) {
  const mount = document.getElementById('oslab-mount');
  if (!mount) return;

  const tabs = [
    { id: 'sched', label: 'CPU Scheduler', init: async (el) => (await import('./scheduler.js')).mountScheduler(el) },
    { id: 'paging', label: 'Page Replacement', init: async (el) => (await import('./paging.js')).mountPaging(el) },
    { id: 'emu8085', label: 'Mini 8085 CPU', init: async (el) => (await import('./emu8085.js')).mount8085(el) },
    { id: 'logic', label: 'Digital Logic Lab', init: async (el) => (await import('./logiclab.js')).mountLogicLab(el) },
    { id: 'taskmgr', label: 'Task Manager', init: async (el) => (await import('./taskmgr.js')).mountTaskManager(el, osActions) },
  ];

  const tabBar = document.createElement('div');
  tabBar.className = 'tabs-bar';
  tabBar.setAttribute('role', 'tablist');
  tabBar.setAttribute('aria-label', 'OS and Hardware Simulators');

  const panelHost = document.createElement('div');
  mount.append(tabBar, panelHost);

  const panels = new Map();
  let activeId = 'sched';

  const selectTab = async (id) => {
    activeId = id;
    for (const btn of tabBar.querySelectorAll('[role="tab"]')) {
      btn.setAttribute('aria-selected', String(btn.dataset.tabId === id));
    }
    for (const [pid, panel] of panels.entries()) {
      panel.hidden = pid !== id;
    }
    const targetPanel = panels.get(id);
    if (targetPanel && !targetPanel.dataset.mounted) {
      targetPanel.dataset.mounted = '1';
      const def = tabs.find((t) => t.id === id);
      await def?.init(targetPanel);
      logKernel('oslab', `initialized module "${def.label}"`, 'info');
    }
  };

  tabs.forEach((t, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'tab-btn';
    btn.setAttribute('role', 'tab');
    btn.id = `oslab-tab-${t.id}`;
    btn.dataset.tabId = t.id;
    btn.setAttribute('aria-selected', String(idx === 0));
    btn.setAttribute('aria-controls', `oslab-panel-${t.id}`);
    btn.textContent = t.label;
    btn.addEventListener('click', () => {
      playClick(560);
      selectTab(t.id);
    });
    btn.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        const dir = e.key === 'ArrowRight' ? 1 : -1;
        const nextIdx = (idx + dir + tabs.length) % tabs.length;
        const nextBtn = tabBar.querySelectorAll('[role="tab"]')[nextIdx];
        nextBtn?.focus();
        selectTab(tabs[nextIdx].id);
      }
    });
    tabBar.appendChild(btn);

    const panel = document.createElement('div');
    panel.id = `oslab-panel-${t.id}`;
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', btn.id);
    panel.hidden = idx !== 0;
    panels.set(t.id, panel);
    panelHost.appendChild(panel);
  });

  selectTab(activeId);
}
