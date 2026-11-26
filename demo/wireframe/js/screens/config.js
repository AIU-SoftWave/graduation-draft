(function () {
  const SS = window.SS;
  const D = SS.data;
  const U = SS.util;
  const ui = SS.ui;
  const eng = SS.engine;

  const configState = {
    tab: 'cameras',
    zoneId: null,
    editingPolygon: false,
    zoneDraft: null
  };

  function infoRow(label, value) {
    return '<div class="info-row"><span class="info-label">' + label + '</span><span class="info-value">' + value + '</span></div>';
  }

  function ruleCount(n) {
    return n + ' rule' + (n === 1 ? '' : 's');
  }

  function zoneTypeBadge(type) {
    const tones = { access: 'blue', restricted: 'red', housekeeping: 'amber', fire: 'orange', exit: 'green' };
    return '<span class="badge tone-' + (tones[type] || 'slate') + ' soft">' + type + '</span>';
  }

  function cameraTable() {
    return '<div class="table-card card">' +
      '<div class="table-toolbar">' +
      '<span class="toolbar-count">' + eng.state.cameras.length + ' cameras · ' + eng.state.cameras.filter(function (c) { return c.status === 'online'; }).length + ' online</span>' +
      '<span class="toolbar-spacer"></span>' +
      '<button type="button" class="btn btn-sm btn-primary" data-action="add-camera">' + ui.icon('plus', 14) + '<span>Add camera</span></button>' +
      '</div>' +
      '<div class="table-wrap"><table class="data-table config-table"><thead><tr><th>Camera</th><th>Zones</th><th>Edge node</th><th>Status</th><th>Stream</th><th>Model</th><th></th></tr></thead><tbody>' +
      eng.state.cameras.map(function (cam) {
        const zoneNames = cam.zoneIds.map(function (zid) { return eng.zoneById(zid) ? eng.zoneById(zid).short : zid; }).join(', ');
        return '<tr>' +
          '<td><div class="cell-camera"><span class="status-dot ' + (cam.status === 'online' ? 'online' : 'offline') + '"></span><span><strong>' + U.esc(cam.name) + '</strong><small class="mono">' + cam.id + ' · RTSP</small></span></div></td>' +
          '<td>' + U.esc(zoneNames || '—') + '</td>' +
          '<td><span class="badge tone-slate soft mono">' + cam.edge + '</span></td>' +
          '<td>' + (cam.status === 'online' ? '<span class="status-inline ok"><span class="status-dot online"></span>Online</span>' : '<span class="status-inline bad"><span class="status-dot offline"></span>Offline</span>') + '</td>' +
          '<td><span class="mono tiny">' + cam.resolution + ' · ' + cam.fps + ' fps</span><small class="cell-sub">' + cam.bitrate + '</small></td>' +
          '<td><span class="mono tiny">' + U.esc(cam.model) + '</span></td>' +
          '<td class="cell-actions">' +
          '<button type="button" class="btn btn-xs btn-ghost" data-edit-camera="' + cam.id + '">' + ui.icon('edit', 13) + '<span>Edit</span></button>' +
          (cam.status !== 'online' ? '<button type="button" class="btn btn-xs btn-ghost" data-reconnect="' + cam.id + '">' + ui.icon('refresh', 13) + '<span>Reconnect</span></button>' : '') +
          '</td></tr>';
      }).join('') + '</tbody></table></div>' +
      '<div class="table-foot"><span class="muted small">Camera credentials and stream URLs are validated before saving. A failed save keeps the previous configuration (FR-19.5).</span></div>' +
      '</div>';
  }

  function cameraForm(camera) {
    const isEdit = !!camera;
    const cam = camera || {};
    const zones = eng.state.zones.map(function (z) { return { value: z.id, label: z.name }; });
    const scenes = [
      { value: 'entrance', label: 'Entrance / gate' },
      { value: 'dock', label: 'Loading dock' },
      { value: 'warehouse', label: 'Warehouse aisle' },
      { value: 'corridor', label: 'Exit corridor' },
      { value: 'chemical', label: 'Chemical store' }
    ];
    return '<form class="form" id="camera-form">' +
      '<label class="field"><span>Camera name</span><input id="cam-name" type="text" value="' + U.esc(cam.name || '') + '" placeholder="e.g. Loading dock"></label>' +
      '<div class="field-row">' +
      '<label class="field"><span>Zone</span><select id="cam-zone">' + zones.map(function (z) { return '<option value="' + z.value + '"' + (cam.zoneIds && cam.zoneIds[0] === z.value ? ' selected' : '') + '>' + U.esc(z.label) + '</option>'; }).join('') + '</select></label>' +
      (isEdit ? '<label class="field"><span>Edge node</span><input type="text" value="' + U.esc(cam.edge) + '" disabled></label>' : '<label class="field"><span>Edge node</span><select id="cam-edge"><option value="edge-zone-a-01">edge-zone-a-01</option><option value="edge-zone-a-02">edge-zone-a-02</option></select></label>') +
      '</div>' +
      (isEdit ? '' : '<label class="field"><span>Scene preview</span><select id="cam-scene">' + scenes.map(function (s) { return '<option value="' + s.value + '">' + s.label + '</option>'; }).join('') + '</select></label>') +
      '<label class="field"><span>RTSP stream</span><input id="cam-rtsp" type="text" value="' + U.esc(cam.rtsp || 'rtsp://10.20.4.20:554/stream1') + '"></label>' +
      '<p class="form-note">' + ui.icon('info', 13) + ' The wireframe does not connect to a real stream; this demonstrates source configuration (FR-01, FR-19).</p>' +
      '</form>';
  }

  function camerasTab() {
    return cameraTable();
  }

  function zoneList() {
    return '<div class="zone-list">' + eng.state.zones.map(function (zone) {
      const rules = eng.state.rules.filter(function (r) { return r.zoneId === zone.id; });
      return '<button type="button" class="zone-list-item' + (zone.id === configState.zoneId ? ' is-active' : '') + '" data-zone-select="' + zone.id + '">' +
        '<span class="zone-swatch" style="background:' + zone.color + '"></span>' +
        '<span class="zone-list-main"><strong>' + U.esc(zone.name) + '</strong><small>' + zone.type + ' · ' + ruleCount(rules.length) + '</small></span>' +
        ui.icon('chevronRight', 14, 'zone-chev') +
        '</button>';
    }).join('') + '</div>';
  }

  function zoneEditor(zone) {
    const camera = eng.cameraById(zone.cameraIds[0]) || eng.state.cameras[0];
    const draft = configState.zoneDraft || { polygon: zone.polygon.map(function (p) { return p.slice(); }) };
    const rules = eng.state.rules.filter(function (r) { return r.zoneId === zone.id; });
    const frame = SS.scenes.frame(camera, {
      zones: false,
      detections: false,
      hud: false,
      zoneOverride: { polygon: draft.polygon, color: zone.color, name: zone.name },
      vertexEditing: configState.editingPolygon
    });
    return '<div class="zone-editor">' +
      '<div class="zone-editor-head">' +
      '<div><h2>' + U.esc(zone.name) + '</h2><p>' + zoneTypeBadge(zone.type) + ' <span class="muted small">' + camera.id + ' · ' + zone.schedule + '</span></p></div>' +
      '<div class="zone-editor-actions">' +
      (configState.editingPolygon
        ? '<button type="button" class="btn btn-sm btn-ghost" data-action="cancel-polygon">' + ui.icon('x', 14) + '<span>Cancel</span></button>' +
          '<button type="button" class="btn btn-sm btn-ghost" data-action="reset-polygon">' + ui.icon('rotate', 14) + '<span>Reset shape</span></button>'
        : '<button type="button" class="btn btn-sm btn-ghost" data-action="edit-polygon">' + ui.icon('edit', 14) + '<span>Edit polygon</span></button>') +
      '<button type="button" class="btn btn-sm btn-primary" data-action="save-zone">' + ui.icon('check', 14) + '<span>Save zone</span></button>' +
      '</div>' +
      '</div>' +
      '<div class="zone-editor-grid">' +
      '<div class="zone-editor-scene card">' +
      '<div class="zone-scene-frame">' + frame + '</div>' +
      (configState.editingPolygon ? '<p class="zone-edit-hint">' + ui.icon('target', 13) + ' Drag the round handles to redraw the zone. Changes apply without code.</p>' : '') +
      '</div>' +
      '<div class="zone-editor-form card">' +
      '<h3>Zone properties</h3>' +
      '<label class="field"><span>Name</span><input id="zone-name" type="text" value="' + U.esc(zone.name) + '"></label>' +
      '<div class="field-row">' +
      '<label class="field"><span>Type</span><select id="zone-type">' +
      ['access', 'restricted', 'housekeeping', 'fire', 'exit'].map(function (t) { return '<option' + (zone.type === t ? ' selected' : '') + '>' + t + '</option>'; }).join('') +
      '</select></label>' +
      '<label class="field"><span>Schedule</span><input id="zone-schedule" type="text" value="' + U.esc(zone.schedule) + '"></label>' +
      '</div>' +
      '<label class="field"><span>Description</span><textarea id="zone-description" rows="2">' + U.esc(zone.description) + '</textarea></label>' +
      '<div class="zone-meta-strip">' +
      '<span>' + ui.icon('camera', 13) + ' ' + zone.cameraIds.length + ' cameras</span>' +
      '<span>' + ui.icon('layers', 13) + ' ' + ruleCount(rules.length) + '</span>' +
      '<span>' + ui.icon('shield', 13) + ' ' + (zone.cameraIds.length ? 'Active' : 'Inactive') + '</span>' +
      '</div>' +
      '</div>' +
      '</div>' +
      '<div class="zone-rules">' +
      '<div class="zone-rules-head"><h3>Rules in this zone</h3><span class="muted small">Toggle or edit thresholds</span></div>' +
      (rules.length ? '<div class="rule-table">' + rules.map(function (rule) {
        return '<div class="rule-table-row">' +
          '<span class="rule-icon tone-' + (eng.serviceById(rule.serviceId) ? eng.serviceById(rule.serviceId).tone : 'slate') + '">' + ui.icon(D.eventTypes[rule.type].icon, 15) + '</span>' +
          '<span class="rule-table-main"><strong>' + U.esc(rule.name) + '</strong><small>' + rule.schedule + ' · ' + rule.threshold + ' · debounce ' + rule.debounce + '</small></span>' +
          ui.sevBadge(rule.severity) +
          ui.toggle({ checked: rule.enabled, attrs: 'data-rule-toggle="' + rule.id + '"', title: 'Enable rule' }) +
          '<button type="button" class="btn btn-xs btn-ghost" data-edit-rule="' + rule.id + '">' + ui.icon('edit', 12) + '<span>Edit</span></button>' +
          '</div>';
      }).join('') + '</div>' : '<p class="muted small">No rules attached to this zone yet.</p>') +
      '</div>' +
      '</div>';
  }

  function zonesTab() {
    if (!configState.zoneId || !eng.zoneById(configState.zoneId)) {
      configState.zoneId = eng.state.zones[0].id;
    }
    const zone = eng.zoneById(configState.zoneId) || eng.state.zones[0];
    return '<div class="zones-layout">' +
      '<aside class="zone-sidebar card">' +
      '<header class="card-head"><div class="card-title-wrap"><h2>Zones</h2><p>' + eng.state.zones.length + ' configured</p></div></header>' +
      zoneList() +
      '<footer class="card-foot"><p class="muted small">Zones are polygons on a camera view. Scheduling and rule thresholds are configuration, not code (FR-19).</p></footer>' +
      '</aside>' +
      '<section class="zone-editor-wrap">' + zoneEditor(zone) + '</section>' +
      '</div>';
  }

  function ruleTable() {
    return '<div class="table-card card">' +
      '<div class="table-toolbar">' +
      '<span class="toolbar-count">' + eng.state.rules.length + ' rules · ' + eng.state.rules.filter(function (r) { return r.enabled; }).length + ' enabled</span>' +
      '<span class="toolbar-spacer"></span>' +
      '<span class="badge tone-teal soft">' + ui.icon('sliders', 12) + ' Config-driven</span>' +
      '</div>' +
      '<div class="table-wrap"><table class="data-table config-table"><thead><tr><th>Rule</th><th>Service</th><th>Zone</th><th>Schedule</th><th>Threshold / debounce</th><th>Severity</th><th>Enabled</th><th></th></tr></thead><tbody>' +
      eng.state.rules.map(function (rule) {
        const service = eng.serviceById(rule.serviceId);
        const zone = eng.zoneById(rule.zoneId);
        return '<tr>' +
          '<td><div class="cell-event"><span class="event-type-icon tone-' + (service ? service.tone : 'slate') + '">' + ui.icon(D.eventTypes[rule.type].icon, 14) + '</span><span class="cell-event-main"><strong>' + U.esc(rule.name) + '</strong><small class="mono">' + rule.id + '</small></span></div></td>' +
          '<td>' + U.esc(service ? service.name : rule.serviceId) + '</td>' +
          '<td>' + U.esc(zone ? zone.name : rule.zoneId) + '</td>' +
          '<td><span class="mono tiny">' + U.esc(rule.schedule) + '</span></td>' +
          '<td><span class="mono tiny">' + U.esc(rule.threshold) + '</span><small class="cell-sub">debounce ' + U.esc(rule.debounce) + '</small></td>' +
          '<td>' + ui.sevBadge(rule.severity) + '</td>' +
          '<td>' + ui.toggle({ checked: rule.enabled, attrs: 'data-rule-toggle="' + rule.id + '"' }) + '</td>' +
          '<td class="cell-actions"><button type="button" class="btn btn-xs btn-ghost" data-edit-rule="' + rule.id + '">' + ui.icon('edit', 13) + '<span>Edit</span></button></td>' +
          '</tr>';
      }).join('') + '</tbody></table></div>' +
      '<div class="table-foot"><span class="muted small">Adding a rule type requires a new module, not a change to the platform core (NFR-09). Existing rules are tuned here without a deploy.</span></div>' +
      '</div>';
  }

  function servicesTab() {
    return '<div class="service-cards">' + eng.state.services.map(function (service) {
      const rules = eng.state.rules.filter(function (r) { return r.serviceId === service.id; });
      const eventCount = eng.state.events.filter(function (e) {
        return D.eventTypes[e.type] && D.eventTypes[e.type].service === service.id;
      }).length;
      return '<div class="service-card card' + (service.enabled ? '' : ' is-disabled') + '">' +
        '<div class="service-card-top">' +
        '<span class="service-icon large tone-' + service.tone + '">' + ui.icon(service.icon, 22) + '</span>' +
        (service.id === 'risk' ? '<span class="badge tone-teal soft">Platform</span>' : ui.toggle({ checked: service.enabled, attrs: 'data-service-toggle="' + service.id + '"' })) +
        '</div>' +
        '<h3>' + service.name + '</h3>' +
        '<p>' + service.desc + '</p>' +
        '<div class="service-card-meta">' +
        '<span>' + ui.icon('layers', 13) + ' ' + ruleCount(rules.length) + '</span>' +
        '<span>' + ui.icon('activity', 13) + ' ' + eventCount + ' stored events</span>' +
        '<span>' + ui.icon('zap', 13) + ' ' + service.priority + '</span>' +
        '</div>' +
        '<button type="button" class="btn btn-sm btn-ghost full-width" data-action="open-rules">' + ui.icon('sliders', 14) + '<span>View rules</span></button>' +
        '</div>';
    }).join('') + '</div>' +
      '<div class="config-note">' + ui.icon('info', 16) + '<div><strong>Adopt any subset of services</strong><p>Disabling a service stops its events without affecting the platform core or other services (FR-20, BR-08). The risk dashboard is the integration backbone and stays on.</p></div></div>';
  }

  function usersTab() {
    return '<div class="table-card card">' +
      '<div class="table-toolbar">' +
      '<span class="toolbar-count">' + D.users.length + ' users · role-based access</span>' +
      '<span class="toolbar-spacer"></span>' +
      '<button type="button" class="btn btn-sm btn-primary" data-action="add-user">' + ui.icon('plus', 14) + '<span>Add user</span></button>' +
      '</div>' +
      '<div class="table-wrap"><table class="data-table config-table"><thead><tr><th>User</th><th>Role</th><th>Permissions</th><th>Last active</th><th></th></tr></thead><tbody>' +
      D.users.map(function (user) {
        return '<tr>' +
          '<td><div class="user-cell"><span class="avatar avatar-sm">' + U.esc(user.initials) + '</span><span><strong>' + U.esc(user.name) + '</strong><small>' + U.esc(user.email) + '</small></span></div></td>' +
          '<td><span class="badge tone-slate soft">' + U.esc(D.roles[user.role] ? D.roles[user.role].label : user.role) + '</span>' + (D.roles[user.role] && D.roles[user.role].badge === 'Future' ? ' <span class="badge tone-purple soft">Future</span>' : '') + '</td>' +
          '<td><span class="mono tiny">' + (D.roles[user.role] ? D.roles[user.role].nav.join(' · ') : '—') + '</span></td>' +
          '<td><span class="muted small">' + U.esc(user.lastActive) + '</span></td>' +
          '<td class="cell-actions"><button type="button" class="btn btn-xs btn-ghost" data-edit-user="' + user.id + '">' + ui.icon('edit', 13) + '<span>Change role</span></button></td>' +
          '</tr>';
      }).join('') + '</tbody></table></div>' +
      '<div class="table-foot"><span class="muted small">Role permissions are enforced by the platform (FR-21). Denied access attempts are written to the audit log.</span></div>' +
      '</div>' +
      '<div class="role-cards">' + Object.keys(D.roles).map(function (key) {
        const role = D.roles[key];
        return '<div class="role-card"><span class="role-card-head"><strong>' + role.label + '</strong><span class="badge tone-' + (role.badge === 'MVP' ? 'green' : 'purple') + ' soft">' + role.badge + '</span></span><p>' + role.desc + '</p><small>' + role.nav.join(' · ') + '</small></div>';
      }).join('') + '</div>';
  }

  function ruleModal(rule) {
    const modal = ui.modal({
      title: 'Edit rule · ' + rule.id,
      width: 560,
      body: '<form class="form" id="rule-form">' +
        '<label class="field"><span>Rule name</span><input id="rule-name" type="text" value="' + U.esc(rule.name) + '"></label>' +
        '<div class="field-row">' +
        '<label class="field"><span>Severity</span><select id="rule-severity">' +
        ['critical', 'high', 'medium', 'low'].map(function (s) { return '<option' + (rule.severity === s ? ' selected' : '') + '>' + s + '</option>'; }).join('') +
        '</select></label>' +
        '<label class="field"><span>Schedule</span><input id="rule-schedule" type="text" value="' + U.esc(rule.schedule) + '"></label>' +
        '</div>' +
        '<div class="field-row">' +
        '<label class="field"><span>Threshold</span><input id="rule-threshold" type="text" value="' + U.esc(rule.threshold) + '"></label>' +
        '<label class="field"><span>Debounce</span><input id="rule-debounce" type="text" value="' + U.esc(rule.debounce) + '"></label>' +
        '</div>' +
        '<label class="check-row"><input type="checkbox" id="rule-enabled"' + (rule.enabled ? ' checked' : '') + '><span><strong>Rule enabled</strong><small>Disabled rules do not produce events.</small></span></label>' +
        '<p class="form-note">' + ui.icon('info', 13) + ' Rule parameters are site policy. Save applies them without a code change (FR-19.4).</p>' +
        '</form>',
      footer: '<button type="button" class="btn btn-ghost" data-close="1">Cancel</button><button type="button" class="btn btn-primary" id="rule-save">' + ui.icon('check', 14) + '<span>Save rule</span></button>'
    });
    modal.querySelector('#rule-save').addEventListener('click', function () {
      eng.updateRule(rule.id, {
        name: modal.querySelector('#rule-name').value.trim() || rule.name,
        severity: modal.querySelector('#rule-severity').value,
        schedule: modal.querySelector('#rule-schedule').value.trim(),
        threshold: modal.querySelector('#rule-threshold').value.trim(),
        debounce: modal.querySelector('#rule-debounce').value.trim(),
        enabled: modal.querySelector('#rule-enabled').checked
      });
      ui.closeModal();
      ui.toast({ tone: 'success', title: 'Rule updated', text: rule.id + ' · applied without a rebuild' });
      SS.app.refresh();
    });
  }

  function userModal(user) {
    const modal = ui.modal({
      title: 'Change role · ' + U.esc(user.name),
      width: 520,
      body: '<form class="form" id="user-form">' +
        '<div class="modal-event-summary"><span class="avatar">' + U.esc(user.initials) + '</span><div><strong>' + U.esc(user.name) + '</strong><small>' + U.esc(user.email) + '</small></div></div>' +
        '<label class="field"><span>Role</span><select id="user-role">' + Object.keys(D.roles).map(function (key) {
          return '<option value="' + key + '"' + (user.role === key ? ' selected' : '') + '>' + D.roles[key].label + ' · ' + D.roles[key].badge + '</option>';
        }).join('') + '</select></label>' +
        '<p class="form-note">' + ui.icon('lock', 13) + ' Role changes are logged in the audit trail.</p>' +
        '</form>',
      footer: '<button type="button" class="btn btn-ghost" data-close="1">Cancel</button><button type="button" class="btn btn-primary" id="user-save">Save role</button>'
    });
    modal.querySelector('#user-save').addEventListener('click', function () {
      eng.setUserRole(user.id, modal.querySelector('#user-role').value);
      ui.closeModal();
      ui.toast({ tone: 'success', title: 'Role updated', text: user.name + ' · audit entry recorded' });
      SS.app.refresh();
    });
  }

  SS.screens = SS.screens || {};
  SS.screens.config = {
    title: 'Configuration',
    render: function () {
      return '' +
        ui.pageHead('Configuration',
          'Site policy as data, not code — cameras, zones, rules and services apply without a deploy',
          '<button type="button" class="btn btn-ghost" data-nav="#/reports">' + ui.icon('clipboard', 16) + '<span>Reports & audit</span></button>' +
          '<span class="config-mode"><span class="status-dot online"></span> Changes apply immediately</span>') +

        ui.tabs([
          { id: 'cameras', label: 'Cameras', count: eng.state.cameras.length },
          { id: 'zones', label: 'Zones', count: eng.state.zones.length },
          { id: 'rules', label: 'Rules & schedules', count: eng.state.rules.length },
          { id: 'services', label: 'Services', count: eng.state.services.length },
          { id: 'users', label: 'Users & roles', count: D.users.length }
        ], configState.tab, { cls: 'page-tabs' }) +

        (configState.tab === 'cameras' ? camerasTab() :
          configState.tab === 'zones' ? zonesTab() :
            configState.tab === 'rules' ? ruleTable() :
              configState.tab === 'services' ? servicesTab() :
                usersTab()) +

        '<div class="config-foot-note">' + ui.icon('shield', 15) + '<p>This screen is a prototype of the administrator experience. Configuration changes mutate demo data and are written to the audit log; they do not touch a real camera or model.</p></div>';
    },
    mount: function () {
      const tabEls = document.querySelectorAll('[data-tab]');
      tabEls.forEach(function (el) {
        el.addEventListener('click', function () {
          configState.tab = el.getAttribute('data-tab');
          configState.editingPolygon = false;
          configState.zoneDraft = null;
          SS.app.refresh();
        });
      });

      const openRules = document.querySelectorAll('[data-action="open-rules"]');
      openRules.forEach(function (button) {
        button.addEventListener('click', function (e) {
          e.preventDefault();
          configState.tab = 'rules';
          SS.app.refresh();
        });
      });

      document.querySelectorAll('[data-zone-select]').forEach(function (el) {
        el.addEventListener('click', function () {
          configState.zoneId = el.getAttribute('data-zone-select');
          configState.editingPolygon = false;
          configState.zoneDraft = null;
          SS.app.refresh();
        });
      });

      document.querySelectorAll('[data-rule-toggle]').forEach(function (el) {
        el.addEventListener('change', function () {
          eng.setRuleEnabled(el.getAttribute('data-rule-toggle'), el.checked);
          ui.toast({ tone: el.checked ? 'success' : 'warning', title: 'Rule ' + (el.checked ? 'enabled' : 'disabled'), text: 'Applied immediately · no deploy needed' });
          SS.app.refresh();
        });
      });

      document.querySelectorAll('[data-service-toggle]').forEach(function (el) {
        el.addEventListener('change', function () {
          const service = eng.serviceById(el.getAttribute('data-service-toggle'));
          eng.setService(service.id, el.checked);
          ui.toast({
            tone: el.checked ? 'success' : 'warning',
            title: service.name + (el.checked ? ' enabled' : ' disabled'),
            text: el.checked ? 'Rules for this service resume producing events.' : 'Other services keep running; the platform core is unchanged.'
          });
          SS.app.refresh();
        });
      });

      document.querySelectorAll('[data-edit-rule]').forEach(function (el) {
        el.addEventListener('click', function () {
          const rule = eng.ruleById(el.getAttribute('data-edit-rule'));
          if (rule) ruleModal(rule);
        });
      });

      const addCamera = document.querySelector('[data-action="add-camera"]');
      if (addCamera) {
        addCamera.addEventListener('click', function () {
          const modal = ui.modal({
            title: 'Add camera',
            width: 620,
            body: cameraForm(null),
            footer: '<button type="button" class="btn btn-ghost" data-close="1">Cancel</button><button type="button" class="btn btn-primary" id="camera-save">' + ui.icon('plus', 14) + '<span>Add camera</span></button>'
          });
          modal.querySelector('#camera-save').addEventListener('click', function () {
            const name = modal.querySelector('#cam-name').value.trim();
            if (!name) {
              ui.toast({ tone: 'warning', title: 'Camera name required', text: 'Give the source a recognizable name.' });
              return;
            }
            const camera = eng.addCamera({
              name: name,
              zoneId: modal.querySelector('#cam-zone').value,
              scene: modal.querySelector('#cam-scene').value,
              edge: modal.querySelector('#cam-edge').value,
              rtsp: modal.querySelector('#cam-rtsp').value.trim()
            });
            ui.closeModal();
            ui.toast({ tone: 'success', title: 'Camera added', text: camera.id + ' · ' + camera.name + ' · configuration validated' });
            SS.app.refresh();
          });
        });
      }

      document.querySelectorAll('[data-edit-camera]').forEach(function (el) {
        el.addEventListener('click', function () {
          const camera = eng.cameraById(el.getAttribute('data-edit-camera'));
          if (!camera) return;
          const modal = ui.modal({
            title: 'Edit camera · ' + camera.id,
            width: 620,
            body: cameraForm(camera),
            footer: '<button type="button" class="btn btn-ghost" data-close="1">Cancel</button><button type="button" class="btn btn-primary" id="camera-save">' + ui.icon('check', 14) + '<span>Save camera</span></button>'
          });
          modal.querySelector('#camera-save').addEventListener('click', function () {
            const newZone = modal.querySelector('#cam-zone').value;
            eng.state.zones.forEach(function (zone) {
              const idx = zone.cameraIds.indexOf(camera.id);
              if (idx !== -1) zone.cameraIds.splice(idx, 1);
            });
            const zone = eng.zoneById(newZone);
            if (zone) zone.cameraIds.push(camera.id);
            eng.saveCamera(camera.id, {
              name: modal.querySelector('#cam-name').value.trim() || camera.name,
              zoneIds: [newZone],
              rtsp: modal.querySelector('#cam-rtsp').value.trim()
            });
            ui.closeModal();
            ui.toast({ tone: 'success', title: 'Camera updated', text: camera.id + ' · configuration validated and applied' });
            SS.app.refresh();
          });
        });
      });

      document.querySelectorAll('[data-reconnect]').forEach(function (el) {
        el.addEventListener('click', function () {
          const camera = eng.reconnectCamera(el.getAttribute('data-reconnect'));
          ui.toast({ tone: 'success', title: 'Camera reconnected', text: camera.id + ' · stream restored' });
          SS.app.refresh();
        });
      });

      const editPolygon = document.querySelector('[data-action="edit-polygon"]');
      if (editPolygon) {
        editPolygon.addEventListener('click', function () {
          const zone = eng.zoneById(configState.zoneId);
          configState.zoneDraft = { polygon: zone.polygon.map(function (p) { return p.slice(); }) };
          configState.editingPolygon = true;
          SS.app.refresh();
        });
      }

      const cancelPolygon = document.querySelector('[data-action="cancel-polygon"]');
      if (cancelPolygon) {
        cancelPolygon.addEventListener('click', function () {
          configState.editingPolygon = false;
          configState.zoneDraft = null;
          SS.app.refresh();
        });
      }

      const resetPolygon = document.querySelector('[data-action="reset-polygon"]');
      if (resetPolygon) {
        resetPolygon.addEventListener('click', function () {
          const zone = eng.zoneById(configState.zoneId);
          configState.zoneDraft = { polygon: zone.polygon.map(function (p) { return p.slice(); }) };
          SS.app.refresh();
        });
      }

      const saveZone = document.querySelector('[data-action="save-zone"]');
      if (saveZone) {
        saveZone.addEventListener('click', function () {
          const zone = eng.zoneById(configState.zoneId);
          const draft = configState.zoneDraft ? configState.zoneDraft.polygon : zone.polygon;
          const name = document.getElementById('zone-name').value.trim() || zone.name;
          const type = document.getElementById('zone-type').value;
          const schedule = document.getElementById('zone-schedule').value.trim();
          const description = document.getElementById('zone-description').value.trim();
          if (!schedule) {
            ui.toast({ tone: 'warning', title: 'Schedule required', text: 'The previous valid configuration is kept until the schedule is fixed.' });
            return;
          }
          eng.saveZone(zone.id, { name: name, type: type, schedule: schedule, description: description, polygon: draft });
          configState.zoneDraft = null;
          configState.editingPolygon = false;
          ui.toast({ tone: 'success', title: 'Zone configuration applied', text: zone.id + ' · ' + name + ' · no code change needed' });
          SS.app.refresh();
        });
      }

      if (configState.editingPolygon) {
        const svg = document.querySelector('.zone-editor-scene svg.scene-svg');
        if (svg) {
          const poly = svg.querySelector('.zone-poly');
          const verts = Array.prototype.slice.call(svg.querySelectorAll('.zone-vertex'));
          let dragging = -1;
          verts.forEach(function (vertex) {
            vertex.addEventListener('pointerdown', function (e) {
              dragging = Number(vertex.getAttribute('data-index'));
              try { vertex.setPointerCapture(e.pointerId); } catch (err) { /* noop */ }
              e.preventDefault();
            });
          });
          function move(e) {
            if (dragging < 0 || !configState.zoneDraft) return;
            const pt = svg.createSVGPoint();
            pt.x = e.clientX;
            pt.y = e.clientY;
            const loc = pt.matrixTransform(svg.getScreenCTM().inverse());
            const x = Math.round(Math.max(0, Math.min(1600, loc.x)));
            const y = Math.round(Math.max(0, Math.min(900, loc.y)));
            configState.zoneDraft.polygon[dragging] = [x, y];
            if (poly) poly.setAttribute('points', configState.zoneDraft.polygon.map(function (p) { return p.join(','); }).join(' '));
            const vertex = verts[dragging];
            if (vertex) {
              vertex.setAttribute('cx', x);
              vertex.setAttribute('cy', y);
            }
          }
          svg.addEventListener('pointermove', move);
          svg.addEventListener('pointerup', function () { dragging = -1; });
          svg.addEventListener('pointercancel', function () { dragging = -1; });
        }
      }

      const addUser = document.querySelector('[data-action="add-user"]');
      if (addUser) {
        addUser.addEventListener('click', function () {
          const modal = ui.modal({
            title: 'Add user',
            width: 540,
            body: '<form class="form">' +
              '<label class="field"><span>Full name</span><input id="new-user-name" type="text" placeholder="e.g. K. Mostafa"></label>' +
              '<label class="field"><span>Email</span><input id="new-user-email" type="email" placeholder="name@safesite.demo"></label>' +
              '<label class="field"><span>Role</span><select id="new-user-role">' + Object.keys(D.roles).map(function (key) {
                return '<option value="' + key + '">' + D.roles[key].label + ' · ' + D.roles[key].badge + '</option>';
              }).join('') + '</select></label>' +
              '<p class="form-note">' + ui.icon('lock', 13) + ' The user receives the permissions of the selected role (FR-21).</p>' +
              '</form>',
            footer: '<button type="button" class="btn btn-ghost" data-close="1">Cancel</button><button type="button" class="btn btn-primary" id="new-user-save">Add user</button>'
          });
          modal.querySelector('#new-user-save').addEventListener('click', function () {
            const name = modal.querySelector('#new-user-name').value.trim();
            const email = modal.querySelector('#new-user-email').value.trim();
            if (!name || !email) {
              ui.toast({ tone: 'warning', title: 'Name and email required', text: 'Complete both fields to create the account.' });
              return;
            }
            eng.addUser({ name: name, email: email, role: modal.querySelector('#new-user-role').value });
            ui.closeModal();
            ui.toast({ tone: 'success', title: 'User added', text: name + ' · role assigned and audit entry recorded' });
            SS.app.refresh();
          });
        });
      }

      document.querySelectorAll('[data-edit-user]').forEach(function (el) {
        el.addEventListener('click', function () {
          const user = D.users.filter(function (u) { return u.id === el.getAttribute('data-edit-user'); })[0];
          if (user) userModal(user);
        });
      });
    }
  };
})();
