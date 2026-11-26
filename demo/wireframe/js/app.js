(function () {
  const SS = window.SS;
  const D = SS.data;
  const U = SS.util;
  const ui = SS.ui;
  const eng = SS.engine;

  const ROUTES = {
    dashboard: { screen: 'dashboard', nav: 'dashboard' },
    live: { screen: 'live', nav: 'live' },
    alerts: { screen: 'alerts', nav: 'alerts' },
    risk: { screen: 'risk', nav: 'risk' },
    reports: { screen: 'reports', nav: 'reports' },
    config: { screen: 'config', nav: 'config' },
    assistant: { screen: 'assistant', nav: 'assistant' },
    health: { screen: 'health', nav: 'health' },
    demo: { screen: 'demo', nav: 'demo' }
  };

  const AUTO_REFRESH = { dashboard: true, risk: true, health: true };

  let current = { screen: 'dashboard', nav: 'dashboard', param: null };
  let deniedKey = '';
  let autoRefreshTimer = null;
  let simTimer = null;
  let lastSimAt = Date.now();

  function parseHash() {
    let raw = (location.hash || '').replace(/^#\/?/, '');
    raw = raw.split('?')[0];
    const parts = raw.split('/').filter(Boolean);
    const key = parts[0] || 'dashboard';

    if (key === 'live') {
      return { screen: 'live', nav: 'live', param: parts[1] || null };
    }
    if (key === 'alerts' && parts[1]) {
      return { screen: 'alertDetail', nav: 'alerts', param: parts[1] };
    }
    if (ROUTES[key]) {
      return { screen: ROUTES[key].screen, nav: ROUTES[key].nav, param: null };
    }
    return null;
  }

  function roleAllows(nav) {
    return eng.allowedScreens().indexOf(nav) !== -1;
  }

  function currentScreenMeta() {
    return SS.screens[current.screen] || null;
  }

  function renderChrome() {
    document.getElementById('sidebar').innerHTML = ui.sidebar();
    document.getElementById('topbar').innerHTML = ui.topbar();
    document.getElementById('statusbar').innerHTML = ui.statusbar();

    const roleSelect = document.getElementById('role-select');
    if (roleSelect) {
      roleSelect.addEventListener('change', function () {
        const next = roleSelect.value;
        eng.setRole(next);
        const meta = eng.roleMeta();
        if (meta.nav.indexOf(current.nav) === -1) {
          const fallback = '#/' + (meta.defaultScreen || meta.nav[0] || 'dashboard');
          navigate(fallback);
        } else {
          refresh();
        }
        ui.toast({ tone: 'info', title: 'Demo role: ' + meta.label, text: meta.badge === 'Future' ? 'Future role prototype — permissions are illustrative.' : 'Role permissions applied to navigation.' });
      });
    }

    const toggle = document.querySelector('[data-action="toggle-sidebar"]');
    if (toggle) {
      toggle.addEventListener('click', function () {
        document.body.classList.toggle('sidebar-open');
      });
    }

    const simToggle = document.querySelector('[data-action="toggle-sim"]');
    if (simToggle) {
      simToggle.addEventListener('click', function () {
        const running = !eng.state.simulator.running;
        eng.setSimulator(running);
        lastSimAt = Date.now();
        ui.toast({
          tone: running ? 'success' : 'warning',
          title: 'Simulator ' + (running ? 'resumed' : 'paused'),
          text: running ? 'New events every ' + Math.round(eng.state.simulator.interval / 1000) + ' seconds.' : 'Existing data stays visible; manual scenarios still work.'
        });
        refresh();
      });
    }

    document.querySelectorAll('.nav-item').forEach(function (item) {
      item.addEventListener('click', function () {
        document.body.classList.remove('sidebar-open');
      });
    });

    updateActiveNav();
  }

  function updateActiveNav() {
    document.querySelectorAll('[data-nav-id]').forEach(function (el) {
      const active = el.getAttribute('data-nav-id') === current.nav;
      el.classList.toggle('is-active', active);
      if (active) el.setAttribute('aria-current', 'page');
      else el.removeAttribute('aria-current');
    });
  }

  function navLabel(id) {
    let label = id;
    D.nav.forEach(function (group) {
      group.items.forEach(function (item) {
        if (item.id === id) label = item.label;
      });
    });
    return label;
  }

  function renderDenied() {
    const meta = eng.roleMeta();
    const key = eng.role() + ':' + current.nav;
    if (deniedKey !== key) {
      deniedKey = key;
      eng.logAudit({
        user: eng.currentUser(),
        category: 'auth',
        action: 'Access denied',
        detail: meta.label + ' attempted ' + current.nav + ' · permission not granted'
      });
      renderChrome();
    }
    const fallback = meta.defaultScreen || meta.nav[0] || 'dashboard';
    const futureRoles = Object.keys(D.roles).filter(function (r) {
      return D.roles[r].nav.indexOf(current.nav) !== -1 && r !== eng.role();
    });
    const switchBtn = futureRoles.length
      ? '<button type="button" class="btn btn-primary" data-demo-role="' + futureRoles[0] + '">' + ui.icon('users', 15) + '<span>Switch to ' + D.roles[futureRoles[0]].label + ' (demo)</span></button>'
      : '';
    document.getElementById('screen').innerHTML =
      ui.pageHead('Access restricted', 'Role-based access control is enforced for every screen (FR-21)') +
      '<div class="denied-card card">' +
      '<span class="denied-icon">' + ui.icon('lock', 30) + '</span>' +
      '<h2>Your role cannot open this screen</h2>' +
      '<p>The <strong>' + U.esc(meta.label) + '</strong> role does not include <strong>' + U.esc(navLabel(current.nav)) + '</strong>. ' +
      'The attempt has been written to the audit log.</p>' +
      '<div class="denied-actions">' +
      '<button type="button" class="btn btn-ghost" data-nav="#/' + fallback + '">' + ui.icon('arrowLeft', 15) + '<span>Back to ' + U.esc(navLabel(meta.defaultScreen) || 'home') + '</span></button>' +
      switchBtn +
      '</div>' +
      '<div class="denied-perms"><strong>Allowed for this role</strong><div class="denied-chips">' +
      meta.nav.map(function (id) {
        return '<button type="button" class="chip" data-nav="#/' + id + '">' + U.esc(id) + '</button>';
      }).join('') + '</div></div>' +
      '</div>';

    const switchDemo = document.querySelector('[data-demo-role]');
    if (switchDemo) {
      switchDemo.addEventListener('click', function () {
        const roleId = switchDemo.getAttribute('data-demo-role');
        eng.setRole(roleId);
        ui.toast({ tone: 'info', title: 'Switched to ' + D.roles[roleId].label, text: 'Permission enforced by role.' });
        refresh();
      });
    }
  }

  function renderNotFound() {
    document.getElementById('screen').innerHTML =
      ui.pageHead('Screen not found', 'The link does not match a screen in this prototype') +
      '<div class="card">' + ui.emptyState('search', 'Unknown route', 'Check the address or return to the overview.', '<button type="button" class="btn btn-primary" data-nav="#/dashboard">' + ui.icon('grid', 15) + '<span>Open overview</span></button>') + '</div>';
  }

  function renderScreen() {
    const screen = currentScreenMeta();
    if (!screen) {
      renderNotFound();
      return;
    }
    let html;
    try {
      html = screen.render(current.param);
    } catch (err) {
      console.error('Screen render failed:', current.screen, err);
      document.getElementById('screen').innerHTML =
        ui.pageHead('Something went wrong', 'This screen failed to render in the prototype') +
        '<div class="card">' + ui.emptyState('alertTriangle', 'Render error', U.esc(err.message || 'Unknown error') + '. Open the browser console for details.', '<button type="button" class="btn btn-ghost" data-nav="#/dashboard">' + ui.icon('grid', 15) + '<span>Back to overview</span></button>') + '</div>';
      return;
    }
    const container = document.getElementById('screen');
    container.innerHTML = html;
    if (screen.mount) {
      try {
        screen.mount(current.param);
      } catch (err) {
        console.error('Screen mount failed:', current.screen, err);
      }
    }
    document.title = (screen.title || 'Console') + ' · SafeSite AI';
    updateActiveNav();
  }

  function applyRoute() {
    const route = parseHash();
    if (!route) {
      current = { screen: 'notFound', nav: 'dashboard', param: null };
      renderChrome();
      renderNotFound();
      return;
    }
    const changed = route.screen !== current.screen || String(route.param) !== String(current.param) || route.nav !== current.nav;
    current = route;
    renderChrome();
    if (!roleAllows(route.nav)) {
      renderDenied();
      return;
    }
    deniedKey = '';
    if (changed) window.scrollTo(0, 0);
    renderScreen();
  }

  function refresh() {
    applyRoute();
  }

  function navigate(hash) {
    const next = hash || '#/dashboard';
    if (location.hash === next) {
      refresh();
    } else {
      location.hash = next;
    }
  }

  function scheduleAutoRefresh() {
    if (!AUTO_REFRESH[current.screen]) return;
    if (document.body.classList.contains('modal-open')) return;
    if (document.hidden) return;
    if (autoRefreshTimer) return;
    autoRefreshTimer = setTimeout(function () {
      autoRefreshTimer = null;
      if (AUTO_REFRESH[current.screen] && !document.body.classList.contains('modal-open')) refresh();
    }, 400);
  }

  function startSimulator() {
    if (simTimer) clearInterval(simTimer);
    lastSimAt = Date.now();
    simTimer = setInterval(function () {
      if (document.hidden) return;
      if (!eng.state.simulator.running) return;
      if (Date.now() - lastSimAt < eng.state.simulator.interval) return;
      lastSimAt = Date.now();
      const event = eng.simulate();
      if (event) {
        const meta = D.eventTypes[event.type];
        ui.toast({
          tone: event.severity === 'critical' ? 'critical' : 'warning',
          title: 'New event · ' + meta.label,
          text: event.id + ' · ' + D.zoneName(event.zoneId) + ' · ' + Math.round(event.confidence * 100) + '% confidence',
          href: '#/alerts/' + event.id,
          actionLabel: 'Review alert'
        });
      }
    }, 1000);
  }

  function startClock() {
    function tick() {
      const text = U.fmtTime(new Date());
      const topbar = document.getElementById('topbar-clock');
      const status = document.getElementById('status-clock');
      if (topbar) topbar.textContent = text;
      if (status) status.textContent = text;
    }
    tick();
    setInterval(tick, 1000);
  }

  document.addEventListener('click', function (e) {
    const target = e.target.closest('[data-nav]');
    if (target) {
      e.preventDefault();
      navigate(target.getAttribute('data-nav'));
      return;
    }
    if (document.body.classList.contains('sidebar-open')) {
      const sidebar = document.getElementById('sidebar');
      if (sidebar && !sidebar.contains(e.target) && !e.target.closest('[data-action="toggle-sidebar"]')) {
        document.body.classList.remove('sidebar-open');
      }
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      const root = document.getElementById('modal-root');
      if (root && root.querySelector('.modal')) ui.closeModal();
    }
  });

  SS.bus.on(function (reason) {
    if (reason === 'role' || reason === 'reset') return;
    renderChrome();
    if (reason === 'event' || reason === 'decision' || reason === 'report' || reason === 'system' || reason === 'config') {
      scheduleAutoRefresh();
    }
  });

  SS.app = {
    refresh: refresh,
    navigate: navigate,
    current: function () { return current; },
    startSimulator: startSimulator
  };

  function init() {
    if (!location.hash || location.hash === '#') {
      location.hash = '#/' + (eng.roleMeta().defaultScreen || 'dashboard');
    }
    applyRoute();
    startSimulator();
    startClock();
  }

  window.addEventListener('hashchange', applyRoute);

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
