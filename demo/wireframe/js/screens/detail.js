(function () {
  const SS = window.SS;
  const D = SS.data;
  const U = SS.util;
  const ui = SS.ui;
  const eng = SS.engine;

  const detailState = {
    evidence: 'snapshot',
    redact: false
  };

  function infoRow(label, value, cls) {
    return '<div class="info-row"><span class="info-label">' + label + '</span><span class="info-value' + (cls ? ' ' + cls : '') + '">' + value + '</span></div>';
  }

  function decisionModal(event, action) {
    const titleMap = { confirmed: 'Confirm alert', dismissed: 'Dismiss alert', escalated: 'Escalate alert' };
    let fields = '';
    if (action === 'dismissed') {
      fields = '<label class="field"><span>Reason <em>*</em></span><select id="decision-reason">' +
        '<option value="False positive">False positive</option>' +
        '<option value="Duplicate">Duplicate of an earlier alert</option>' +
        '<option value="Authorized activity">Authorized activity</option>' +
        '<option value="Insufficient evidence">Insufficient evidence</option>' +
        '<option value="Other">Other</option>' +
        '</select></label>';
    }
    if (action === 'escalated') {
      fields = '<label class="field"><span>Escalate to</span><select id="decision-target">' +
        '<option>S. Nour · Factory manager</option>' +
        '<option>H. Fathy · Maintenance</option>' +
        '<option>EHS officer · Safety committee</option>' +
        '</select></label>' +
        '<label class="field"><span>Reason</span><select id="decision-reason">' +
        '<option>Serious violation requiring manager review</option>' +
        '<option>Repeat violation in the same zone</option>' +
        '<option>Evidence unclear — needs human inspection</option>' +
        '</select></label>';
    }
    const body = '<form class="form" id="decision-form">' +
      '<div class="modal-event-summary">' +
      '<span class="event-type-icon tone-' + D.eventTypes[event.type].tone + '">' + ui.icon(D.eventTypes[event.type].icon, 18) + '</span>' +
      '<div><strong>' + D.eventTypes[event.type].label + '</strong><small>' + event.id + ' · ' + U.esc(D.zoneName(event.zoneId)) + ' · ' + event.cameraId + '</small></div>' +
      '</div>' +
      fields +
      '<label class="field"><span>Note ' + (action === 'confirmed' ? '(optional)' : '') + '</span><textarea id="decision-note" rows="3" placeholder="What did you observe in the evidence?"></textarea></label>' +
      '<p class="form-note">' + ui.icon('lock', 13) + ' The decision, your name and the timestamp are written to the audit log.</p>' +
      '</form>';

    const primaryClass = action === 'dismissed' ? 'btn-ghost' : action === 'escalated' ? 'btn-danger' : 'btn-primary';
    const modal = ui.modal({
      title: titleMap[action],
      width: 540,
      body: body,
      footer: '<button type="button" class="btn btn-ghost" data-close="1">Cancel</button>' +
        '<button type="button" class="btn ' + primaryClass + '" id="decision-submit">' + ui.icon(action === 'dismissed' ? 'x' : action === 'escalated' ? 'arrowRight' : 'check', 15) + '<span>' + titleMap[action] + '</span></button>'
    });

    modal.querySelector('#decision-submit').addEventListener('click', function () {
      const note = modal.querySelector('#decision-note').value.trim();
      const reasonEl = modal.querySelector('#decision-reason');
      const targetEl = modal.querySelector('#decision-target');
      const updated = eng.decideEvent(event.id, action, {
        note: note,
        reason: reasonEl ? reasonEl.value : '',
        escalateTo: targetEl ? targetEl.value.split(' · ')[0] : ''
      });
      ui.closeModal();
      if (updated) {
        ui.toast({
          tone: action === 'dismissed' ? 'info' : action === 'escalated' ? 'critical' : 'success',
          title: 'Alert ' + action,
          text: event.id + ' · decision logged by ' + eng.currentUser()
        });
      }
      SS.app.refresh();
    });
  }

  function timeline(event) {
    const items = [
      {
        at: event.occurredAt,
        title: 'Detection captured',
        text: 'Rule ' + event.ruleId + ' matched on ' + event.cameraId + ' · confidence ' + Math.round(event.confidence * 100) + '%',
        tone: 'teal', icon: 'camera'
      },
      {
        at: event.receivedAt,
        title: 'Event published to event API',
        text: 'Structured event ' + event.id + ' · latency ' + event.latencyMs + ' ms · schema v1.0',
        tone: 'blue', icon: 'zap'
      }
    ];
    if (event.decision) {
      items.push({
        at: event.decision.at,
        title: 'Operator decision · ' + event.decision.action,
        text: event.decision.by + (event.decision.reason ? ' · ' + event.decision.reason : '') + (event.decision.escalateTo ? ' → ' + event.decision.escalateTo : ''),
        tone: event.decision.action === 'confirmed' ? 'green' : event.decision.action === 'dismissed' ? 'slate' : 'purple',
        icon: event.decision.action === 'confirmed' ? 'check' : event.decision.action === 'dismissed' ? 'x' : 'arrowRight'
      });
    } else {
      items.push({
        at: null,
        title: 'Awaiting operator decision',
        text: 'High-consequence actions stay with humans (BR-09).',
        tone: 'amber', icon: 'clock'
      });
    }
    return '<div class="timeline">' + items.map(function (item) {
      return '<div class="timeline-item tone-' + item.tone + '">' +
        '<span class="timeline-dot">' + ui.icon(item.icon, 12) + '</span>' +
        '<div class="timeline-main"><strong>' + item.title + '</strong><p>' + U.esc(item.text) + '</p></div>' +
        (item.at ? '<time>' + U.fmtTime(item.at) + '</time>' : '<time>—</time>') +
        '</div>';
    }).join('') + '</div>';
  }

  SS.screens = SS.screens || {};
  SS.screens.alertDetail = {
    title: 'Alert detail',
    render: function (param) {
      const event = eng.eventById(param);
      if (!event) {
        return ui.pageHead('Alert not found', 'The requested event ID is not in the current demo data.',
          '<button type="button" class="btn btn-primary" data-nav="#/alerts">' + ui.icon('arrowLeft', 15) + '<span>Back to alerts</span></button>') +
          '<div class="card">' + ui.emptyState('search', 'Unknown event', 'Event IDs reset when the demo data is reset.') + '</div>';
      }
      const camera = eng.cameraById(event.cameraId);
      const zone = eng.zoneById(event.zoneId);
      const rule = eng.ruleById(event.ruleId);
      const related = eng.eventsForZone(event.zoneId, 4).filter(function (e) { return e.id !== event.id; }).slice(0, 3);
      const meta = D.eventTypes[event.type];
      const open = event.status === 'open';
      const decision = event.decision;

      return '<div class="detail-head">' +
        '<a class="crumb" href="#/alerts">' + ui.icon('arrowLeft', 14) + '<span>Alerts</span></a>' +
        '<div class="detail-title-row">' +
        '<div class="detail-title-main">' +
        '<span class="event-type-icon large tone-' + meta.tone + '">' + ui.icon(meta.icon, 22) + '</span>' +
        '<div><h1>' + meta.label + '</h1><p><span class="mono">' + event.id + '</span> · ' + U.esc(zone ? zone.name : event.zoneId) + ' · ' + event.cameraId + '</p></div>' +
        '</div>' +
        '<div class="detail-title-side">' + ui.sevBadge(event.severity) + ui.statusBadge(event.status) +
        '<button type="button" class="btn btn-sm btn-ghost" data-action="ask">' + ui.icon('sparkles', 15) + '<span>Ask assistant</span></button>' +
        '<button type="button" class="btn btn-sm btn-ghost" data-action="export-evidence">' + ui.icon('download', 15) + '<span>Export evidence</span></button>' +
        '</div>' +
        '</div>' +
        '</div>' +

        '<div class="detail-grid">' +
        '<div class="detail-main">' +
        '<div class="card evidence-card">' +
        '<header class="card-head"><div class="card-title-wrap"><h2>Evidence</h2><p>Snapshot and clip reference attached to the event</p></div>' +
        '<div class="segmented">' +
        '<button type="button" class="seg' + (detailState.evidence === 'snapshot' ? ' is-active' : '') + '" data-evidence="snapshot">' + ui.icon('image', 13) + 'Snapshot</button>' +
        '<button type="button" class="seg' + (detailState.evidence === 'clip' ? ' is-active' : '') + '" data-evidence="clip">' + ui.icon('video', 13) + 'Clip</button>' +
        '</div></header>' +
        '<div class="card-body">' +
        '<div class="evidence-frame">' +
        SS.scenes.frame(camera, {
          highlight: event.type,
          timestamp: U.fmtDateTime(event.occurredAt),
          evidence: true,
          redact: detailState.redact,
          compact: false
        }) +
        (detailState.evidence === 'clip' ? '<div class="evidence-clip-overlay"><button type="button" class="clip-play" data-action="play-clip" aria-label="Play clip">' + ui.icon('play', 30) + '</button><span class="clip-duration">' + event.evidence.duration + ' · evidence clip</span></div>' : '') +
        '</div>' +
        '<div class="evidence-toolbar">' +
        '<div class="evidence-tools-left">' +
        ui.toggle({ checked: detailState.redact, attrs: 'data-action="toggle-redact"', label: 'Redact faces' }) +
        '<span class="toolbar-note">' + ui.icon('info', 13) + ' Redaction is on by default for roles without identity access.</span>' +
        '</div>' +
        '<div class="evidence-tools-right">' +
        '<button type="button" class="btn btn-xs btn-ghost" data-action="download-snapshot">' + ui.icon('download', 13) + '<span>' + (detailState.evidence === 'clip' ? 'Clip' : 'Snapshot') + '</span></button>' +
        '<button type="button" class="btn btn-xs btn-ghost" data-nav="#/live/' + camera.id + '">' + ui.icon('external', 13) + '<span>Open camera</span></button>' +
        '</div>' +
        '</div>' +
        '</div>' +
        '</div>' +

        '<div class="card">' +
        '<header class="card-head"><div class="card-title-wrap"><h2>Detection &amp; rule</h2><p>Why this event exists</p></div><span class="badge tone-teal soft">' + event.ruleId + '</span></header>' +
        '<div class="card-body">' +
        '<div class="info-list two-col">' +
        infoRow('Model', '<span class="mono tiny">' + U.esc(camera.model) + '</span>') +
        infoRow('Class', meta.label) +
        infoRow('Confidence', '<span class="mono">' + Math.round(event.confidence * 100) + '%</span>') +
        infoRow('Zone schedule', U.esc(rule ? rule.schedule : (zone ? zone.schedule : '—'))) +
        infoRow('Threshold', U.esc(rule ? rule.threshold : '—')) +
        infoRow('Debounce', U.esc(rule ? rule.debounce : '—')) +
        infoRow('Rule', U.esc(rule ? rule.name : event.ruleId)) +
        infoRow('Latency', '<span class="mono">' + event.latencyMs + ' ms</span>') +
        '</div>' +
        '</div>' +
        '</div>' +

        '<div class="card">' +
        '<header class="card-head"><div class="card-title-wrap"><h2>Event timeline</h2><p>Detection → API → human decision</p></div></header>' +
        '<div class="card-body">' + timeline(event) + '</div>' +
        '</div>' +
        '</div>' +

        '<aside class="detail-side">' +
        '<div class="card ' + (open ? 'decision-card is-open' : 'decision-card') + '">' +
        '<header class="card-head"><div class="card-title-wrap"><h2>Operator decision</h2><p>' + (open ? 'Review the evidence, then decide' : 'Recorded and immutable') + '</p></div>' + (open ? '<span class="badge tone-amber soft">' + ui.icon('clock', 12) + ' Awaiting review</span>' : '') + '</header>' +
        '<div class="card-body">' +
        (open ?
          '<label class="field"><span>Review note <em>(optional)</em></span><textarea id="decision-note" rows="3" placeholder="What did you observe?"></textarea></label>' +
          '<div class="decision-actions">' +
          '<button type="button" class="btn btn-primary full-width" data-decision="confirmed">' + ui.icon('check', 16) + '<span>Confirm violation</span></button>' +
          '<div class="decision-row">' +
          '<button type="button" class="btn btn-ghost" data-decision="escalated">' + ui.icon('arrowRight', 15) + '<span>Escalate</span></button>' +
          '<button type="button" class="btn btn-ghost" data-decision="dismissed">' + ui.icon('x', 15) + '<span>Dismiss</span></button>' +
          '</div>' +
          '</div>' +
          '<p class="form-note">' + ui.icon('lock', 13) + ' Decision, user and timestamp are written to the audit log. No high-consequence action is autonomous (FR-13).</p>'
          :
          '<div class="decision-result">' +
          '<span class="decision-icon tone-' + (decision.action === 'confirmed' ? 'green' : decision.action === 'dismissed' ? 'slate' : 'purple') + '">' + ui.icon(decision.action === 'confirmed' ? 'checkCircle' : decision.action === 'dismissed' ? 'xCircle' : 'arrowRight', 20) + '</span>' +
          '<div><strong>' + decision.action.charAt(0).toUpperCase() + decision.action.slice(1) + '</strong><p>' + U.esc(decision.by) + ' · ' + U.fmtDateTime(decision.at) + '</p>' +
          (decision.reason ? '<p class="decision-reason">' + U.esc(decision.reason) + '</p>' : '') +
          (decision.note ? '<p class="decision-note">“' + U.esc(decision.note) + '”</p>' : '') +
          (decision.escalateTo ? '<p class="decision-reason">Escalated to ' + U.esc(decision.escalateTo) + '</p>' : '') +
          '</div></div>' +
          '<p class="form-note">' + ui.icon('lock', 13) + ' This entry is part of the audit trail and cannot be edited.</p>') +
        '</div>' +
        '</div>' +

        ui.card({
          title: 'Location',
          body: '<div class="info-list">' +
            infoRow('Camera', '<span class="mono">' + camera.id + '</span> · ' + U.esc(camera.name)) +
            infoRow('Zone', U.esc(zone ? zone.name : event.zoneId)) +
            infoRow('Zone type', '<span class="badge tone-slate soft">' + (zone ? zone.type : '—') + '</span>') +
            infoRow('Edge node', '<span class="mono tiny">' + camera.edge + '</span>') +
            '</div>' +
            '<button type="button" class="btn btn-sm btn-ghost full-width" data-nav="#/live/' + camera.id + '">' + ui.icon('camera', 14) + '<span>Open live camera</span></button>'
        }) +

        ui.card({
          title: 'Related events',
          subtitle: zone ? zone.name : '',
          body: related.length ? '<div class="event-list compact">' + related.map(function (e) { return ui.eventRow(e); }).join('') + '</div>' : '<p class="muted small">No related events in the same zone.</p>'
        }) +

        '<div class="card tip-card">' +
        '<div class="tip-icon">' + ui.icon('sparkles', 18) + '</div>' +
        '<div><strong>Ask the assistant</strong><p>“Summarise this event and check for related incidents in the same zone.”</p>' +
        '<button type="button" class="btn btn-xs btn-ghost" data-action="ask">Open assistant ' + ui.icon('arrowRight', 12) + '</button></div>' +
        '</div>' +
        '</aside>' +
        '</div>';
    },
    mount: function (param) {
      const event = eng.eventById(param);
      if (!event) return;

      document.querySelectorAll('[data-evidence]').forEach(function (el) {
        el.addEventListener('click', function () {
          detailState.evidence = el.getAttribute('data-evidence');
          SS.app.refresh();
        });
      });

      const redactToggle = document.querySelector('[data-action="toggle-redact"]');
      if (redactToggle) {
        redactToggle.addEventListener('change', function () {
          detailState.redact = redactToggle.checked;
          SS.app.refresh();
        });
      }

      document.querySelectorAll('[data-decision]').forEach(function (el) {
        el.addEventListener('click', function () {
          decisionModal(event, el.getAttribute('data-decision'));
        });
      });

      const playClip = document.querySelector('[data-action="play-clip"]');
      if (playClip) {
        playClip.addEventListener('click', function () {
          ui.toast({ tone: 'info', title: 'Clip playback is mocked', text: 'The wireframe uses a static evidence frame; real clips arrive with the detection pipeline.' });
        });
      }

      const download = document.querySelector('[data-action="download-snapshot"]');
      if (download) {
        download.addEventListener('click', function () {
          const content = 'SafeSite AI — evidence reference (mock)\n\nEvent: ' + event.id + '\nType: ' + D.eventTypes[event.type].label + '\nCamera: ' + event.cameraId + '\nZone: ' + D.zoneName(event.zoneId) + '\nOccurred: ' + U.fmtDateTime(event.occurredAt) + '\nConfidence: ' + Math.round(event.confidence * 100) + '%\nRule: ' + event.ruleId + '\nSnapshot: ' + event.evidence.snapshot + '\nClip: ' + event.evidence.clip + '\n';
          U.download(event.id + '-evidence.txt', 'text/plain', content);
          eng.logAudit({ user: eng.currentUser(), category: 'export', action: 'Evidence exported', detail: event.id + ' · ' + event.evidence.snapshot });
          ui.toast({ tone: 'success', title: 'Evidence reference exported', text: event.id + ' · export logged in audit trail' });
        });
      }

      document.querySelectorAll('[data-action="ask"]').forEach(function (el) {
        el.addEventListener('click', function () {
          try { sessionStorage.setItem('safesite.assist.event', event.id); } catch (err) { /* storage unavailable on file:// */ }
          location.hash = '#/assistant';
        });
      });

      const exportEvidence = document.querySelector('[data-action="export-evidence"]');
      if (exportEvidence) {
        exportEvidence.addEventListener('click', function () {
          const payload = {
            event_id: event.id,
            schema_version: '1.0',
            type: event.type,
            severity: event.severity,
            status: event.status,
            camera_id: event.cameraId,
            zone_id: event.zoneId,
            rule_id: event.ruleId,
            confidence: event.confidence,
            occurred_at: event.occurredAt,
            evidence: event.evidence,
            decision: event.decision
          };
          U.download(event.id + '-event.json', 'application/json', JSON.stringify(payload, null, 2));
          eng.logAudit({ user: eng.currentUser(), category: 'export', action: 'Event JSON exported', detail: event.id + ' · event schema v1.0' });
          ui.toast({ tone: 'success', title: 'Event JSON exported', text: event.id + ' · matches the shared event schema' });
        });
      }
    }
  };
})();
