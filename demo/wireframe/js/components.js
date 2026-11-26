(function () {
  const SS = window.SS;
  const U = SS.util;
  const D = SS.data;

  const ICONS = {
    grid: '<rect x="3" y="3" width="7.5" height="7.5" rx="1.5"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="1.5"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="1.5"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.5"/>',
    camera: '<path d="M23 7l-7 5 7 5V7z"/><rect x="1" y="5" width="15" height="14" rx="2"/>',
    bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/>',
    activity: '<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>',
    file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>',
    sparkles: '<path d="M12 3l1.7 4.8L18.5 9.5l-4.8 1.7L12 16l-1.7-4.8L5.5 9.5l4.8-1.7L12 3z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15z"/><path d="M5 15l.7 1.8L7.5 17.5l-1.8.7L5 20l-.7-1.8L2.5 17.5l1.8-.7L5 15z"/>',
    sliders: '<line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/>',
    cpu: '<rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><line x1="9" y1="1" x2="9" y2="4"/><line x1="15" y1="1" x2="15" y2="4"/><line x1="9" y1="20" x2="9" y2="23"/><line x1="15" y1="20" x2="15" y2="23"/><line x1="20" y1="9" x2="23" y2="9"/><line x1="20" y1="15" x2="23" y2="15"/><line x1="1" y1="9" x2="4" y2="9"/><line x1="1" y1="15" x2="4" y2="15"/>',
    play: '<polygon points="6 4 20 12 6 20 6 4"/>',
    pause: '<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
    flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 3z"/>',
    door: '<path d="M3 21h18"/><path d="M6 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16"/><circle cx="14.5" cy="12" r="1"/>',
    drop: '<path d="M12 2.7S6 9 6 14a6 6 0 0 0 12 0c0-5-6-11.3-6-11.3z"/>',
    box: '<path d="M21 8l-9-5-9 5 9 5 9-5z"/><path d="M3 8v8l9 5 9-5V8"/><line x1="12" y1="13" x2="12" y2="21"/>',
    search: '<circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>',
    filter: '<polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',
    plus: '<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>',
    check: '<polyline points="20 6 9 17 4 12"/>',
    x: '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
    clock: '<circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14"/>',
    user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    chevronDown: '<polyline points="6 9 12 15 18 9"/>',
    chevronRight: '<polyline points="9 18 15 12 9 6"/>',
    arrowLeft: '<line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/>',
    arrowRight: '<line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>',
    alertTriangle: '<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>',
    refresh: '<polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>',
    rotate: '<path d="M3 2v6h6"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L3 8"/>',
    eye: '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>',
    eyeOff: '<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/>',
    edit: '<path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.12 2.12 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>',
    external: '<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>',
    send: '<line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>',
    map: '<polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"/><line x1="8" y1="2" x2="8" y2="18"/><line x1="16" y1="6" x2="16" y2="22"/>',
    lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>',
    zap: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
    database: '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>',
    hardDrive: '<line x1="22" y1="12" x2="2" y2="12"/><path d="M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/><line x1="6" y1="16" x2="6.01" y2="16"/><line x1="10" y1="16" x2="10.01" y2="16"/>',
    radio: '<circle cx="12" cy="12" r="2"/><path d="M16.24 7.76a6 6 0 0 1 0 8.49m-8.48-.01a6 6 0 0 1 0-8.49m11.31-2.82a10 10 0 0 1 0 14.14m-14.14 0a10 10 0 0 1 0-14.14"/>',
    calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>',
    trendingUp: '<polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/>',
    trendingDown: '<polyline points="23 18 13.5 8.5 8.5 13.5 1 6"/><polyline points="17 18 23 18 23 12"/>',
    menu: '<line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/>',
    checkCircle: '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>',
    xCircle: '<circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/>',
    info: '<circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>',
    expand: '<polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/>',
    target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
    layers: '<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>',
    video: '<polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2"/>',
    image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/>',
    clipboard: '<path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1"/>',
    more: '<circle cx="12" cy="5" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="12" cy="19" r="1"/>',
    wifiOff: '<line x1="1" y1="1" x2="23" y2="23"/><path d="M16.72 11.06A10.94 10.94 0 0 1 19 12.55"/><path d="M5 12.55a10.94 10.94 0 0 1 5.17-2.39"/><path d="M10.71 5.05A16 16 0 0 1 22.58 9"/><path d="M1.42 9a15.91 15.91 0 0 1 4.7-2.88"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><line x1="12" y1="20" x2="12.01" y2="20"/>',
    thermometer: '<path d="M14 14.76V3.5a2.5 2.5 0 0 0-5 0v11.26a4.5 4.5 0 1 0 5 0z"/>'
  };

  function icon(name, size, cls) {
    const inner = ICONS[name] || ICONS.info;
    return '<svg class="icon ' + (cls || '') + '" width="' + (size || 18) + '" height="' + (size || 18) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + inner + '</svg>';
  }

  function esc(value) { return U.esc(value); }

  function badge(label, tone, opts) {
    opts = opts || {};
    return '<span class="badge tone-' + (tone || 'slate') + (opts.cls ? ' ' + opts.cls : '') + '">' + (opts.dot ? '<span class="badge-dot"></span>' : '') + esc(label) + '</span>';
  }

  function sevBadge(sev) {
    return '<span class="badge sev sev-' + sev + '"><span class="badge-dot"></span>' + sev.charAt(0).toUpperCase() + sev.slice(1) + '</span>';
  }

  function statusBadge(status) {
    const meta = D.STATUS_META[status] || { label: status, tone: 'slate' };
    return '<span class="badge status status-' + status + '">' + meta.label + '</span>';
  }

  function riskTone(score) {
    if (score >= 30) return 'red';
    if (score >= 18) return 'orange';
    if (score >= 8) return 'amber';
    return 'green';
  }

  function riskLabel(score) {
    if (score >= 30) return 'Critical';
    if (score >= 18) return 'High';
    if (score >= 8) return 'Medium';
    return 'Low';
  }

  function btn(label, opts) {
    opts = opts || {};
    const tag = opts.href ? 'a' : 'button';
    const attrs = [
      opts.href ? 'href="' + opts.href + '"' : 'type="' + (opts.type || 'button') + '"',
      opts.id ? 'id="' + opts.id + '"' : '',
      opts.cls ? 'class="btn ' + opts.cls + '"' : 'class="btn ' + (opts.tone ? 'btn-' + opts.tone : 'btn-ghost') + (opts.size ? ' btn-' + opts.size : '') + '"',
      opts.attrs ? opts.attrs : '',
      opts.disabled ? 'disabled' : '',
      opts.title ? 'title="' + esc(opts.title) + '"' : ''
    ].filter(Boolean).join(' ');
    return '<' + tag + ' ' + attrs + '>' + (opts.icon ? icon(opts.icon, opts.size === 'sm' ? 15 : 17) : '') + (label ? '<span>' + label + '</span>' : '') + '</' + tag + '>';
  }

  function pageHead(title, subtitle, actions, opts) {
    opts = opts || {};
    return '<div class="page-head' + (opts.compact ? ' compact' : '') + '">' +
      '<div class="page-head-main">' +
      (opts.breadcrumb || '') +
      '<h1>' + title + '</h1>' +
      (subtitle ? '<p>' + subtitle + '</p>' : '') +
      '</div>' +
      (actions ? '<div class="page-actions">' + actions + '</div>' : '') +
      '</div>';
  }

  function card(opts) {
    opts = opts || {};
    return '<section class="card' + (opts.cls ? ' ' + opts.cls : '') + '">' +
      (opts.title ? '<header class="card-head"><div class="card-title-wrap"><h2>' + opts.title + '</h2>' + (opts.subtitle ? '<p>' + opts.subtitle + '</p>' : '') + '</div>' + (opts.actions ? '<div class="card-actions">' + opts.actions + '</div>' : '') + '</header>' : '') +
      '<div class="card-body' + (opts.flush ? ' flush' : '') + '">' + (opts.body || '') + '</div>' +
      (opts.footer ? '<footer class="card-foot">' + opts.footer + '</footer>' : '') +
      '</section>';
  }

  function kpi(opts) {
    return '<div class="kpi' + (opts.tone ? ' kpi-' + opts.tone : '') + '">' +
      '<div class="kpi-top"><span class="kpi-label">' + opts.label + '</span><span class="kpi-icon">' + icon(opts.icon || 'activity', 18) + '</span></div>' +
      '<div class="kpi-value">' + opts.value + (opts.unit ? '<span class="kpi-unit">' + opts.unit + '</span>' : '') + '</div>' +
      (opts.sub ? '<div class="kpi-sub">' + opts.sub + '</div>' : '') +
      (opts.spark ? opts.spark : '') +
      '</div>';
  }

  function progress(value, tone, height) {
    return '<div class="progress' + (tone ? ' progress-' + tone : '') + '" style="height:' + (height || 7) + 'px"><span style="width:' + Math.max(0, Math.min(100, value)) + '%"></span></div>';
  }

  function toggle(opts) {
    return '<label class="switch" title="' + esc(opts.title || '') + '">' +
      '<input type="checkbox" ' + (opts.checked ? 'checked' : '') + ' ' + (opts.attrs || '') + '>' +
      '<span class="switch-track"><span class="switch-thumb"></span></span>' +
      (opts.label ? '<span class="switch-label">' + opts.label + '</span>' : '') +
      '</label>';
  }

  function emptyState(iconName, title, text, action) {
    return '<div class="empty"><div class="empty-icon">' + icon(iconName || 'info', 26) + '</div><h3>' + title + '</h3><p>' + text + '</p>' + (action || '') + '</div>';
  }

  function cameraTile(camera, opts) {
    opts = opts || {};
    return '<button type="button" class="camera-tile' + (opts.cls ? ' ' + opts.cls : '') + '" data-nav="#/live/' + camera.id + '" title="Open ' + esc(camera.name) + '">' +
      '<div class="camera-tile-scene">' + SS.scenes.frame(camera, { compact: true, zones: opts.zones !== false, detections: opts.detections !== false, hud: false, redact: opts.redact }) + '</div>' +
      '<span class="camera-tile-meta"><span class="status-dot ' + (camera.status === 'online' ? 'online' : 'offline') + '"></span><span class="camera-tile-name">' + camera.id + ' · ' + esc(camera.name) + '</span><span class="camera-tile-state">' + (camera.status === 'online' ? 'LIVE' : 'OFFLINE') + '</span></span>' +
      '</button>';
  }

  function eventRow(event, opts) {
    opts = opts || {};
    return '<button type="button" class="event-row" data-nav="#/alerts/' + event.id + '" title="Open ' + event.id + '">' +
      '<span class="event-type-icon tone-' + D.eventTypes[event.type].tone + '">' + icon(D.eventTypes[event.type].icon, 16) + '</span>' +
      '<span class="event-row-main"><span class="event-row-title">' + D.eventTypes[event.type].label + '</span><span class="event-row-meta">' + event.id + ' · ' + esc(D.zoneName(event.zoneId)) + '</span></span>' +
      '<span class="event-row-side">' + sevBadge(event.severity) + '<span class="event-row-time">' + U.timeAgo(event.occurredAt) + '</span></span>' +
      (opts.status ? '<span class="event-row-status">' + statusBadge(event.status) + '</span>' : '') +
      '</button>';
  }

  function chartArea(data, opts) {
    opts = opts || {};
    const values = data.values.length ? data.values : [0];
    const labels = data.labels;
    const width = 760;
    const height = opts.height || 220;
    const pad = { l: 38, r: 14, t: 16, b: 26 };
    const max = Math.max(1, Math.max.apply(null, values)) * 1.18;
    const stepX = (width - pad.l - pad.r) / Math.max(1, values.length - 1);
    const pts = values.map(function (v, i) {
      return [pad.l + i * stepX, height - pad.b - (v / max) * (height - pad.t - pad.b)];
    });
    const line = pts.map(function (p, i) { return (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(' ');
    const area = line + ' L ' + pts[pts.length - 1][0].toFixed(1) + ' ' + (height - pad.b) + ' L ' + pts[0][0].toFixed(1) + ' ' + (height - pad.b) + ' Z';
    const uid = 'chart' + (chartArea.seq++);
    const color = opts.color || '#5b8cff';
    let grid = '';
    for (let g = 0; g <= 3; g++) {
      const y = pad.t + (g / 3) * (height - pad.t - pad.b);
      const val = Math.round(max - (g / 3) * max);
      grid += '<line x1="' + pad.l + '" y1="' + y.toFixed(1) + '" x2="' + (width - pad.r) + '" y2="' + y.toFixed(1) + '" class="chart-grid"/>';
      grid += '<text x="' + (pad.l - 8) + '" y="' + (y + 4).toFixed(1) + '" text-anchor="end" class="chart-axis">' + val + '</text>';
    }
    const every = values.length > 14 ? Math.ceil(values.length / 8) : 1;
    let xlabels = '';
    labels.forEach(function (label, i) {
      if (i % every !== 0 && i !== labels.length - 1) return;
      xlabels += '<text x="' + (pad.l + i * stepX).toFixed(1) + '" y="' + (height - 8) + '" text-anchor="middle" class="chart-axis">' + esc(label) + '</text>';
    });
    let dots = '';
    const last = values.length - 1;
    dots += '<circle cx="' + pts[last][0].toFixed(1) + '" cy="' + pts[last][1].toFixed(1) + '" r="4.5" fill="' + color + '" class="chart-dot"/>';
    let titles = '';
    pts.forEach(function (p, i) {
      titles += '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="10" fill="transparent"><title>' + esc(labels[i]) + ': ' + values[i] + ' events</title></circle>';
    });
    return '<div class="chart-wrap"><svg class="chart" viewBox="0 0 ' + width + ' ' + height + '" preserveAspectRatio="none" role="img" aria-label="' + esc(opts.label || 'Event trend') + '">' +
      '<defs><linearGradient id="' + uid + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + color + '" stop-opacity=".28"/><stop offset="1" stop-color="' + color + '" stop-opacity="0"/></linearGradient></defs>' +
      grid + '<path d="' + area + '" fill="url(#' + uid + ')"/>' +
      '<path d="' + line + '" fill="none" stroke="' + color + '" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>' +
      dots + titles + xlabels + '</svg></div>';
  }
  chartArea.seq = 0;

  function barList(items, opts) {
    opts = opts || {};
    const max = opts.max || Math.max(1, Math.max.apply(null, items.map(function (i) { return i.value; })));
    return '<div class="bar-list">' + items.map(function (item) {
      return '<div class="bar-row">' +
        '<span class="bar-label" title="' + esc(item.label) + '">' + (item.icon ? icon(item.icon, 14) : '') + esc(item.label) + '</span>' +
        '<span class="bar-track"><span class="bar-fill" style="width:' + Math.max(2, (item.value / max) * 100).toFixed(1) + '%;background:' + (item.color || 'var(--accent)') + '"></span></span>' +
        '<span class="bar-value">' + item.value + (item.suffix || '') + '</span>' +
        '</div>';
    }).join('') + '</div>';
  }

  function donut(items, opts) {
    opts = opts || {};
    const total = items.reduce(function (sum, i) { return sum + i.value; }, 0);
    const radius = 52;
    const circ = 2 * Math.PI * radius;
    let offset = 0;
    let segs = '';
    if (total > 0) {
      items.forEach(function (item) {
        const len = (item.value / total) * circ;
        if (len <= 0) return;
        segs += '<circle r="' + radius + '" cx="70" cy="70" fill="none" stroke="' + item.color + '" stroke-width="16" stroke-dasharray="' + len.toFixed(2) + ' ' + (circ - len).toFixed(2) + '" stroke-dashoffset="' + (-offset).toFixed(2) + '" transform="rotate(-90 70 70)"><title>' + esc(item.label) + ': ' + item.value + '</title></circle>';
        offset += len;
      });
    } else {
      segs = '<circle r="' + radius + '" cx="70" cy="70" fill="none" stroke="#253041" stroke-width="16"/>';
    }
    return '<div class="donut-wrap">' +
      '<svg viewBox="0 0 140 140" class="donut" role="img" aria-label="' + esc(opts.label || 'Distribution') + '">' + segs +
      '<text x="70" y="67" text-anchor="middle" class="donut-total">' + total + '</text>' +
      '<text x="70" y="87" text-anchor="middle" class="donut-label">' + esc(opts.label || 'events') + '</text></svg>' +
      '<div class="legend">' + items.map(function (item) {
        return '<div class="legend-row"><span class="legend-dot" style="background:' + item.color + '"></span><span class="legend-label">' + esc(item.label) + '</span><span class="legend-value">' + item.value + '</span></div>';
      }).join('') + '</div>' +
      '</div>';
  }

  function tabs(items, active, opts) {
    opts = opts || {};
    return '<div class="tabs' + (opts.cls ? ' ' + opts.cls : '') + '">' + items.map(function (item) {
      return '<button type="button" class="tab' + (item.id === active ? ' is-active' : '') + '" data-tab="' + item.id + '">' + esc(item.label) +
        (item.count != null ? '<span class="tab-count">' + item.count + '</span>' : '') + '</button>';
    }).join('') + '</div>';
  }

  function openModal(opts) {
    const root = document.getElementById('modal-root');
    root.innerHTML = '<div class="modal-backdrop">' +
      '<div class="modal" role="dialog" aria-modal="true" aria-label="' + esc(opts.title) + '" style="max-width:' + (opts.width || 600) + 'px">' +
      '<header class="modal-head"><h2>' + opts.title + '</h2><button type="button" class="icon-btn" data-close="1" aria-label="Close">' + icon('x', 18) + '</button></header>' +
      '<div class="modal-body">' + opts.body + '</div>' +
      (opts.footer ? '<footer class="modal-foot">' + opts.footer + '</footer>' : '') +
      '</div></div>';
    const backdrop = root.querySelector('.modal-backdrop');
    const modal = root.querySelector('.modal');
    backdrop.addEventListener('click', function (e) {
      if (e.target === backdrop) closeModal();
    });
    root.querySelectorAll('[data-close]').forEach(function (el) {
      el.addEventListener('click', closeModal);
    });
    requestAnimationFrame(function () { modal.classList.add('in'); });
    document.body.classList.add('modal-open');
    return modal;
  }

  function closeModal() {
    const root = document.getElementById('modal-root');
    if (!root) return;
    const modal = root.querySelector('.modal');
    if (modal) modal.classList.remove('in');
    document.body.classList.remove('modal-open');
    setTimeout(function () { root.innerHTML = ''; }, 140);
  }

  function toast(opts) {
    const root = document.getElementById('toast-root');
    if (!root) return;
    const iconMap = { critical: 'alertTriangle', warning: 'alertTriangle', success: 'checkCircle', info: 'info' };
    const el = document.createElement('div');
    el.className = 'toast tone-' + (opts.tone || 'info');
    el.innerHTML = '<span class="toast-icon">' + icon(iconMap[opts.tone] || 'bell', 20) + '</span>' +
      '<div class="toast-body"><strong>' + esc(opts.title) + '</strong>' + (opts.text ? '<p>' + esc(opts.text) + '</p>' : '') +
      (opts.href ? '<a class="toast-link" href="' + opts.href + '">' + (opts.actionLabel || 'Review') + ' ' + icon('arrowRight', 14) + '</a>' : '') +
      '</div>' +
      '<button type="button" class="toast-close" aria-label="Dismiss">' + icon('x', 14) + '</button>';
    root.appendChild(el);
    requestAnimationFrame(function () { el.classList.add('in'); });
    let removed = false;
    function dismiss() {
      if (removed) return;
      removed = true;
      el.classList.remove('in');
      el.classList.add('out');
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 220);
    }
    el.querySelector('.toast-close').addEventListener('click', dismiss);
    setTimeout(dismiss, opts.tone === 'critical' ? 10000 : 6000);
  }

  function sidebar() {
    const eng = SS.engine;
    const allowed = eng.allowedScreens();
    const counts = eng.counts();
    const offline = SS.engine.state.cameras.filter(function (c) { return c.status !== 'online'; }).length;
    return '<div class="brand">' +
      '<span class="brand-mark">' + icon('shield', 22) + '</span>' +
      '<span class="brand-text"><strong>SafeSite<span>AI</span></strong><small>Industrial safety console</small></span>' +
      '</div>' +
      '<nav class="nav" aria-label="Primary">' +
      SS.data.nav.map(function (group) {
        const items = group.items.filter(function (item) { return allowed.indexOf(item.id) !== -1; });
        if (!items.length) return '';
        return '<div class="nav-group"><span class="nav-group-title">' + group.group + '</span>' + items.map(function (item) {
          let badge = '';
          if (item.badge === 'openAlerts' && counts.open) {
            badge = '<span class="nav-badge' + (counts.criticalOpen ? ' critical' : '') + '">' + counts.open + '</span>';
          }
          if (item.id === 'health' && offline) {
            badge = '<span class="nav-badge warn">' + offline + '</span>';
          }
          return '<a class="nav-item" href="#/' + item.id + '" data-nav-id="' + item.id + '">' +
            '<span class="nav-icon">' + icon(item.icon, 18) + '</span>' +
            '<span class="nav-label">' + item.label + '</span>' +
            (item.tag ? '<span class="nav-tag">' + item.tag + '</span>' : '') +
            badge +
            '</a>';
        }).join('') + '</div>';
      }).join('') +
      '</nav>' +
      '<div class="sidebar-foot">' +
      '<div class="edge-pill"><span class="status-dot online"></span><span><strong>Edge link healthy</strong><small>2 nodes · ' + (SS.engine.state.cameras.length - offline) + '/' + SS.engine.state.cameras.length + ' streams</small></span></div>' +
      '<div class="sidebar-version">v0.3 wireframe · mock data</div>' +
      '</div>';
  }

  function topbar() {
    const eng = SS.engine;
    const meta = eng.roleMeta();
    const user = eng.currentUser();
    const counts = eng.counts();
    const initials = user.split(/\s+/).map(function (p) { return p.replace('.', '')[0]; }).join('').slice(0, 2).toUpperCase();
    return '<div class="topbar-left">' +
      '<button type="button" class="icon-btn mobile-menu" data-action="toggle-sidebar" aria-label="Menu">' + icon('menu', 18) + '</button>' +
      '<div class="site-pill"><span class="site-icon">' + icon('map', 15) + '</span><strong>' + D.site.name + '</strong><span class="site-sep"></span><span>' + D.site.shift + '</span></div>' +
      '<span class="sim-pill"><span class="pulse-dot"></span><span>Simulation live</span></span>' +
      '</div>' +
      '<div class="topbar-right">' +
      '<span class="clock" id="topbar-clock">' + U.fmtTime(new Date()) + '</span>' +
      '<a class="icon-btn badge-btn" href="#/alerts" title="Open alerts" aria-label="Open alerts">' + icon('bell', 18) + (counts.open ? '<span class="icon-badge">' + counts.open + '</span>' : '') + '</a>' +
      '<label class="role-switch" title="Demo role switcher">' + icon('users', 15) +
      '<select id="role-select" aria-label="Demo role">' +
      Object.keys(D.roles).map(function (key) {
        return '<option value="' + key + '"' + (key === eng.role() ? ' selected' : '') + '>' + D.roles[key].label + ' · ' + D.roles[key].badge + '</option>';
      }).join('') +
      '</select>' + icon('chevronDown', 13, 'role-chev') +
      '</label>' +
      '<div class="avatar" title="' + esc(user + ' · ' + meta.label) + '">' + initials + '</div>' +
      '</div>';
  }

  function statusbar() {
    const eng = SS.engine;
    const sim = eng.state.simulator;
    const online = eng.state.cameras.filter(function (c) { return c.status === 'online'; }).length;
    const active = eng.state.services.filter(function (s) { return s.enabled; }).length;
    return '<div class="statusgroup">' +
      '<button type="button" class="status-action" data-action="toggle-sim">' + icon(sim.running ? 'pause' : 'play', 13) + '<span>' + (sim.running ? 'Pause demo events' : 'Resume demo events') + '</span></button>' +
      '<span class="status-sep"></span><span>New event ~every ' + Math.round(sim.interval / 1000) + 's</span>' +
      '<button type="button" class="status-action" data-nav="#/demo">' + icon('play', 12) + '<span>Demo storyboard</span></button>' +
      '</div>' +
      '<div class="statusgroup hide-sm">' +
      '<span>' + online + '/' + eng.state.cameras.length + ' cameras online</span><span class="status-sep"></span>' +
      '<span>' + active + ' services active</span><span class="status-sep"></span><span>Event API v1.0</span>' +
      '</div>' +
      '<div class="statusgroup">' +
      '<span class="demo-chip">' + icon('info', 12) + ' Mock data · local only</span>' +
      '<span class="status-sep hide-sm"></span><span class="clock" id="status-clock">' + U.fmtTime(new Date()) + '</span>' +
      '</div>';
  }

  function searchBox(id, placeholder, value) {
    return '<label class="search-box">' + icon('search', 16) + '<input id="' + id + '" type="search" placeholder="' + esc(placeholder) + '" value="' + esc(value || '') + '"></label>';
  }

  function select(id, options, value, opts) {
    opts = opts || {};
    return '<label class="select-wrap' + (opts.cls ? ' ' + opts.cls : '') + '">' + (opts.label ? '<span class="select-label">' + opts.label + '</span>' : '') +
      '<select id="' + id + '">' + options.map(function (opt) {
        return '<option value="' + esc(opt.value) + '"' + (String(opt.value) === String(value) ? ' selected' : '') + '>' + esc(opt.label) + '</option>';
      }).join('') + '</select>' + icon('chevronDown', 13, 'select-chev') + '</label>';
  }

  SS.ui = {
    icon: icon,
    esc: esc,
    badge: badge,
    sevBadge: sevBadge,
    statusBadge: statusBadge,
    riskTone: riskTone,
    riskLabel: riskLabel,
    btn: btn,
    pageHead: pageHead,
    card: card,
    kpi: kpi,
    progress: progress,
    toggle: toggle,
    emptyState: emptyState,
    cameraTile: cameraTile,
    eventRow: eventRow,
    chartArea: chartArea,
    barList: barList,
    donut: donut,
    tabs: tabs,
    modal: openModal,
    closeModal: closeModal,
    toast: toast,
    sidebar: sidebar,
    topbar: topbar,
    statusbar: statusbar,
    searchBox: searchBox,
    select: select
  };
})();
