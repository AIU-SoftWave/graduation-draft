(function () {
  const SS = window.SS;
  const D = SS.data;
  const U = SS.util;
  const ui = SS.ui;
  const eng = SS.engine;

  function serviceRow(service) {
    const ruleCount = eng.state.rules.filter(function (r) { return r.serviceId === service.id; }).length;
    const eventCount = eng.state.events.filter(function (e) {
      return D.eventTypes[e.type] && D.eventTypes[e.type].service === service.id && U.timeAgo(e.occurredAt);
    }).length;
    return '<div class="service-row">' +
      '<span class="service-icon tone-' + service.tone + '">' + ui.icon(service.icon, 17) + '</span>' +
      '<span class="service-main"><strong>' + service.name + '</strong><small>' + (service.id === 'risk' ? 'Platform · always on' : ruleCount + ' rules · ' + service.priority) + '</small></span>' +
      (service.id === 'risk'
        ? ui.badge('Platform', 'teal')
        : ui.toggle({ checked: service.enabled, attrs: 'data-service="' + service.id + '"', title: (service.enabled ? 'Disable ' : 'Enable ') + service.name })) +
      '</div>';
  }

  function decisionFeed() {
    const items = eng.state.audit.filter(function (a) { return a.category === 'alert'; }).slice(0, 4);
    if (!items.length) return '<p class="muted small">No decisions recorded yet.</p>';
    return items.map(function (a) {
      const tone = a.action.indexOf('confirmed') !== -1 ? 'green' : a.action.indexOf('dismissed') !== -1 ? 'slate' : a.action.indexOf('escalated') !== -1 ? 'purple' : 'teal';
      const iconName = a.action.indexOf('confirmed') !== -1 ? 'check' : a.action.indexOf('dismissed') !== -1 ? 'x' : 'arrowRight';
      return '<div class="mini-audit">' +
        '<span class="mini-audit-icon tone-' + tone + '">' + ui.icon(iconName, 13) + '</span>' +
        '<span class="mini-audit-main"><strong>' + U.esc(a.action) + '</strong><small>' + U.esc(a.detail) + '</small></span>' +
        '<time>' + U.timeAgo(a.at) + '</time>' +
        '</div>';
    }).join('');
  }

  SS.screens = SS.screens || {};
  SS.screens.dashboard = {
    title: 'Safety operations',
    render: function () {
      const k = eng.kpis();
      const open = eng.openEvents();
      const risk = eng.riskByZone(7);
      const trend = eng.trend(7);
      const offline = eng.state.cameras.filter(function (c) { return c.status !== 'online'; });
      const cameraTiles = eng.state.cameras.filter(function (c) { return c.status === 'online'; }).slice(0, 4);
      const riskBars = risk.map(function (r) {
        return {
          label: r.zone.short,
          value: r.score,
          color: 'var(--' + ui.riskTone(r.score) + ')',
          icon: 'target'
        };
      });

      return '' +
        ui.pageHead('Safety operations',
          'Live safety picture across ' + eng.state.cameras.length + ' cameras · ' + D.site.shift + ' · ' + U.fmtDate(new Date()),
          '<button type="button" class="btn btn-ghost" data-nav="#/demo">' + ui.icon('play', 16) + '<span>Run demo scenario</span></button>' +
          '<button type="button" class="btn btn-primary" data-nav="#/alerts">' + ui.icon('bell', 16) + '<span>Review alerts</span>' + (k.open ? '<span class="btn-count">' + k.open + '</span>' : '') + '</button>') +

        (offline.length ? '<div class="banner banner-warn">' +
          '<span class="banner-icon">' + ui.icon('wifiOff', 18) + '</span>' +
          '<div class="banner-main"><strong>' + offline.length + ' camera stream' + (offline.length > 1 ? 's' : '') + ' unavailable</strong>' +
          '<small>' + offline.map(function (c) { return c.id + ' · ' + c.name + ' (' + c.lastFrame + ')'; }).join(' · ') + '</small></div>' +
          '<button type="button" class="btn btn-sm btn-ghost" data-nav="#/health">Open system health</button>' +
          '</div>' : '') +

        '<div class="kpi-grid">' +
        ui.kpi({
          label: 'Open alerts', value: k.open, icon: 'bell', tone: k.criticalOpen ? 'red' : 'amber',
          sub: '<span class="accent-red">' + k.criticalOpen + ' critical</span><span class="dot-sep"></span>' + k.openHigh + ' high priority'
        }) +
        ui.kpi({
          label: 'Events · last 24h', value: k.events24h, icon: 'activity', tone: 'teal',
          sub: (k.deltaPct >= 0 ? '<span class="accent-amber">' + ui.icon('trendingUp', 13) + ' +' + k.deltaPct + '%</span>' : '<span class="accent-green">' + ui.icon('trendingDown', 13) + ' ' + k.deltaPct + '%</span>') + ' vs prior 24h'
        }) +
        ui.kpi({
          label: 'Cameras online', value: k.onlineCameras + '<span class="kpi-slash">/</span>' + k.totalCameras, icon: 'camera', tone: offline.length ? 'amber' : 'green',
          sub: offline.length ? '<span class="accent-amber">' + offline.length + ' offline</span> · auto-reconnect enabled' : 'All streams healthy'
        }) +
        ui.kpi({
          label: 'Avg response · 7d', value: k.avgResponse, unit: 'min', icon: 'clock', tone: 'blue',
          sub: 'Target ≤ 5 min · operator decision time'
        }) +
        '</div>' +

        '<div class="dash-grid">' +
        '<div class="dash-main">' +
        ui.card({
          title: 'Live overview', subtitle: 'Existing camera streams with configured zones and detections',
          actions: '<button type="button" class="btn btn-sm btn-ghost" data-nav="#/live">Full live wall ' + ui.icon('arrowRight', 14) + '</button>',
          body: '<div class="camera-grid">' + cameraTiles.map(function (cam) { return ui.cameraTile(cam); }).join('') + '</div>'
        }) +

        '<div class="dash-split">' +
        ui.card({
          title: 'Risk by zone', subtitle: 'Severity-weighted events · last 7 days',
          actions: '<button type="button" class="btn btn-sm btn-ghost" data-nav="#/risk">Open risk ' + ui.icon('arrowRight', 14) + '</button>',
          body: ui.barList(riskBars, { max: Math.max(1, riskBars[0] ? riskBars[0].value : 1) }) +
            '<p class="card-note">Risk score = critical ×5 · high ×3 · medium ×2 · low ×1</p>'
        }) +
        ui.card({
          title: 'Event trend', subtitle: 'Events per day · last 7 days',
          actions: '<span class="badge tone-teal soft">' + ui.icon('activity', 12) + ' ' + trend.values.reduce(function (a, b) { return a + b; }, 0) + ' events</span>',
          body: ui.chartArea(trend, { color: '#2dd4bf', height: 190, label: 'Events per day' })
        }) +
        '</div>' +
        '</div>' +

        '<aside class="dash-side">' +
        ui.card({
          title: 'Active alerts', subtitle: k.open + ' open · ' + k.criticalOpen + ' critical',
          actions: '<button type="button" class="btn btn-sm btn-ghost" data-nav="#/alerts">View all</button>',
          body: open.length ? '<div class="event-list">' + open.slice(0, 5).map(function (e) { return ui.eventRow(e); }).join('') + '</div>' :
            ui.emptyState('checkCircle', 'No open alerts', 'All current alerts have been reviewed.', '')
        }) +
        ui.card({
          title: 'Safety services', subtitle: 'Enable or disable independently',
          actions: '<button type="button" class="btn btn-sm btn-ghost" data-nav="#/config">Configure</button>',
          body: '<div class="service-list">' + eng.state.services.map(serviceRow).join('') + '</div>'
        }) +
        ui.card({
          title: 'Recent decisions', subtitle: 'Human decisions are logged',
          actions: '<button type="button" class="btn btn-sm btn-ghost" data-nav="#/reports">Audit log</button>',
          body: decisionFeed()
        }) +
        '</aside>' +
        '</div>';
    },
    mount: function () {
      document.querySelectorAll('[data-service]').forEach(function (el) {
        el.addEventListener('change', function () {
          const service = eng.serviceById(el.getAttribute('data-service'));
          eng.setService(service.id, el.checked);
          ui.toast({
            tone: el.checked ? 'success' : 'warning',
            title: service.name + (el.checked ? ' enabled' : ' disabled'),
            text: el.checked ? 'The service resumes producing events.' : 'Events stop for this service only; the platform keeps running.'
          });
          SS.app.refresh();
        });
      });
    }
  };
})();
