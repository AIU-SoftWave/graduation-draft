(function () {
  const SS = window.SS;
  const D = SS.data;
  const U = SS.util;
  const ui = SS.ui;
  const eng = SS.engine;

  const filterState = {
    q: '',
    type: 'all',
    zone: 'all',
    status: 'all',
    severity: 'all'
  };

  function statusChip(id, label, count, active) {
    return '<button type="button" class="filter-chip' + (active ? ' is-active' : '') + '" data-status-chip="' + id + '">' +
      label + '<span class="filter-count">' + count + '</span></button>';
  }

  function rowMatches(event, filters) {
    if (filters.type !== 'all' && event.type !== filters.type) return false;
    if (filters.zone !== 'all' && event.zoneId !== filters.zone) return false;
    if (filters.status !== 'all' && event.status !== filters.status) return false;
    if (filters.severity !== 'all' && event.severity !== filters.severity) return false;
    if (filters.q) {
      const hay = (D.eventTypes[event.type].label + ' ' + event.id + ' ' + event.cameraId + ' ' + D.zoneName(event.zoneId) + ' ' + event.status + ' ' + event.severity).toLowerCase();
      if (hay.indexOf(filters.q.toLowerCase()) === -1) return false;
    }
    return true;
  }

  function alertRow(event) {
    const meta = D.eventTypes[event.type];
    return '<tr class="alert-row' + (event.live ? ' is-new' : '') + '" data-nav="#/alerts/' + event.id + '" data-type="' + event.type + '" data-zone="' + event.zoneId + '" data-status="' + event.status + '" data-sev="' + event.severity + '">' +
      '<td><span class="sev-bar sev-' + event.severity + '"></span>' + ui.sevBadge(event.severity) + '</td>' +
      '<td><div class="cell-event"><span class="event-type-icon tone-' + meta.tone + '">' + ui.icon(meta.icon, 16) + '</span><span class="cell-event-main"><strong>' + meta.label + '</strong><small>' + event.id + ' · ' + event.ruleId + '</small></span></div></td>' +
      '<td class="mono cell-cam">' + event.cameraId + '</td>' +
      '<td class="cell-zone">' + U.esc(D.zoneName(event.zoneId)) + '</td>' +
      '<td><span class="cell-time">' + U.timeAgo(event.occurredAt) + '</span><small class="cell-sub">' + U.fmtTime(event.occurredAt) + '</small></td>' +
      '<td><div class="conf"><span class="conf-bar"><span style="width:' + Math.round(event.confidence * 100) + '%"></span></span><span class="mono tiny">' + Math.round(event.confidence * 100) + '%</span></div></td>' +
      '<td>' + ui.statusBadge(event.status) + '</td>' +
      '<td class="cell-action"><span class="btn btn-xs btn-ghost">Review ' + ui.icon('chevronRight', 12) + '</span></td>' +
      '</tr>';
  }

  SS.screens = SS.screens || {};
  SS.screens.alerts = {
    title: 'Alerts',
    render: function () {
      const all = eng.sortedEvents();
      const counts = eng.counts();
      const filtered = all.filter(function (e) { return rowMatches(e, filterState); });
      const typeOptions = [{ value: 'all', label: 'All types' }].concat(Object.keys(D.eventTypes).map(function (t) {
        return { value: t, label: D.eventTypes[t].label };
      }));
      const zoneOptions = [{ value: 'all', label: 'All zones' }].concat(eng.state.zones.map(function (z) {
        return { value: z.id, label: z.name };
      }));
      const statusOptions = [{ value: 'all', label: 'Any status' }, { value: 'open', label: 'Open' }, { value: 'confirmed', label: 'Confirmed' }, { value: 'dismissed', label: 'Dismissed' }, { value: 'escalated', label: 'Escalated' }];
      const severityOptions = [{ value: 'all', label: 'Any severity' }, { value: 'critical', label: 'Critical' }, { value: 'high', label: 'High' }, { value: 'medium', label: 'Medium' }, { value: 'low', label: 'Low' }];

      return '' +
        ui.pageHead('Alerts &amp; events',
          counts.open + ' open · ' + counts.criticalOpen + ' critical · ' + all.length + ' events stored (retention ' + D.site.retentionDays + ' days)',
          '<button type="button" class="btn btn-ghost" data-action="simulate">' + ui.icon('zap', 16) + '<span>Simulate event</span></button>' +
          '<button type="button" class="btn btn-primary" data-action="export-csv">' + ui.icon('download', 16) + '<span>Export CSV</span></button>') +

        '<div class="filter-chips">' +
        statusChip('all', 'All events', all.length, filterState.status === 'all') +
        statusChip('open', 'Open', counts.byStatus.open, filterState.status === 'open') +
        statusChip('confirmed', 'Confirmed', counts.byStatus.confirmed, filterState.status === 'confirmed') +
        statusChip('escalated', 'Escalated', counts.byStatus.escalated, filterState.status === 'escalated') +
        statusChip('dismissed', 'Dismissed', counts.byStatus.dismissed, filterState.status === 'dismissed') +
        '</div>' +

        '<div class="table-card card">' +
        '<div class="table-toolbar">' +
        ui.searchBox('alert-search', 'Search ID, type, camera or zone…', filterState.q) +
        ui.select('filter-type', typeOptions, filterState.type) +
        ui.select('filter-zone', zoneOptions, filterState.zone) +
        ui.select('filter-status', statusOptions, filterState.status) +
        ui.select('filter-severity', severityOptions, filterState.severity) +
        '<button type="button" class="btn btn-sm btn-ghost" data-action="clear-filters">' + ui.icon('x', 13) + '<span>Clear</span></button>' +
        '<span class="toolbar-count" id="alert-count">Showing ' + filtered.length + ' of ' + all.length + '</span>' +
        '</div>' +
        '<div class="table-wrap">' +
        '<table class="data-table alert-table">' +
        '<thead><tr><th>Severity</th><th>Event</th><th>Camera</th><th>Zone</th><th>Detected</th><th>Confidence</th><th>Status</th><th></th></tr></thead>' +
        '<tbody id="alert-tbody">' + filtered.map(alertRow).join('') + '</tbody>' +
        '</table>' +
        '<div class="table-empty" id="alert-empty"' + (filtered.length ? ' hidden' : '') + '>' +
        ui.emptyState('search', 'No matching events', 'Try clearing one or more filters, or simulate a new safety event.', '<button type="button" class="btn btn-sm btn-ghost" data-action="clear-filters">Clear filters</button>') +
        '</div>' +
        '</div>' +
        '<div class="table-foot"><span class="muted small">Events are immutable audit records. Reviewing an alert records the decision, user and timestamp.</span><span class="badge tone-slate soft">Newest first</span></div>' +
        '</div>';
    },
    mount: function () {
      const search = document.getElementById('alert-search');
      const tbody = document.getElementById('alert-tbody');
      const countEl = document.getElementById('alert-count');
      const emptyEl = document.getElementById('alert-empty');
      const rows = tbody ? Array.prototype.slice.call(tbody.querySelectorAll('.alert-row')) : [];

      function applyFilters() {
        let visible = 0;
        rows.forEach(function (row) {
          const type = row.getAttribute('data-type');
          const zone = row.getAttribute('data-zone');
          const status = row.getAttribute('data-status');
          const sev = row.getAttribute('data-sev');
          const hay = row.textContent.toLowerCase();
          const show = (filterState.type === 'all' || type === filterState.type) &&
            (filterState.zone === 'all' || zone === filterState.zone) &&
            (filterState.status === 'all' || status === filterState.status) &&
            (filterState.severity === 'all' || sev === filterState.severity) &&
            (!filterState.q || hay.indexOf(filterState.q.toLowerCase()) !== -1);
          row.hidden = !show;
          if (show) visible++;
        });
        if (countEl) countEl.textContent = 'Showing ' + visible + ' of ' + rows.length;
        if (emptyEl) emptyEl.hidden = visible > 0;
      }

      if (search) {
        search.addEventListener('input', function () {
          filterState.q = search.value.trim();
          applyFilters();
        });
      }

      function bindSelect(id, key) {
        const el = document.getElementById(id);
        if (!el) return;
        el.addEventListener('change', function () {
          filterState[key] = el.value;
          SS.app.refresh();
        });
      }
      bindSelect('filter-type', 'type');
      bindSelect('filter-zone', 'zone');
      bindSelect('filter-status', 'status');
      bindSelect('filter-severity', 'severity');

      document.querySelectorAll('[data-status-chip]').forEach(function (el) {
        el.addEventListener('click', function () {
          filterState.status = el.getAttribute('data-status-chip');
          SS.app.refresh();
        });
      });

      document.querySelectorAll('[data-action="clear-filters"]').forEach(function (el) {
        el.addEventListener('click', function () {
          filterState.q = '';
          filterState.type = 'all';
          filterState.zone = 'all';
          filterState.status = 'all';
          filterState.severity = 'all';
          SS.app.refresh();
        });
      });

      const exportBtn = document.querySelector('[data-action="export-csv"]');
      if (exportBtn) {
        exportBtn.addEventListener('click', function () {
          const list = eng.sortedEvents().filter(function (e) { return rowMatches(e, filterState); });
          const rowsCsv = [['Event ID', 'Type', 'Severity', 'Status', 'Camera', 'Zone', 'Occurred at', 'Confidence', 'Rule', 'Decision by', 'Decision at', 'Decision reason']];
          list.forEach(function (e) {
            rowsCsv.push([
              e.id, D.eventTypes[e.type].label, e.severity, e.status, e.cameraId, D.zoneName(e.zoneId),
              U.fmtDateTime(e.occurredAt), Math.round(e.confidence * 100) + '%', e.ruleId,
              e.decision ? e.decision.by : '', e.decision ? U.fmtDateTime(e.decision.at) : '', e.decision ? e.decision.reason : ''
            ]);
          });
          U.download('safesite-events-' + U.toLocalInput(new Date()) + '.csv', 'text/csv;charset=utf-8', U.csv(rowsCsv));
          eng.markExport(null, 'CSV');
          ui.toast({ tone: 'success', title: 'Event list exported', text: list.length + ' events · CSV · export logged in audit trail' });
        });
      }

      const simBtn = document.querySelector('[data-action="simulate"]');
      if (simBtn) {
        simBtn.addEventListener('click', function () {
          const types = Object.keys(D.eventTypes).filter(function (type) {
            const service = eng.serviceById(D.eventTypes[type].service);
            return service && service.enabled;
          });
          if (!types.length) {
            ui.toast({ tone: 'warning', title: 'All event services are disabled', text: 'Enable a service in Configuration before simulating an event.' });
            return;
          }
          const options = types.map(function (type) {
            return '<option value="' + type + '">' + D.eventTypes[type].label + ' · ' + D.eventTypes[type].sev + '</option>';
          }).join('');
          const modal = ui.modal({
            title: 'Simulate a safety event',
            width: 520,
            body: '<form id="simulate-form" class="form">' +
              '<p class="muted small">Creates one event through the same pipeline and event schema the detector will use. The event appears in the alert list and on the dashboard.</p>' +
              '<label class="field"><span>Event type</span><select name="type" id="sim-type">' + options + '</select></label>' +
              '<label class="field"><span>Camera</span><select name="camera" id="sim-camera">' + eng.state.cameras.filter(function (c) { return c.status === 'online'; }).map(function (c) {
                return '<option value="' + c.id + '">' + c.id + ' · ' + U.esc(c.name) + '</option>';
              }).join('') + '</select></label>' +
              '<p class="form-note">' + ui.icon('info', 14) + ' Normative path: detector → tracker → rules engine → event schema → API → alert.</p>' +
              '</form>',
            footer: '<button type="button" class="btn btn-ghost" data-close="1">Cancel</button><button type="button" class="btn btn-primary" id="sim-create">' + ui.icon('zap', 15) + '<span>Create event</span></button>'
          });
          const createBtn = modal.querySelector('#sim-create');
          createBtn.addEventListener('click', function () {
            const type = modal.querySelector('#sim-type').value;
            const cameraId = modal.querySelector('#sim-camera').value;
            const rules = eng.state.rules.filter(function (r) { return r.type === type && r.enabled && r.cameraId === cameraId; });
            const rule = rules[0] || eng.state.rules.filter(function (r) { return r.type === type && r.enabled; })[0];
            if (!rule) {
              ui.toast({ tone: 'warning', title: 'No enabled rule for this type', text: 'Enable a rule in Configuration first.' });
              return;
            }
            const event = eng.createEvent(type, { force: true, live: true, ruleId: rule.id });
            ui.closeModal();
            if (event) {
              ui.toast({
                tone: event.severity === 'critical' ? 'critical' : 'warning',
                title: D.eventTypes[type].label + ' event created',
                text: event.id + ' · ' + D.zoneName(event.zoneId) + ' · ' + event.cameraId,
                href: '#/alerts/' + event.id,
                actionLabel: 'Open alert'
              });
              SS.app.refresh();
            }
          });
        });
      }

      setTimeout(function () {
        eng.state.events.forEach(function (e) { e.live = false; });
      }, 1400);
    }
  };
})();
