(function () {
  const SS = window.SS;
  const D = SS.data;
  const U = SS.util;
  const ui = SS.ui;
  const eng = SS.engine;

  const liveState = {
    cameraId: null,
    zones: true,
    detections: true,
    redact: false,
    replay: false,
    offset: 0
  };

  function cameraList(activeId) {
    return eng.state.cameras.map(function (cam) {
      const zone = eng.zoneById(cam.zoneIds[0]);
      return '<button type="button" class="cam-list-item' + (cam.id === activeId ? ' is-active' : '') + '" data-camera="' + cam.id + '">' +
        '<span class="status-dot ' + (cam.status === 'online' ? 'online' : 'offline') + '"></span>' +
        '<span class="cam-list-main"><strong>' + U.esc(cam.name) + '</strong><small>' + cam.id + ' · ' + U.esc(zone ? zone.short : '—') + '</small></span>' +
        '<span class="cam-list-res">' + cam.resolution + '</span>' +
        '</button>';
    }).join('');
  }

  function infoRow(label, value, cls) {
    return '<div class="info-row"><span class="info-label">' + label + '</span><span class="info-value' + (cls ? ' ' + cls : '') + '">' + value + '</span></div>';
  }

  function overlayChip(id, label, iconName, active) {
    return '<button type="button" class="chip' + (active ? ' is-active' : '') + '" data-overlay="' + id + '">' + ui.icon(iconName, 14) + '<span>' + label + '</span></button>';
  }

  function zoneRules(camera) {
    const rules = eng.state.rules.filter(function (r) {
      return r.cameraId === camera.id || camera.zoneIds.indexOf(r.zoneId) !== -1;
    });
    if (!rules.length) return ui.emptyState('info', 'No rules attached', 'This camera is monitoring only; add a zone rule in Configuration.');
    return '<div class="rule-list">' + rules.map(function (rule) {
      const zone = eng.zoneById(rule.zoneId);
      const service = eng.serviceById(rule.serviceId);
      return '<div class="rule-row">' +
        '<span class="rule-icon tone-' + (service ? service.tone : 'slate') + '">' + ui.icon(D.eventTypes[rule.type].icon, 15) + '</span>' +
        '<span class="rule-main"><strong>' + U.esc(rule.name) + '</strong><small>' + U.esc(zone ? zone.name : rule.zoneId) + ' · ' + U.esc(rule.schedule) + ' · ' + U.esc(rule.threshold) + '</small></span>' +
        '<span class="rule-state ' + (rule.enabled ? 'on' : 'off') + '">' + (rule.enabled ? 'ON' : 'OFF') + '</span>' +
        '</div>';
    }).join('') + '</div>';
  }

  function renderFrame(camera) {
    const replayTime = liveState.replay ? new Date(Date.now() - liveState.offset * 60000) : null;
    return SS.scenes.frame(camera, {
      zones: liveState.zones,
      detections: liveState.detections,
      redact: liveState.redact,
      replay: liveState.replay,
      timestamp: replayTime ? U.fmtDateTime(replayTime) : null
    });
  }

  SS.screens = SS.screens || {};
  SS.screens.live = {
    title: 'Live feeds',
    render: function (param) {
      const cameraId = param || liveState.cameraId || eng.state.cameras[0].id;
      liveState.cameraId = cameraId;
      const camera = eng.cameraById(cameraId) || eng.state.cameras[0];
      const zones = eng.state.zones.filter(function (z) { return z.cameraIds.indexOf(camera.id) !== -1; });
      const zone = zones[0] || null;
      const node = eng.state.edgeNodes.filter(function (n) { return n.id === camera.edge; })[0];
      const events = eng.eventsForCamera(camera.id, 4);
      const online = camera.status === 'online';
      const replayTime = new Date(Date.now() - liveState.offset * 60000);

      return '' +
        ui.pageHead('Live feeds',
          'Existing RTSP streams · polygons and detections are overlaid on decoded frames',
          '<button type="button" class="btn btn-ghost" data-action="snapshot">' + ui.icon('image', 16) + '<span>Snapshot</span></button>' +
          '<button type="button" class="btn btn-ghost" data-nav="#/config">' + ui.icon('sliders', 16) + '<span>Configure rules</span></button>') +

        '<div class="live-layout">' +
        '<aside class="camera-rail card">' +
        '<header class="card-head"><div class="card-title-wrap"><h2>Cameras</h2><p>' + eng.state.cameras.filter(function (c) { return c.status === 'online'; }).length + ' online · ' + eng.state.cameras.filter(function (c) { return c.status !== 'online'; }).length + ' offline</p></div></header>' +
        '<div class="cam-list">' + cameraList(camera.id) + '</div>' +
        '<footer class="card-foot"><button type="button" class="btn btn-sm btn-ghost" data-nav="#/health">' + ui.icon('wifiOff', 14) + '<span>Stream diagnostics</span></button></footer>' +
        '</aside>' +

        '<section class="live-center">' +
        '<div class="live-stage card">' +
        '<div class="live-frame-wrap">' + renderFrame(camera) + '</div>' +
        (online ? '' : '<div class="live-offline-overlay"><div class="live-offline-box">' + ui.icon('wifiOff', 24) + '<h3>Stream unavailable</h3><p>' + camera.id + ' · ' + U.esc(camera.name) + ' went offline ' + U.esc(camera.lastFrame) + '.</p><button type="button" class="btn btn-primary" data-action="reconnect">' + ui.icon('refresh', 15) + '<span>Reconnect camera</span></button></div></div>') +
        '<div class="live-toolbar">' +
        '<div class="live-toolbar-left">' +
        '<span class="live-state ' + (liveState.replay ? 'is-replay' : 'is-live') + '"><span class="live-state-dot"></span>' + (liveState.replay ? 'REPLAY' : 'LIVE') + '</span>' +
        '<span class="live-time">' + (liveState.replay ? U.fmtDateTime(replayTime) : 'Real time · ' + U.fmtTime(new Date())) + '</span>' +
        '</div>' +
        '<div class="live-toolbar-right">' +
        overlayChip('zones', 'Zones', 'layers', liveState.zones) +
        overlayChip('detections', 'Detections', 'target', liveState.detections) +
        overlayChip('redact', 'Face redaction', liveState.redact ? 'eyeOff' : 'eye', liveState.redact) +
        '</div>' +
        '</div>' +
        '<div class="playbackbar">' +
        '<button type="button" class="icon-btn" data-action="toggle-replay" title="' + (liveState.replay ? 'Return to live' : 'Pause for replay') + '">' + ui.icon(liveState.replay ? 'radio' : 'pause', 15) + '</button>' +
        '<span class="playback-time">' + (liveState.replay ? '-' + liveState.offset + ' min' : 'now') + '</span>' +
        '<input type="range" class="playback-range" id="playback-range" min="0" max="180" value="' + liveState.offset + '" ' + (online ? '' : 'disabled') + '>' +
        '<span class="playback-time">-180 min</span>' +
        '<button type="button" class="btn btn-xs btn-ghost" data-action="live"' + (liveState.replay ? '' : ' disabled') + '>Back to live</button>' +
        '</div>' +
        '<p class="card-note pad-note">Playback is a prototype scrubber over a static frame; real recorded playback is part of Implementation Round 1.</p>' +
        '</div>' +

        '<div class="live-lower">' +
        ui.card({
          title: 'Recent events on this camera', subtitle: events.length + ' stored events',
          body: events.length ? '<div class="event-list">' + events.map(function (e) { return ui.eventRow(e, { status: true }); }).join('') + '</div>' : ui.emptyState('checkCircle', 'No events', 'No safety event has been recorded for this camera yet.')
        }) +
        ui.card({
          title: 'Rules on this camera', subtitle: 'Configuration, not code',
          body: zoneRules(camera)
        }) +
        '</div>' +
        '</section>' +

        '<aside class="live-side">' +
        ui.card({
          title: 'Camera',
          actions: '<span class="badge ' + (online ? 'tone-green' : 'tone-red') + ' soft">' + (online ? 'Online' : 'Offline') + '</span>',
          body: '<div class="info-list">' +
            infoRow('ID', camera.id, 'mono') +
            infoRow('Zone', zones.map(function (z) { return U.esc(z.name); }).join(', ') || '—') +
            infoRow('Stream', '<span class="mono mask">' + U.esc(camera.rtsp.replace(/\/\/[^/]+/, '//••••••')) + '</span>') +
            infoRow('Resolution', camera.resolution + ' · ' + camera.fps + ' fps') +
            infoRow('Bitrate', camera.bitrate) +
            infoRow('Model', camera.model) +
            infoRow('Uptime', camera.uptime) +
            infoRow('Last frame', camera.lastFrame) +
            '</div>'
        }) +
        ui.card({
          title: 'Zones',
          subtitle: zones.length + ' configured',
          body: zones.length ? '<div class="zone-mini-list">' + zones.map(function (z) {
            return '<div class="zone-mini"><span class="zone-swatch" style="background:' + z.color + '"></span><span class="zone-mini-main"><strong>' + U.esc(z.name) + '</strong><small>' + U.esc(z.description) + '</small></span><span class="zone-mini-time">' + U.esc(z.schedule) + '</span></div>';
          }).join('') + '</div>' : '<p class="muted small">No zone drawn on this camera.</p>'
        }) +
        (node ? ui.card({
          title: 'Edge node',
          subtitle: node.name,
          body: '<div class="info-list">' +
            infoRow('Status', '<span class="status-inline ' + (node.status === 'online' ? 'ok' : 'warn') + '"><span class="status-dot ' + (node.status === 'online' ? 'online' : 'degraded') + '"></span>' + node.status + '</span>') +
            infoRow('Latency', '<strong class="mono">' + node.latency + ' ms</strong>') +
            infoRow('CPU', ui.progress(node.cpu) + '<span class="mono tiny">' + node.cpu + '%</span>', 'with-bar') +
            infoRow('GPU', ui.progress(node.gpu, 'blue') + '<span class="mono tiny">' + node.gpu + '%</span>', 'with-bar') +
            infoRow('Memory', ui.progress(node.mem, 'amber') + '<span class="mono tiny">' + node.mem + '%</span>', 'with-bar') +
            '</div><button type="button" class="btn btn-sm btn-ghost full-width" data-nav="#/health">' + ui.icon('cpu', 14) + '<span>System health</span></button>'
        }) : '') +
        '</aside>' +
        '</div>';
    },
    mount: function () {
      document.querySelectorAll('[data-camera]').forEach(function (el) {
        el.addEventListener('click', function () {
          const id = el.getAttribute('data-camera');
          liveState.cameraId = id;
          liveState.replay = false;
          liveState.offset = 0;
          location.hash = '#/live/' + id;
        });
      });

      document.querySelectorAll('[data-overlay]').forEach(function (el) {
        el.addEventListener('click', function () {
          const key = el.getAttribute('data-overlay');
          liveState[key] = !liveState[key];
          SS.app.refresh();
        });
      });

      const toggleReplay = document.querySelector('[data-action="toggle-replay"]');
      if (toggleReplay) {
        toggleReplay.addEventListener('click', function () {
          liveState.replay = !liveState.replay;
          SS.app.refresh();
        });
      }

      const backLive = document.querySelector('[data-action="live"]');
      if (backLive) {
        backLive.addEventListener('click', function () {
          liveState.replay = false;
          liveState.offset = 0;
          SS.app.refresh();
        });
      }

      const range = document.getElementById('playback-range');
      if (range) {
        range.addEventListener('input', function () {
          liveState.offset = Number(range.value);
          const label = document.querySelector('.playback-time');
          if (label) label.textContent = '-' + liveState.offset + ' min';
          if (liveState.offset > 0) liveState.replay = true;
        });
        range.addEventListener('change', function () {
          SS.app.refresh();
        });
      }

      const snapshot = document.querySelector('[data-action="snapshot"]');
      if (snapshot) {
        snapshot.addEventListener('click', function () {
          const camera = eng.cameraById(liveState.cameraId);
          ui.toast({
            tone: 'success',
            title: 'Snapshot saved to evidence folder',
            text: camera.id + ' · ' + U.fmtDateTime(new Date()) + ' · demo only'
          });
          eng.logAudit({ user: eng.currentUser(), category: 'export', action: 'Snapshot captured', detail: camera.id + ' · ' + U.fmtDateTime(new Date()) });
        });
      }

      const reconnect = document.querySelector('[data-action="reconnect"]');
      if (reconnect) {
        reconnect.addEventListener('click', function () {
          const camera = eng.reconnectCamera(liveState.cameraId);
          ui.toast({ tone: 'success', title: 'Stream restored', text: camera.id + ' · auto-reconnect completed' });
          SS.app.refresh();
        });
      }
    }
  };
})();
