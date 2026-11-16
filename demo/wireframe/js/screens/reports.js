(function () {
  const SS = window.SS;
  const D = SS.data;
  const U = SS.util;
  const ui = SS.ui;
  const eng = SS.engine;

  const reportState = { tab: 'reports', search: '', status: 'all', category: 'all' };

  function zoneIdFor(report) {
    if (!report.zone || report.zone === 'All zones') return 'all';
    const zone = eng.state.zones.filter(function (z) { return z.name === report.zone; })[0];
    return zone ? zone.id : 'all';
  }

  function reportStatus(report) {
    return report.status === 'Issued'
      ? '<span class="badge tone-green soft"><span class="badge-dot"></span>Issued</span>'
      : '<span class="badge tone-amber soft"><span class="badge-dot"></span>Draft</span>';
  }

  function reportRows() {
    const reports = eng.state.reports.filter(function (report) {
      const hay = (report.title + ' ' + report.id + ' ' + report.zone + ' ' + report.createdBy).toLowerCase();
      if (reportState.search && hay.indexOf(reportState.search.toLowerCase()) === -1) return false;
      if (reportState.status !== 'all' && report.status !== reportState.status) return false;
      return true;
    });
    if (!reports.length) {
      return '<tr><td colspan="7">' + ui.emptyState('file', 'No matching reports', 'Generate a report or clear the filters.') + '</td></tr>';
    }
    return reports.map(function (report) {
      return '<tr>' +
        '<td><div class="cell-report"><span class="report-icon">' + ui.icon('file', 16) + '</span><span><strong>' + U.esc(report.title) + '</strong><small class="mono">' + report.id + '</small></span></div></td>' +
        '<td><span class="cell-time">' + U.fmtShortDate(report.periodStart) + ' – ' + U.fmtShortDate(report.periodEnd) + '</span></td>' +
        '<td>' + U.esc(report.zone) + '</td>' +
        '<td>' + U.esc(report.createdBy) + '<small class="cell-sub">' + U.fmtDate(report.createdAt) + '</small></td>' +
        '<td>' + reportStatus(report) + '</td>' +
        '<td><span class="mono">' + report.events + '</span><small class="cell-sub">' + report.critical + ' critical</small></td>' +
        '<td class="cell-actions">' +
        '<button type="button" class="btn btn-xs btn-ghost" data-preview="' + report.id + '">' + ui.icon('eye', 13) + '<span>Preview</span></button>' +
        '<button type="button" class="btn btn-xs btn-ghost" data-export="' + report.id + '">' + ui.icon('download', 13) + '<span>Export</span></button>' +
        '</td>' +
        '</tr>';
    }).join('');
  }

  function auditRows() {
    const items = eng.state.audit.filter(function (entry) {
      return reportState.category === 'all' || entry.category === reportState.category;
    }).slice(0, 80);
    if (!items.length) {
      return '<tr><td colspan="5">' + ui.emptyState('clipboard', 'No audit entries', 'Actions will appear here as users work in the system.') + '</td></tr>';
    }
    return items.map(function (entry) {
      const tone = { auth: 'blue', config: 'teal', alert: 'orange', report: 'purple', export: 'amber', system: 'slate' }[entry.category] || 'slate';
      return '<tr>' +
        '<td><span class="cell-time">' + U.fmtTime(entry.at) + '</span><small class="cell-sub">' + U.fmtShortDate(entry.at) + '</small></td>' +
        '<td><span class="audit-user"><span class="avatar avatar-xs">' + U.esc(entry.user.split(/\s+/).map(function (p) { return p.replace('.', '')[0]; }).join('').slice(0, 2)) + '</span>' + U.esc(entry.user) + '</span></td>' +
        '<td><span class="badge tone-' + tone + ' soft">' + entry.category + '</span></td>' +
        '<td><strong>' + U.esc(entry.action) + '</strong></td>' +
        '<td class="audit-detail">' + U.esc(entry.detail) + '</td>' +
        '</tr>';
    }).join('');
  }

  function reportHtml(report) {
    const stats = eng.reportStats(report.periodStart, report.periodEnd, zoneIdFor(report));
    const eventRows = stats.events.slice(0, 40).map(function (e) {
      return '<tr><td>' + e.id + '</td><td>' + D.eventTypes[e.type].label + '</td><td>' + e.severity + '</td><td>' +
        D.zoneName(e.zoneId) + '</td><td>' + U.fmtDateTime(e.occurredAt) + '</td><td>' + e.status + '</td><td>' +
        e.evidence.snapshot + ' / ' + e.evidence.clip + '</td></tr>';
    }).join('');
    return '<!doctype html><html><head><meta charset="utf-8"><title>' + U.esc(report.title) + ' · ' + report.id + '</title>' +
      '<style>body{font-family:Arial,Helvetica,sans-serif;color:#1f2933;margin:40px;line-height:1.5}h1{font-size:24px;margin:0 0 4px}h2{font-size:16px;margin:28px 0 8px;border-bottom:1px solid #d9e2ec;padding-bottom:6px;color:#243b53}.meta{color:#52606d;font-size:13px}.badge{display:inline-block;padding:2px 8px;border-radius:10px;background:#e3f9f4;color:#0f766e;font-size:12px}table{border-collapse:collapse;width:100%;font-size:12px}th,td{border:1px solid #d9e2ec;padding:7px 8px;text-align:left;vertical-align:top}th{background:#f0f4f8}.summary{background:#f7fafc;border-left:4px solid #2dd4bf;padding:12px 16px;margin:16px 0;font-size:13px}.sig{display:flex;gap:60px;margin-top:40px;font-size:13px}.sig div{flex:1;border-top:1px solid #9fb3c8;padding-top:8px}.foot{margin-top:40px;color:#829ab1;font-size:11px}</style></head><body>' +
      '<h1>' + U.esc(report.title) + '</h1>' +
      '<div class="meta">' + report.id + ' · ' + U.esc(report.zone) + ' · ' + report.periodStart + ' to ' + report.periodEnd + ' · Status: ' + report.status + '</div>' +
      '<p class="summary"><strong>Summary.</strong> ' + U.esc(report.summary) + '</p>' +
      '<h2>Report details</h2><table><tr><th>Site</th><td>' + U.esc(D.site.name) + '</td><th>Period</th><td>' + report.periodStart + ' – ' + report.periodEnd + '</td></tr>' +
      '<tr><th>Events</th><td>' + stats.count + '</td><th>Critical events</th><td>' + stats.critical + '</td></tr>' +
      '<tr><th>Reviewed events</th><td>' + stats.decided + '</td><th>Generated by</th><td>' + U.esc(report.createdBy) + '</td></tr>' +
      '<tr><th>Approved by</th><td>' + U.esc(report.approvedBy || 'Not issued') + '</td><th>Generated at</th><td>' + U.fmtDateTime(report.createdAt) + '</td></tr></table>' +
      '<h2>Event evidence</h2><table><thead><tr><th>Event</th><th>Type</th><th>Severity</th><th>Zone</th><th>Occurred</th><th>Status</th><th>Evidence</th></tr></thead><tbody>' +
      (eventRows || '<tr><td colspan="7">No events in this period.</td></tr>') + '</tbody></table>' +
      '<h2>Sign-off</h2><div class="sig"><div>Prepared by: ' + U.esc(report.createdBy) + '</div><div>Approved by: ' + U.esc(report.approvedBy || '________________') + '</div></div>' +
      '<p class="foot">Generated from the SafeSite AI wireframe demo. Evidence references are mock placeholders; production reports link to stored clips and snapshots. Audit trail records who exported this report and when.</p>' +
      '</body></html>';
  }

  function eventCsvRows(report) {
    const stats = eng.reportStats(report.periodStart, report.periodEnd, zoneIdFor(report));
    const rows = [['Report', report.id], ['Title', report.title], ['Zone', report.zone], ['Period', report.periodStart + ' to ' + report.periodEnd], ['Status', report.status], ['Generated by', report.createdBy], ['Approved by', report.approvedBy || ''], []];
    rows.push(['Event ID', 'Type', 'Severity', 'Status', 'Camera', 'Zone', 'Occurred at', 'Confidence', 'Rule', 'Decision by', 'Decision at', 'Decision reason', 'Snapshot', 'Clip']);
    stats.events.forEach(function (e) {
      rows.push([e.id, D.eventTypes[e.type].label, e.severity, e.status, e.cameraId, D.zoneName(e.zoneId), U.fmtDateTime(e.occurredAt), Math.round(e.confidence * 100) + '%', e.ruleId, e.decision ? e.decision.by : '', e.decision ? U.fmtDateTime(e.decision.at) : '', e.decision ? e.decision.reason : '', e.evidence.snapshot, e.evidence.clip]);
    });
    return rows;
  }

  function exportReport(report, format) {
    if (format === 'csv') {
      U.download(report.id + '.csv', 'text/csv;charset=utf-8', U.csv(eventCsvRows(report)));
    } else {
      U.download(report.id + '.html', 'text/html;charset=utf-8', reportHtml(report));
    }
    eng.markExport(report, format === 'csv' ? 'CSV' : 'HTML');
    ui.toast({ tone: 'success', title: 'Report exported', text: report.id + ' · ' + (format === 'csv' ? 'CSV' : 'HTML') + ' · export logged' });
  }

  function previewReport(report) {
    const stats = eng.reportStats(report.periodStart, report.periodEnd, zoneIdFor(report));
    const events = stats.events.slice(0, 10);
    const byType = Object.keys(stats.byType).sort(function (a, b) { return stats.byType[b] - stats.byType[a]; });
    const byZone = Object.keys(stats.byZone).sort(function (a, b) { return stats.byZone[b] - stats.byZone[a]; });
    const body = '<div class="preview">' +
      '<div class="preview-head">' +
      '<div><span class="preview-kicker">' + report.id + '</span><h2>' + U.esc(report.title) + '</h2><p>' + U.esc(report.zone) + ' · ' + U.fmtShortDate(report.periodStart) + ' – ' + U.fmtShortDate(report.periodEnd) + '</p></div>' +
      '<div class="preview-meta">' + reportStatus(report) + '<span class="muted small">Prepared by ' + U.esc(report.createdBy) + '</span>' + (report.approvedBy ? '<span class="muted small">Approved by ' + U.esc(report.approvedBy) + '</span>' : '') + '</div>' +
      '</div>' +
      '<div class="preview-stats">' +
      '<div><span>Events</span><strong>' + stats.count + '</strong></div>' +
      '<div><span>Critical</span><strong class="accent-red">' + stats.critical + '</strong></div>' +
      '<div><span>Reviewed</span><strong>' + stats.decided + '</strong></div>' +
      '<div><span>Top type</span><strong>' + (byType[0] ? D.eventTypes[byType[0]].short : '—') + '</strong></div>' +
      '<div><span>Top zone</span><strong>' + (byZone[0] ? D.zoneName(byZone[0]).replace(/ .*/, '') : '—') + '</strong></div>' +
      '</div>' +
      '<div class="preview-draft"><span class="preview-draft-icon">' + ui.icon('sparkles', 16) + '</span><div><strong>Assistant draft — human review required</strong><p>' + U.esc(report.summary) + '</p></div></div>' +
      '<div class="preview-section"><h3>Event evidence</h3>' +
      (events.length ? '<div class="table-wrap"><table class="data-table compact-table"><thead><tr><th>Event</th><th>Type</th><th>Severity</th><th>Zone</th><th>Occurred</th><th>Status</th><th>Evidence</th></tr></thead><tbody>' +
        events.map(function (e) {
          return '<tr><td class="mono tiny">' + e.id + '</td><td>' + D.eventTypes[e.type].label + '</td><td>' + ui.sevBadge(e.severity) + '</td><td>' + U.esc(D.zoneName(e.zoneId)) + '</td><td>' + U.fmtTime(e.occurredAt) + '</td><td>' + ui.statusBadge(e.status) + '</td><td class="mono tiny">' + e.evidence.snapshot + '<br>' + e.evidence.clip + '</td></tr>';
        }).join('') + '</tbody></table></div>' : '<p class="muted small">No events in this period.</p>') +
      '</div>' +
      '<div class="preview-section"><h3>Operator decisions</h3>' +
      (stats.events.filter(function (e) { return e.decision; }).length ? '<div class="preview-decisions">' +
        stats.events.filter(function (e) { return e.decision; }).slice(0, 6).map(function (e) {
          return '<div class="preview-decision"><span class="badge tone-' + (e.decision.action === 'confirmed' ? 'green' : e.decision.action === 'dismissed' ? 'slate' : 'purple') + ' soft">' + e.decision.action + '</span><span><strong>' + e.id + '</strong> · ' + D.eventTypes[e.type].label + '</span><small>' + U.esc(e.decision.by) + ' · ' + U.fmtDateTime(e.decision.at) + (e.decision.reason ? ' · ' + U.esc(e.decision.reason) : '') + '</small></div>';
        }).join('') + '</div>' : '<p class="muted small">No decisions recorded in this period.</p>') +
      '</div>' +
      '<div class="preview-sign"><div><span>Prepared by</span><strong>' + U.esc(report.createdBy) + '</strong><small>' + U.fmtDate(report.createdAt) + '</small></div><div><span>Approved by</span><strong>' + U.esc(report.approvedBy || 'Pending review') + '</strong><small>' + (report.approvedAt ? U.fmtDate(report.approvedAt) : '—') + '</small></div></div>' +
      '<p class="form-note">' + ui.icon('lock', 13) + ' Exports and approvals are written to the audit log. The final report is attributed to the human approver.</p>' +
      '</div>';

    const footer = '<button type="button" class="btn btn-ghost" data-close="1">Close</button>' +
      '<button type="button" class="btn btn-ghost" data-export-format="csv" data-report="' + report.id + '">' + ui.icon('download', 14) + '<span>CSV</span></button>' +
      '<button type="button" class="btn btn-ghost" data-export-format="html" data-report="' + report.id + '">' + ui.icon('download', 14) + '<span>HTML</span></button>' +
      (report.status !== 'Issued' && eng.role() !== 'auditor' ? '<button type="button" class="btn btn-primary" data-issue="' + report.id + '">' + ui.icon('check', 14) + '<span>Approve &amp; issue</span></button>' : '');

    const modal = ui.modal({ title: 'Report preview', body: body, footer: footer, width: 900 });

    modal.querySelectorAll('[data-export-format]').forEach(function (el) {
      el.addEventListener('click', function () {
        exportReport(report, el.getAttribute('data-export-format'));
      });
    });
    const issueBtn = modal.querySelector('[data-issue]');
    if (issueBtn) {
      issueBtn.addEventListener('click', function () {
        eng.issueReport(report.id);
        ui.closeModal();
        ui.toast({ tone: 'success', title: 'Report issued', text: report.id + ' · approved by ' + eng.currentUser() });
        SS.app.refresh();
      });
    }
  }

  function generateModal() {
    const start = U.toLocalInput(new Date(Date.now() - 7 * 864e5));
    const end = U.toLocalInput(new Date());
    const zones = [{ value: 'all', label: 'All zones' }].concat(eng.state.zones.map(function (z) {
      return { value: z.id, label: z.name };
    }));
    const modal = ui.modal({
      title: 'Generate report',
      width: 600,
      body: '<form class="form" id="report-form">' +
        '<label class="field"><span>Report title</span><input id="report-title" type="text" value="Safety summary" placeholder="Report title"></label>' +
        '<div class="field-row">' +
        '<label class="field"><span>From</span><input id="report-start" type="date" value="' + start + '"></label>' +
        '<label class="field"><span>To</span><input id="report-end" type="date" value="' + end + '"></label>' +
        '</div>' +
        '<label class="field"><span>Scope</span><select id="report-zone">' + zones.map(function (z) { return '<option value="' + z.value + '">' + U.esc(z.label) + '</option>'; }).join('') + '</select></label>' +
        '<label class="check-row"><input type="checkbox" id="report-draft" checked><span><strong>Include assistant draft</strong><small>Generates a narrative summary from stored events for a human to review and edit before issue.</small></span></label>' +
        '<p class="form-note">' + ui.icon('info', 13) + ' The report is assembled from stored events and operator decisions. The assistant drafts; a human approves.</p>' +
        '</form>',
      footer: '<button type="button" class="btn btn-ghost" data-close="1">Cancel</button>' +
        '<button type="button" class="btn btn-primary" id="report-generate">' + ui.icon('sparkles', 15) + '<span>Generate draft</span></button>'
    });

    modal.querySelector('#report-generate').addEventListener('click', function () {
      const title = modal.querySelector('#report-title').value.trim() || 'Safety summary';
      const periodStart = modal.querySelector('#report-start').value;
      const periodEnd = modal.querySelector('#report-end').value;
      const zone = modal.querySelector('#report-zone').value;
      const includeDraft = modal.querySelector('#report-draft').checked;
      if (!periodStart || !periodEnd || new Date(periodStart) > new Date(periodEnd)) {
        ui.toast({ tone: 'warning', title: 'Check the period', text: 'The start date must be before the end date.' });
        return;
      }
      const report = eng.generateReport({ title: title, periodStart: periodStart, periodEnd: periodEnd, zone: zone, includeDraft: includeDraft });
      ui.closeModal();
      ui.toast({ tone: 'success', title: 'Draft report generated', text: report.id + ' · ' + report.events + ' events · review before issue' });
      SS.app.refresh();
      setTimeout(function () { previewReport(report); }, 220);
    });
  }

  SS.screens = SS.screens || {};
  SS.screens.reports = {
    title: 'Reports & audit',
    render: function () {
      const reports = eng.state.reports;
      const audit = eng.state.audit;
      const reportCounts = {
        all: reports.length,
        issued: reports.filter(function (r) { return r.status === 'Issued'; }).length,
        draft: reports.filter(function (r) { return r.status === 'Draft'; }).length
      };

      return '' +
        ui.pageHead('Reports &amp; audit',
          'Audit-ready evidence, operator decisions and a complete export trail',
          '<button type="button" class="btn btn-ghost" data-action="export-audit">' + ui.icon('download', 16) + '<span>Export audit log</span></button>' +
          '<button type="button" class="btn btn-primary" data-action="generate-report">' + ui.icon('plus', 16) + '<span>Generate report</span></button>') +

        ui.tabs([
          { id: 'reports', label: 'Reports', count: reports.length },
          { id: 'audit', label: 'Audit log', count: audit.length }
        ], reportState.tab, { cls: 'page-tabs' }) +

        (reportState.tab === 'reports' ?
          '<div class="table-card card">' +
          '<div class="table-toolbar">' +
          ui.searchBox('report-search', 'Search report, ID, zone or author…', reportState.search) +
          ui.select('report-status', [{ value: 'all', label: 'All statuses' }, { value: 'Draft', label: 'Draft' }, { value: 'Issued', label: 'Issued' }], reportState.status) +
          '<span class="toolbar-count">' + reportCounts.all + ' reports · ' + reportCounts.issued + ' issued</span>' +
          '</div>' +
          '<div class="table-wrap"><table class="data-table report-table"><thead><tr><th>Report</th><th>Period</th><th>Scope</th><th>Created by</th><th>Status</th><th>Events</th><th></th></tr></thead><tbody id="report-tbody">' + reportRows() + '</tbody></table></div>' +
          '<div class="table-foot"><span class="muted small">Draft reports require human review before issue. Exports are logged with user and timestamp.</span><span class="badge tone-slate soft">Retention ' + D.site.retentionDays + ' days</span></div>' +
          '</div>'
          :
          '<div class="table-card card">' +
          '<div class="table-toolbar">' +
          ui.select('audit-category', [
            { value: 'all', label: 'All categories' },
            { value: 'auth', label: 'Authentication' },
            { value: 'config', label: 'Configuration' },
            { value: 'alert', label: 'Alert decisions' },
            { value: 'report', label: 'Reports' },
            { value: 'export', label: 'Exports' },
            { value: 'system', label: 'System' }
          ], reportState.category) +
          '<span class="toolbar-count">' + audit.length + ' entries · newest first</span>' +
          '</div>' +
          '<div class="table-wrap"><table class="data-table audit-table"><thead><tr><th>Time</th><th>User</th><th>Category</th><th>Action</th><th>Detail</th></tr></thead><tbody>' + auditRows() + '</tbody></table></div>' +
          '<div class="table-foot"><span class="muted small">Audit records include authentication, configuration changes, alert decisions and exports. Records are append-only.</span><span class="badge tone-green soft">Append-only</span></div>' +
          '</div>') +
        '<div class="reports-note">' + ui.icon('info', 15) + '<p>Reports are generated from the same stored events that feed the dashboard. Evidence references are placeholders in this wireframe; implementation links them to stored snapshots and clips.</p></div>';
    },
    mount: function () {
      document.querySelectorAll('[data-tab]').forEach(function (el) {
        el.addEventListener('click', function () {
          reportState.tab = el.getAttribute('data-tab');
          SS.app.refresh();
        });
      });

      const search = document.getElementById('report-search');
      const tbody = document.getElementById('report-tbody');
      if (search && tbody) {
        search.addEventListener('input', function () {
          reportState.search = search.value.trim();
          const rows = Array.prototype.slice.call(tbody.querySelectorAll('tr'));
          let visible = 0;
          rows.forEach(function (row) {
            const show = !reportState.search || row.textContent.toLowerCase().indexOf(reportState.search.toLowerCase()) !== -1;
            row.hidden = !show;
            if (show) visible++;
          });
          if (!rows.length) return;
        });
      }

      const statusSelect = document.getElementById('report-status');
      if (statusSelect) {
        statusSelect.addEventListener('change', function () {
          reportState.status = statusSelect.value;
          SS.app.refresh();
        });
      }

      const catSelect = document.getElementById('audit-category');
      if (catSelect) {
        catSelect.addEventListener('change', function () {
          reportState.category = catSelect.value;
          SS.app.refresh();
        });
      }

      document.querySelectorAll('[data-preview]').forEach(function (el) {
        el.addEventListener('click', function () {
          const report = eng.reportById(el.getAttribute('data-preview'));
          if (report) previewReport(report);
        });
      });

      document.querySelectorAll('[data-export]').forEach(function (el) {
        el.addEventListener('click', function () {
          const report = eng.reportById(el.getAttribute('data-export'));
          if (report) exportReport(report, 'html');
        });
      });

      const generate = document.querySelector('[data-action="generate-report"]');
      if (generate) generate.addEventListener('click', generateModal);

      const exportAudit = document.querySelector('[data-action="export-audit"]');
      if (exportAudit) {
        exportAudit.addEventListener('click', function () {
          const rows = [['Time', 'User', 'Category', 'Action', 'Detail']];
          eng.state.audit.forEach(function (entry) {
            rows.push([U.fmtDateTime(entry.at), entry.user, entry.category, entry.action, entry.detail]);
          });
          U.download('safesite-audit-log-' + U.toLocalInput(new Date()) + '.csv', 'text/csv;charset=utf-8', U.csv(rows));
          eng.markExport(null, 'Audit CSV');
          ui.toast({ tone: 'success', title: 'Audit log exported', text: eng.state.audit.length + ' entries · CSV' });
        });
      }
    }
  };
})();
