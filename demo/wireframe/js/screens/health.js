(function () {
  const SS = window.SS;
  const D = SS.data;
  const U = SS.util;
  const ui = SS.ui;
  const eng = SS.engine;

  function pct(value) {
    return Math.max(0, Math.min(100, Math.round(value)));
  }

  function gauge(label, value, tone, unit) {
    return '<div class="health-gauge">' +
      '<div class="health-gauge-head"><span>' + label + '</span><strong>' + value + (unit || '%') + '</strong></div>' +
      ui.progress(value, tone || (value > 80 ? 'red' : value > 60 ? 'amber' : 'green'), 6) +
      '</div>';
  }

  function statusBadge(status) {
    const map = {
      online: { tone: 'green', label: 'Online' },
      degraded: { tone: 'amber', label: 'Degraded' },
      offline: { tone: 'red', label: 'Offline' }
    };
    const meta = map[status] || map.offline;
    return '<span class="badge tone-' + meta.tone + ' soft"><span class="badge-dot"></span>' + meta.label + '</span>';
  }

  function cameraRows() {
    return eng.state.cameras.map(function (cam) {
      return '<tr>' +
        '<td><div class="cell-camera"><span class="status-dot ' + (cam.status === 'online' ? 'online' : 'offline') + '"></span><span><strong>' + U.esc(cam.name) + '</strong><small class="mono">' + cam.id + '</small></span></div></td>' +
        '<td><span class="mono tiny">' + U.esc(cam.edge) + '</span></td>' +
        '<td>' + statusBadge(cam.status) + '</td>' +
        '<td><span class="cell-time">' + U.esc(cam.lastFrame) + '</span></td>' +
        '<td><span class="mono tiny">' + cam.fps + ' fps · ' + U.esc(cam.bitrate) + '</span></td>' +
        '<td><span class="mono tiny">' + U.esc(cam.uptime) + '</span></td>' +
        '<td class="cell-actions">' +
        (cam.status === 'online'
          ? '<button type="button" class="btn btn-xs btn-ghost" data-nav="#/live/' + cam.id + '">' + ui.icon('eye', 13) + '<span>Open feed</span></button>'
          : '<button type="button" class="btn btn-xs btn-primary" data-reconnect="' + cam.id + '">' + ui.icon('refresh', 13) + '<span>Reconnect</span></button>') +
        '</td></tr>';
    }).join('');
  }

  function edgeCard(node) {
    return '<div class="edge-card card">' +
      '<div class="edge-card-head">' +
      '<span class="edge-icon tone-' + (node.status === 'online' ? 'teal' : 'amber') + '">' + ui.icon('cpu', 20) + '</span>' +
      '<div class="edge-card-title"><h3>' + U.esc(node.name) + '</h3><p class="mono">' + node.id + ' · ' + U.esc(node.zone) + '</p></div>' +
      statusBadge(node.status) +
      '</div>' +
      '<div class="health-gauges">' +
      gauge('CPU', node.cpu, node.cpu > 70 ? 'amber' : 'green') +
      gauge('GPU', node.gpu, node.gpu > 75 ? 'amber' : 'green') +
      gauge('Memory', node.mem, 'green') +
      '</div>' +
      '<div class="edge-meta">' +
      '<span>' + ui.icon('clock', 13) + ' ' + node.latency + ' ms inference</span>' +
      '<span>' + ui.icon('thermometer', 13) + ' ' + node.temp + '°C</span>' +
      '<span>' + ui.icon('activity', 13) + ' up ' + U.esc(node.uptime) + '</span>' +
      '</div>' +
      '<div class="edge-cams">' + node.cameras.map(function (id) {
        const cam = eng.cameraById(id);
        if (!cam) return '';
        return '<button type="button" class="edge-cam" data-nav="#/live/' + id + '" title="Open ' + U.esc(cam.name) + '">' +
          '<span class="status-dot ' + (cam.status === 'online' ? 'online' : 'offline') + '"></span><span class="mono">' + id + '</span></button>';
      }).join('') + '</div>' +
      '</div>';
  }

  function pipelineCard() {
    const h = eng.state.health;
    const p = h.pipeline;
    const delivery = p.emitted ? Math.round((p.acked / p.emitted) * 1000) / 10 : 100;
    return '<div class="card health-pipeline">' +
      '<header class="card-head"><div class="card-title-wrap"><h2>Event pipeline</h2><p>Camera → edge decode → model → event bus → store</p></div><span class="badge tone-green soft"><span class="badge-dot"></span>Healthy</span></header>' +
      '<div class="pipeline-flow">' +
      '<div class="pipe-node">' + ui.icon('camera', 17) + '<span>Ingest</span><strong>' + h.ingest.streams + '</strong><small>streams</small></div>' +
      '<span class="pipe-arrow">' + ui.icon('arrowRight', 16) + '</span>' +
      '<div class="pipe-node">' + ui.icon('cpu', 17) + '<span>Edge decode</span><strong>' + h.ingest.decodeMs + ' ms</strong><small>avg</small></div>' +
      '<span class="pipe-arrow">' + ui.icon('arrowRight', 16) + '</span>' +
      '<div class="pipe-node">' + ui.icon('sparkles', 17) + '<span>Inference</span><strong>' + h.ingest.fps + ' fps</strong><small>per stream</small></div>' +
      '<span class="pipe-arrow">' + ui.icon('arrowRight', 16) + '</span>' +
      '<div class="pipe-node">' + ui.icon('radio', 17) + '<span>Event bus</span><strong>' + p.acked + '</strong><small>acked</small></div>' +
      '<span class="pipe-arrow">' + ui.icon('arrowRight', 16) + '</span>' +
      '<div class="pipe-node">' + ui.icon('database', 17) + '<span>Store</span><strong>' + p.queue + '</strong><small>queued</small></div>' +
      '</div>' +
      '<div class="pipeline-stats">' +
      '<div><span>Emitted</span><strong class="mono">' + p.emitted + '</strong></div>' +
      '<div><span>Acknowledged</span><strong class="mono">' + p.acked + '</strong></div>' +
      '<div><span>Dropped</span><strong class="mono">' + p.dropped + '</strong></div>' +
      '<div><span>Duplicate suppressed</span><strong class="mono">' + p.duplicates + '</strong></div>' +
      '<div><span>Delivery</span><strong class="mono">' + delivery + '%</strong></div>' +
      '</div>' +
      '</div>';
  }

  function storageCard() {
    const h = eng.state.health;
    const s = h.storage;
    const used = pct((s.usedGb / s.totalGb) * 100);
    const free = Math.round((s.totalGb - s.usedGb) * 10) / 10;
    return '<div class="card health-side-card">' +
      '<header class="card-head"><div class="card-title-wrap"><h2>Evidence storage</h2><p>' + s.retentionDays + '-day retention</p></div>' + ui.icon('hardDrive', 18) + '</header>' +
      '<div class="storage-numbers"><strong>' + s.usedGb + ' GB</strong><span>of ' + s.totalGb + ' GB</span></div>' +
      ui.progress(used, used > 80 ? 'amber' : 'teal', 9) +
      '<p class="storage-note">' + free + ' GB free · snapshots and 20 s clips are retained for ' + s.retentionDays + ' days. ' +
      'Retention is configurable per site (NFR-05).</p>' +
      '</div>';
  }

  function modelCard() {
    const h = eng.state.health;
    const m = h.model;
    return '<div class="card health-side-card">' +
      '<header class="card-head"><div class="card-title-wrap"><h2>Detection model</h2><p>' + U.esc(m.name) + '</p></div><span class="badge tone-teal soft mono">' + m.version + '</span></header>' +
      '<div class="model-map"><span>mAP@50</span><strong>' + Math.round(m.map * 100) + '%</strong><small>target ' + Math.round(m.target * 100) + '%</small></div>' +
      ui.progress(Math.round((m.map / m.target) * 100), 'teal', 8) +
      '<div class="model-meta"><span>Deployed ' + U.esc(m.deployed) + '</span><span>Regression suite passing</span></div>' +
      '<p class="storage-note">Model updates are versioned and can be rolled back. This demo never loads a real model.</p>' +
      '</div>';
  }

  function ingestCard() {
    const h = eng.state.health;
    return '<div class="card health-side-card">' +
      '<header class="card-head"><div class="card-title-wrap"><h2>Video ingest</h2><p>' + h.ingest.online + ' of ' + h.ingest.streams + ' streams online</p></div>' + ui.icon('video', 18) + '</header>' +
      '<div class="ingest-grid">' +
      '<div><span>Per stream</span><strong>' + h.ingest.fps + ' fps</strong></div>' +
      '<div><span>Decode</span><strong>' + h.ingest.decodeMs + ' ms</strong></div>' +
      '<div><span>Dropped frames</span><strong>' + h.ingest.droppedFrames + '</strong></div>' +
      '<div><span>Protocol</span><strong class="mono">RTSP</strong></div>' +
      '</div>' +
      '</div>';
  }

  SS.screens = SS.screens || {};
  SS.screens.health = {
    title: 'System health',
    render: function () {
      const k = eng.kpis();
      const offline = eng.state.cameras.filter(function (c) { return c.status !== 'online'; });
      const degraded = eng.state.edgeNodes.filter(function (n) { return n.status !== 'online'; });
      return ui.pageHead('System health',
        'Platform, edge nodes, cameras and the event pipeline for this site',
        '<button type="button" class="btn btn-ghost" data-action="refresh-health">' + ui.icon('refresh', 16) + '<span>Refresh</span></button>' +
        (offline.length ? '<button type="button" class="btn btn-primary" data-action="reconnect-all">' + ui.icon('wifiOff', 16) + '<span>Reconnect ' + offline.length + '</span></button>' : '')) +

        ((offline.length || degraded.length) ?
          '<div class="health-banner tone-amber">' + ui.icon('alertTriangle', 18) + '<div><strong>' +
          (offline.length ? offline.length + ' camera' + (offline.length === 1 ? '' : 's') + ' offline' : '') +
          (offline.length && degraded.length ? ' · ' : '') +
          (degraded.length ? degraded.length + ' edge node' + (degraded.length === 1 ? '' : 's') + ' degraded' : '') +
          '</strong><p>Detection coverage is reduced. Reconnect sources or check the edge node before the next shift.</p></div></div>' : '') +

        '<div class="kpi-grid health-kpis">' +
        ui.kpi({ label: 'Cameras online', value: k.onlineCameras + '/' + k.totalCameras, sub: offline.length ? offline.length + ' offline' : 'All sources healthy', icon: 'camera', tone: offline.length ? 'amber' : 'green' }) +
        ui.kpi({ label: 'Edge nodes', value: eng.state.edgeNodes.filter(function (n) { return n.status === 'online'; }).length + '/' + eng.state.edgeNodes.length, sub: 'Inference at the edge', icon: 'cpu', tone: degraded.length ? 'amber' : 'green' }) +
        ui.kpi({ label: 'Event latency', value: eng.state.health.ingest.decodeMs, unit: 'ms', sub: 'Average decode time', icon: 'clock', tone: 'teal' }) +
        ui.kpi({ label: 'Delivery', value: '100', unit: '%', sub: eng.state.health.pipeline.acked + ' of ' + eng.state.health.pipeline.emitted + ' events acknowledged', icon: 'radio', tone: 'green' }) +
        '</div>' +

        '<div class="health-grid">' +
        pipelineCard() +
        '<div class="health-side">' + storageCard() + modelCard() + ingestCard() + '</div>' +
        '</div>' +

        '<div class="edge-grid">' + eng.state.edgeNodes.map(edgeCard).join('') + '</div>' +

        '<div class="table-card card">' +
        '<div class="table-toolbar"><span class="toolbar-count">Cameras · ' + eng.state.cameras.length + '</span><span class="toolbar-spacer"></span><span class="muted small">Last polled just now</span></div>' +
        '<div class="table-wrap"><table class="data-table"><thead><tr><th>Camera</th><th>Edge node</th><th>Status</th><th>Last frame</th><th>Stream</th><th>Uptime</th><th></th></tr></thead><tbody>' + cameraRows() + '</tbody></table></div>' +
        '</div>' +

        '<div class="config-foot-note">' + ui.icon('info', 15) + '<p>Health data is simulated. In the pilot, the same view would poll edge agents and the broker; no production credentials exist in this demo.</p></div>';
    },
    mount: function () {
      document.querySelectorAll('[data-reconnect]').forEach(function (el) {
        el.addEventListener('click', function () {
          const camera = eng.reconnectCamera(el.getAttribute('data-reconnect'));
          ui.toast({ tone: 'success', title: 'Camera reconnected', text: camera.id + ' · stream restored' });
          SS.app.refresh();
        });
      });

      const all = document.querySelector('[data-action="reconnect-all"]');
      if (all) {
        all.addEventListener('click', function () {
          const offline = eng.state.cameras.filter(function (c) { return c.status !== 'online'; });
          offline.forEach(function (camera) {
            eng.reconnectCamera(camera.id);
          });
          ui.toast({
            tone: 'success',
            title: offline.length + ' camera' + (offline.length === 1 ? '' : 's') + ' reconnected',
            text: 'Streams restored · coverage back to full'
          });
          SS.app.refresh();
        });
      }

      const refresh = document.querySelector('[data-action="refresh-health"]');
      if (refresh) {
        refresh.addEventListener('click', function () {
          ui.toast({ tone: 'info', title: 'Health refreshed', text: 'Edge agents responded · last poll just now' });
          SS.app.refresh();
        });
      }
    }
  };
})();
