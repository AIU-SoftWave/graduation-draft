(function () {
  const SS = (window.SS = window.SS || {});

  function person(x, y, w, h, opts) {
    opts = opts || {};
    const fill = opts.fill || '#071016';
    const rim = opts.rim || '#3b5669';
    const cx = x + w / 2;
    const hr = w * 0.31;
    let vest = '';
    if (opts.vest) {
      vest = '<path d="M' + (x + w * 0.30) + ' ' + (y + h * 0.31) + ' L ' + (x + w * 0.70) + ' ' + (y + h * 0.31) + ' L ' + (x + w * 0.66) + ' ' + (y + h * 0.51) + ' L ' + (x + w * 0.34) + ' ' + (y + h * 0.51) + ' Z" fill="#d8e6ef" opacity=".16"/>' +
        '<line x1="' + (x + w * 0.34) + '" y1="' + (y + h * 0.41) + '" x2="' + (x + w * 0.66) + '" y2="' + (y + h * 0.41) + '" stroke="#f5c451" stroke-width="5" opacity=".55"/>' +
        '<line x1="' + (x + w * 0.36) + '" y1="' + (y + h * 0.34) + '" x2="' + (x + w * 0.36) + '" y2="' + (y + h * 0.56) + '" stroke="#e8f0f7" stroke-width="3" opacity=".24"/>';
    }
    return '<g class="scene-person">' +
      '<ellipse cx="' + cx + '" cy="' + (y + h * 0.11) + '" rx="' + hr + '" ry="' + (hr * 1.08) + '" fill="' + fill + '" stroke="' + rim + '" stroke-width="2"/>' +
      '<path d="M' + (x + w * 0.20) + ' ' + (y + h * 0.22) + ' Q ' + cx + ' ' + (y + h * 0.14) + ' ' + (x + w * 0.80) + ' ' + (y + h * 0.22) + ' L ' + (x + w * 0.72) + ' ' + (y + h * 0.60) + ' L ' + (x + w * 0.28) + ' ' + (y + h * 0.60) + ' Z" fill="' + fill + '" stroke="' + rim + '" stroke-width="2"/>' +
      vest +
      '<path d="M' + (x + w * 0.30) + ' ' + (y + h * 0.58) + ' L ' + (x + w * 0.18) + ' ' + (y + h) + ' L ' + (x + w * 0.40) + ' ' + (y + h) + ' L ' + cx + ' ' + (y + h * 0.70) + ' L ' + (x + w * 0.60) + ' ' + (y + h) + ' L ' + (x + w * 0.82) + ' ' + (y + h) + ' L ' + (x + w * 0.70) + ' ' + (y + h * 0.58) + ' Z" fill="' + fill + '" stroke="' + rim + '" stroke-width="2"/>' +
      '</g>';
  }

  function forklift(x, y, w, h) {
    return '<g class="scene-forklift">' +
      '<rect x="' + x + '" y="' + (y + h * 0.48) + '" width="' + (w * 0.60) + '" height="' + (h * 0.36) + '" rx="8" fill="#263c4a" stroke="#4a6879" stroke-width="3"/>' +
      '<rect x="' + (x + w * 0.09) + '" y="' + (y + h * 0.25) + '" width="' + (w * 0.34) + '" height="' + (h * 0.28) + '" rx="6" fill="#13232d" stroke="#4a6879" stroke-width="3"/>' +
      '<line x1="' + (x + w * 0.09) + '" y1="' + (y + h * 0.13) + '" x2="' + (x + w * 0.09) + '" y2="' + (y + h * 0.40) + '" stroke="#4a6879" stroke-width="6"/>' +
      '<line x1="' + (x + w * 0.43) + '" y1="' + (y + h * 0.13) + '" x2="' + (x + w * 0.43) + '" y2="' + (y + h * 0.40) + '" stroke="#4a6879" stroke-width="6"/>' +
      '<line x1="' + (x + w * 0.09) + '" y1="' + (y + h * 0.13) + '" x2="' + (x + w * 0.43) + '" y2="' + (y + h * 0.13) + '" stroke="#4a6879" stroke-width="6"/>' +
      '<rect x="' + (x + w * 0.61) + '" y="' + (y + h * 0.13) + '" width="' + (w * 0.05) + '" height="' + (h * 0.68) + '" fill="#4a6879"/>' +
      '<rect x="' + (x + w * 0.66) + '" y="' + (y + h * 0.75) + '" width="' + (w * 0.32) + '" height="' + (h * 0.05) + '" fill="#6b8898"/>' +
      '<circle cx="' + (x + w * 0.15) + '" cy="' + (y + h * 0.85) + '" r="' + (h * 0.10) + '" fill="#0a1319" stroke="#4a6879" stroke-width="4"/>' +
      '<circle cx="' + (x + w * 0.47) + '" cy="' + (y + h * 0.85) + '" r="' + (h * 0.10) + '" fill="#0a1319" stroke="#4a6879" stroke-width="4"/>' +
      '<rect x="' + (x + w * 0.60) + '" y="' + (y + h * 0.52) + '" width="' + (w * 0.06) + '" height="' + (h * 0.20) + '" fill="#d9a441" opacity=".6"/>' +
      '</g>';
  }

  function cardboard(x, y, w, h, tone) {
    tone = tone || '#6e5334';
    return '<g class="scene-box">' +
      '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="2" fill="' + tone + '" stroke="#a5875c" stroke-opacity=".45" stroke-width="2"/>' +
      '<line x1="' + (x + w * 0.5) + '" y1="' + y + '" x2="' + (x + w * 0.5) + '" y2="' + (y + h) + '" stroke="#c6a877" stroke-opacity=".3" stroke-width="3"/>' +
      '<rect x="' + (x + w * 0.12) + '" y="' + (y + h * 0.16) + '" width="' + (w * 0.24) + '" height="' + (h * 0.18) + '" fill="#e8e0cf" opacity=".18"/>' +
      '</g>';
  }

  function pallet(x, y, w, h, rows, cols) {
    let out = '<g class="scene-pallet"><rect x="' + x + '" y="' + (y + h - 14) + '" width="' + w + '" height="14" fill="#5f4325"/>';
    const boxW = (w - 8) / cols;
    const boxH = (h - 20) / rows;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const bx = x + 4 + c * boxW;
        const by = y + 4 + r * boxH;
        const tone = ['#6e5334', '#7b5d3b', '#5f4a31'][(r + c) % 3];
        out += cardboard(bx, by, boxW - 4, boxH - 4, tone);
      }
    }
    return out + '</g>';
  }

  function fence() {
    let out = '<line x1="0" y1="446" x2="1600" y2="446" stroke="#28404f" stroke-width="5"/><line x1="0" y1="420" x2="1600" y2="420" stroke="#1d303d" stroke-width="2"/>';
    for (let x = 30; x < 1600; x += 86) {
      out += '<line x1="' + x + '" y1="412" x2="' + x + '" y2="450" stroke="#28404f" stroke-width="4"/>';
    }
    return out;
  }

  function dockDoor(x, y, w, h) {
    let slats = '';
    for (let sy = y + 16; sy < y + h - 14; sy += 30) {
      slats += '<line x1="' + (x + 10) + '" y1="' + sy + '" x2="' + (x + w - 10) + '" y2="' + sy + '" stroke="#0b151c" stroke-width="7" opacity=".55"/>';
    }
    return '<g class="dock-door">' +
      '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="#101d25" stroke="#4a5c2f" stroke-width="5"/>' +
      slats +
      '<rect x="' + (x - 10) + '" y="' + (y - 12) + '" width="' + (w + 20) + '" height="14" fill="#7d6a2a"/>' +
      '<rect x="' + (x - 10) + '" y="' + (y + h) + '" width="' + (w + 20) + '" height="10" fill="#7d6a2a"/>' +
      '</g>';
  }

  const backgrounds = {
    entrance: function () {
      return '' +
        '<defs>' +
        '<linearGradient id="entSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1a26"/><stop offset="1" stop-color="#1b394a"/></linearGradient>' +
        '<radialGradient id="entGlow" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#f5c451" stop-opacity=".30"/><stop offset="1" stop-color="#f5c451" stop-opacity="0"/></radialGradient>' +
        '<linearGradient id="entGround" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0c151b"/><stop offset="1" stop-color="#070d12"/></linearGradient>' +
        '<linearGradient id="entRoad" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#111c23"/><stop offset=".5" stop-color="#152129"/><stop offset="1" stop-color="#101a21"/></linearGradient>' +
        '</defs>' +
        '<rect width="1600" height="900" fill="#081116"/>' +
        '<rect width="1600" height="470" fill="url(#entSky)"/>' +
        '<circle cx="1240" cy="112" r="40" fill="#dfeaf2" opacity=".08"/>' +
        '<circle cx="1240" cy="112" r="22" fill="#dfeaf2" opacity=".16"/>' +
        '<path d="M0 470V362h118v-38h152v38h88v-72h162v72h118v-32h152v32h118v-94h162v94h98v-42h152v42h98v-64h182v64h82v112z" fill="#0b1b26"/>' +
        '<g fill="#f5c451" opacity=".5"><circle cx="140" cy="400" r="2.5"/><circle cx="250" cy="376" r="2.5"/><circle cx="420" cy="404" r="2.5"/><circle cx="505" cy="340" r="2.5"/><circle cx="690" cy="394" r="2.5"/><circle cx="980" cy="336" r="2.5"/><circle cx="1380" cy="382" r="2.5"/></g>' +
        '<rect y="470" width="1600" height="430" fill="url(#entGround)"/>' +
        fence() +
        '<path d="M0 690 L1600 628 L1600 812 L0 858 Z" fill="url(#entRoad)"/>' +
        '<g stroke="#b8a655" stroke-width="6" opacity=".28" stroke-dasharray="46 38"><line x1="0" y1="792" x2="1600" y2="742"/></g>' +
        '<g stroke="#1a2a34" stroke-width="3" opacity=".8"><line x1="0" y1="756" x2="1600" y2="704"/><line x1="0" y1="832" x2="1600" y2="782"/></g>' +
        '<circle cx="786" cy="278" r="250" fill="url(#entGlow)"/>' +
        '<rect x="778" y="252" width="9" height="230" fill="#1d313e"/>' +
        '<rect x="748" y="238" width="70" height="18" rx="4" fill="#2a4353"/>' +
        '<circle cx="783" cy="252" r="8" fill="#f5c451"/>' +
        '<path d="M704 470 L864 470 L958 780 L602 780 Z" fill="#f5c451" opacity=".045"/>' +
        '<g class="booth">' +
        '<rect x="1150" y="248" width="318" height="300" rx="6" fill="#101f2a" stroke="#22394a" stroke-width="3"/>' +
        '<rect x="1138" y="236" width="342" height="20" rx="4" fill="#1b3040"/>' +
        '<rect x="1178" y="286" width="206" height="122" rx="4" fill="#f5c451" opacity=".15" stroke="#f5c451" stroke-opacity=".3" stroke-width="2"/>' +
        '<rect x="1178" y="286" width="206" height="122" rx="4" fill="none" stroke="#22394a" stroke-width="4"/>' +
        '<rect x="1180" y="432" width="92" height="116" fill="#162a37" stroke="#243c4c" stroke-width="2"/>' +
        '<rect x="1306" y="432" width="126" height="72" fill="#0b161d" stroke="#243c4c" stroke-width="2"/>' +
        '<text x="1312" y="476" fill="#7f99ab" font-size="19" letter-spacing="3" font-family="ui-monospace,monospace">SECURITY</text>' +
        '<rect x="1064" y="470" width="86" height="78" fill="#0d1921" stroke="#1f3341" stroke-width="2"/>' +
        '</g>' +
        '<g class="barrier">' +
        '<rect x="856" y="528" width="36" height="192" rx="4" fill="#1a2c38" stroke="#2b4454" stroke-width="2"/>' +
        '<g transform="rotate(-4 900 544)">' +
        '<rect x="892" y="534" width="332" height="20" fill="#b8433f"/>' +
        '<rect x="924" y="534" width="42" height="20" fill="#e8eef3" opacity=".8"/>' +
        '<rect x="1008" y="534" width="42" height="20" fill="#e8eef3" opacity=".8"/>' +
        '<rect x="1092" y="534" width="42" height="20" fill="#e8eef3" opacity=".8"/>' +
        '<rect x="1176" y="534" width="42" height="20" fill="#e8eef3" opacity=".8"/>' +
        '</g>' +
        '</g>' +
        person(976, 400, 98, 244, { vest: true }) +
        person(610, 428, 82, 205, { fill: '#060c11', rim: '#314a5c' }) +
        '<rect y="846" width="1600" height="54" fill="#050a0e" opacity=".55"/>';
    },

    dock: function () {
      let doors = '';
      [110, 610, 1100].forEach(function (dx) { doors += dockDoor(dx, 140, 390, 420); });
      let wallLines = '';
      for (let x = 20; x < 1600; x += 46) {
        wallLines += '<line x1="' + x + '" y1="0" x2="' + x + '" y2="560" stroke="#203541" stroke-width="2" opacity=".5"/>';
      }
      let hatch = '';
      for (let i = 0; i < 9; i++) {
        hatch += '<line x1="' + (240 + i * 28) + '" y1="760" x2="' + (200 + i * 28) + '" y2="850" stroke="#8f7c34" stroke-width="5" opacity=".22"/>';
      }
      return '' +
        '<defs>' +
        '<linearGradient id="dockWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a2b36"/><stop offset="1" stop-color="#0f1c24"/></linearGradient>' +
        '<linearGradient id="dockFloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#122029"/><stop offset="1" stop-color="#0a1319"/></linearGradient>' +
        '<radialGradient id="dockLight" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#cfe8f5" stop-opacity=".18"/><stop offset="1" stop-color="#cfe8f5" stop-opacity="0"/></radialGradient>' +
        '</defs>' +
        '<rect width="1600" height="900" fill="#0a1218"/>' +
        '<rect width="1600" height="560" fill="url(#dockWall)"/>' +
        wallLines +
        '<g opacity=".55"><rect x="0" y="24" width="1600" height="10" fill="#3d5a6b"/></g>' +
        '<circle cx="800" cy="80" r="320" fill="url(#dockLight)"/>' +
        '<rect x="0" y="40" width="1600" height="7" fill="#e8f4fb" opacity=".5"/>' +
        doors +
        '<g class="truck">' +
        '<rect x="66" y="258" width="470" height="296" rx="4" fill="#1d2f3a" stroke="#486475" stroke-width="4"/>' +
        '<g stroke="#101d25" stroke-width="4" opacity=".8">' +
        '<line x1="108" y1="266" x2="108" y2="546"/><line x1="160" y1="266" x2="160" y2="546"/><line x1="212" y1="266" x2="212" y2="546"/><line x1="264" y1="266" x2="264" y2="546"/><line x1="316" y1="266" x2="316" y2="546"/><line x1="368" y1="266" x2="368" y2="546"/><line x1="420" y1="266" x2="420" y2="546"/><line x1="472" y1="266" x2="472" y2="546"/>' +
        '</g>' +
        '<rect x="92" y="336" width="418" height="76" rx="4" fill="#0c1820" stroke="#486475" stroke-width="3"/>' +
        '<text x="118" y="384" fill="#7d98aa" font-size="24" letter-spacing="4" font-family="ui-monospace,monospace">NILE LOGISTICS</text>' +
        '<circle cx="140" cy="566" r="34" fill="#080f14" stroke="#3f5a6a" stroke-width="5"/>' +
        '<circle cx="470" cy="566" r="34" fill="#080f14" stroke="#3f5a6a" stroke-width="5"/>' +
        '</g>' +
        '<rect y="560" width="1600" height="340" fill="url(#dockFloor)"/>' +
        '<g stroke="#b8a655" stroke-width="5" opacity=".35"><line x1="0" y1="726" x2="1600" y2="700"/><line x1="0" y1="790" x2="1600" y2="764"/></g>' +
        '<rect x="196" y="736" width="300" height="104" fill="none" stroke="#b8a655" stroke-width="4" opacity=".28"/>' +
        hatch +
        '<rect x="1186" y="560" width="414" height="340" fill="#0a1218" opacity=".45"/>' +
        '<rect x="1300" y="600" width="190" height="150" fill="#0c171e" stroke="#2a4352"/>' +
        '<rect x="1312" y="612" width="166" height="48" fill="#1c303d"/>' +
        '<rect x="1312" y="672" width="166" height="48" fill="#182a35"/>' +
        '<circle cx="1490" cy="748" r="28" fill="#080f14" stroke="#3f5a6a" stroke-width="4"/>' +
        forklift(1012, 505, 318, 256) +
        person(744, 408, 90, 225, { vest: true, fill: '#081016', rim: '#446175' }) +
        person(360, 578, 58, 140, { fill: '#0a141b', rim: '#3a5366' }) +
        '<rect x="0" y="846" width="1600" height="54" fill="#04090c" opacity=".5"/>';
    },

    warehouse: function () {
      function rack(x0) {
        let s = '<g class="rack">';
        [x0 + 8, x0 + 190, x0 + 372].forEach(function (px) {
          s += '<rect x="' + px + '" y="150" width="16" height="650" fill="#3a5261"/>';
        });
        [250, 392, 534, 676].forEach(function (py) {
          s += '<rect x="' + x0 + '" y="' + py + '" width="' + 400 + '" height="12" fill="#486373"/>';
          s += '<rect x="' + x0 + '" y="' + (py + 12) + '" width="' + 400 + '" height="6" fill="#16252e" opacity=".8"/>';
        });
        const tones = ['#5a4630', '#4f3f2b', '#665033'];
        let idx = 0;
        for (let row = 0; row < 4; row++) {
          for (let col = 0; col < 4; col++) {
            idx++;
            if ((row + col) % 3 === 1) continue;
            s += cardboard(x0 + 28 + col * 92, 168 + row * 142, 74, 66, tones[idx % 3]);
          }
        }
        return s + '</g>';
      }
      let lights = '';
      [300, 760, 1220].forEach(function (x) {
        lights += '<rect x="' + x + '" y="120" width="120" height="10" rx="3" fill="#dff2fc" opacity=".55"/>' +
          '<ellipse cx="' + (x + 60) + '" cy="170" rx="150" ry="46" fill="#bfe6fa" opacity=".07"/>';
      });
      return '' +
        '<defs>' +
        '<linearGradient id="whWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14222b"/><stop offset="1" stop-color="#0d181f"/></linearGradient>' +
        '<linearGradient id="whFloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#132029"/><stop offset="1" stop-color="#080f14"/></linearGradient>' +
        '</defs>' +
        '<rect width="1600" height="900" fill="#0a1218"/>' +
        '<rect width="1600" height="260" fill="url(#whWall)"/>' +
        lights +
        rack(24) +
        rack(1176) +
        '<path d="M520 250 H1080 L1310 900 H290 Z" fill="url(#whFloor)"/>' +
        '<g stroke="#223844" stroke-width="3" opacity=".8"><line x1="800" y1="260" x2="300" y2="900"/><line x1="800" y1="260" x2="760" y2="900"/><line x1="800" y1="260" x2="1200" y2="900"/><line x1="800" y1="260" x2="1440" y2="900"/></g>' +
        '<g stroke="#b8a655" stroke-width="6" opacity=".3"><line x1="500" y1="905" x2="640" y2="300"/><line x1="1300" y1="905" x2="1010" y2="300"/></g>' +
        '<g stroke="#1a2c37" stroke-width="4" opacity=".7"><line x1="380" y1="700" x2="1250" y2="700"/><line x1="330" y1="790" x2="1310" y2="790"/></g>' +
        pallet(952, 646, 128, 150, 2, 2) +
        person(766, 388, 92, 228, { fill: '#081016', rim: '#446175', vest: true }) +
        '<g class="spill-mark">' +
        '<ellipse cx="697" cy="737" rx="120" ry="49" fill="#3d3420" opacity=".55"/>' +
        '<ellipse cx="690" cy="730" rx="92" ry="36" fill="#5c4a24" opacity=".45"/>' +
        '<ellipse cx="678" cy="722" rx="46" ry="16" fill="#b49a55" opacity=".25"/>' +
        '</g>' +
        '<rect y="860" width="1600" height="40" fill="#04090c" opacity=".55"/>';
    },

    corridor: function () {
      let leftDoors = '';
      let rightDoors = '';
      [[40, 560, 150, 760], [260, 500, 120, 690]].forEach(function (d, i) {
        leftDoors += '<g><polygon points="' + d[0] + ',' + d[1] + ' ' + (d[0] + d[2]) + ',' + (d[1] + 44) + ' ' + (d[0] + d[2]) + ',' + (d[3]) + ' ' + d[0] + ',' + (d[3] + 100) + '" fill="#16262f" stroke="#2b4453" stroke-width="3"/>' +
          '<rect x="' + (d[0] + 12) + '" y="' + (d[1] + 24) + '" width="' + (d[2] - 30) + '" height="' + (d[3] - d[1] - 60) + '" fill="#0d1a22" stroke="#22394a" stroke-width="2"/>' +
          '<circle cx="' + (d[0] + d[2] - 26) + '" cy="' + (d[1] + (d[3] - d[1]) / 2 + 20) + '" r="4" fill="#8fa3b8"/></g>';
        rightDoors += '<g><polygon points="' + (1600 - d[0]) + ',' + d[1] + ' ' + (1600 - d[0] - d[2]) + ',' + (d[1] + 44) + ' ' + (1600 - d[0] - d[2]) + ',' + d[3] + ' ' + (1600 - d[0]) + ',' + (d[3] + 100) + '" fill="#15242d" stroke="#2b4453" stroke-width="3"/></g>';
      });
      let boxStack = '';
      const boxes = [
        [800, 690, 100, 80, '#6e5334'], [908, 690, 96, 80, '#7b5d3b'], [1012, 690, 92, 80, '#5f4a31'],
        [812, 604, 104, 82, '#7b5d3b'], [924, 604, 96, 82, '#6e5334'], [1026, 604, 74, 82, '#836440'],
        [850, 520, 110, 80, '#5f4a31'], [968, 520, 92, 80, '#6e5334']
      ];
      boxes.forEach(function (b) { boxStack += cardboard(b[0], b[1], b[2], b[3], b[4]); });
      return '' +
        '<defs>' +
        '<linearGradient id="corFloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b2c36"/><stop offset="1" stop-color="#070d12"/></linearGradient>' +
        '<linearGradient id="corWallL" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#0b161d"/><stop offset="1" stop-color="#14252f"/></linearGradient>' +
        '<linearGradient id="corWallR" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#0b161d"/><stop offset="1" stop-color="#14252f"/></linearGradient>' +
        '<radialGradient id="exitGlow" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#3ddc97" stop-opacity=".28"/><stop offset="1" stop-color="#3ddc97" stop-opacity="0"/></radialGradient>' +
        '</defs>' +
        '<rect width="1600" height="900" fill="#071016"/>' +
        '<polygon points="0,0 1600,0 950,320 650,320" fill="#0d1920"/>' +
        '<polygon points="0,0 650,320 650,700 0,900" fill="url(#corWallL)"/>' +
        '<polygon points="1600,0 950,320 950,700 1600,900" fill="url(#corWallR)"/>' +
        '<polygon points="0,900 650,700 950,700 1600,900" fill="url(#corFloor)"/>' +
        '<rect x="650" y="320" width="300" height="380" fill="#0e1d25" stroke="#243b4a" stroke-width="3"/>' +
        leftDoors + rightDoors +
        '<g stroke="#2a4453" stroke-width="3" opacity=".7"><line x1="0" y1="780" x2="650" y2="690"/><line x1="1600" y1="780" x2="950" y2="690"/><line x1="0" y1="850" x2="650" y2="720"/><line x1="1600" y1="850" x2="950" y2="720"/></g>' +
        '<g fill="#cfe8f5" opacity=".35"><polygon points="280,26 520,26 490,60 320,60"/><polygon points="1080,26 1320,26 1280,60 1110,60"/><polygon points="700,90 900,90 890,110 710,110"/></g>' +
        '<circle cx="800" cy="500" r="250" fill="url(#exitGlow)"/>' +
        '<g class="exit-door">' +
        '<rect x="704" y="366" width="192" height="324" rx="3" fill="#12232b" stroke="#2d4a5b" stroke-width="4"/>' +
        '<rect x="716" y="378" width="168" height="300" fill="#0b181f" stroke="#1f3947" stroke-width="2"/>' +
        '<rect x="756" y="398" width="88" height="40" rx="4" fill="#3ddc97" opacity=".22" stroke="#3ddc97" stroke-opacity=".7" stroke-width="2"/>' +
        '<text x="770" y="425" fill="#7dffc4" font-size="21" letter-spacing="4" font-family="ui-monospace,monospace">EXIT</text>' +
        '<rect x="732" y="512" width="136" height="10" rx="5" fill="#5d7a8b"/>' +
        '</g>' +
        boxStack +
        person(596, 452, 84, 196, { fill: '#081016', rim: '#446175', vest: true }) +
        '<rect y="856" width="1600" height="44" fill="#04090c" opacity=".5"/>';
    },

    chemical: function () {
      function drum(x, y, w, h, tone) {
        return '<g class="drum">' +
          '<rect x="' + x + '" y="' + (y + 10) + '" width="' + w + '" height="' + (h - 10) + '" rx="6" fill="' + tone + '" stroke="#6c8595" stroke-opacity=".5" stroke-width="2"/>' +
          '<ellipse cx="' + (x + w / 2) + '" cy="' + (y + 12) + '" rx="' + (w / 2) + '" ry="12" fill="#3e5868" stroke="#7b95a5" stroke-opacity=".5" stroke-width="2"/>' +
          '<line x1="' + (x + 10) + '" y1="' + (y + h * 0.42) + '" x2="' + (x + w - 10) + '" y2="' + (y + h * 0.42) + '" stroke="#1a2a33" stroke-width="3" opacity=".7"/>' +
          '<line x1="' + (x + 10) + '" y1="' + (y + h * 0.66) + '" x2="' + (x + w - 10) + '" y2="' + (y + h * 0.66) + '" stroke="#1a2a33" stroke-width="3" opacity=".7"/>' +
          '<rect x="' + (x + w * 0.28) + '" y="' + (y + h * 0.48) + '" width="' + (w * 0.44) + '" height="' + (h * 0.16) + '" fill="#e8d44d" opacity=".55"/>' +
          '</g>';
      }
      function shelfY(x, y, w) {
        return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="10" fill="#415b6b"/><rect x="' + (x + 8) + '" y="' + (y + 10) + '" width="' + (w - 16) + '" height="6" fill="#16262f" opacity=".8"/>';
      }
      let pipes = '';
      [0, 1, 2].forEach(function (i) {
        pipes += '<line x1="' + (150 + i * 26) + '" y1="0" x2="' + (150 + i * 26) + '" y2="180" stroke="#3a5362" stroke-width="9"/>';
        pipes += '<line x1="' + (1430 + i * 26) + '" y1="0" x2="' + (1430 + i * 26) + '" y2="180" stroke="#3a5362" stroke-width="9"/>';
      });
      let smoke = '';
      [[1160, 400, 34], [1210, 360, 46], [1176, 310, 58], [1230, 270, 40], [1190, 230, 30]].forEach(function (s, i) {
        smoke += '<circle class="smoke' + i + '" cx="' + s[0] + '" cy="' + s[1] + '" r="' + s[2] + '" fill="#8fa3b8" opacity=".07"/>';
      });
      return '' +
        '<defs>' +
        '<linearGradient id="chemWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#172730"/><stop offset="1" stop-color="#0d181f"/></linearGradient>' +
        '<linearGradient id="chemFloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#111e26"/><stop offset="1" stop-color="#070d12"/></linearGradient>' +
        '<radialGradient id="fireGlow" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#f59e42" stop-opacity=".35"/><stop offset="1" stop-color="#f59e42" stop-opacity="0"/></radialGradient>' +
        '</defs>' +
        '<rect width="1600" height="900" fill="#091116"/>' +
        '<rect width="1600" height="620" fill="url(#chemWall)"/>' +
        '<g opacity=".6">' + pipes + '</g>' +
        '<rect x="0" y="24" width="1600" height="9" fill="#e8f4fb" opacity=".35"/>' +
        '<g class="haz-sign" transform="translate(790,140)">' +
        '<rect x="-38" y="-38" width="76" height="76" transform="rotate(45)" fill="#d9a441" stroke="#f5d76e" stroke-width="3"/>' +
        '<text x="-9" y="11" fill="#231a06" font-size="34" font-weight="700" font-family="ui-monospace,monospace">!</text>' +
        '</g>' +
        '<g class="shelving-left">' +
        shelfY(96, 300, 330) + shelfY(96, 470, 330) + shelfY(96, 640, 330) +
        '<rect x="106" y="280" width="14" height="380" fill="#3a5261"/><rect x="402" y="280" width="14" height="380" fill="#3a5261"/>' +
        drum(140, 182, 76, 116, '#39545f') + drum(240, 182, 76, 116, '#4a5a3a') + drum(336, 182, 70, 116, '#5a3e35') +
        drum(152, 350, 68, 118, '#4a5a3a') + drum(250, 350, 68, 118, '#39545f') +
        cardboard(340, 368, 74, 100, '#665033') +
        drum(140, 524, 76, 114, '#5a3e35') + cardboard(250, 540, 120, 98, '#6e5334') +
        '</g>' +
        '<g class="shelving-right">' +
        shelfY(1270, 300, 240) + shelfY(1270, 470, 240) + shelfY(1270, 640, 240) +
        '<rect x="1280" y="280" width="14" height="380" fill="#3a5261"/><rect x="1494" y="280" width="14" height="380" fill="#3a5261"/>' +
        cardboard(1290, 200, 90, 96, '#5f4a31') + cardboard(1390, 210, 82, 86, '#6e5334') +
        drum(1300, 350, 66, 118, '#39545f') + cardboard(1390, 360, 92, 108, '#7b5d3b') +
        drum(1310, 524, 70, 114, '#4a5a3a') + drum(1400, 524, 70, 114, '#5a3e35') +
        '</g>' +
        '<rect y="620" width="1600" height="280" fill="url(#chemFloor)"/>' +
        '<g stroke="#1e333f" stroke-width="3" opacity=".8"><line x1="0" y1="740" x2="1600" y2="722"/><line x1="0" y1="812" x2="1600" y2="792"/></g>' +
        '<g stroke="#b8a655" stroke-width="5" opacity=".3"><line x1="0" y1="700" x2="1600" y2="684"/></g>' +
        '<g class="electrical-panel">' +
        '<rect x="1096" y="252" width="212" height="218" rx="4" fill="#1c303b" stroke="#4a6879" stroke-width="4"/>' +
        '<rect x="1110" y="266" width="184" height="128" fill="#101d25" stroke="#2c4655" stroke-width="2"/>' +
        '<g stroke="#425f70" stroke-width="3"><line x1="1126" y1="292" x2="1278" y2="292"/><line x1="1126" y1="324" x2="1278" y2="324"/><line x1="1126" y1="356" x2="1278" y2="356"/></g>' +
        '<circle cx="1140" cy="292" r="5" fill="#f2555a"/><circle cx="1140" cy="324" r="5" fill="#f5c451"/><circle cx="1140" cy="356" r="5" fill="#3ddc97"/>' +
        '<text x="1128" y="446" fill="#8fa3b8" font-size="16" letter-spacing="2" font-family="ui-monospace,monospace">HV PANEL</text>' +
        '</g>' +
        '<circle cx="1188" cy="500" r="200" fill="url(#fireGlow)"/>' +
        '<g class="flames">' +
        '<path class="flame-flicker" d="M1120 580 Q1112 512 1158 470 Q1150 522 1182 534 Q1182 474 1226 438 Q1218 500 1252 526 Q1264 500 1282 494 Q1286 560 1244 590 Z" fill="#f59e42" opacity=".85"/>' +
        '<path class="flame-flicker2" d="M1142 580 Q1140 532 1174 500 Q1170 540 1198 552 Q1200 512 1234 486 Q1230 542 1258 560 Q1260 576 1236 588 Z" fill="#f5c451" opacity=".85"/>' +
        '<path d="M1170 584 Q1170 556 1196 540 Q1194 566 1218 580 Z" fill="#fff0c2" opacity=".7"/>' +
        '</g>' +
        smoke +
        person(696, 406, 94, 232, { fill: '#081016', rim: '#446175', vest: true }) +
        '<rect y="860" width="1600" height="40" fill="#04090c" opacity=".5"/>';
    }
  };

  function offlineSvg(camera) {
    return '<svg class="scene-svg offline-svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" role="img" aria-label="' + camera.id + ' offline">' +
      '<defs><filter id="noise-' + camera.id + '"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter></defs>' +
      '<rect width="1600" height="900" fill="#060b0f"/>' +
      '<rect width="1600" height="900" filter="url(#noise-' + camera.id + ')" opacity=".055"/>' +
      '<g stroke="#1a2b36" stroke-width="2" opacity=".5"><line x1="0" y1="450" x2="1600" y2="450"/><line x1="800" y1="0" x2="800" y2="900"/></g>' +
      '<circle cx="800" cy="380" r="64" fill="none" stroke="#3a5366" stroke-width="4"/>' +
      '<line x1="754" y1="334" x2="846" y2="426" stroke="#3a5366" stroke-width="4"/>' +
      '<text x="800" y="512" text-anchor="middle" fill="#6d8799" font-size="46" letter-spacing="12" font-family="ui-monospace,monospace">NO SIGNAL</text>' +
      '<text x="800" y="566" text-anchor="middle" fill="#425c6e" font-size="23" font-family="ui-monospace,monospace">' + camera.id + ' · ' + camera.name + '</text>' +
      '<text x="800" y="606" text-anchor="middle" fill="#425c6e" font-size="19" font-family="ui-monospace,monospace">last frame ' + camera.lastFrame + ' · auto-reconnect enabled</text>' +
      '</svg>';
  }

  function zoneOverlay(camera) {
    const zones = SS.data.zones.filter(function (z) {
      return z.cameraIds.indexOf(camera.id) !== -1;
    });
    return zones.map(function (zone) {
      const points = zone.polygon.map(function (p) { return p.join(','); }).join(' ');
      const x = zone.polygon[0][0];
      const y = zone.polygon[0][1];
      const labelWidth = zone.name.length * 10 + 36;
      return '<g class="zone-layer">' +
        '<polygon points="' + points + '" class="zone-poly" style="stroke:' + zone.color + ';fill:' + zone.color + '"/>' +
        '<g transform="translate(' + (x + 18) + ',' + (y + 34) + ')">' +
        '<rect x="0" y="-24" width="' + labelWidth + '" height="32" rx="5" fill="#0a151c" opacity=".82" stroke="' + zone.color + '" stroke-opacity=".55"/>' +
        '<text x="10" y="-1" class="zone-label" fill="' + zone.color + '">' + zone.name + '</text>' +
        '</g>' +
        '</g>';
    }).join('');
  }

  function zoneOverlayCustom(zone, editing) {
    const points = zone.polygon.map(function (p) { return p.join(','); }).join(' ');
    const x = zone.polygon[0][0];
    const y = zone.polygon[0][1];
    const labelWidth = zone.name.length * 10 + 36;
    let vertices = '';
    if (editing) {
      vertices = zone.polygon.map(function (p, i) {
        return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="12" class="zone-vertex" data-index="' + i + '"/>';
      }).join('');
    }
    return '<g class="zone-layer zone-override">' +
      '<polygon points="' + points + '" class="zone-poly' + (editing ? ' is-editing' : '') + '" style="stroke:' + zone.color + ';fill:' + zone.color + '"/>' +
      '<g transform="translate(' + (x + 18) + ',' + (y + 34) + ')">' +
      '<rect x="0" y="-24" width="' + labelWidth + '" height="32" rx="5" fill="#0a151c" opacity=".82" stroke="' + zone.color + '" stroke-opacity=".55"/>' +
      '<text x="10" y="-1" class="zone-label" fill="' + zone.color + '">' + zone.name + '</text>' +
      '</g>' +
      vertices +
      '</g>';
  }

  function detectionColor(det) {
    if (det.type === 'fire') return '#f2555a';
    if (det.type === 'vehicle') return '#4aa8ff';
    if (det.type === 'spill') return '#4aa8ff';
    if (det.type === 'blocked') return '#f5c451';
    return '#2dd4bf';
  }

  function detectionOverlay(camera, opts) {
    return (camera.detections || []).map(function (det) {
      const color = detectionColor(det);
      const label = det.label + '  ' + Math.round(det.conf * 100) + '%';
      const labelW = Math.max(108, label.length * 10 + 20);
      const focus = opts.highlight && (opts.highlight === det.type ||
        (opts.highlight === 'intrusion' && det.type === 'person') ||
        (opts.highlight === 'blocked_exit' && det.type === 'blocked') ||
        (opts.highlight === 'clutter' && det.type === 'blocked'));
      const critical = det.type === 'fire';
      let shape;
      if (det.shape === 'ellipse') {
        shape = '<ellipse cx="' + (det.x + det.w / 2) + '" cy="' + (det.y + det.h / 2) + '" rx="' + (det.w / 2) + '" ry="' + (det.h / 2) + '" class="det-box"/>';
      } else {
        shape = '<rect x="' + det.x + '" y="' + det.y + '" width="' + det.w + '" height="' + det.h + '" rx="4" class="det-box"/>';
      }
      let focusRing = '';
      if (focus) {
        focusRing = '<rect x="' + (det.x - 9) + '" y="' + (det.y - 9) + '" width="' + (det.w + 18) + '" height="' + (det.h + 18) + '" rx="6" class="focus-ring"/>';
      }
      let redact = '';
      if (opts.redact && det.type === 'person') {
        redact = '<rect x="' + (det.x + det.w * 0.24) + '" y="' + (det.y - 3) + '" width="' + (det.w * 0.52) + '" height="' + (det.h * 0.19) + '" rx="5" fill="#050a0e" opacity=".94"/>' +
          '<text x="' + (det.x + det.w / 2) + '" y="' + (det.y + det.h * 0.105) + '" text-anchor="middle" fill="#5f7a8f" font-size="12" font-family="ui-monospace,monospace">REDACTED</text>';
      }
      return '<g class="det ' + (critical ? 'det-critical ' : '') + (focus ? 'det-focus ' : '') + '">' +
        focusRing +
        '<g style="color:' + color + '">' + shape + '</g>' +
        '<g class="det-label" transform="translate(' + det.x + ',' + Math.max(8, det.y - 32) + ')">' +
        '<rect width="' + labelW + '" height="26" rx="4" fill="#081219" opacity=".92" stroke="' + color + '" stroke-opacity=".55"/>' +
        '<text x="9" y="18" fill="' + color + '" font-size="16" font-family="ui-monospace,monospace">' + label + '</text>' +
        '</g>' +
        redact +
        '</g>';
    }).join('');
  }

  function hud(camera, opts) {
    const offline = opts.offline;
    const timestamp = opts.timestamp || SS.util.fmtDateTime(new Date());
    const state = opts.evidence ? 'EVIDENCE' : (offline ? 'OFFLINE' : (opts.replay ? 'REPLAY' : 'REC'));
    return '<div class="cam-hud">' +
      '<div class="cam-hud-top">' +
      '<span class="cam-chip"><span class="cam-id">' + camera.id + '</span><span class="cam-name">' + camera.name + '</span></span>' +
      '<span class="cam-state ' + (offline ? 'is-offline' : state === 'EVIDENCE' ? 'is-evidence' : '') + '"><span class="cam-state-dot"></span>' + state + '</span>' +
      '</div>' +
      '<div class="cam-hud-bottom">' +
      '<span>' + timestamp + '</span>' +
      '<span>' + (offline ? 'stream unavailable' : camera.resolution + ' · ' + camera.fps + ' fps') + '</span>' +
      '</div>' +
      '</div>';
  }

  function frame(camera, opts) {
    opts = Object.assign({
      zones: true,
      detections: true,
      redact: false,
      compact: false,
      highlight: null,
      timestamp: null,
      offline: false,
      replay: false,
      evidence: false,
      hud: true
    }, opts || {});
    const offline = opts.offline || camera.status === 'offline';
    const bg = offline ? offlineSvg(camera) : backgrounds[camera.scene]();
    const zoneHtml = opts.zoneOverride ? zoneOverlayCustom(opts.zoneOverride, opts.vertexEditing) : (opts.zones ? zoneOverlay(camera) : '');
    const overlay = offline ? '' :
      zoneHtml +
      (opts.detections ? detectionOverlay(camera, opts) : '');
    return '<div class="cam-frame' + (offline ? ' is-offline' : '') + (opts.compact ? ' compact' : '') + '">' +
      '<div class="cam-scene">' +
      '<svg class="scene-svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" role="img" aria-label="' + camera.name + ' camera view">' +
      bg +
      overlay +
      '</svg>' +
      '</div>' +
      '<div class="cam-vignette"></div>' +
      '<div class="cam-scan"></div>' +
      (opts.hud ? hud(camera, { offline: offline, timestamp: opts.timestamp, replay: opts.replay, evidence: opts.evidence }) : '') +
      '</div>';
  }

  SS.scenes = {
    frame: frame,
    backgrounds: backgrounds,
    offline: offlineSvg
  };
})();
