(function () {
  const SS = window.SS;
  const D = SS.data;
  const U = SS.util;
  const ui = SS.ui;
  const eng = SS.engine;

  const SUGGESTIONS = [
    'What happened in the last 24 hours?',
    'Which zone is riskiest this week?',
    'Show me open critical alerts',
    'How many fire alerts this week?',
    'Summarise the chemical store this week',
    'What should we fix first?',
    'Draft a shift report',
    'Are any cameras offline?'
  ];

  const GREETING = 'Hi — I can answer questions about the events, zones, rules and reports in this demo site. ' +
    'I only use data stored by the platform, and every claim links back to the alert it came from.';

  const chatState = {
    messages: [{ role: 'assistant', html: '<p>' + U.esc(GREETING) + '</p>' }],
    pending: false,
    focusConsumed: false
  };

  function eventLink(event, label) {
    const meta = D.eventTypes[event.type];
    return '<button type="button" class="chat-cite" data-nav="#/alerts/' + event.id + '" title="Open ' + U.esc(event.id) + '">' +
      ui.icon(meta.icon, 13) + '<span>' + (label || event.id) + '</span></button>';
  }

  function eventLinks(events) {
    if (!events.length) return '';
    return '<div class="chat-cites">' + events.slice(0, 4).map(function (e) { return eventLink(e); }).join('') + '</div>';
  }

  function fact(label, value, tone) {
    return '<div class="chat-fact' + (tone ? ' tone-' + tone : '') + '"><span>' + label + '</span><strong>' + value + '</strong></div>';
  }

  function zoneByName(name) {
    const needle = name.toLowerCase();
    return eng.state.zones.filter(function (zone) {
      return zone.name.toLowerCase().indexOf(needle) !== -1 || zone.short.toLowerCase().indexOf(needle) !== -1;
    })[0];
  }

  function within(date, days) {
    return new Date(date).getTime() >= Date.now() - days * 864e5;
  }

  function openCritical() {
    return eng.openEvents().filter(function (e) { return e.severity === 'critical'; });
  }

  function guidanceFor(type) {
    const map = {
      fire: 'Verify extinguisher access and the evacuation route, then confirm the alert or escalate it to the safety manager.',
      intrusion: 'Check whether the person is authorised for this zone on the current schedule; escalate if the presence is unexplained.',
      blocked_exit: 'Ask housekeeping or maintenance to clear the route, then re-check the camera frame before closing the alert.',
      spill: 'Send the housekeeping crew with a spill kit, mark the area, and confirm the slip hazard is removed.',
      clutter: 'Assign cleanup and verify the walkway width on the next frame before dismissing.'
    };
    return map[type] || 'Review the evidence snapshot and confirm or dismiss the alert with a reason.';
  }

  function eventExplanation(event) {
    const meta = D.eventTypes[event.type];
    const rule = eng.ruleById(event.ruleId);
    const zone = eng.zoneById(event.zoneId);
    const camera = eng.cameraById(event.cameraId);
    return '<p><strong>' + U.esc(meta.label) + '</strong> was flagged on ' + U.esc(camera ? camera.name : event.cameraId) +
      ' in ' + U.esc(zone ? zone.name : event.zoneId) + ' at ' + U.fmtTime(event.occurredAt) + '.</p>' +
      '<div class="chat-facts">' +
      fact('Confidence', Math.round(event.confidence * 100) + '%', event.confidence >= 0.85 ? 'green' : 'amber') +
      fact('Rule', rule ? U.esc(rule.id) : U.esc(event.ruleId)) +
      fact('Threshold', rule ? U.esc(rule.threshold) : '—') +
      fact('Status', U.esc(event.status)) +
      '</div>' +
      '<p>The model matched this pattern with enough confidence to open an alert. ' + U.esc(guidanceFor(event.type)) + '</p>' +
      eventLinks([event]) +
      '<p class="chat-small">I can explain the detection, but a human must confirm or dismiss it — the decision stays in the audit trail.</p>';
  }

  function answerFor(question) {
    const q = question.toLowerCase();

    if (/^(hi|hello|hey)\b/.test(q)) {
      return '<p>Hello. Ask me about open alerts, risk by zone, event trends, camera status or reports.</p>';
    }

    if (q.indexOf('draft') !== -1 || q.indexOf('report') !== -1) {
      const week = eng.reportStats(U.toLocalInput(new Date(Date.now() - 6 * 864e5)), U.toLocalInput(new Date()), 'all');
      const topType = Object.keys(week.byType).sort(function (a, b) { return week.byType[b] - week.byType[a]; })[0];
      return '<p>I can prepare a draft shift summary from the last 7 days:</p>' +
        '<div class="chat-facts">' +
        fact('Events', week.count) +
        fact('Critical', week.critical, week.critical ? 'red' : 'green') +
        fact('Top type', topType ? U.esc(D.eventTypes[topType].label) : '—') +
        '</div>' +
        '<p>A draft is not issued until a supervisor reviews the evidence and approves it.</p>' +
        '<button type="button" class="btn btn-sm btn-primary" data-action="draft-report">' + ui.icon('file', 14) + '<span>Generate draft report</span></button>';
    }

    if (q.indexOf('fire') !== -1 || q.indexOf('smoke') !== -1) {
      const events = eng.state.events.filter(function (e) { return e.type === 'fire' && within(e.occurredAt, 7); });
      const open = events.filter(function (e) { return e.status === 'open'; });
      return '<p><strong>' + events.length + ' fire/smoke events</strong> were recorded in the last 7 days' +
        (open.length ? ', including <strong>' + open.length + ' still open</strong>.' : '; none are open now.') + '</p>' +
        '<p>Fire rules alert at CRITICAL severity because smoke can precede a serious incident by minutes. Review extinguisher access and the nearest exit route first.</p>' +
        eventLinks(events) +
        '<p class="chat-small">Fire events are the highest severity-weighted contributor this week.</p>';
    }

    if (q.indexOf('riskiest') !== -1 || q.indexOf('worst') !== -1 || q.indexOf('zone') !== -1 && q.indexOf('risk') !== -1) {
      const ranked = eng.riskByZone(7);
      const top = ranked[0];
      const second = ranked[1];
      const topType = top.topType ? D.eventTypes[top.topType].label : 'mixed events';
      return '<p><strong>' + U.esc(top.zone.name) + '</strong> is the highest-risk zone this week.</p>' +
        '<div class="chat-facts">' +
        fact('Risk score', top.score, 'red') +
        fact('Events', top.events) +
        fact('Critical', top.critical, top.critical ? 'red' : 'green') +
        fact('Dominant type', U.esc(topType)) +
        '</div>' +
        '<p>The score is severity-weighted, not just a raw event count. ' + U.esc(topType) + ' dominates here. ' +
        (second ? U.esc(second.zone.name) + ' is next at ' + second.score + '.' : '') + '</p>' +
        '<p>Suggested first action: ' + U.esc(guidanceFor(top.topType || 'clutter')) + '</p>' +
        eventLinks(eng.eventsForZone(top.zone.id, 4));
    }

    if (q.indexOf('critical') !== -1 || q.indexOf('open') !== -1) {
      const list = openCritical();
      const allOpen = eng.openEvents();
      if (!list.length) {
        return '<p>There are <strong>no open critical alerts</strong> right now. ' + allOpen.length + ' other alerts remain open.</p>' +
          eventLinks(allOpen);
      }
      return '<p>There ' + (list.length === 1 ? 'is' : 'are') + ' <strong>' + list.length + ' open critical alert' + (list.length === 1 ? '' : 's') + '</strong>, with ' + allOpen.length + ' alerts open in total.</p>' +
        '<p>The oldest critical alert is <strong>' + list[0].id + '</strong> (' + U.esc(D.eventTypes[list[0].type].label) + ' in ' + U.esc(D.zoneName(list[0].zoneId)) + ', ' + U.timeAgo(list[0].occurredAt) + '). Critical alerts should be reviewed before lower-severity items.</p>' +
        eventLinks(list);
    }

    if (q.indexOf('chemical') !== -1) {
      const zone = zoneByName('chemical');
      if (!zone) return '<p>I could not match that zone name.</p>';
      const events = eng.eventsForZone(zone.id, 20).filter(function (e) { return within(e.occurredAt, 7); });
      const open = events.filter(function (e) { return e.status === 'open'; });
      return '<p><strong>' + U.esc(zone.name) + '</strong> had <strong>' + events.length + ' events</strong> in the last 7 days' +
        (open.length ? ', with <strong>' + open.length + ' open</strong>.' : ', all resolved.') + '</p>' +
        '<p>The zone is a <strong>' + U.esc(zone.type) + '</strong> area on ' + U.esc(zone.schedule) + '. Flammable storage makes fire and obstruction events here higher-consequence than the same event elsewhere.</p>' +
        eventLinks(events) +
        '<p>Recommended follow-up: check drum spacing and keep extinguisher access clear before the next shift.</p>';
    }

    if (q.indexOf('24') !== -1 || q.indexOf('today') !== -1 || q.indexOf('yesterday') !== -1) {
      const c = eng.counts();
      const types = eng.typeCounts(1);
      const top = Object.keys(types).sort(function (a, b) { return types[b] - types[a]; })[0];
      return '<p>In the last 24 hours the platform recorded <strong>' + c.events24h + ' events</strong> — ' +
        (c.deltaPct === 0 ? 'flat versus the previous day' : (c.deltaPct > 0 ? 'up ' + c.deltaPct + '%' : 'down ' + Math.abs(c.deltaPct) + '%') + ' versus the previous day') + '.</p>' +
        '<div class="chat-facts">' +
        fact('Open alerts', c.open) +
        fact('Critical open', c.criticalOpen, c.criticalOpen ? 'red' : 'green') +
        fact('Top type', top && types[top] ? U.esc(D.eventTypes[top].label) : 'none') +
        '</div>' +
        eventLinks(eng.recentEvents(4));
    }

    if (q.indexOf('fix') !== -1 || q.indexOf('recommend') !== -1 || q.indexOf('priority') !== -1 || q.indexOf('first') !== -1) {
      const ranked = eng.riskByZone(7);
      const top = ranked[0];
      const criticals = openCritical();
      return '<p>Based on the last 7 days of events, I would prioritise:</p>' +
        '<ol class="chat-list">' +
        '<li><strong>Clear the open critical alerts</strong> (' + criticals.length + ' waiting) before they age further.</li>' +
        '<li><strong>Focus on ' + U.esc(top.zone.name) + '</strong> — highest severity-weighted risk (' + top.score + '), ' + top.events + ' events, ' + top.critical + ' critical.</li>' +
        '<li><strong>Address ' + U.esc(top.topType ? D.eventTypes[top.topType].label : 'the dominant hazard') + '</strong>: ' + U.esc(guidanceFor(top.topType || 'clutter')) + '</li>' +
        '</ol>' + eventLinks(criticals.length ? criticals : eng.eventsForZone(top.zone.id, 3)) +
        '<p class="chat-small">This is a rules-based recommendation, not a generative model output. Validate it against the shift handover.</p>';
    }

    if (q.indexOf('camera') !== -1 || q.indexOf('offline') !== -1 || q.indexOf('health') !== -1) {
      const offline = eng.state.cameras.filter(function (c) { return c.status !== 'online'; });
      const degraded = eng.state.edgeNodes.filter(function (n) { return n.status !== 'online'; });
      return '<p>' + (offline.length
        ? '<strong>' + offline.length + ' camera is offline</strong>: ' + offline.map(function (c) { return U.esc(c.id + ' · ' + c.name); }).join(', ') + '.'
        : 'All cameras are online.') + '</p>' +
        (degraded.length ? '<p>' + degraded.length + ' edge node' + (degraded.length === 1 ? ' is' : 's are') + ' degraded (' + degraded.map(function (n) { return U.esc(n.id); }).join(', ') + '). This can raise detection latency.</p>' : '<p>All edge nodes are healthy.</p>') +
        '<p>Use the health screen to inspect pipeline counters and reconnect sources.</p>' +
        '<button type="button" class="btn btn-sm btn-ghost" data-nav="#/health">' + ui.icon('cpu', 14) + '<span>Open system health</span></button>';
    }

    if (q.indexOf('shift') !== -1) {
      const shifts = eng.eventsByShift(7);
      const peak = shifts.slice().sort(function (a, b) { return b.total - a.total; })[0];
      return '<p>Over the last 7 days, <strong>' + peak.name + '</strong> (' + peak.hours + ') carried the most events: ' + peak.total + ' total, ' + peak.critical + ' critical.</p>' +
        '<div class="chat-facts">' + shifts.map(function (s) {
          return fact(s.name, s.total, s.critical ? 'amber' : null);
        }).join('') + '</div>' +
        '<p>Compare this with the shift handover notes before changing patrol coverage.</p>';
    }

    return '<p>I do not have enough connected data to answer that from the demo dataset.</p>' +
      '<p class="chat-small">I can currently answer questions about events, zones, risk, shifts, camera health and reports. ' +
      'A production assistant would retrieve from the event store and cite evidence — this prototype uses templated answers.</p>';
  }

  function typingBubble() {
    return '<div class="chat-msg assistant"><span class="chat-avatar">' + ui.icon('sparkles', 16) + '</span>' +
      '<div class="chat-bubble typing"><span></span><span></span><span></span></div></div>';
  }

  function messagesHtml() {
    return chatState.messages.map(function (msg) {
      if (msg.role === 'user') {
        return '<div class="chat-msg user"><div class="chat-bubble">' + U.esc(msg.text) + '</div><span class="chat-avatar user">' + U.esc(eng.currentUser().split(/\s+/).map(function (p) { return p.replace('.', '')[0]; }).join('').slice(0, 2)) + '</span></div>';
      }
      return '<div class="chat-msg assistant"><span class="chat-avatar">' + ui.icon('sparkles', 16) + '</span><div class="chat-bubble">' + msg.html + '</div></div>';
    }).join('') + (chatState.pending ? typingBubble() : '');
  }

  function focusFromHandoff() {
    if (chatState.focusConsumed) return;
    let id = null;
    try { id = sessionStorage.getItem('safesite.assist.event'); } catch (err) { id = null; }
    if (!id) return;
    chatState.focusConsumed = true;
    try { sessionStorage.removeItem('safesite.assist.event'); } catch (err) { /* noop */ }
    const event = eng.eventById(id);
    if (!event) return;
    chatState.messages.push({ role: 'user', text: 'Why was ' + event.id + ' flagged, and what should I do?' });
    chatState.messages.push({ role: 'assistant', html: eventExplanation(event) });
  }

  function openCriticalPanel() {
    const list = openCritical();
    return '<div class="side-card card">' +
      '<div class="side-card-head"><h3>Open critical alerts</h3><span class="badge tone-red soft">' + list.length + '</span></div>' +
      (list.length ? list.slice(0, 3).map(function (event) {
        return '<button type="button" class="side-event" data-nav="#/alerts/' + event.id + '">' +
          '<span class="event-type-icon tone-' + D.eventTypes[event.type].tone + '">' + ui.icon(D.eventTypes[event.type].icon, 15) + '</span>' +
          '<span class="side-event-main"><strong>' + U.esc(D.eventTypes[event.type].label) + '</strong><small>' + event.id + ' · ' + U.esc(D.zoneName(event.zoneId)) + '</small></span>' +
          '<span class="side-event-time">' + U.timeAgo(event.occurredAt) + '</span>' +
          '</button>';
      }).join('') : '<p class="muted small">No open critical alerts.</p>') +
      '</div>';
  }

  SS.screens = SS.screens || {};
  SS.screens.assistant = {
    title: 'AI assistant',
    render: function () {
      focusFromHandoff();
      return ui.pageHead('Safety assistant',
        'Ask about alerts, zones, risk and reports — every answer cites its evidence',
        '<span class="badge tone-purple soft">' + ui.icon('sparkles', 12) + ' Future module · prototype</span>') +
        '<div class="assistant-layout">' +
        '<section class="chat-panel card">' +
        '<header class="chat-head">' +
        '<span class="assistant-orb">' + ui.icon('sparkles', 20) + '</span>' +
        '<div class="chat-head-main"><h2>SafeSite assistant</h2><p><span class="status-dot online"></span> Grounded in ' + eng.state.events.length + ' stored events · ' + eng.state.cameras.length + ' cameras</p></div>' +
        '<button type="button" class="btn btn-xs btn-ghost" data-action="clear-chat">' + ui.icon('rotate', 13) + '<span>Clear</span></button>' +
        '</header>' +
        '<div class="chat-log" id="chat-log">' + messagesHtml() + '</div>' +
        '<form class="chat-composer" id="chat-form">' +
        '<input id="chat-input" type="text" autocomplete="off" placeholder="Ask about alerts, zones, shifts or reports…" ' + (chatState.pending ? 'disabled' : '') + '>' +
        '<button type="submit" class="btn btn-primary" ' + (chatState.pending ? 'disabled' : '') + '>' + ui.icon('send', 15) + '<span>Send</span></button>' +
        '</form>' +
        '<p class="chat-disclaimer">' + ui.icon('info', 12) + ' Prototype: answers are templated from mock data, not generated by an LLM. No external AI service is called.</p>' +
        '</section>' +
        '<aside class="assistant-aside">' +
        '<div class="side-card card">' +
        '<div class="side-card-head"><h3>Try asking</h3></div>' +
        '<div class="suggest-list">' + SUGGESTIONS.map(function (text) {
          return '<button type="button" class="suggest-chip" data-suggest="' + U.esc(text) + '">' + ui.icon('arrowRight', 12) + '<span>' + U.esc(text) + '</span></button>';
        }).join('') + '</div>' +
        '</div>' +
        openCriticalPanel() +
        '<div class="side-card card grounded-card">' +
        '<div class="side-card-head"><h3>How this is grounded</h3></div>' +
        '<p class="muted small">Answers read from the same event store as the alerts screen. Citations are alert IDs — open one to inspect the snapshot, rule and decision.</p>' +
        '<div class="grounded-list">' +
        '<span>' + ui.icon('database', 13) + ' ' + eng.state.events.length + ' events</span>' +
        '<span>' + ui.icon('sliders', 13) + ' ' + eng.state.rules.length + ' rules</span>' +
        '<span>' + ui.icon('file', 13) + ' ' + eng.state.reports.length + ' reports</span>' +
        '</div>' +
        '</div>' +
        '</aside>' +
        '</div>';
    },
    mount: function () {
      const log = document.getElementById('chat-log');
      if (log) log.scrollTop = log.scrollHeight;

      function send(text) {
        const message = (text || '').trim();
        if (!message || chatState.pending) return;
        chatState.messages.push({ role: 'user', text: message });
        chatState.pending = true;
        SS.app.refresh();
        setTimeout(function () {
          chatState.messages.push({ role: 'assistant', html: answerFor(message) });
          chatState.pending = false;
          if (location.hash.indexOf('/assistant') !== -1) SS.app.refresh();
        }, 600);
      }

      const form = document.getElementById('chat-form');
      if (form) {
        form.addEventListener('submit', function (e) {
          e.preventDefault();
          const input = document.getElementById('chat-input');
          if (!input) return;
          send(input.value);
        });
      }

      document.querySelectorAll('[data-suggest]').forEach(function (el) {
        el.addEventListener('click', function () {
          send(el.getAttribute('data-suggest'));
        });
      });

      const clear = document.querySelector('[data-action="clear-chat"]');
      if (clear) {
        clear.addEventListener('click', function () {
          chatState.messages = [{ role: 'assistant', html: '<p>' + U.esc(GREETING) + '</p>' }];
          chatState.pending = false;
          SS.app.refresh();
        });
      }

      document.querySelectorAll('[data-action="draft-report"]').forEach(function (el) {
        el.addEventListener('click', function () {
          const report = eng.generateReport({
            title: 'Shift summary — assistant draft',
            periodStart: U.toLocalInput(new Date(Date.now() - 6 * 864e5)),
            periodEnd: U.toLocalInput(new Date()),
            zone: 'all',
            includeDraft: true
          });
          ui.toast({
            tone: 'success',
            title: 'Draft report created',
            text: report.id + ' · ' + report.events + ' events · awaiting supervisor approval',
            href: '#/reports',
            actionLabel: 'Open reports'
          });
          SS.app.refresh();
        });
      });
    }
  };
})();
