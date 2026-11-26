(function () {
  const SS = window.SS;
  const D = SS.data;
  const U = SS.util;
  const ui = SS.ui;
  const eng = SS.engine;

  const riskState = { days: 7 };

  function periodFill(days) {
    return eng.trend(days).values.reduce(function (a, b) { return a + b; }, 0);
  }

  function zoneTrend(zoneId, days) {
    const half = Date.now() - (days / 2) * 864e5;
    const events = eng.state.events.filter(function (e) {
      return e.zoneId === zoneId && new Date(e.occurredAt).getTime() >= Date.now() - days * 864e5;
    });
    const recent = events.filter(function (e) { return new Date(e.occurredAt).getTime() >= half; }).length;
    const older = events.length - recent;
    return { recent: recent, older: older, diff: recent - older };
  }

  function shiftBars(shifts) {
    const max = Math.max(1, Math.max.apply(null, shifts.map(function (s) { return s.total; })));
    return '<div class="shift-list">' + shifts.map(function (shift) {
      const pct = function (v) { return (v / max) * 100; };
      return '<div class="shift-row">' +
        '<div class="shift-label"><strong>' + shift.name + '</strong><small>' + shift.hours + ' · ' + shift.total + ' events</small></div>' +
        '<div class="stack-track">' +
        (shift.critical ? '<span class="stack-seg seg-critical" style="width:' + pct(shift.critical) + '%" title="Critical: ' + shift.critical + '"></span>' : '') +
        (shift.high ? '<span class="stack-seg seg-high" style="width:' + pct(shift.high) + '%" title="High: ' + shift.high + '"></span>' : '') +
        (shift.medium ? '<span class="stack-seg seg-medium" style="width:' + pct(shift.medium) + '%" title="Medium: ' + shift.medium + '"></span>' : '') +
        (shift.low ? '<span class="stack-seg seg-low" style="width:' + pct(shift.low) + '%" title="Low: ' + shift.low + '"></span>' : '') +
        '</div>' +
        '<span class="shift-total">' + shift.total + '</span>' +
        '</div>';
    }).join('') + '</div>' +
      '<div class="stack-legend">' +
      '<span><i class="seg-critical"></i>Critical</span><span><i class="seg-high"></i>High</span><span><i class="seg-medium"></i>Medium</span><span><i class="seg-low"></i>Low</span>' +
      '</div>';
  }

  function recommendations(risk, types, shifts, days) {
    const top = risk[0];
    const topType = types.filter(function (t) { return t.count > 0; })[0];
    const busiestShift = shifts.slice().sort(function (a, b) { return b.total - a.total; })[0];
    const items = [];
    if (top && top.score) {
      items.push('Focus on <strong>' + U.esc(top.zone.name) + '</strong>: ' + top.score + ' risk points and ' + top.critical + ' critical events in the last ' + days + ' days.');
    }
    if (topType) {
      items.push('<strong>' + D.eventTypes[topType.type].label + '</strong> is the most frequent event type (' + topType.count + '). Review the rule threshold and zone schedule before raising alert volume.');
    }
    if (busiestShift && busiestShift.total) {
      items.push('<strong>' + busiestShift.name + '</strong> (' + busiestShift.hours + ') carries the highest event load (' + busiestShift.total + ' events). Check supervision coverage at shift change.');
    }
    items.push('Repeat events in the same zone suggest a process or layout fix may be more effective than more alerting.');
    return '<ul class="recommendation-list">' + items.map(function (i) { return '<li>' + i + '</li>'; }).join('') + '</ul>';
  }

  SS.screens = SS.screens || {};
  SS.screens.risk = {
    title: 'Risk dashboard',
    render: function () {
      const days = riskState.days;
      const risk = eng.riskByZone(days);
      const types = eng.riskByType(days);
      const trend = eng.trend(days);
      const shifts = eng.eventsByShift(days);
      const counts = eng.typeCounts(days);
      const total = trend.values.reduce(function (a, b) { return a + b; }, 0);
      const critical = eng.state.events.filter(function (e) { return e.severity === 'critical' && new Date(e.occurredAt).getTime() >= Date.now() - days * 864e5; }).length;
      const decided = eng.state.events.filter(function (e) { return e.decision && new Date(e.occurredAt).getTime() >= Date.now() - days * 864e5; });
      const avgDecision = decided.length ? Math.round(decided.reduce(function (s, e) { return s + U.minsBetween(e.occurredAt, e.decision.at); }, 0) / decided.length) : 0;
      const maxScore = Math.max(1, risk[0] ? risk[0].score : 1);
      const offline = eng.state.cameras.filter(function (c) { return c.status !== 'online'; });

      const donutItems = Object.keys(D.eventTypes).map(function (type) {
        return { label: D.eventTypes[type].short, value: counts[type] || 0, color: D.eventTypes[type].color };
      });

      return '' +
        ui.pageHead('Risk dashboard',
          'Where risk concentrates — severity-weighted events by zone, shift and period',
          '<button type="button" class="btn btn-ghost" data-action="export-risk">' + ui.icon('download', 16) + '<span>Export snapshot</span></button>' +
          '<button type="button" class="btn btn-primary" data-nav="#/reports">' + ui.icon('file', 16) + '<span>Generate report</span></button>') +

        '<div class="risk-toolbar">' +
        '<div class="segmented">' +
        '<button type="button" class="seg' + (days === 7 ? ' is-active' : '') + '" data-period="7">Last 7 days</button>' +
        '<button type="button" class="seg' + (days === 30 ? ' is-active' : '') + '" data-period="30">Last 30 days</button>' +
        '<button type="button" class="seg' + (days === 90 ? ' is-active' : '') + '" data-period="90">Last 90 days</button>' +
        '</div>' +
        '<span class="risk-formula">' + ui.icon('info', 13) + ' Risk score = critical ×5 · high ×3 · medium ×2 · low ×1</span>' +
        '</div>' +

        (offline.length ? '<div class="banner banner-info"><span class="banner-icon">' + ui.icon('wifiOff', 17) + '</span><div class="banner-main"><strong>Coverage gap</strong><small>' + offline.map(function (c) { return c.id; }).join(', ') + ' offline — risk counts exclude footage the system could not observe.</small></div><button class="btn btn-sm btn-ghost" data-nav="#/health">Health</button></div>' : '') +

        '<div class="kpi-grid">' +
        ui.kpi({ label: 'Events in period', value: total, icon: 'activity', tone: 'teal', sub: 'Across ' + eng.state.cameras.length + ' cameras · ' + days + ' days' }) +
        ui.kpi({ label: 'Critical events', value: critical, icon: 'alertTriangle', tone: critical ? 'red' : 'green', sub: critical ? 'Require immediate review' : 'No critical events in period' }) +
        ui.kpi({ label: 'Highest-risk zone', value: '<span class="kpi-text">' + U.esc(risk[0] ? risk[0].zone.short : '—') + '</span>', icon: 'target', tone: 'amber', sub: (risk[0] ? risk[0].score + ' risk points · ' + risk[0].critical + ' critical' : 'No data') }) +
        ui.kpi({ label: 'Mean decision time', value: avgDecision, unit: 'min', icon: 'clock', tone: 'blue', sub: decided.length + ' reviewed events · target ≤ 5 min' }) +
        '</div>' +

        '<div class="risk-grid">' +
        '<div class="risk-main">' +
        ui.card({
          title: 'Risk by zone', subtitle: 'Weighted score · ' + days + ' days',
          actions: '<span class="badge tone-slate soft">' + risk.length + ' zones</span>',
          body: ui.barList(risk.map(function (r) {
            return { label: r.zone.name, value: r.score, color: 'var(--' + ui.riskTone(r.score) + ')', icon: 'target' };
          }), { max: maxScore }) +
            '<p class="card-note">Score weights severity, not raw volume — one critical event outranks several low events.</p>'
        }) +

        '<div class="risk-split">' +
        ui.card({
          title: 'Event mix', subtitle: 'By type · ' + days + ' days',
          body: ui.donut(donutItems, { label: 'events' })
        }) +
        ui.card({
          title: 'Shift load', subtitle: 'Events and severity by shift',
          body: shiftBars(shifts)
        }) +
        '</div>' +

        ui.card({
          title: 'Event trend', subtitle: 'Daily event count · ' + days + ' days',
          actions: '<span class="badge tone-teal soft">' + ui.icon('trendingUp', 12) + ' ' + total + ' total</span>',
          body: ui.chartArea(trend, { height: 210, color: '#38bdf8', label: 'Event trend' })
        }) +
        '</div>' +

        '<aside class="risk-side">' +
        ui.card({
          title: 'Zone risk table', subtitle: 'Events, severity and movement',
          flush: true,
          body: '<div class="table-wrap"><table class="data-table compact-table"><thead><tr><th>Zone</th><th>Events</th><th>Critical</th><th>Score</th><th>Level</th><th>7d move</th></tr></thead><tbody>' +
            risk.map(function (r) {
              const t = zoneTrend(r.zone.id, days);
              const move = t.diff > 0 ? '<span class="trend-up">' + ui.icon('trendingUp', 12) + ' +' + t.diff + '</span>' : t.diff < 0 ? '<span class="trend-down">' + ui.icon('trendingDown', 12) + ' ' + t.diff + '</span>' : '<span class="trend-flat">—</span>';
              return '<tr><td><span class="zone-cell"><span class="zone-swatch" style="background:' + r.zone.color + '"></span>' + U.esc(r.zone.short) + '</span></td>' +
                '<td class="mono">' + r.events + '</td><td class="mono">' + (r.critical ? '<span class="accent-red">' + r.critical + '</span>' : '0') + '</td>' +
                '<td class="mono">' + r.score + '</td><td><span class="badge tone-' + ui.riskTone(r.score) + ' soft">' + ui.riskLabel(r.score) + '</span></td>' +
                '<td>' + move + '</td></tr>';
            }).join('') + '</tbody></table></div>'
        }) +
        ui.card({
          title: 'Recommended focus',
          subtitle: 'Generated from the current data',
          body: recommendations(risk, types, shifts, days)
        }) +
        '<div class="card honesty-card">' +
        '<div class="honesty-icon">' + ui.icon('info', 18) + '</div>' +
        '<div><strong>Coverage &amp; uncertainty</strong><p>Counts come from stored events on online cameras only. Detections carry confidence; a low count is not proof of a safe site.</p></div>' +
        '</div>' +
        '</aside>' +
        '</div>';
    },
    mount: function () {
      document.querySelectorAll('[data-period]').forEach(function (el) {
        el.addEventListener('click', function () {
          riskState.days = Number(el.getAttribute('data-period'));
          SS.app.refresh();
        });
      });

      const exportBtn = document.querySelector('[data-action="export-risk"]');
      if (exportBtn) {
        exportBtn.addEventListener('click', function () {
          const days = riskState.days;
          const risk = eng.riskByZone(days);
          const rows = [['Zone', 'Events', 'Critical', 'Risk score', 'Level']];
          risk.forEach(function (r) {
            rows.push([r.zone.name, r.events, r.critical, r.score, ui.riskLabel(r.score)]);
          });
          U.download('safesite-risk-' + days + 'd-' + U.toLocalInput(new Date()) + '.csv', 'text/csv;charset=utf-8', U.csv(rows));
          eng.logAudit({ user: eng.currentUser(), category: 'export', action: 'Risk snapshot exported', detail: days + '-day zone risk table · CSV' });
          ui.toast({ tone: 'success', title: 'Risk snapshot exported', text: days + '-day zone table · export logged in audit trail' });
        });
      }
    }
  };
})();
