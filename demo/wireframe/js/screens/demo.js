(function () {
  const SS = window.SS;
  const D = SS.data;
  const U = SS.util;
  const ui = SS.ui;
  const eng = SS.engine;

  const STEPS = [
    {
      title: 'Start on the overview',
      time: '0:00 – 0:45',
      route: '#/dashboard',
      cta: 'Open overview',
      show: [
        'Open alerts, critical count, cameras online and average response time.',
        'The offline camera banner — the platform surfaces blind spots instead of hiding them.',
        'Seven-day trend and risk-by-zone ranking, all from one event store.'
      ],
      say: '“This is the supervisor’s first screen. It answers three questions: what is open, where is the risk, and are we seeing everything?”'
    },
    {
      title: 'Triage a critical alert',
      time: '0:45 – 1:45',
      action: 'open-critical',
      cta: 'Open newest critical alert',
      show: [
        'Evidence snapshot, detection box, confidence and the rule that fired.',
        'Face redaction and the 20-second evidence clip toggle.',
        'Confirm or dismiss — the decision, reason, user and timestamp go to the audit log.'
      ],
      say: '“The AI proposes; the human decides. Every decision is attributable, which is what makes the evidence usable in an audit.”'
    },
    {
      title: 'Ask the assistant',
      time: '1:45 – 2:30',
      action: 'assistant-critical',
      cta: 'Ask about that alert',
      show: [
        'The assistant explains why the alert was flagged using the stored rule and confidence.',
        'Every claim cites an alert ID that opens the evidence.',
        'Ask “Which zone is riskiest this week?” or “Draft a shift report”.'
      ],
      say: '“This is deliberately grounded: it does not invent answers. It retrieves events and cites them — and it says when the data is insufficient.”'
    },
    {
      title: 'Show risk, not just alerts',
      time: '2:30 – 3:15',
      route: '#/risk',
      cta: 'Open risk dashboard',
      show: [
        'Severity-weighted risk by zone, not a raw event count.',
        'Event mix and shift distribution expose patterns operations can act on.',
        'Coverage-gap banner links a high-risk zone back to camera health.'
      ],
      say: '“A single spill is an alert. Twenty spills in one aisle is a process problem. This screen is how the platform turns events into decisions.”'
    },
    {
      title: 'Change policy without code',
      time: '3:15 – 4:00',
      route: '#/config',
      cta: 'Open configuration',
      show: [
        'Drag a zone polygon handle, or disable a rule or service.',
        'Show the audit entry and the “applied without a code change” message.',
        'Point out that services are adoptable in any subset (FR-20).'
      ],
      say: '“Every site has different zones and thresholds. The product promise is configuration, not custom development.”'
    },
    {
      title: 'Close the loop with a report',
      time: '4:00 – 4:30',
      action: 'draft-report',
      cta: 'Generate a draft report',
      show: [
        'Generate a draft from the last 7 days with an assistant-written summary.',
        'Approve and issue it, then export HTML or CSV.',
        'Open the Audit tab to show the report and export entries.'
      ],
      say: '“The evidence chain ends in a document a manager can approve and an auditor can verify.”'
    },
    {
      title: 'Prove the platform is operable',
      time: '4:30 – 5:00',
      action: 'reconnect-offline',
      cta: 'Reconnect the offline camera',
      show: [
        'Camera status, last frame, edge node assignment and uptime.',
        'Reconnect the offline source and show coverage return to full.',
        'Pipeline counters, storage retention and the model version panel.'
      ],
      say: '“A safety system that silently fails is worse than no system. Health and blind spots are first-class screens.”'
    },
    {
      title: 'Close on the value',
      time: '5:00',
      route: '#/dashboard',
      cta: 'Back to overview',
      show: [
        'Summarise: one platform, configurable safety services, human decisions, audit-ready evidence.',
        'State what is mocked and what the pilot will connect.',
        'Invite questions about scope, deployment or the AI roadmap.'
      ],
      say: '“The midterm delivers a working operator experience and a clear path to a single-site pilot: six cameras, one edge node pair, one event store.”'
    }
  ];

  const SCENARIOS = [
    { id: 'fire', type: 'fire', ruleId: 'R-01', label: 'Fire at chemical store', desc: 'Smoke detected · CRITICAL', icon: 'flame', tone: 'red', confidence: 0.91 },
    { id: 'intrusion', type: 'intrusion', ruleId: 'R-03', label: 'Restricted-zone entry', desc: 'Person in loading dock · HIGH', icon: 'shield', tone: 'orange', confidence: 0.88 },
    { id: 'blocked_exit', type: 'blocked_exit', ruleId: 'R-04', label: 'Blocked exit route', desc: 'Obstruction ≥ 60 s · MEDIUM', icon: 'door', tone: 'amber', confidence: 0.86 },
    { id: 'spill', type: 'spill', ruleId: 'R-05', label: 'Spill in aisle', desc: 'Liquid on floor · MEDIUM', icon: 'drop', tone: 'blue', confidence: 0.83 }
  ];

  const demoState = { step: 0 };

  function currentStep() {
    if (demoState.step < 0) demoState.step = 0;
    if (demoState.step >= STEPS.length) demoState.step = STEPS.length - 1;
    return STEPS[demoState.step];
  }

  function stepList() {
    return '<aside class="storyboard-list card">' +
      '<header class="card-head"><div class="card-title-wrap"><h2>Demo storyboard</h2><p>5-minute walkthrough</p></div><span class="badge tone-blue soft">' + (demoState.step + 1) + ' / ' + STEPS.length + '</span></header>' +
      '<div class="storyboard-items">' + STEPS.map(function (step, i) {
        return '<button type="button" class="storyboard-item' + (i === demoState.step ? ' is-active' : '') + (i < demoState.step ? ' is-done' : '') + '" data-step="' + i + '">' +
          '<span class="storyboard-num">' + (i < demoState.step ? ui.icon('check', 12) : (i + 1)) + '</span>' +
          '<span class="storyboard-main"><strong>' + U.esc(step.title) + '</strong><small>' + step.time + '</small></span>' +
          '</button>';
      }).join('') + '</div>' +
      '<footer class="card-foot"><button type="button" class="btn btn-sm btn-ghost full-width" data-action="reset-demo">' + ui.icon('rotate', 14) + '<span>Reset demo data</span></button></footer>' +
      '</aside>';
  }

  function stepDetail() {
    const step = currentStep();
    return '<section class="storyboard-detail card">' +
      '<div class="storyboard-detail-head">' +
      '<span class="storyboard-badge">Step ' + String(demoState.step + 1).padStart(2, '0') + '</span>' +
      '<span class="storyboard-time">' + ui.icon('clock', 13) + ' ' + step.time + '</span>' +
      '</div>' +
      '<h2>' + U.esc(step.title) + '</h2>' +
      '<div class="storyboard-columns">' +
      '<div><h3>What to show</h3><ul class="storyboard-bullets">' + step.show.map(function (item) {
        return '<li>' + ui.icon('checkCircle', 14) + '<span>' + U.esc(item) + '</span></li>';
      }).join('') + '</ul></div>' +
      '<div><h3>Presenter note</h3><blockquote class="storyboard-quote">' + U.esc(step.say) + '</blockquote></div>' +
      '</div>' +
      '<div class="storyboard-actions">' +
      '<button type="button" class="btn btn-primary" data-action="run-step">' + ui.icon(step.action ? 'play' : 'arrowRight', 15) + '<span>' + U.esc(step.cta) + '</span></button>' +
      (demoState.step < STEPS.length - 1 ? '<button type="button" class="btn btn-ghost" data-action="next-step">Next step ' + ui.icon('arrowRight', 14) + '</button>' : '') +
      (demoState.step > 0 ? '<button type="button" class="btn btn-ghost" data-action="prev-step">' + ui.icon('arrowLeft', 14) + '<span>Back</span></button>' : '') +
      '</div>' +
      '</section>';
  }

  function scenarioCard(s) {
    const service = eng.serviceById(D.eventTypes[s.type].service);
    const rule = eng.ruleById(s.ruleId);
    const available = service && service.enabled && rule && rule.enabled;
    return '<button type="button" class="scenario-card' + (available ? '' : ' is-disabled') + '" data-scenario="' + s.id + '">' +
      '<span class="scenario-icon tone-' + s.tone + '">' + ui.icon(s.icon, 20) + '</span>' +
      '<span class="scenario-main"><strong>' + U.esc(s.label) + '</strong><small>' + U.esc(s.desc) + '</small></span>' +
      '<span class="scenario-go">' + (available ? ui.icon('play', 15) : ui.icon('lock', 15)) + '</span>' +
      '</button>';
  }

  function simulatorCard() {
    const sim = eng.state.simulator;
    return '<div class="card demo-control-card">' +
      '<header class="card-head"><div class="card-title-wrap"><h2>Live simulator</h2><p>Generates events while the demo runs</p></div>' + ui.toggle({ checked: sim.running, attrs: 'data-sim-toggle="1"', title: 'Toggle simulator' }) + '</header>' +
      '<div class="sim-body">' +
      '<div class="sim-status"><span class="status-dot ' + (sim.running ? 'online' : 'offline') + '"></span>' + (sim.running ? 'Running — new event every ' + (sim.interval / 1000) + ' s' : 'Paused — no automatic events') + '</div>' +
      '<div class="rate-row"><span>Event interval</span><div class="segmented">' +
      [6, 12, 24].map(function (sec) {
        return '<button type="button" class="segment' + (sim.interval === sec * 1000 ? ' is-active' : '') + '" data-rate="' + sec + '">' + sec + 's</button>';
      }).join('') + '</div></div>' +
      '<button type="button" class="btn btn-sm btn-ghost full-width" data-action="trigger-random">' + ui.icon('zap', 14) + '<span>Trigger a random event</span></button>' +
      '<p class="muted small">The interval is handled by the app shell; pausing does not disable manual scenario buttons.</p>' +
      '</div>' +
      '</div>';
  }

  function mockRealCard() {
    const rows = [
      ['Camera feeds', 'Inline SVG scenes', 'RTSP streams via edge agents'],
      ['Detections', 'Scripted boxes and confidences', 'YOLOv8s-safety on edge GPU'],
      ['Event bus', 'In-browser state + change bus', 'MQTT broker + durable queue'],
      ['Evidence storage', 'Demo references only', 'Object storage, 30-day retention'],
      ['Assistant', 'Templated answers over demo data', 'Retrieval + LLM service (future)'],
      ['Identity', 'Role switcher in the topbar', 'SSO / RBAC provider']
    ];
    return '<div class="card demo-control-card">' +
      '<header class="card-head"><div class="card-title-wrap"><h2>Mock vs. pilot</h2><p>Be explicit when asked what is real</p></div></header>' +
      '<div class="mock-table">' +
      '<div class="mock-head"><span>Area</span><span>This prototype</span><span>Pilot target</span></div>' +
      rows.map(function (row) {
        return '<div class="mock-row"><strong>' + row[0] + '</strong><span>' + row[1] + '</span><span class="mock-real">' + row[2] + '</span></div>';
      }).join('') +
      '</div></div>';
  }

  function runAction(action) {
    if (action === 'open-critical') {
      let event = eng.openEvents()[0];
      if (!event) {
        event = eng.createEvent('fire', { force: true, ruleId: 'R-01', confidence: 0.9 });
      }
      if (event) {
        ui.toast({ tone: 'info', title: 'Opening ' + event.id, text: D.eventTypes[event.type].label + ' · ' + D.zoneName(event.zoneId) });
        location.hash = '#/alerts/' + event.id;
      } else {
        ui.toast({ tone: 'warning', title: 'No alert available', text: 'Fire detection may be disabled. Enable it in Configuration.' });
        location.hash = '#/config';
      }
      return true;
    }
    if (action === 'assistant-critical') {
      const event = eng.openEvents()[0] || eng.recentEvents(1)[0];
      if (event) {
        try { sessionStorage.setItem('safesite.assist.event', event.id); } catch (err) { /* noop */ }
      }
      location.hash = '#/assistant';
      return true;
    }
    if (action === 'draft-report') {
      const report = eng.generateReport({
        title: 'Shift summary — demo draft',
        periodStart: U.toLocalInput(new Date(Date.now() - 6 * 864e5)),
        periodEnd: U.toLocalInput(new Date()),
        zone: 'all',
        includeDraft: true
      });
      ui.toast({ tone: 'success', title: 'Draft generated', text: report.id + ' · awaiting approval' });
      location.hash = '#/reports';
      return true;
    }
    if (action === 'reconnect-offline') {
      const camera = eng.state.cameras.filter(function (c) { return c.status !== 'online'; })[0];
      if (camera) {
        eng.reconnectCamera(camera.id);
        ui.toast({ tone: 'success', title: 'Camera reconnected', text: camera.id + ' · coverage restored' });
      } else {
        ui.toast({ tone: 'info', title: 'All cameras online', text: 'Show the pipeline and model panels instead.' });
      }
      location.hash = '#/health';
      return true;
    }
    return false;
  }

  function triggerScenario(id) {
    const scenario = SCENARIOS.filter(function (s) { return s.id === id; })[0];
    if (!scenario) return;
    const service = eng.serviceById(D.eventTypes[scenario.type].service);
    const rule = eng.ruleById(scenario.ruleId);
    if (!service || !service.enabled || !rule || !rule.enabled) {
      ui.toast({
        tone: 'warning',
        title: 'Service or rule disabled',
        text: 'Enable it in Configuration to run this scenario.',
        href: '#/config',
        actionLabel: 'Open configuration'
      });
      return;
    }
    const event = eng.createEvent(scenario.type, { force: true, ruleId: scenario.ruleId, confidence: scenario.confidence });
    if (!event) {
      ui.toast({ tone: 'warning', title: 'Could not create event', text: 'Check the camera source and rule state.' });
      return;
    }
    ui.toast({ tone: 'critical', title: 'Simulated: ' + scenario.label, text: event.id + ' · opened on ' + event.cameraId });
    location.hash = '#/alerts/' + event.id;
  }

  function resetModal() {
    const modal = ui.modal({
      title: 'Reset demo data',
      width: 500,
      body: '<div class="confirm-body">' + ui.icon('rotate', 24) + '<div><p>Restore all seed events, reports, audit entries, camera states and configuration.</p><p class="muted small">The simulator restarts at 12 seconds and the role returns to Supervisor.</p></div></div>',
      footer: '<button type="button" class="btn btn-ghost" data-close="1">Cancel</button><button type="button" class="btn btn-primary" id="reset-confirm">' + ui.icon('rotate', 14) + '<span>Reset demo</span></button>'
    });
    modal.querySelector('#reset-confirm').addEventListener('click', function () {
      eng.reset();
      demoState.step = 0;
      try { sessionStorage.removeItem('safesite.assist.event'); } catch (err) { /* noop */ }
      ui.closeModal();
      ui.toast({ tone: 'success', title: 'Demo reset', text: 'Seed data restored · simulator running' });
      SS.app.navigate('#/demo');
    });
  }

  SS.screens = SS.screens || {};
  SS.screens.demo = {
    title: 'Replay & storyboard',
    render: function () {
      const step = currentStep();
      return ui.pageHead('Demo & replay',
        'A five-minute path through the product, plus controls to trigger scenarios live',
        '<span class="badge tone-blue soft">' + ui.icon('play', 12) + ' Presenter mode</span>' +
        '<button type="button" class="btn btn-ghost" data-action="reset-demo">' + ui.icon('rotate', 16) + '<span>Reset demo</span></button>') +

        '<div class="storyboard-layout">' +
        stepList() +
        '<div class="storyboard-main">' +
        stepDetail() +
        '<div class="demo-controls">' +
        '<div class="card demo-control-card">' +
        '<header class="card-head"><div class="card-title-wrap"><h2>Trigger a scenario</h2><p>Opens the alert detail immediately</p></div></header>' +
        '<div class="scenario-grid">' + SCENARIOS.map(scenarioCard).join('') + '</div>' +
        '</div>' +
        simulatorCard() +
        '</div>' +
        mockRealCard() +
        '</div>' +
        '</div>' +

        '<div class="demo-footnote">' + ui.icon('info', 15) + '<p>For the midterm, present from this screen with the browser at 1366×768 or larger. Press <kbd>Esc</kbd> to close any modal; role switching is in the topbar.</p></div>';
    },
    mount: function () {
      document.querySelectorAll('[data-step]').forEach(function (el) {
        el.addEventListener('click', function () {
          demoState.step = Number(el.getAttribute('data-step'));
          SS.app.refresh();
        });
      });

      const run = document.querySelector('[data-action="run-step"]');
      if (run) {
        run.addEventListener('click', function () {
          const step = currentStep();
          if (step.action) {
            runAction(step.action);
          } else if (step.route) {
            location.hash = step.route;
          }
        });
      }

      const next = document.querySelector('[data-action="next-step"]');
      if (next) {
        next.addEventListener('click', function () {
          demoState.step++;
          SS.app.refresh();
        });
      }

      const prev = document.querySelector('[data-action="prev-step"]');
      if (prev) {
        prev.addEventListener('click', function () {
          demoState.step--;
          SS.app.refresh();
        });
      }

      document.querySelectorAll('[data-action="reset-demo"]').forEach(function (el) {
        el.addEventListener('click', resetModal);
      });

      document.querySelectorAll('[data-scenario]').forEach(function (el) {
        el.addEventListener('click', function () {
          triggerScenario(el.getAttribute('data-scenario'));
        });
      });

      const simToggle = document.querySelector('[data-sim-toggle]');
      if (simToggle) {
        simToggle.addEventListener('change', function () {
          eng.setSimulator(simToggle.checked);
          ui.toast({
            tone: simToggle.checked ? 'success' : 'warning',
            title: 'Simulator ' + (simToggle.checked ? 'running' : 'paused'),
            text: simToggle.checked ? 'New events arrive every ' + (eng.state.simulator.interval / 1000) + ' seconds.' : 'Manual scenarios still work.'
          });
          SS.app.refresh();
        });
      }

      document.querySelectorAll('[data-rate]').forEach(function (el) {
        el.addEventListener('click', function () {
          const seconds = Number(el.getAttribute('data-rate'));
          eng.setSimulatorRate(seconds * 1000);
          ui.toast({ tone: 'info', title: 'Simulator interval set', text: 'New event every ' + seconds + ' seconds' });
          SS.app.refresh();
        });
      });

      const random = document.querySelector('[data-action="trigger-random"]');
      if (random) {
        random.addEventListener('click', function () {
          const event = eng.simulate();
          if (event) {
            ui.toast({ tone: 'critical', title: 'Simulated event', text: event.id + ' · ' + D.eventTypes[event.type].label });
            location.hash = '#/alerts/' + event.id;
          } else {
            ui.toast({ tone: 'info', title: 'No event produced', text: 'The simulator is paused or all services are disabled.' });
          }
        });
      }
    }
  };
})();
