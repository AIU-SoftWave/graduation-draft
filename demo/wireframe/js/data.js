(function () {
  const SS = (window.SS = window.SS || {});
  const NOW = Date.now();

  const SEV_WEIGHT = { critical: 5, high: 3, medium: 2, low: 1 };
  const SEV_ORDER = { critical: 0, high: 1, medium: 2, low: 3 };
  const STATUS_META = {
    open: { label: 'Open', tone: 'amber' },
    confirmed: { label: 'Confirmed', tone: 'green' },
    dismissed: { label: 'Dismissed', tone: 'slate' },
    escalated: { label: 'Escalated', tone: 'purple' }
  };

  function pad(n, w) {
    return String(n).padStart(w || 2, '0');
  }

  const util = {
    pad,
    esc: function (value) {
      return String(value == null ? '' : value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    },
    fmtTime: function (d) {
      const date = new Date(d);
      return pad(date.getHours()) + ':' + pad(date.getMinutes()) + ':' + pad(date.getSeconds());
    },
    fmtClock: function (d) {
      const date = new Date(d);
      return pad(date.getHours()) + ':' + pad(date.getMinutes());
    },
    fmtDateTime: function (d) {
      const date = new Date(d);
      return util.fmtDate(date) + ' · ' + pad(date.getHours()) + ':' + pad(date.getMinutes());
    },
    fmtDate: function (d) {
      const date = new Date(d);
      return pad(date.getDate()) + ' ' + ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][date.getMonth()] + ' ' + date.getFullYear();
    },
    fmtShortDate: function (d) {
      const date = new Date(d);
      return pad(date.getDate()) + ' ' + ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][date.getMonth()];
    },
    timeAgo: function (d) {
      const diff = Math.max(0, Date.now() - new Date(d).getTime());
      const mins = Math.floor(diff / 60000);
      if (mins < 1) return 'just now';
      if (mins < 60) return mins + ' min ago';
      const hours = Math.floor(mins / 60);
      if (hours < 24) return hours + ' hr' + (hours > 1 ? 's' : '') + ' ago';
      const days = Math.floor(hours / 24);
      return days + ' day' + (days > 1 ? 's' : '') + ' ago';
    },
    minsBetween: function (a, b) {
      return Math.max(0, Math.round((new Date(b) - new Date(a)) / 60000));
    },
    download: function (filename, mime, content) {
      const blob = new Blob([content], { type: mime });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
    },
    csv: function (rows) {
      return rows.map(function (row) {
        return row.map(function (cell) {
          const text = String(cell == null ? '' : cell).replace(/"/g, '""');
          return '"' + text + '"';
        }).join(',');
      }).join('\r\n');
    },
    toLocalInput: function (d) {
      const date = new Date(d);
      return date.getFullYear() + '-' + pad(date.getMonth() + 1) + '-' + pad(date.getDate());
    }
  };

  const eventTypes = {
    fire: { label: 'Fire / smoke', short: 'Fire', icon: 'flame', service: 'fire', sev: 'critical', color: '#f2555a', tone: 'red' },
    intrusion: { label: 'Restricted-zone entry', short: 'Intrusion', icon: 'shield', service: 'access', sev: 'high', color: '#f59e42', tone: 'orange' },
    blocked_exit: { label: 'Blocked exit / route', short: 'Blocked exit', icon: 'door', service: 'housekeeping', sev: 'medium', color: '#f5c451', tone: 'amber' },
    spill: { label: 'Spill detected', short: 'Spill', icon: 'drop', service: 'housekeeping', sev: 'medium', color: '#4aa8ff', tone: 'blue' },
    clutter: { label: 'Clutter / obstruction', short: 'Clutter', icon: 'box', service: 'housekeeping', sev: 'low', color: '#8fa3b8', tone: 'slate' }
  };

  const users = [
    { id: 'u1', name: 'M. Ali', initials: 'MA', role: 'supervisor', title: 'Safety Supervisor', email: 'm.ali@safesite.demo', lastActive: 'Now' },
    { id: 'u2', name: 'H. Fathy', initials: 'HF', role: 'it', title: 'IT / System Administrator', email: 'h.fathy@safesite.demo', lastActive: '12 min ago' },
    { id: 'u3', name: 'S. Nour', initials: 'SN', role: 'manager', title: 'Factory General Manager', email: 's.nour@safesite.demo', lastActive: '1 hr ago' },
    { id: 'u4', name: 'A. Kamal', initials: 'AK', role: 'auditor', title: 'External Auditor', email: 'a.kamal@audit.demo', lastActive: 'Yesterday' },
    { id: 'u5', name: 'N. Hassan', initials: 'NH', role: 'qa', title: 'QA / Safety Operator', email: 'n.hassan@safesite.demo', lastActive: '2 days ago' }
  ];

  const roles = {
    supervisor: { label: 'Supervisor', badge: 'MVP', user: 'M. Ali', desc: 'Daily safety operations — monitor feeds, review alerts, export reports.', defaultScreen: 'dashboard', nav: ['dashboard', 'live', 'alerts', 'risk', 'reports', 'assistant'] },
    it: { label: 'IT administrator', badge: 'MVP', user: 'H. Fathy', desc: 'Platform health, cameras, configuration and accounts.', defaultScreen: 'dashboard', nav: ['dashboard', 'live', 'config', 'health'] },
    manager: { label: 'Factory manager', badge: 'Future', user: 'S. Nour', desc: 'Facility-wide risk oversight, report approval and escalation.', defaultScreen: 'dashboard', nav: ['dashboard', 'risk', 'reports', 'assistant'] },
    auditor: { label: 'Auditor', badge: 'Future', user: 'A. Kamal', desc: 'Read-only access to audit evidence and issued reports.', defaultScreen: 'reports', nav: ['dashboard', 'reports'] },
    qa: { label: 'QA / Safety operator', badge: 'Future', user: 'N. Hassan', desc: 'Owns zones, rule thresholds and required PPE.', defaultScreen: 'config', nav: ['dashboard', 'risk', 'config', 'assistant'] }
  };

  const nav = [
    { group: 'Operations', items: [
      { id: 'dashboard', label: 'Overview', icon: 'grid' },
      { id: 'live', label: 'Live feeds', icon: 'camera' },
      { id: 'alerts', label: 'Alerts', icon: 'bell', badge: 'openAlerts' },
      { id: 'risk', label: 'Risk dashboard', icon: 'activity' }
    ] },
    { group: 'Governance', items: [
      { id: 'reports', label: 'Reports & audit', icon: 'file' },
      { id: 'assistant', label: 'AI assistant', icon: 'sparkles', tag: 'Future' }
    ] },
    { group: 'Administration', items: [
      { id: 'config', label: 'Configuration', icon: 'sliders' },
      { id: 'health', label: 'System health', icon: 'cpu' }
    ] },
    { group: 'Demo', items: [
      { id: 'demo', label: 'Replay & storyboard', icon: 'play' }
    ] }
  ];

  const site = {
    name: 'Cairo Plant 2',
    customer: 'Nile Manufacturing Co.',
    shift: 'Shift A',
    supervisor: 'M. Ali',
    timezone: 'EET (UTC+2)',
    retentionDays: 30
  };

  const cameras = [
    {
      id: 'CAM-01', name: 'Entrance gate', zoneIds: ['Z-ENT'], scene: 'entrance', status: 'online',
      resolution: '1080p', fps: 15, bitrate: '2.4 Mbps', edge: 'edge-zone-a-01', uptime: '18d 04h',
      lastFrame: 'just now', model: 'yolov8s-safety v0.3.1', rtsp: 'rtsp://10.20.4.11:554/stream1',
      detections: [
        { type: 'person', label: 'person', conf: 0.93, x: 976, y: 400, w: 98, h: 244 },
        { type: 'person', label: 'person', conf: 0.87, x: 610, y: 428, w: 82, h: 205 }
      ]
    },
    {
      id: 'CAM-02', name: 'Loading dock', zoneIds: ['Z-DOCK'], scene: 'dock', status: 'online',
      resolution: '1080p', fps: 15, bitrate: '2.7 Mbps', edge: 'edge-zone-a-01', uptime: '18d 04h',
      lastFrame: 'just now', model: 'yolov8s-safety v0.3.1', rtsp: 'rtsp://10.20.4.12:554/stream1',
      detections: [
        { type: 'person', label: 'person', conf: 0.91, x: 744, y: 408, w: 90, h: 225 },
        { type: 'vehicle', label: 'forklift', conf: 0.88, x: 1012, y: 505, w: 318, h: 256 }
      ]
    },
    {
      id: 'CAM-03', name: 'Dock 3 (offline)', zoneIds: ['Z-DOCK'], scene: 'dock', status: 'offline',
      resolution: '1080p', fps: 0, bitrate: '—', edge: 'edge-zone-a-02', uptime: '—',
      lastFrame: '14 min ago', model: 'yolov8s-safety v0.3.1', rtsp: 'rtsp://10.20.4.13:554/stream1',
      detections: []
    },
    {
      id: 'CAM-04', name: 'Warehouse aisle', zoneIds: ['Z-WH'], scene: 'warehouse', status: 'online',
      resolution: '1080p', fps: 15, bitrate: '2.2 Mbps', edge: 'edge-zone-a-01', uptime: '18d 04h',
      lastFrame: 'just now', model: 'yolov8s-safety v0.3.1', rtsp: 'rtsp://10.20.4.14:554/stream1',
      detections: [
        { type: 'person', label: 'person', conf: 0.86, x: 766, y: 388, w: 92, h: 228 },
        { type: 'spill', label: 'spill', conf: 0.78, x: 578, y: 688, w: 238, h: 98, shape: 'ellipse' }
      ]
    },
    {
      id: 'CAM-05', name: 'Exit corridor', zoneIds: ['Z-EXIT'], scene: 'corridor', status: 'online',
      resolution: '1080p', fps: 15, bitrate: '1.9 Mbps', edge: 'edge-zone-a-02', uptime: '6d 11h',
      lastFrame: 'just now', model: 'yolov8s-safety v0.3.1', rtsp: 'rtsp://10.20.4.15:554/stream1',
      detections: [
        { type: 'blocked', label: 'blocked route', conf: 0.84, x: 794, y: 570, w: 282, h: 205 },
        { type: 'person', label: 'person', conf: 0.90, x: 596, y: 452, w: 84, h: 196 }
      ]
    },
    {
      id: 'CAM-06', name: 'Chemical store', zoneIds: ['Z-CHEM'], scene: 'chemical', status: 'online',
      resolution: '1080p', fps: 15, bitrate: '2.5 Mbps', edge: 'edge-zone-a-02', uptime: '6d 11h',
      lastFrame: 'just now', model: 'yolov8s-safety v0.3.1', rtsp: 'rtsp://10.20.4.16:554/stream1',
      detections: [
        { type: 'person', label: 'person', conf: 0.89, x: 696, y: 406, w: 94, h: 232 },
        { type: 'fire', label: 'fire / smoke', conf: 0.87, x: 1078, y: 356, w: 216, h: 226 }
      ]
    }
  ];

  const zones = [
    {
      id: 'Z-ENT', name: 'Entrance & gate', short: 'Entrance', type: 'access', color: '#4aa8ff',
      cameraIds: ['CAM-01'], schedule: '22:00–06:00', description: 'Main gate, pedestrian entry and guard post.',
      polygon: [[898, 356], [1372, 340], [1404, 704], [854, 724]]
    },
    {
      id: 'Z-DOCK', name: 'Loading dock', short: 'Loading dock', type: 'restricted', color: '#f2555a',
      cameraIds: ['CAM-02', 'CAM-03'], schedule: '08:00–18:00', description: 'Truck bay and forklift movement area.',
      polygon: [[494, 330], [1244, 314], [1294, 782], [452, 798]]
    },
    {
      id: 'Z-WH', name: 'Warehouse aisle', short: 'Warehouse', type: 'housekeeping', color: '#f5c451',
      cameraIds: ['CAM-04'], schedule: '24/7', description: 'Main picking aisle between rack rows.',
      polygon: [[552, 378], [1056, 358], [1098, 828], [518, 846]]
    },
    {
      id: 'Z-EXIT', name: 'Exit route', short: 'Exit route', type: 'exit', color: '#3ddc97',
      cameraIds: ['CAM-05'], schedule: '24/7', description: 'Emergency egress corridor and rear exit door.',
      polygon: [[668, 378], [978, 362], [1008, 842], [632, 856]]
    },
    {
      id: 'Z-CHEM', name: 'Chemical store', short: 'Chemical store', type: 'fire', color: '#f59e42',
      cameraIds: ['CAM-06'], schedule: '24/7', description: 'Flammable storage, drums and electrical panel.',
      polygon: [[416, 298], [1268, 288], [1298, 798], [398, 812]]
    }
  ];

  const rules = [
    {
      id: 'R-01', name: 'Fire / smoke in chemical store', type: 'fire', serviceId: 'fire',
      zoneId: 'Z-CHEM', cameraId: 'CAM-06', severity: 'critical', schedule: '24/7',
      threshold: 'smoke ≥ 0.55', debounce: '30 s', enabled: true, requiredPPE: '—'
    },
    {
      id: 'R-02', name: 'Unauthorized entry after hours', type: 'intrusion', serviceId: 'access',
      zoneId: 'Z-ENT', cameraId: 'CAM-01', severity: 'high', schedule: '22:00–06:00',
      threshold: 'person in zone ≥ 2 s', debounce: '2 min', enabled: true, requiredPPE: '—'
    },
    {
      id: 'R-03', name: 'Restricted zone during loading', type: 'intrusion', serviceId: 'access',
      zoneId: 'Z-DOCK', cameraId: 'CAM-02', severity: 'high', schedule: '08:00–18:00',
      threshold: 'person in zone ≥ 3 s', debounce: '2 min', enabled: true, requiredPPE: '—'
    },
    {
      id: 'R-04', name: 'Blocked exit route', type: 'blocked_exit', serviceId: 'housekeeping',
      zoneId: 'Z-EXIT', cameraId: 'CAM-05', severity: 'medium', schedule: '24/7',
      threshold: 'obstruction ≥ 60 s', debounce: '5 min', enabled: true, requiredPPE: '—'
    },
    {
      id: 'R-05', name: 'Spill in warehouse aisle', type: 'spill', serviceId: 'housekeeping',
      zoneId: 'Z-WH', cameraId: 'CAM-04', severity: 'medium', schedule: '24/7',
      threshold: 'spill ≥ 0.60', debounce: '3 min', enabled: true, requiredPPE: '—'
    },
    {
      id: 'R-06', name: 'Clutter / obstruction', type: 'clutter', serviceId: 'housekeeping',
      zoneId: 'Z-WH', cameraId: 'CAM-04', severity: 'low', schedule: '24/7',
      threshold: 'obstruction ≥ 10 min', debounce: '10 min', enabled: true, requiredPPE: '—'
    }
  ];

  const services = [
    {
      id: 'fire', name: 'Fire detection', short: 'Fire & smoke', icon: 'flame', tone: 'red',
      desc: 'Early visual fire and smoke detection with immediate critical alerting.',
      enabled: true, priority: 'Critical', eventType: 'fire'
    },
    {
      id: 'access', name: 'Access control', short: 'Access control', icon: 'shield', tone: 'orange',
      desc: 'Unauthorized presence at monitored entry points and restricted zones.',
      enabled: true, priority: 'High', eventType: 'intrusion'
    },
    {
      id: 'housekeeping', name: 'Housekeeping', short: 'Housekeeping', icon: 'box', tone: 'amber',
      desc: 'Blocked walkways, spills and clutter that create slip, trip and obstruction hazards.',
      enabled: true, priority: 'Medium', eventType: 'blocked_exit'
    },
    {
      id: 'risk', name: 'Risk dashboard', short: 'Risk analytics', icon: 'activity', tone: 'teal',
      desc: 'Aggregates events into per-zone, per-shift and per-crew risk views.',
      enabled: true, priority: 'Platform', eventType: null
    }
  ];

  const edgeNodes = [
    { id: 'edge-zone-a-01', name: 'Edge node A1', zone: 'Entrance · Warehouse', cameras: ['CAM-01', 'CAM-02', 'CAM-04'], status: 'online', cpu: 43, gpu: 61, mem: 57, temp: 62, latency: 118, uptime: '18d 04h' },
    { id: 'edge-zone-a-02', name: 'Edge node A2', zone: 'Exit · Chemical · Dock 3', cameras: ['CAM-03', 'CAM-05', 'CAM-06'], status: 'degraded', cpu: 71, gpu: 78, mem: 66, temp: 69, latency: 204, uptime: '6d 11h' }
  ];

  let seq = 1042;
  function nextEventId() {
    return 'EVT-' + String(seq++).padStart(4, '0');
  }

  function newEventId() {
    return 'EVT-' + String(seq++).padStart(4, '0');
  }

  function mulberry32(a) {
    return function () {
      a |= 0;
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const rnd = mulberry32(20261116);
  const minutesAgo = function (m) { return new Date(NOW - m * 60000); };
  const ruleFor = function (type, index) {
    const matches = rules.filter(function (r) { return r.type === type; });
    return matches[(index || 0) % matches.length];
  };

  function buildEvent(type, rule, occurredAt, status, opts) {
    opts = opts || {};
    const camera = cameras.filter(function (c) { return c.id === rule.cameraId; })[0];
    const confidence = opts.confidence || Math.round((0.76 + rnd() * 0.19) * 100) / 100;
    const event = {
      id: nextEventId(),
      type: type,
      severity: rule.severity,
      status: status,
      cameraId: rule.cameraId,
      zoneId: rule.zoneId,
      ruleId: rule.id,
      confidence: confidence,
      occurredAt: occurredAt,
      receivedAt: new Date(new Date(occurredAt).getTime() + 900 + Math.floor(rnd() * 1500)),
      latencyMs: 900 + Math.floor(rnd() * 1500),
      evidence: {
        snapshot: 'snapshot_' + type + '.jpg',
        clip: 'clip_' + type + '.mp4',
        duration: '00:' + pad(8 + Math.floor(rnd() * 12))
      },
      decision: null,
      live: !!opts.live,
      cameraName: camera ? camera.name : rule.cameraId
    };
    if (status !== 'open') {
      const reasonMap = {
        confirmed: 'Violation verified from evidence',
        dismissed: rnd() > 0.5 ? 'False positive — worker had authorization' : 'Duplicate of an earlier alert',
        escalated: 'Serious violation — escalated to safety manager'
      };
      event.decision = {
        action: status,
        by: opts.decidedBy || 'M. Ali',
        at: opts.decidedAt || new Date(new Date(occurredAt).getTime() + (4 + Math.floor(rnd() * 22)) * 60000),
        reason: reasonMap[status],
        note: status === 'escalated' ? 'Reviewed with maintenance supervisor.' : '',
        escalateTo: status === 'escalated' ? 'S. Nour' : ''
      };
    }
    return event;
  }

  function seedEvents() {
    const list = [];
    const seed = [
      ['fire', 4, 'open', 0.87],
      ['intrusion', 12, 'open', 0.93],
      ['blocked_exit', 26, 'open', 0.84],
      ['spill', 47, 'open', 0.78],
      ['clutter', 73, 'open', 0.72],
      ['intrusion', 95, 'open', 0.89],
      ['spill', 132, 'confirmed', 0.82],
      ['blocked_exit', 188, 'confirmed', 0.86],
      ['intrusion', 241, 'confirmed', 0.91],
      ['clutter', 305, 'dismissed', 0.68],
      ['spill', 372, 'dismissed', 0.74],
      ['blocked_exit', 486, 'dismissed', 0.71],
      ['fire', 548, 'escalated', 0.9],
      ['intrusion', 665, 'escalated', 0.88]
    ];
    seed.forEach(function (s, i) {
      list.push(buildEvent(s[0], ruleFor(s[0], i), minutesAgo(s[1]), s[2], { confidence: s[3] }));
    });

    const pool = ['intrusion', 'spill', 'blocked_exit', 'clutter', 'fire', 'intrusion', 'blocked_exit', 'spill', 'intrusion', 'clutter'];
    for (let day = 6; day >= 1; day--) {
      const count = 4 + Math.floor(rnd() * 4);
      for (let i = 0; i < count; i++) {
        const type = pool[Math.floor(rnd() * pool.length)];
        const rule = ruleFor(type, Math.floor(rnd() * 10));
        const offset = day * 1440 + 120 + Math.floor(rnd() * 700);
        const roll = rnd();
        const status = roll < 0.12 ? 'escalated' : roll < 0.34 ? 'dismissed' : 'confirmed';
        list.push(buildEvent(type, rule, minutesAgo(offset), status, {}));
      }
    }
    return list;
  }

  const events = seedEvents().sort(function (a, b) {
    return new Date(b.occurredAt) - new Date(a.occurredAt);
  });

  function zoneName(id) {
    const zone = zones.filter(function (z) { return z.id === id; })[0];
    return zone ? zone.name : id;
  }

  const audit = [];
  let auditSeq = 1001;
  function addAudit(entry) {
    audit.push(Object.assign({ id: 'AUD-' + auditSeq++, at: new Date(), user: 'System', category: 'system' }, entry));
  }

  events.filter(function (e) { return e.decision; })
    .sort(function (a, b) { return new Date(a.decision.at) - new Date(b.decision.at); })
    .forEach(function (e) {
      addAudit({
        at: e.decision.at,
        user: e.decision.by,
        category: 'alert',
        action: 'Alert ' + e.status,
        detail: e.id + ' · ' + eventTypes[e.type].label + ' · ' + zoneName(e.zoneId)
      });
    });

  addAudit({ at: minutesAgo(310), user: 'M. Ali', category: 'auth', action: 'Signed in', detail: 'Supervisor console · Chrome / Windows' });
  addAudit({ at: minutesAgo(290), user: 'H. Fathy', category: 'config', action: 'Rule updated', detail: 'R-01 debounce 15 s → 30 s' });
  addAudit({ at: minutesAgo(250), user: 'M. Ali', category: 'export', action: 'Report exported', detail: 'RPT-2026-014 · Weekly safety summary · PDF' });
  addAudit({ at: minutesAgo(230), user: 'H. Fathy', category: 'system', action: 'Camera reconnected', detail: 'CAM-03 · Dock 3 · stream restored' });
  addAudit({ at: minutesAgo(180), user: 'A. Kamal', category: 'auth', action: 'Access denied', detail: 'Auditor attempted to open Configuration' });
  addAudit({ at: minutesAgo(150), user: 'S. Nour', category: 'report', action: 'Report approved', detail: 'RPT-2026-014 · issued to audit folder' });
  addAudit({ at: minutesAgo(120), user: 'M. Ali', category: 'alert', action: 'Alert dismissed', detail: 'False positive · spill in warehouse aisle' });
  addAudit({ at: minutesAgo(90), user: 'H. Fathy', category: 'config', action: 'Service enabled', detail: 'Fire detection · chemical store rule set' });
  audit.sort(function (a, b) { return new Date(b.at) - new Date(a.at); });

  const reports = [
    {
      id: 'RPT-2026-014', title: 'Weekly safety summary', zone: 'All zones',
      periodStart: util.toLocalInput(new Date(NOW - 7 * 864e5)), periodEnd: util.toLocalInput(new Date(NOW)),
      createdBy: 'M. Ali', createdAt: minutesAgo(260), status: 'Issued', approvedBy: 'S. Nour',
      approvedAt: minutesAgo(150), events: 38, critical: 6, format: 'PDF',
      summary: 'Fire and access-control events account for most of the severity-weighted risk this week. The chemical store and loading dock need focused attention.'
    },
    {
      id: 'RPT-2026-013', title: 'Fire readiness — Chemical store', zone: 'Chemical store',
      periodStart: util.toLocalInput(new Date(NOW - 14 * 864e5)), periodEnd: util.toLocalInput(new Date(NOW - 7 * 864e5)),
      createdBy: 'N. Hassan', createdAt: minutesAgo(2900), status: 'Issued', approvedBy: 'S. Nour',
      approvedAt: minutesAgo(2800), events: 9, critical: 3, format: 'PDF',
      summary: 'Three fire-related events were verified in the chemical store. Extinguisher access and drum spacing were flagged for maintenance follow-up.'
    },
    {
      id: 'RPT-2026-012', title: 'Audit evidence pack — October', zone: 'All zones',
      periodStart: '2026-10-01', periodEnd: '2026-10-31',
      createdBy: 'M. Ali', createdAt: minutesAgo(6100), status: 'Issued', approvedBy: 'S. Nour',
      approvedAt: minutesAgo(5900), events: 142, critical: 18, format: 'PDF',
      summary: 'Monthly evidence pack covering 142 events, operator decisions and evidence references for the external audit.'
    }
  ];

  const health = {
    pipeline: { emitted: 1284, acked: 1284, dropped: 0, duplicates: 2, queue: 0 },
    storage: { usedGb: 38.2, totalGb: 120, retentionDays: 30 },
    model: { name: 'YOLOv8s-safety (fine-tuned)', version: 'v0.3.1', map: 0.71, deployed: '2 days ago', target: 0.75 },
    ingest: { fps: 15, decodeMs: 11, droppedFrames: 0, streams: 6, online: 5 }
  };

  const index = {
    cameras: Object.fromEntries(cameras.map(function (c) { return [c.id, c]; })),
    zones: Object.fromEntries(zones.map(function (z) { return [z.id, z]; })),
    rules: Object.fromEntries(rules.map(function (r) { return [r.id, r]; })),
    users: Object.fromEntries(users.map(function (u) { return [u.id, u]; })),
    services: Object.fromEntries(services.map(function (s) { return [s.id, s]; })),
    eventTypes: eventTypes,
    statuses: STATUS_META
  };

  SS.data = {
    NOW: NOW,
    site: site,
    users: users,
    roles: roles,
    nav: nav,
    cameras: cameras,
    zones: zones,
    rules: rules,
    services: services,
    eventTypes: eventTypes,
    events: events,
    reports: reports,
    audit: audit,
    health: health,
    edgeNodes: edgeNodes,
    SEV_WEIGHT: SEV_WEIGHT,
    SEV_ORDER: SEV_ORDER,
    STATUS_META: STATUS_META,
    index: index,
    nextEventId: newEventId,
    newEventSeed: function () { return seq; },
    zoneName: zoneName,
    buildEvent: buildEvent,
    minutesAgo: minutesAgo
  };

  SS.util = util;
})();
