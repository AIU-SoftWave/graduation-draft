(function () {
  const SS = window.SS;
  const D = SS.data;

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  const INITIAL = clone({
    cameras: D.cameras,
    zones: D.zones,
    rules: D.rules,
    services: D.services,
    events: D.events,
    reports: D.reports,
    audit: D.audit,
    edgeNodes: D.edgeNodes,
    health: D.health
  });

  const state = {
    role: 'supervisor',
    cameras: D.cameras,
    zones: D.zones,
    rules: D.rules,
    services: D.services,
    events: D.events,
    reports: D.reports,
    audit: D.audit,
    edgeNodes: D.edgeNodes,
    health: D.health,
    simulator: { running: true, interval: 12000, startedAt: new Date() },
    demo: { step: 0, running: false },
    lastEventId: null,
    reportSeq: 15,
    eventSeq: 2000,
    auditSeq: 1200
  };

  const listeners = [];
  const bus = {
    on: function (fn) { listeners.push(fn); },
    emit: function (reason) {
      listeners.forEach(function (fn) { fn(reason); });
    }
  };
  SS.bus = bus;

  function notify(reason) {
    bus.emit(reason || 'change');
  }

  function replaceArray(target, items) {
    target.splice(0, target.length);
    items.forEach(function (item) { target.push(item); });
  }

  function role() { return state.role; }
  function roleMeta() { return D.roles[state.role]; }
  function currentUser() { return D.roles[state.role].user; }
  function allowedScreens() {
    const nav = D.roles[state.role].nav;
    return nav.indexOf('demo') === -1 ? nav.concat('demo') : nav;
  }

  function setRole(next) {
    if (!D.roles[next] || next === state.role) return;
    state.role = next;
    logAudit({
      user: D.roles[next].user,
      category: 'auth',
      action: 'Demo role switched',
      detail: D.roles[next].label + ' · ' + (D.roles[next].badge === 'Future' ? 'future role prototype' : 'MVP role')
    });
    notify('role');
  }

  function cameraById(id) { return state.cameras.filter(function (c) { return c.id === id; })[0]; }
  function zoneById(id) { return state.zones.filter(function (z) { return z.id === id; })[0]; }
  function ruleById(id) { return state.rules.filter(function (r) { return r.id === id; })[0]; }
  function serviceById(id) { return state.services.filter(function (s) { return s.id === id; })[0]; }
  function eventById(id) { return state.events.filter(function (e) { return e.id === id; })[0]; }
  function reportById(id) { return state.reports.filter(function (r) { return r.id === id; })[0]; }
  function userByRole(r) { return D.users.filter(function (u) { return u.role === r; })[0]; }

  function logAudit(entry) {
    const item = Object.assign({
      id: 'AUD-' + (state.auditSeq++),
      at: new Date(),
      user: currentUser(),
      category: 'system'
    }, entry);
    state.audit.unshift(item);
    if (state.audit.length > 400) state.audit.pop();
    return item;
  }

  function sortedEvents() {
    return state.events.slice().sort(function (a, b) {
      return new Date(b.occurredAt) - new Date(a.occurredAt);
    });
  }

  function openEvents() {
    return sortedEvents().filter(function (e) { return e.status === 'open'; }).sort(function (a, b) {
      const sev = D.SEV_ORDER[a.severity] - D.SEV_ORDER[b.severity];
      if (sev !== 0) return sev;
      return new Date(b.occurredAt) - new Date(a.occurredAt);
    });
  }

  function recentEvents(n) {
    return sortedEvents().slice(0, n || 10);
  }

  function eventsForCamera(cameraId, n) {
    const list = sortedEvents().filter(function (e) { return e.cameraId === cameraId; });
    return n ? list.slice(0, n) : list;
  }

  function eventsForZone(zoneId, n) {
    const list = sortedEvents().filter(function (e) { return e.zoneId === zoneId; });
    return n ? list.slice(0, n) : list;
  }

  function within(date, days) {
    return new Date(date).getTime() >= Date.now() - days * 864e5;
  }

  function counts() {
    const byStatus = { open: 0, confirmed: 0, dismissed: 0, escalated: 0 };
    let criticalOpen = 0;
    let events24h = 0;
    let prev24h = 0;
    state.events.forEach(function (e) {
      byStatus[e.status] = (byStatus[e.status] || 0) + 1;
      if (e.status === 'open' && e.severity === 'critical') criticalOpen++;
      const age = Date.now() - new Date(e.occurredAt).getTime();
      if (age <= 864e5) events24h++;
      else if (age <= 2 * 864e5) prev24h++;
    });
    return {
      byStatus: byStatus,
      open: byStatus.open,
      criticalOpen: criticalOpen,
      events24h: events24h,
      prev24h: prev24h,
      deltaPct: prev24h ? Math.round(((events24h - prev24h) / prev24h) * 100) : 0
    };
  }

  function avgResponseMinutes(days) {
    const decided = state.events.filter(function (e) {
      return e.decision && within(e.occurredAt, days || 7);
    });
    if (!decided.length) return 0;
    const total = decided.reduce(function (sum, e) {
      return sum + SS.util.minsBetween(e.occurredAt, e.decision.at);
    }, 0);
    return Math.round(total / decided.length);
  }

  function kpis() {
    const c = counts();
    const online = state.cameras.filter(function (cam) { return cam.status === 'online'; }).length;
    return {
      open: c.open,
      criticalOpen: c.criticalOpen,
      openHigh: openEvents().filter(function (e) { return e.severity === 'high'; }).length,
      onlineCameras: online,
      totalCameras: state.cameras.length,
      events24h: c.events24h,
      deltaPct: c.deltaPct,
      avgResponse: avgResponseMinutes(7)
    };
  }

  function riskByZone(days) {
    days = days || 7;
    return state.zones.map(function (zone) {
      const events = state.events.filter(function (e) {
        return e.zoneId === zone.id && within(e.occurredAt, days);
      });
      let score = 0;
      let critical = 0;
      const typeCounts = {};
      events.forEach(function (e) {
        score += D.SEV_WEIGHT[e.severity] || 1;
        if (e.severity === 'critical') critical++;
        typeCounts[e.type] = (typeCounts[e.type] || 0) + 1;
      });
      const topType = Object.keys(typeCounts).sort(function (a, b) { return typeCounts[b] - typeCounts[a]; })[0] || null;
      return {
        zone: zone,
        events: events.length,
        critical: critical,
        score: score,
        topType: topType
      };
    }).sort(function (a, b) { return b.score - a.score; });
  }

  function riskByType(days) {
    days = days || 7;
    return Object.keys(D.eventTypes).map(function (type) {
      const events = state.events.filter(function (e) {
        return e.type === type && within(e.occurredAt, days);
      });
      const score = events.reduce(function (sum, e) { return sum + (D.SEV_WEIGHT[e.severity] || 1); }, 0);
      return { type: type, count: events.length, score: score };
    }).sort(function (a, b) { return b.count - a.count; });
  }

  function trend(days) {
    days = days || 7;
    const values = new Array(days).fill(0);
    const labels = [];
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(todayStart - i * 864e5);
      labels.push(days <= 7
        ? ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d.getDay()]
        : SS.util.fmtShortDate(d));
    }
    state.events.forEach(function (e) {
      const diff = Math.floor((todayStart - new Date(e.occurredAt).getTime()) / 864e5);
      if (diff >= 0 && diff < days) {
        values[days - 1 - diff]++;
      }
    });
    return { labels: labels, values: values };
  }

  function eventsByShift(days) {
    days = days || 7;
    const shifts = [
      { name: 'Shift A', hours: '06–14', critical: 0, high: 0, medium: 0, low: 0, total: 0 },
      { name: 'Shift B', hours: '14–22', critical: 0, high: 0, medium: 0, low: 0, total: 0 },
      { name: 'Shift C', hours: '22–06', critical: 0, high: 0, medium: 0, low: 0, total: 0 }
    ];
    state.events.filter(function (e) { return within(e.occurredAt, days); }).forEach(function (e) {
      const h = new Date(e.occurredAt).getHours();
      let idx = 0;
      if (h >= 14 && h < 22) idx = 1;
      else if (h >= 22 || h < 6) idx = 2;
      shifts[idx][e.severity] = (shifts[idx][e.severity] || 0) + 1;
      shifts[idx].total++;
    });
    return shifts;
  }

  function typeCounts(days) {
    const map = {};
    Object.keys(D.eventTypes).forEach(function (t) { map[t] = 0; });
    state.events.filter(function (e) { return within(e.occurredAt, days || 7); }).forEach(function (e) {
      map[e.type] = (map[e.type] || 0) + 1;
    });
    return map;
  }

  function createEvent(type, opts) {
    opts = opts || {};
    const meta = D.eventTypes[type];
    if (!meta) return null;
    const service = serviceById(meta.service);
    if (!service || !service.enabled) return null;

    const candidates = state.rules.filter(function (r) {
      return r.type === type && r.enabled;
    });
    if (!candidates.length) return null;

    const rule = opts.ruleId ? ruleById(opts.ruleId) : candidates[Math.floor(Math.random() * candidates.length)];
    const camera = cameraById(rule.cameraId);
    if (!camera || camera.status !== 'online') {
      const fallback = state.cameras.filter(function (c) {
        return c.status === 'online' && c.zoneIds.indexOf(rule.zoneId) !== -1;
      })[0];
      if (!fallback) return null;
    }

    if (!opts.force) {
      const latestSame = state.events.filter(function (e) { return e.ruleId === rule.id; })[0];
      if (latestSame && (Date.now() - new Date(latestSame.occurredAt).getTime()) < 45000) {
        return null;
      }
    }

    const now = opts.at ? new Date(opts.at) : new Date();
    const confidence = opts.confidence || Math.round((0.74 + Math.random() * 0.23) * 100) / 100;
    const event = {
      id: 'EVT-' + (state.eventSeq++),
      type: type,
      severity: rule.severity,
      status: 'open',
      cameraId: camera.id,
      zoneId: rule.zoneId,
      ruleId: rule.id,
      confidence: confidence,
      occurredAt: now,
      receivedAt: new Date(now.getTime() + 1100 + Math.floor(Math.random() * 900)),
      latencyMs: 1100 + Math.floor(Math.random() * 900),
      evidence: {
        snapshot: 'snapshot_' + type + '.jpg',
        clip: 'clip_' + type + '.mp4',
        duration: '00:' + SS.util.pad(10 + Math.floor(Math.random() * 10))
      },
      decision: null,
      live: !!opts.live,
      cameraName: camera.name
    };
    state.events.unshift(event);
    state.lastEventId = event.id;
    if (state.events.length > 220) state.events.pop();
    notify('event');
    return event;
  }

  function simulate() {
    if (!state.simulator.running) return null;
    const enabledTypes = [];
    const weights = { fire: 0.08, intrusion: 0.30, spill: 0.20, blocked_exit: 0.20, clutter: 0.22 };
    Object.keys(weights).forEach(function (type) {
      const meta = D.eventTypes[type];
      const service = serviceById(meta.service);
      if (service && service.enabled && state.rules.some(function (r) { return r.type === type && r.enabled; })) {
        enabledTypes.push({ type: type, weight: weights[type] });
      }
    });
    if (!enabledTypes.length) return null;
    const total = enabledTypes.reduce(function (s, t) { return s + t.weight; }, 0);
    let roll = Math.random() * total;
    let chosen = enabledTypes[0].type;
    for (let i = 0; i < enabledTypes.length; i++) {
      roll -= enabledTypes[i].weight;
      if (roll <= 0) { chosen = enabledTypes[i].type; break; }
    }
    return createEvent(chosen, { live: true });
  }

  function decideEvent(id, action, payload) {
    const event = eventById(id);
    if (!event) return null;
    if (event.status !== 'open') return event;
    payload = payload || {};
    event.status = action;
    event.decision = {
      action: action,
      by: currentUser(),
      at: new Date(),
      reason: payload.reason || (action === 'confirmed' ? 'Violation verified from evidence' : action === 'escalated' ? 'Escalated for manager review' : ''),
      note: payload.note || '',
      escalateTo: payload.escalateTo || (action === 'escalated' ? 'S. Nour' : '')
    };
    logAudit({
      user: currentUser(),
      category: 'alert',
      action: 'Alert ' + action,
      detail: event.id + ' · ' + D.eventTypes[event.type].label + ' · ' + D.zoneName(event.zoneId)
    });
    notify('decision');
    return event;
  }

  function setService(id, enabled) {
    const service = serviceById(id);
    if (!service || service.enabled === enabled) return;
    service.enabled = enabled;
    logAudit({
      user: currentUser(),
      category: 'config',
      action: enabled ? 'Service enabled' : 'Service disabled',
      detail: service.name + ' · events ' + (enabled ? 'resume' : 'stop for this service only')
    });
    notify('config');
  }

  function setRuleEnabled(id, enabled) {
    const rule = ruleById(id);
    if (!rule || rule.enabled === enabled) return;
    rule.enabled = enabled;
    logAudit({ user: currentUser(), category: 'config', action: enabled ? 'Rule enabled' : 'Rule disabled', detail: rule.id + ' · ' + rule.name });
    notify('config');
  }

  function updateRule(id, patch) {
    const rule = ruleById(id);
    if (!rule) return;
    Object.assign(rule, patch);
    logAudit({ user: currentUser(), category: 'config', action: 'Rule updated', detail: rule.id + ' · ' + rule.name });
    notify('config');
  }

  function saveZone(id, patch) {
    const zone = zoneById(id);
    if (!zone) return;
    Object.assign(zone, patch);
    logAudit({
      user: currentUser(),
      category: 'config',
      action: 'Zone updated',
      detail: zone.id + ' · ' + zone.name + ' · applied without code change'
    });
    notify('config');
  }

  function saveCamera(id, patch) {
    const camera = cameraById(id);
    if (!camera) return;
    Object.assign(camera, patch);
    logAudit({ user: currentUser(), category: 'config', action: 'Camera updated', detail: camera.id + ' · ' + camera.name });
    notify('config');
  }

  function reconnectCamera(id) {
    const camera = cameraById(id);
    if (!camera) return;
    camera.status = 'online';
    camera.lastFrame = 'just now';
    camera.fps = 15;
    camera.bitrate = '2.1 Mbps';
    camera.uptime = '0d 00h';
    logAudit({ user: currentUser(), category: 'system', action: 'Camera reconnected', detail: camera.id + ' · ' + camera.name + ' · stream restored' });
    notify('system');
    return camera;
  }

  function addCamera(payload) {
    const id = payload.id || 'CAM-' + String(state.cameras.length + 1).padStart(2, '0');
    const camera = {
      id: id,
      name: payload.name || 'New camera',
      zoneIds: payload.zoneIds || [payload.zoneId].filter(Boolean),
      scene: payload.scene || 'warehouse',
      status: 'online',
      resolution: payload.resolution || '1080p',
      fps: 15,
      bitrate: '1.8 Mbps',
      edge: payload.edge || 'edge-zone-a-01',
      uptime: '0d 00h',
      lastFrame: 'just now',
      model: 'yolov8s-safety v0.3.1',
      rtsp: payload.rtsp || 'rtsp://10.20.4.' + (20 + state.cameras.length) + ':554/stream1',
      detections: []
    };
    state.cameras.push(camera);
    if (payload.zoneId) {
      const zone = zoneById(payload.zoneId);
      if (zone) zone.cameraIds.push(id);
    }
    logAudit({ user: currentUser(), category: 'config', action: 'Camera added', detail: camera.id + ' · ' + camera.name + ' · ' + camera.rtsp });
    notify('config');
    return camera;
  }

  function addUser(payload) {
    const user = {
      id: 'u' + (D.users.length + 1),
      name: payload.name,
      initials: payload.name.split(/\s+/).map(function (p) { return p[0]; }).join('').slice(0, 2).toUpperCase(),
      role: payload.role,
      title: D.roles[payload.role] ? D.roles[payload.role].label : 'User',
      email: payload.email,
      lastActive: 'Never'
    };
    D.users.push(user);
    logAudit({ user: currentUser(), category: 'config', action: 'User added', detail: user.name + ' · ' + user.title });
    notify('config');
    return user;
  }

  function setUserRole(userId, roleId) {
    const user = D.users.filter(function (u) { return u.id === userId; })[0];
    if (!user || !D.roles[roleId]) return;
    user.role = roleId;
    user.title = D.roles[roleId].label;
    logAudit({ user: currentUser(), category: 'config', action: 'User role changed', detail: user.name + ' → ' + D.roles[roleId].label });
    notify('config');
  }

  function reportStats(periodStart, periodEnd, zoneId) {
    const start = new Date(periodStart + 'T00:00:00');
    const end = new Date(periodEnd + 'T23:59:59');
    const events = state.events.filter(function (e) {
      const at = new Date(e.occurredAt);
      return at >= start && at <= end && (!zoneId || zoneId === 'all' || e.zoneId === zoneId);
    });
    const byType = {};
    const byZone = {};
    let critical = 0;
    events.forEach(function (e) {
      byType[e.type] = (byType[e.type] || 0) + 1;
      byZone[e.zoneId] = (byZone[e.zoneId] || 0) + 1;
      if (e.severity === 'critical') critical++;
    });
    return {
      events: events,
      count: events.length,
      critical: critical,
      byType: byType,
      byZone: byZone,
      decided: events.filter(function (e) { return !!e.decision; }).length
    };
  }

  function generateReport(payload) {
    const stats = reportStats(payload.periodStart, payload.periodEnd, payload.zone);
    const zone = payload.zone === 'all' ? 'All zones' : D.zoneName(payload.zone);
    const topZone = Object.keys(stats.byZone).sort(function (a, b) { return stats.byZone[b] - stats.byZone[a]; })[0];
    const topType = Object.keys(stats.byType).sort(function (a, b) { return stats.byType[b] - stats.byType[a]; })[0];
    const report = {
      id: 'RPT-2026-' + String(state.reportSeq++).padStart(3, '0'),
      title: payload.title || 'Safety summary',
      zone: zone,
      periodStart: payload.periodStart,
      periodEnd: payload.periodEnd,
      createdBy: currentUser(),
      createdAt: new Date(),
      status: 'Draft',
      approvedBy: null,
      approvedAt: null,
      events: stats.count,
      critical: stats.critical,
      format: 'HTML / CSV',
      summary: payload.includeDraft
        ? 'Draft summary: ' + stats.count + ' events were recorded for ' + zone + ' (' + stats.critical + ' critical). ' +
          (topType ? D.eventTypes[topType].label + ' was the most frequent event type' : 'No event type dominated') +
          (topZone ? ', concentrated in ' + D.zoneName(topZone) + '.' : '.') +
          ' Review the evidence table and operator decisions before issuing.'
        : 'Standard report generated from stored events. ' + stats.count + ' events, ' + stats.critical + ' critical.',
      includeDraft: !!payload.includeDraft
    };
    state.reports.unshift(report);
    logAudit({
      user: currentUser(),
      category: 'report',
      action: 'Report generated',
      detail: report.id + ' · ' + report.title + ' · ' + zone + ' · ' + stats.count + ' events'
    });
    notify('report');
    return report;
  }

  function issueReport(id) {
    const report = reportById(id);
    if (!report) return;
    report.status = 'Issued';
    report.approvedBy = currentUser();
    report.approvedAt = new Date();
    logAudit({
      user: currentUser(),
      category: 'report',
      action: 'Report approved',
      detail: report.id + ' · ' + report.title + ' · issued to audit folder'
    });
    notify('report');
  }

  function markExport(report, format) {
    logAudit({
      user: currentUser(),
      category: 'export',
      action: 'Report exported',
      detail: (report ? report.id + ' · ' + report.title : 'Filtered event list') + ' · ' + format
    });
    notify('report');
  }

  function setSimulator(running) {
    state.simulator.running = running;
    notify('simulator');
  }

  function setSimulatorRate(ms) {
    state.simulator.interval = ms;
    notify('simulator');
  }

  function reset() {
    replaceArray(state.cameras, clone(INITIAL.cameras));
    replaceArray(state.zones, clone(INITIAL.zones));
    replaceArray(state.rules, clone(INITIAL.rules));
    replaceArray(state.services, clone(INITIAL.services));
    replaceArray(state.events, clone(INITIAL.events));
    replaceArray(state.reports, clone(INITIAL.reports));
    replaceArray(state.audit, clone(INITIAL.audit));
    replaceArray(state.edgeNodes, clone(INITIAL.edgeNodes));
    state.health = clone(INITIAL.health);
    state.simulator.running = true;
    state.simulator.interval = 12000;
    state.demo = { step: 0, running: false };
    state.lastEventId = null;
    state.reportSeq = 15;
    state.eventSeq = 2000;
    state.auditSeq = 1200;
    state.role = 'supervisor';
    logAudit({ user: 'M. Ali', category: 'system', action: 'Demo reset', detail: 'Seed data restored · simulator running' });
    notify('reset');
  }

  SS.engine = {
    state: state,
    role: role,
    roleMeta: roleMeta,
    currentUser: currentUser,
    allowedScreens: allowedScreens,
    setRole: setRole,
    cameraById: cameraById,
    zoneById: zoneById,
    ruleById: ruleById,
    serviceById: serviceById,
    eventById: eventById,
    reportById: reportById,
    userByRole: userByRole,
    sortedEvents: sortedEvents,
    openEvents: openEvents,
    recentEvents: recentEvents,
    eventsForCamera: eventsForCamera,
    eventsForZone: eventsForZone,
    counts: counts,
    kpis: kpis,
    avgResponseMinutes: avgResponseMinutes,
    riskByZone: riskByZone,
    riskByType: riskByType,
    trend: trend,
    eventsByShift: eventsByShift,
    typeCounts: typeCounts,
    createEvent: createEvent,
    simulate: simulate,
    decideEvent: decideEvent,
    setService: setService,
    setRuleEnabled: setRuleEnabled,
    updateRule: updateRule,
    saveZone: saveZone,
    saveCamera: saveCamera,
    reconnectCamera: reconnectCamera,
    addCamera: addCamera,
    addUser: addUser,
    setUserRole: setUserRole,
    reportStats: reportStats,
    generateReport: generateReport,
    issueReport: issueReport,
    markExport: markExport,
    logAudit: logAudit,
    setSimulator: setSimulator,
    setSimulatorRate: setSimulatorRate,
    reset: reset,
    notify: notify
  };
})();
