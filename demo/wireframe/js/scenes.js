/* SafeSite AI — camera scenes
   Photoreal-leaning SVG "CCTV frames". Every scene is built from a pinhole
   camera model (vanishing point + focal length, world units in metres), so
   floors, racks, walls, boxes, people and zones share one consistent
   perspective. Detection boxes and zone polygons in data.js were derived
   from SS.scenes.layout (see bottom of file). */
(function () {
  const SS = (window.SS = window.SS || {});

  /* ---------------------------------------------------------------- utils */
  function r1(v) { return Math.round(v * 10) / 10; }
  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function hexRgb(h) {
    h = h.replace('#', '');
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  }
  function rgbHex(c) {
    return '#' + c.map(function (v) { return Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0'); }).join('');
  }
  function mix(a, b, t) {
    const A = hexRgb(a), B = hexRgb(b);
    return rgbHex([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t]);
  }
  function shade(hex, amt) { return amt < 0 ? mix(hex, '#000000', -amt) : mix(hex, '#ffffff', amt); }

  /* pinhole camera: screen = vp + f * world / depth (Y grows downward, camera at Y=0) */
  function camera(vx, vy, f, H) {
    function P(X, Y, z) { return [vx + f * X / z, vy + f * Y / z]; }
    P.f = f; P.H = H; P.vx = vx; P.vy = vy;
    P.s = function (X, Y, z) { const p = P(X, Y, z); return r1(p[0]) + ',' + r1(p[1]); };
    P.poly = function (pts, attrs) {
      return '<polygon points="' + pts.map(function (p) { return P.s(p[0], p[1], p[2]); }).join(' ') + '" ' + (attrs || '') + '/>';
    };
    /* rectangle parallel to the image plane at depth z */
    P.rect = function (X0, Y0, X1, Y1, z, attrs) {
      const a = P(X0, Y0, z), b = P(X1, Y1, z);
      return '<rect x="' + r1(a[0]) + '" y="' + r1(a[1]) + '" width="' + r1(b[0] - a[0]) + '" height="' + r1(b[1] - a[1]) + '" ' + (attrs || '') + '/>';
    };
    P.box = function (X0, Y0, X1, Y1, z) {
      const a = P(X0, Y0, z), b = P(X1, Y1, z);
      return { x: a[0], y: a[1], w: b[0] - a[0], h: b[1] - a[1] };
    };
    /* person standing at (X, z), returns screen box */
    P.person = function (X, z, height) {
      const feet = P(X, H, z);
      const h = f * height / z;
      const w = h * 0.4;
      return { x: feet[0] - w / 2, y: feet[1] - h, w: w, h: h };
    };
    return P;
  }

  /* axis-aligned box in world space; draws only faces the camera can see */
  function cuboid(P, b, c, attrs) {
    attrs = attrs || '';
    let s = '';
    if (b.x0 > 0) s += P.poly([[b.x0, b.yt, b.z0], [b.x0, b.yt, b.z1], [b.x0, b.yb, b.z1], [b.x0, b.yb, b.z0]], 'fill="' + c.side + '" ' + attrs);
    if (b.x1 < 0) s += P.poly([[b.x1, b.yt, b.z0], [b.x1, b.yt, b.z1], [b.x1, b.yb, b.z1], [b.x1, b.yb, b.z0]], 'fill="' + c.side + '" ' + attrs);
    if (b.yt > 0) s += P.poly([[b.x0, b.yt, b.z0], [b.x1, b.yt, b.z0], [b.x1, b.yt, b.z1], [b.x0, b.yt, b.z1]], 'fill="' + c.top + '" ' + attrs);
    s += P.poly([[b.x0, b.yt, b.z0], [b.x1, b.yt, b.z0], [b.x1, b.yb, b.z0], [b.x0, b.yb, b.z0]], 'fill="' + c.front + '" ' + attrs);
    return s;
  }
  function cuboidBounds(P, b) {
    const pts = [];
    [b.x0, b.x1].forEach(function (x) { [b.yt, b.yb].forEach(function (y) { [b.z0, b.z1].forEach(function (z) { pts.push(P(x, y, z)); }); }); });
    const xs = pts.map(function (p) { return p[0]; }), ys = pts.map(function (p) { return p[1]; });
    return { x0: Math.min.apply(null, xs), y0: Math.min.apply(null, ys), x1: Math.max.apply(null, xs), y1: Math.max.apply(null, ys) };
  }

  /* cardboard carton with tape and shipping label */
  function carton(P, b, tone) {
    tone = tone || '#b58752';
    const edge = 'stroke="rgba(30,20,10,.28)" stroke-width="1" stroke-linejoin="round"';
    let s = cuboid(P, b, { front: tone, top: shade(tone, 0.16), side: shade(tone, -0.2) }, edge);
    const xm = (b.x0 + b.x1) / 2, tw = Math.min(0.05, (b.x1 - b.x0) * 0.08);
    const tape = shade(tone, 0.28);
    if (b.yt > 0) s += P.poly([[xm - tw, b.yt, b.z0], [xm + tw, b.yt, b.z0], [xm + tw, b.yt, b.z1], [xm - tw, b.yt, b.z1]], 'fill="' + tape + '" opacity=".85"');
    s += P.poly([[xm - tw, b.yt, b.z0], [xm + tw, b.yt, b.z0], [xm + tw, b.yt + (b.yb - b.yt) * 0.22, b.z0], [xm - tw, b.yt + (b.yb - b.yt) * 0.22, b.z0]], 'fill="' + tape + '" opacity=".85"');
    const lw = (b.x1 - b.x0) * 0.26, lh = (b.yb - b.yt) * 0.2;
    s += P.rect(b.x0 + (b.x1 - b.x0) * 0.1, b.yt + (b.yb - b.yt) * 0.45, b.x0 + (b.x1 - b.x0) * 0.1 + lw, b.yt + (b.yb - b.yt) * 0.45 + lh, b.z0, 'fill="#ece8de" opacity=".9"');
    return s;
  }

  /* wooden pallet (EPAL-ish) */
  function pallet(P, x0, x1, z0, z1, yb) {
    const h = 0.14;
    let s = cuboid(P, { x0: x0, x1: x1, yt: yb - h, yb: yb, z0: z0, z1: z1 }, { front: '#8c6b45', top: '#a5835a', side: '#6d5234' }, 'stroke="rgba(0,0,0,.25)" stroke-width="1"');
    const gap = (x1 - x0) / 7;
    [1, 3, 5].forEach(function (i) {
      s += P.rect(x0 + gap * i, yb - h * 0.75, x0 + gap * (i + 1), yb - h * 0.08, z0 - 0.001, 'fill="#2a1f14" opacity=".75"');
    });
    return s;
  }

  /* --------------------------------------------------------------- people */
  function worker(b, o) {
    o = o || {};
    const x = b.x, y = b.y, w = b.w, h = b.h;
    function X(f) { return r1(x + w * f); }
    function Y(f) { return r1(y + h * f); }
    const shirt = o.shirt || '#2c4566';
    const pants = o.pants || '#262f3d';
    const skin = o.skin || 'url(#ssSkin)';
    const legW = r1(w * 0.21), armW = r1(w * 0.155);
    const walk = !!o.walk;
    function stroke(pts, color, width) {
      return '<path d="M' + X(pts[0]) + ' ' + Y(pts[1]) + ' Q ' + X(pts[2]) + ' ' + Y(pts[3]) + ' ' + X(pts[4]) + ' ' + Y(pts[5]) + '" fill="none" stroke="' + color + '" stroke-width="' + width + '" stroke-linecap="round"/>';
    }
    let s = '<g class="scene-person">';
    s += '<ellipse cx="' + X(0.5) + '" cy="' + Y(0.99) + '" rx="' + r1(w * 0.78) + '" ry="' + r1(Math.max(2, h * 0.028)) + '" fill="url(#ssShadow)"/>';
    const lA = walk ? [0.41, 0.53, 0.33, 0.74, 0.27, 0.94] : [0.40, 0.53, 0.38, 0.74, 0.37, 0.95];
    const lB = walk ? [0.59, 0.53, 0.64, 0.74, 0.70, 0.93] : [0.60, 0.53, 0.62, 0.74, 0.63, 0.95];
    s += stroke(lA, shade(pants, -0.15), legW) + stroke(lB, pants, legW);
    s += '<ellipse cx="' + X(lA[4] - 0.02) + '" cy="' + Y(0.965) + '" rx="' + r1(w * 0.15) + '" ry="' + r1(h * 0.024) + '" fill="#17130f"/>';
    s += '<ellipse cx="' + X(lB[4] + 0.02) + '" cy="' + Y(0.962) + '" rx="' + r1(w * 0.15) + '" ry="' + r1(h * 0.024) + '" fill="#1d1813"/>';
    /* back arm (behind torso) */
    const armR = walk ? [0.82, 0.22, 0.95, 0.36, 0.93, 0.50] : [0.82, 0.22, 0.92, 0.38, 0.88, 0.53];
    s += stroke(armR, shade(shirt, -0.18), armW);
    s += '<circle cx="' + X(armR[4]) + '" cy="' + Y(armR[5] + 0.02) + '" r="' + r1(w * 0.075) + '" fill="' + skin + '"/>';
    /* hips + torso */
    s += '<rect x="' + X(0.25) + '" y="' + Y(0.48) + '" width="' + r1(w * 0.5) + '" height="' + r1(h * 0.08) + '" rx="' + r1(w * 0.08) + '" fill="' + pants + '"/>';
    const torso = 'M' + X(0.2) + ' ' + Y(0.215) + ' Q ' + X(0.5) + ' ' + Y(0.165) + ' ' + X(0.8) + ' ' + Y(0.215) + ' L ' + X(0.77) + ' ' + Y(0.53) + ' L ' + X(0.23) + ' ' + Y(0.53) + ' Z';
    s += '<path d="' + torso + '" fill="' + shirt + '"/>';
    if (o.vest) {
      const vest = o.vest === 'lime' ? 'url(#ssVestL)' : 'url(#ssVestO)';
      const vpath = o.back
        ? 'M' + X(0.22) + ' ' + Y(0.215) + ' Q ' + X(0.5) + ' ' + Y(0.18) + ' ' + X(0.78) + ' ' + Y(0.215) + ' L ' + X(0.76) + ' ' + Y(0.51) + ' L ' + X(0.24) + ' ' + Y(0.51) + ' Z'
        : 'M' + X(0.22) + ' ' + Y(0.215) + ' L ' + X(0.41) + ' ' + Y(0.195) + ' L ' + X(0.5) + ' ' + Y(0.3) + ' L ' + X(0.59) + ' ' + Y(0.195) + ' L ' + X(0.78) + ' ' + Y(0.215) + ' L ' + X(0.76) + ' ' + Y(0.51) + ' L ' + X(0.24) + ' ' + Y(0.51) + ' Z';
      s += '<path d="' + vpath + '" fill="' + vest + '"/>';
      s += '<rect x="' + X(0.235) + '" y="' + Y(0.385) + '" width="' + r1(w * 0.53) + '" height="' + r1(Math.max(1.5, h * 0.022)) + '" fill="url(#ssRefl)"/>';
      s += '<rect x="' + X(0.24) + '" y="' + Y(0.445) + '" width="' + r1(w * 0.52) + '" height="' + r1(Math.max(1.5, h * 0.022)) + '" fill="url(#ssRefl)"/>';
      s += '<rect x="' + X(0.31) + '" y="' + Y(0.205) + '" width="' + r1(w * 0.065) + '" height="' + r1(h * 0.18) + '" fill="url(#ssRefl)" opacity=".95"/>';
      s += '<rect x="' + X(0.625) + '" y="' + Y(0.205) + '" width="' + r1(w * 0.065) + '" height="' + r1(h * 0.18) + '" fill="url(#ssRefl)" opacity=".95"/>';
    }
    s += '<path d="' + torso + '" fill="url(#ssShadeR)"/>';
    /* front arm */
    const armL = walk ? [0.18, 0.22, 0.07, 0.35, 0.12, 0.49] : [0.18, 0.22, 0.08, 0.38, 0.12, 0.53];
    s += stroke(armL, shirt, armW);
    s += '<circle cx="' + X(armL[4]) + '" cy="' + Y(armL[5] + 0.02) + '" r="' + r1(w * 0.075) + '" fill="' + skin + '"/>';
    /* neck + head */
    s += '<rect x="' + X(0.43) + '" y="' + Y(0.14) + '" width="' + r1(w * 0.14) + '" height="' + r1(h * 0.05) + '" fill="' + skin + '"/>';
    s += '<ellipse cx="' + X(0.5) + '" cy="' + Y(0.098) + '" rx="' + r1(w * 0.155) + '" ry="' + r1(h * 0.06) + '" fill="' + (o.back ? (o.hair || '#2a211b') : skin) + '"/>';
    if (!o.back) s += '<ellipse cx="' + X(0.56) + '" cy="' + Y(0.105) + '" rx="' + r1(w * 0.09) + '" ry="' + r1(h * 0.05) + '" fill="#000" opacity=".14"/>';
    if (o.helmet) {
      const hf = { white: 'url(#ssHelmW)', yellow: 'url(#ssHelmY)', blue: 'url(#ssHelmB)' }[o.helmet] || 'url(#ssHelmW)';
      s += '<path d="M' + X(0.325) + ' ' + Y(0.09) + ' Q ' + X(0.325) + ' ' + Y(0.022) + ' ' + X(0.5) + ' ' + Y(0.02) + ' Q ' + X(0.675) + ' ' + Y(0.022) + ' ' + X(0.675) + ' ' + Y(0.09) + ' Z" fill="' + hf + '"/>';
      s += '<rect x="' + X(0.29) + '" y="' + Y(0.083) + '" width="' + r1(w * 0.42) + '" height="' + r1(Math.max(1.4, h * 0.012)) + '" rx="1" fill="' + hf + '"/>';
      s += '<rect x="' + X(0.29) + '" y="' + Y(0.083) + '" width="' + r1(w * 0.42) + '" height="' + r1(Math.max(1.4, h * 0.012)) + '" rx="1" fill="#000" opacity=".18"/>';
    } else if (!o.back) {
      s += '<path d="M' + X(0.345) + ' ' + Y(0.085) + ' Q ' + X(0.36) + ' ' + Y(0.03) + ' ' + X(0.5) + ' ' + Y(0.035) + ' Q ' + X(0.65) + ' ' + Y(0.03) + ' ' + X(0.655) + ' ' + Y(0.085) + ' Q ' + X(0.5) + ' ' + Y(0.06) + ' ' + X(0.345) + ' ' + Y(0.085) + ' Z" fill="' + (o.hair || '#241c17') + '"/>';
    }
    if (o.hood) {
      s += '<path d="M' + X(0.31) + ' ' + Y(0.16) + ' Q ' + X(0.3) + ' ' + Y(0.02) + ' ' + X(0.5) + ' ' + Y(0.018) + ' Q ' + X(0.7) + ' ' + Y(0.02) + ' ' + X(0.69) + ' ' + Y(0.16) + ' L ' + X(0.63) + ' ' + Y(0.16) + ' Q ' + X(0.64) + ' ' + Y(0.06) + ' ' + X(0.5) + ' ' + Y(0.055) + ' Q ' + X(0.36) + ' ' + Y(0.06) + ' ' + X(0.37) + ' ' + Y(0.16) + ' Z" fill="' + shade(shirt, -0.1) + '"/>';
    }
    return s + '</g>';
  }

  /* ------------------------------------------------------------- forklift */
  function forklift(b, o) {
    o = o || {};
    const x = b.x, y = b.y, w = b.w, h = b.h;
    function X(f) { return r1(x + w * f); }
    function Y(f) { return r1(y + h * f); }
    function R(f0, f1, g0, g1, attrs) {
      return '<rect x="' + X(f0) + '" y="' + Y(g0) + '" width="' + r1(w * (f1 - f0)) + '" height="' + r1(h * (g1 - g0)) + '" ' + attrs + '/>';
    }
    let s = '';
    let body = '';
    body += '<ellipse cx="' + X(0.48) + '" cy="' + Y(0.985) + '" rx="' + r1(w * 0.56) + '" ry="' + r1(h * 0.035) + '" fill="url(#ssShadow)"/>';
    /* mast */
    body += R(0.665, 0.705, 0.0, 0.93, 'fill="#2a2d31"');
    body += R(0.712, 0.742, 0.03, 0.93, 'fill="#1f2226"');
    body += R(0.69, 0.702, 0.08, 0.86, 'fill="#9aa3aa"');
    /* load on forks */
    if (o.load) {
      body += R(0.77, 1.0, 0.82, 0.875, 'fill="#8c6b45"');
      body += R(0.775, 0.995, 0.40, 0.82, 'fill="url(#ssCard)"');
      body += R(0.775, 0.995, 0.40, 0.82, 'fill="url(#ssWrap)"');
      body += R(0.84, 0.92, 0.55, 0.62, 'fill="#ece8de" opacity=".85"');
      body += '<line x1="' + X(0.775) + '" y1="' + Y(0.6) + '" x2="' + X(0.995) + '" y2="' + Y(0.6) + '" stroke="#000" stroke-opacity=".18"/>';
    }
    body += R(0.745, 0.77, 0.36, 0.9, 'fill="#26292d"');
    for (let i = 0; i < 5; i++) body += R(0.745, 0.77, 0.38 + i * 0.1, 0.395 + i * 0.1, 'fill="#4a4f55"');
    body += R(0.745, 1.0, 0.875, 0.905, 'fill="#1c1e21"');
    /* chassis */
    body += '<path d="M' + X(0.02) + ' ' + Y(0.52) + ' Q ' + X(0.02) + ' ' + Y(0.44) + ' ' + X(0.1) + ' ' + Y(0.43) + ' L ' + X(0.24) + ' ' + Y(0.43) + ' L ' + X(0.3) + ' ' + Y(0.55) + ' L ' + X(0.64) + ' ' + Y(0.55) + ' L ' + X(0.67) + ' ' + Y(0.62) + ' L ' + X(0.67) + ' ' + Y(0.86) + ' L ' + X(0.02) + ' ' + Y(0.86) + ' Z" fill="url(#ssFork)"/>';
    body += '<path d="M' + X(0.02) + ' ' + Y(0.52) + ' Q ' + X(0.02) + ' ' + Y(0.44) + ' ' + X(0.1) + ' ' + Y(0.43) + ' L ' + X(0.24) + ' ' + Y(0.43) + ' L ' + X(0.24) + ' ' + Y(0.86) + ' L ' + X(0.02) + ' ' + Y(0.86) + ' Z" fill="#000" opacity=".16"/>';
    body += R(0.02, 0.67, 0.80, 0.86, 'fill="#1d1f22"');
    body += R(0.02, 0.05, 0.5, 0.8, 'fill="url(#ssHazard)"');
    /* operator */
    body += R(0.30, 0.36, 0.30, 0.55, 'rx="3" fill="#1b1d20"');
    body += '<path d="M' + X(0.35) + ' ' + Y(0.33) + ' L ' + X(0.46) + ' ' + Y(0.33) + ' L ' + X(0.47) + ' ' + Y(0.52) + ' L ' + X(0.35) + ' ' + Y(0.52) + ' Z" fill="url(#ssVestO)"/>';
    body += R(0.35, 0.465, 0.42, 0.435, 'fill="url(#ssRefl)"');
    body += '<ellipse cx="' + X(0.41) + '" cy="' + Y(0.27) + '" rx="' + r1(w * 0.03) + '" ry="' + r1(h * 0.05) + '" fill="url(#ssSkin)"/>';
    body += '<path d="M' + X(0.375) + ' ' + Y(0.265) + ' Q ' + X(0.38) + ' ' + Y(0.205) + ' ' + X(0.41) + ' ' + Y(0.205) + ' Q ' + X(0.445) + ' ' + Y(0.205) + ' ' + X(0.447) + ' ' + Y(0.265) + ' Z" fill="url(#ssHelmY)"/>';
    body += '<line x1="' + X(0.44) + '" y1="' + Y(0.39) + '" x2="' + X(0.53) + '" y2="' + Y(0.42) + '" stroke="#2c4566" stroke-width="' + r1(w * 0.022) + '" stroke-linecap="round"/>';
    body += '<line x1="' + X(0.55) + '" y1="' + Y(0.55) + '" x2="' + X(0.52) + '" y2="' + Y(0.40) + '" stroke="#202225" stroke-width="' + r1(w * 0.012) + '"/>';
    body += '<ellipse cx="' + X(0.52) + '" cy="' + Y(0.40) + '" rx="' + r1(w * 0.03) + '" ry="' + r1(h * 0.012) + '" fill="none" stroke="#111" stroke-width="2"/>';
    /* overhead guard */
    body += '<line x1="' + X(0.25) + '" y1="' + Y(0.5) + '" x2="' + X(0.27) + '" y2="' + Y(0.07) + '" stroke="#17181a" stroke-width="' + r1(w * 0.02) + '"/>';
    body += '<line x1="' + X(0.62) + '" y1="' + Y(0.56) + '" x2="' + X(0.6) + '" y2="' + Y(0.07) + '" stroke="#17181a" stroke-width="' + r1(w * 0.02) + '"/>';
    body += R(0.23, 0.65, 0.055, 0.09, 'rx="2" fill="#17181a"');
    body += R(0.32, 0.36, 0.02, 0.055, 'rx="2" fill="#ff9d1f" class="ss-blink"');
    body += '<ellipse cx="' + X(0.34) + '" cy="' + Y(0.04) + '" rx="' + r1(w * 0.09) + '" ry="' + r1(h * 0.07) + '" fill="url(#ssGlowAmber)" class="ss-blink"/>';
    /* lights */
    body += R(0.63, 0.66, 0.57, 0.61, 'fill="#fffbe8"');
    /* wheels */
    [[0.17, 0.86, 0.125], [0.565, 0.855, 0.14]].forEach(function (wh) {
      const r = h * wh[2];
      body += '<circle cx="' + X(wh[0]) + '" cy="' + Y(wh[1]) + '" r="' + r1(r) + '" fill="#121314"/>';
      body += '<circle cx="' + X(wh[0]) + '" cy="' + Y(wh[1]) + '" r="' + r1(r * 0.52) + '" fill="#7f878e"/>';
      body += '<circle cx="' + X(wh[0]) + '" cy="' + Y(wh[1]) + '" r="' + r1(r * 0.22) + '" fill="#3a3e42"/>';
    });
    if (o.flip) {
      s += '<g transform="translate(' + r1(2 * x + w) + ',0) scale(-1,1)">' + body + '</g>';
      s += '<text x="' + X(0.62) + '" y="' + Y(0.74) + '" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="700" font-size="' + r1(h * 0.07) + '" fill="#1b1b1b" opacity=".8">FL-07</text>';
    } else {
      s += body + '<text x="' + X(0.38) + '" y="' + Y(0.74) + '" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="700" font-size="' + r1(h * 0.07) + '" fill="#1b1b1b" opacity=".8">FL-07</text>';
    }
    return '<g class="scene-forklift">' + s + '</g>';
  }

  /* ------------------------------------------------------------ fire/smoke */
  function tongue(x0, x1, base, top, lean) {
    const cx = (x0 + x1) / 2 + lean;
    const h = base - top;
    return 'M' + r1(x0) + ' ' + r1(base) +
      ' C ' + r1(x0 - (x1 - x0) * 0.1) + ' ' + r1(base - h * 0.45) + ' ' + r1(cx - (x1 - x0) * 0.25) + ' ' + r1(base - h * 0.7) + ' ' + r1(cx) + ' ' + r1(top) +
      ' C ' + r1(cx + (x1 - x0) * 0.12) + ' ' + r1(base - h * 0.62) + ' ' + r1(x1 + (x1 - x0) * 0.12) + ' ' + r1(base - h * 0.4) + ' ' + r1(x1) + ' ' + r1(base) + ' Z';
  }
  function fire(cx, base, width, height, seed) {
    const R = rng(seed);
    let outer = '', mid = '', core = '';
    for (let i = 0; i < 7; i++) {
      const t = i / 6;
      const x0 = cx - width / 2 + t * width * 0.78;
      const tw = width * (0.22 + R() * 0.12);
      const th = height * (0.45 + Math.sin(t * Math.PI) * 0.55) * (0.85 + R() * 0.2);
      outer += '<path class="ss-flame f' + (i % 3) + '" d="' + tongue(x0, x0 + tw, base, base - th, (R() - 0.5) * tw * 0.6) + '" fill="url(#ssFlame)"/>';
    }
    for (let i = 0; i < 5; i++) {
      const t = i / 4;
      const x0 = cx - width * 0.32 + t * width * 0.5;
      const tw = width * (0.17 + R() * 0.08);
      const th = height * (0.32 + Math.sin(t * Math.PI) * 0.33) * (0.85 + R() * 0.2);
      mid += '<path class="ss-flame f' + ((i + 1) % 3) + '" d="' + tongue(x0, x0 + tw, base, base - th, (R() - 0.5) * tw * 0.5) + '" fill="url(#ssFlameMid)"/>';
    }
    core += '<path class="ss-flame f1" d="' + tongue(cx - width * 0.2, cx + width * 0.2, base, base - height * 0.3, 0) + '" fill="url(#ssFlameCore)"/>';
    let embers = '';
    for (let i = 0; i < 9; i++) {
      embers += '<circle class="ss-ember e' + (i % 3) + '" cx="' + r1(cx + (R() - 0.5) * width) + '" cy="' + r1(base - height * (0.6 + R() * 0.6)) + '" r="' + r1(1.5 + R() * 2) + '" fill="#ffd27a"/>';
    }
    return '<g class="scene-fire">' +
      '<ellipse cx="' + r1(cx) + '" cy="' + r1(base - height * 0.35) + '" rx="' + r1(width * 1.7) + '" ry="' + r1(height * 1.1) + '" fill="url(#ssGlowFire)" opacity=".85"/>' +
      '<g filter="url(#ssBlur2)">' + outer + '</g>' + mid + core + embers + '</g>';
  }

  /* ------------------------------------------------------------- scenes */
  const layout = {};

  function sceneWarehouse() {
    const H = 3.2;
    const P = camera(800, 330, 900, H);
    const R = rng(4);
    const ZB = 34;
    const AW = 1.6;
    let s = '';
    s += '<rect width="1600" height="900" fill="url(#ssWhCeil)"/>';
    /* back wall + dock door far away */
    s += P.rect(-8, -6, 8, H, ZB, 'fill="#4c5258"');
    s += P.rect(-1.3, H - 4.2, 1.3, H, ZB - 0.01, 'fill="url(#ssShutter)"');
    s += P.rect(-1.3, H - 4.2, 1.3, H, ZB - 0.01, 'fill="url(#ssSlats)" opacity=".5"');
    /* floor */
    s += P.poly([[-AW, H, 4.6], [AW, H, 4.6], [AW, H, ZB], [-AW, H, ZB]], 'fill="url(#ssWhFloor)"');
    for (let z = 6; z < ZB; z += 3.2) {
      s += '<line x1="' + r1(P(-AW, H, z)[0]) + '" y1="' + r1(P(0, H, z)[1]) + '" x2="' + r1(P(AW, H, z)[0]) + '" y2="' + r1(P(0, H, z)[1]) + '" stroke="#000" stroke-opacity=".16" stroke-width="1.4"/>';
    }
    [-1.38, 1.38].forEach(function (lx) {
      s += P.poly([[lx - 0.05, H, 4.6], [lx + 0.05, H, 4.6], [lx + 0.05, H, ZB], [lx - 0.05, H, ZB]], 'fill="#e2b523" opacity=".9"');
    });
    /* tyre marks */
    [[-0.5, 0.22], [0.55, 0.18], [0.05, 0.12]].forEach(function (t) {
      s += P.poly([[t[0] - 0.12, H, 4.6], [t[0] + 0.12, H, 4.6], [t[0] + 0.12, H, ZB * 0.7], [t[0] - 0.12, H, ZB * 0.7]], 'fill="#000" opacity="' + t[1] + '"');
    });
    /* floor reflections of ceiling lights (polished concrete) */
    [10, 13, 16, 19, 22, 25, 28, 31].forEach(function (z) {
      const p = P(0, H + H + 5.6, z * 1.85);
      if (p[1] > 380 && p[1] < 900) {
        s += '<ellipse cx="' + r1(p[0]) + '" cy="' + r1(p[1]) + '" rx="' + r1(700 / z) + '" ry="' + r1(2600 / z) + '" fill="url(#ssGlowW)" opacity=".22"/>';
      }
    });
    /* racks */
    const uprights = [];
    for (let z = 1.6; z < ZB; z += 2.7) uprights.push(z);
    const levels = [0, 1.9, 3.6, 5.3, 7.0];
    const tones = ['#b98a55', '#a87a48', '#c49a66', '#9c7144', '#b07f4b'];
    [-1, 1].forEach(function (side) {
      const XP = side * AW;
      s += P.poly([[XP, H - 8.6, 1.2], [XP, H - 8.6, ZB], [XP, H, ZB], [XP, H, 1.2]], 'fill="#16191c"');
      s += P.poly([[side * 3.4, H - 8.6, 1.2], [side * 3.4, H - 8.6, ZB], [XP, H - 8.6, ZB], [XP, H - 8.6, 1.2]], 'fill="#101214"');
      for (let k = 0; k < uprights.length - 1; k++) {
        const za = uprights[k], zb = uprights[k + 1];
        const fog = Math.min(0.62, (za / ZB) * 0.75);
        [[za + 0.12, za + 1.3], [za + 1.4, zb - 0.1]].forEach(function (slot) {
          levels.forEach(function (lv, li) {
            if (R() < 0.16) return;
            const base = H - lv - (li === 0 ? 0 : 0.14);
            const lh = 1.05 + R() * 0.4;
            const kind = R();
            let tone = tones[Math.floor(R() * tones.length)];
            if (kind > 0.9) tone = '#2f63a8';
            else if (kind > 0.82) tone = '#d9d4c8';
            tone = mix(tone, '#2b3035', fog);
            s += P.poly([[XP, base - 0.14, slot[0]], [XP, base - 0.14, slot[1]], [XP, base, slot[1]], [XP, base, slot[0]]], 'fill="' + mix('#7d5e3b', '#2b3035', fog) + '"');
            const top = base - 0.14 - lh, bot = base - 0.14;
            if (za < 18) {
              /* individual cartons stacked on the pallet */
              const cols = 2 + Math.floor(R() * 2), rows = 2 + Math.floor(R() * 2);
              const dz = (slot[1] - slot[0]) / cols, dy = lh / rows;
              for (let ci = 0; ci < cols; ci++) {
                for (let ri = 0; ri < rows; ri++) {
                  const t2 = mix(tone, R() < 0.5 ? '#000000' : '#ffffff', R() * 0.12);
                  const z0 = slot[0] + ci * dz + 0.01, z1 = slot[0] + (ci + 1) * dz - 0.01;
                  const y1 = bot - ri * dy, y0 = bot - (ri + 1) * dy + 0.015;
                  s += P.poly([[XP, y0, z0], [XP, y0, z1], [XP, y1, z1], [XP, y1, z0]], 'fill="' + t2 + '" stroke="rgba(25,15,5,.35)" stroke-width="1"');
                  s += P.poly([[XP, y0, (z0 + z1) / 2 - 0.02], [XP, y0, (z0 + z1) / 2 + 0.02], [XP, y0 + dy * 0.25, (z0 + z1) / 2 + 0.02], [XP, y0 + dy * 0.25, (z0 + z1) / 2 - 0.02]], 'fill="#e8cf9f" opacity="' + (0.55 - fog * 0.6).toFixed(2) + '"');
                  if (ri === 0 && ci === 0 && za < 12) s += P.poly([[XP, y1 - dy * 0.45, z0 + dz * 0.15], [XP, y1 - dy * 0.45, z0 + dz * 0.45], [XP, y1 - dy * 0.22, z0 + dz * 0.45], [XP, y1 - dy * 0.22, z0 + dz * 0.15]], 'fill="#efece4" opacity="' + (0.8 - fog).toFixed(2) + '"');
                }
              }
              s += P.poly([[XP, top, slot[0]], [XP, top, slot[1]], [XP, bot, slot[1]], [XP, bot, slot[0]]], 'fill="url(#ssWrap)"');
            } else {
              s += P.poly([[XP, top, slot[0]], [XP, top, slot[1]], [XP, bot, slot[1]], [XP, bot, slot[0]]], 'fill="' + tone + '" stroke="rgba(0,0,0,.25)" stroke-width="1"');
              s += P.poly([[XP, top, slot[0]], [XP, top, slot[1]], [XP, bot, slot[1]], [XP, bot, slot[0]]], 'fill="url(#ssWrap)"');
            }
          });
        });
      }
      levels.slice(1).concat([8.5]).forEach(function (lv) {
        s += P.poly([[XP, H - lv - 0.14, 1.2], [XP, H - lv - 0.14, ZB], [XP, H - lv, ZB], [XP, H - lv, 1.2]], 'fill="#e0611c"');
        s += P.poly([[XP, H - lv - 0.03, 1.2], [XP, H - lv - 0.03, ZB], [XP, H - lv, ZB], [XP, H - lv, 1.2]], 'fill="#000" opacity=".3"');
      });
      uprights.forEach(function (z) {
        s += P.poly([[XP, H - 8.65, z], [XP, H - 8.65, z + 0.1], [XP, H, z + 0.1], [XP, H, z]], 'fill="#1d5596"');
        s += P.poly([[XP, H - 0.6, z - 0.05], [XP, H - 0.6, z + 0.15], [XP, H, z + 0.15], [XP, H, z - 0.05]], 'fill="#e8c21f"');
      });
      s += P.poly([[XP, H - 8.7, 6], [XP, H - 8.7, ZB], [XP, H, ZB], [XP, H, 6]], 'fill="url(#' + (side < 0 ? 'ssHazeL' : 'ssHazeR') + ')"');
    });
    /* hanging aisle sign */
    s += '<line x1="' + r1(P(-0.4, -4.6, 9)[0]) + '" y1="' + r1(P(0, -6, 9)[1]) + '" x2="' + r1(P(-0.4, -4.6, 9)[0]) + '" y2="' + r1(P(0, -4.6, 9)[1]) + '" stroke="#222" stroke-width="1.5"/>';
    s += '<line x1="' + r1(P(0.4, -4.6, 9)[0]) + '" y1="' + r1(P(0, -6, 9)[1]) + '" x2="' + r1(P(0.4, -4.6, 9)[0]) + '" y2="' + r1(P(0, -4.6, 9)[1]) + '" stroke="#222" stroke-width="1.5"/>';
    s += P.rect(-0.75, -4.6, 0.75, -4.0, 9, 'rx="3" fill="#123f7a" stroke="#e8edf2" stroke-width="2"');
    const sp = P(0, -4.18, 9);
    s += '<text x="' + r1(sp[0]) + '" y="' + r1(sp[1]) + '" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="700" font-size="34" fill="#f2f5f8" letter-spacing="2">AISLE 04</text>';
    /* high-bay lights */
    [3.5, 6.5, 9.5, 12.5, 15.5, 18.5, 21.5, 24.5, 27.5, 30.5].forEach(function (z) {
      const c = P(0, -5.5, z);
      s += '<ellipse cx="' + r1(c[0]) + '" cy="' + r1(c[1]) + '" rx="' + r1(2100 / z) + '" ry="' + r1(900 / z) + '" fill="url(#ssGlowW)" opacity=".55"/>';
      s += P.rect(-0.55, -5.56, 0.55, -5.44, z, 'rx="2" fill="#fffdf2"');
      const pool = P(0, H, z);
      if (pool[1] < 900) s += '<ellipse cx="' + r1(pool[0]) + '" cy="' + r1(pool[1]) + '" rx="' + r1(1500 / z) + '" ry="' + r1(5200 / (z * z)) + '" fill="url(#ssGlowW)" opacity=".22"/>';
    });
    /* pallet jack + wrapped load */
    const jl = { x0: 0.45, x1: 1.4, yt: H - 1.55, yb: H - 0.14, z0: 5.3, z1: 6.5 };
    s += '<ellipse cx="' + r1(P(0.95, H, 5.9)[0]) + '" cy="' + r1(P(0, H, 5.9)[1]) + '" rx="' + r1(900 * 0.7 / 5.9) + '" ry="12" fill="url(#ssShadow)"/>';
    s += pallet(P, 0.45, 1.4, 5.3, 6.5, H);
    s += cuboid(P, jl, { front: '#b98a55', top: '#cfa271', side: '#94693f' }, 'stroke="rgba(0,0,0,.25)" stroke-width="1"');
    s += cuboid(P, jl, { front: 'url(#ssWrap)', top: 'url(#ssWrap)', side: 'url(#ssWrap)' });
    s += P.rect(0.6, H - 0.95, 0.95, H - 0.7, 5.29, 'fill="#efece4"');
    const hb = P(0.92, H - 0.25, 5.25), ht = P(0.7, H - 1.25, 4.95);
    s += '<line x1="' + r1(hb[0]) + '" y1="' + r1(hb[1]) + '" x2="' + r1(ht[0]) + '" y2="' + r1(ht[1]) + '" stroke="#1e2124" stroke-width="7" stroke-linecap="round"/>';
    s += '<line x1="' + r1(ht[0] - 18) + '" y1="' + r1(ht[1]) + '" x2="' + r1(ht[0] + 18) + '" y2="' + r1(ht[1]) + '" stroke="#c4271f" stroke-width="8" stroke-linecap="round"/>';
    /* spill + tipped container */
    const sc = P(-0.55, H, 6.6);
    const srx = 900 * 0.85 / 6.6, sry = 900 * H * 0.75 / (6.6 * 6.6);
    let blob = '';
    const n = 14;
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * Math.PI * 2;
      const k = 0.78 + R() * 0.34;
      const px = sc[0] + Math.cos(a) * srx * k, py = sc[1] + Math.sin(a) * sry * k;
      blob += (i === 0 ? 'M' : ' L') + r1(px) + ' ' + r1(py);
    }
    let drops = '';
    for (let i = 0; i < 6; i++) {
      const a = R() * Math.PI * 2;
      drops += '<ellipse cx="' + r1(sc[0] + Math.cos(a) * srx * (1.15 + R() * 0.3)) + '" cy="' + r1(sc[1] + Math.sin(a) * sry * (1.15 + R() * 0.3)) + '" rx="' + r1(4 + R() * 9) + '" ry="' + r1(2 + R() * 3) + '" fill="#1f2a2e" opacity=".55"/>';
    }
    s += '<g class="scene-spill">' +
      '<path d="' + blob + ' Z" fill="#000" opacity=".18" transform="translate(0 4)"/>' +
      '<path d="' + blob + ' Z" fill="url(#ssOil)" opacity=".78" stroke="#c9d6dc" stroke-opacity=".35" stroke-width="1.6" stroke-linejoin="round"/>' + drops +
      '<ellipse cx="' + r1(sc[0] + 10) + '" cy="' + r1(sc[1] - 4) + '" rx="' + r1(srx * 0.16) + '" ry="' + r1(sry * 0.75) + '" fill="url(#ssGlowW)" opacity=".55"/>' +
      '<ellipse cx="' + r1(sc[0] - srx * 0.35) + '" cy="' + r1(sc[1] + 6) + '" rx="' + r1(srx * 0.35) + '" ry="' + r1(sry * 0.18) + '" fill="#b7d4ff" opacity=".12"/>' +
      '<ellipse cx="' + r1(sc[0] + srx * 0.3) + '" cy="' + r1(sc[1] + sry * 0.3) + '" rx="' + r1(srx * 0.25) + '" ry="' + r1(sry * 0.12) + '" fill="#e0b0ff" opacity=".08"/></g>';
    const cj = P(-1.25, H, 6.0);
    s += '<g transform="rotate(-12 ' + r1(cj[0]) + ' ' + r1(cj[1]) + ')"><rect x="' + r1(cj[0] - 40) + '" y="' + r1(cj[1] - 30) + '" width="72" height="30" rx="5" fill="#e7b421"/><rect x="' + r1(cj[0] - 40) + '" y="' + r1(cj[1] - 30) + '" width="72" height="10" rx="4" fill="#fff" opacity=".18"/><rect x="' + r1(cj[0] + 30) + '" y="' + r1(cj[1] - 22) + '" width="10" height="12" rx="2" fill="#2a2a2a"/></g>';
    /* worker */
    const pb = P.person(0.12, 8.2, 1.78);
    s += worker(pb, { vest: 'lime', helmet: 'white', walk: true, shirt: '#3b4d63' });
    layout.warehouse = {
      dets: { person: pb, spill: { x: sc[0] - srx * 1.12, y: sc[1] - sry * 1.15, w: srx * 2.24, h: sry * 2.3 } },
      zone: [P(-1.45, H, 15), P(1.45, H, 15), P(1.45, H, 5.2), P(-1.45, H, 5.2)]
    };
    return s;
  }

  function sceneCorridor() {
    const H = 2.8;
    const P = camera(800, 360, 900, H);
    const ZB = 12;
    const W = 2.0, C = -0.4;
    let s = '';
    s += '<rect width="1600" height="900" fill="#2a2f31"/>';
    /* ceiling */
    s += P.poly([[-W, C, 0.6], [W, C, 0.6], [W, C, ZB], [-W, C, ZB]], 'fill="url(#ssCorCeil)"');
    /* walls */
    [-1, 1].forEach(function (side) {
      const X = side * W;
      const lit = side < 0 ? 0 : -0.08;
      s += P.poly([[X, C, 0.6], [X, C, ZB], [X, H - 1.2, ZB], [X, H - 1.2, 0.6]], 'fill="' + shade('#b3b8b3', lit) + '"');
      s += P.poly([[X, H - 1.2, 0.6], [X, H - 1.2, ZB], [X, H, ZB], [X, H, 0.6]], 'fill="' + shade('#56695f', lit) + '"');
      s += P.poly([[X, H - 1.24, 0.6], [X, H - 1.24, ZB], [X, H - 1.18, ZB], [X, H - 1.18, 0.6]], 'fill="#d8a92a"');
      s += P.poly([[X, H - 0.1, 0.6], [X, H - 0.1, ZB], [X, H, ZB], [X, H, 0.6]], 'fill="#2a302c"');
    });
    /* side doors */
    [[-W, 3.0, 4.1], [W, 5.6, 6.7]].forEach(function (d) {
      const X = d[0];
      s += P.poly([[X, H - 2.15, d[1] - 0.08], [X, H - 2.15, d[2] + 0.08], [X, H, d[2] + 0.08], [X, H, d[1] - 0.08]], 'fill="#3d4549"');
      s += P.poly([[X, H - 2.1, d[1]], [X, H - 2.1, d[2]], [X, H, d[2]], [X, H, d[1]]], 'fill="#7f8f99"');
      s += P.poly([[X, H - 1.75, d[1] + 0.25], [X, H - 1.75, d[1] + 0.55], [X, H - 1.25, d[1] + 0.55], [X, H - 1.25, d[1] + 0.25]], 'fill="#26323a"');
      s += P.poly([[X, H - 1.08, d[2] - 0.18], [X, H - 1.08, d[2] - 0.06], [X, H - 1.02, d[2] - 0.06], [X, H - 1.02, d[2] - 0.18]], 'fill="#d9dee2"');
    });
    /* fire extinguisher + sign on right wall */
    const XR = W - 0.02;
    s += P.poly([[XR, H - 1.95, 4.3], [XR, H - 1.95, 4.62], [XR, H - 1.65, 4.62], [XR, H - 1.65, 4.3]], 'fill="#c62828"');
    s += P.poly([[XR, H - 1.92, 4.36], [XR, H - 1.92, 4.56], [XR, H - 1.68, 4.56], [XR, H - 1.68, 4.36]], 'fill="#f4f4f4" opacity=".85"');
    s += P.poly([[XR - 0.12, H - 1.2, 4.38], [XR - 0.12, H - 1.2, 4.56], [XR - 0.12, H - 0.45, 4.56], [XR - 0.12, H - 0.45, 4.38]], 'fill="#d32f2f"');
    s += P.poly([[XR - 0.12, H - 1.2, 4.38], [XR - 0.12, H - 1.2, 4.44], [XR - 0.12, H - 0.45, 4.44], [XR - 0.12, H - 0.45, 4.38]], 'fill="#fff" opacity=".22"');
    /* end wall + emergency exit */
    s += P.rect(-W, C, W, H, ZB, 'fill="#c4c7c1"');
    s += P.rect(-W, H - 1.2, W, H, ZB - 0.001, 'fill="#5c6f65"');
    s += P.rect(-1.05, H - 2.3, 1.05, H, ZB - 0.002, 'fill="#3a4246"');
    s += P.rect(-0.98, H - 2.24, -0.01, H, ZB - 0.003, 'fill="url(#ssDoor)"');
    s += P.rect(0.01, H - 2.24, 0.98, H, ZB - 0.003, 'fill="url(#ssDoor)"');
    s += P.rect(-0.85, H - 1.1, 0.85, H - 1.0, ZB - 0.004, 'fill="#c9d0d4"');
    s += P.rect(-0.7, H - 1.95, -0.3, H - 1.45, ZB - 0.004, 'fill="#22303a"');
    s += P.rect(0.3, H - 1.95, 0.7, H - 1.45, ZB - 0.004, 'fill="#22303a"');
    const ex = P(0, H - 2.55, ZB);
    s += '<ellipse cx="' + r1(ex[0]) + '" cy="' + r1(ex[1]) + '" rx="120" ry="60" fill="url(#ssGlowGreen)" opacity=".75"/>';
    s += P.rect(-0.5, H - 2.72, 0.5, H - 2.4, ZB - 0.005, 'rx="2" fill="#18a957" stroke="#0e6d38" stroke-width="1.5"');
    s += '<text x="' + r1(ex[0] + 6) + '" y="' + r1(ex[1] + 7) + '" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="700" font-size="19" fill="#ffffff" letter-spacing="1">EXIT</text>';
    s += '<path d="M' + r1(ex[0] - 32) + ' ' + r1(ex[1] - 6) + ' l 0 12 M' + r1(ex[0] - 36) + ' ' + r1(ex[1] + 2) + ' l 4 4 l 4 -4" stroke="#fff" stroke-width="2" fill="none"/>';
    /* floor */
    s += P.poly([[-W, H, 0.6], [W, H, 0.6], [W, H, ZB], [-W, H, ZB]], 'fill="url(#ssCorFloor)"');
    [-1.72, 1.72].forEach(function (lx) {
      s += P.poly([[lx - 0.05, H, 3], [lx + 0.05, H, 3], [lx + 0.05, H, ZB], [lx - 0.05, H, ZB]], 'fill="#e3b724"');
    });
    [5.2, 7.8].forEach(function (z) {
      s += P.poly([[-0.35, H, z + 0.6], [0, H, z + 1.1], [0.35, H, z + 0.6], [0.35, H, z + 0.95], [0, H, z + 1.45], [-0.35, H, z + 0.95]], 'fill="#22b066" opacity=".85"');
    });
    /* ceiling lights */
    [2.6, 4.6, 6.6, 8.6, 10.6].forEach(function (z) {
      s += P.poly([[-0.22, C, z], [0.22, C, z], [0.22, C, z + 1.2], [-0.22, C, z + 1.2]], 'fill="#fbfdff"');
      const g = P(0, C, z + 0.6);
      s += '<ellipse cx="' + r1(g[0]) + '" cy="' + r1(g[1] + 6) + '" rx="' + r1(1700 / z) + '" ry="' + r1(500 / z) + '" fill="url(#ssGlowW)" opacity=".5"/>';
      const fl = P(0, H, z + 0.6);
      if (fl[1] < 900) s += '<ellipse cx="' + r1(fl[0]) + '" cy="' + r1(fl[1]) + '" rx="' + r1(1500 / z) + '" ry="' + r1(4200 / (z * z)) + '" fill="url(#ssGlowW)" opacity=".2"/>';
    });
    const refl = P(0, H + H - C, 10.9 * 1.9);
    s += '<ellipse cx="' + r1(refl[0]) + '" cy="' + r1(refl[1]) + '" rx="40" ry="90" fill="url(#ssGlowW)" opacity=".18"/>';
    s += P.poly([[W, C, 3], [W, C, ZB], [W, H, ZB], [W, H, 3]], 'fill="url(#ssHazeR)" opacity=".55"');
    s += P.poly([[-W, C, 3], [-W, C, ZB], [-W, H, ZB], [-W, H, 3]], 'fill="url(#ssHazeL)" opacity=".45"');
    /* blocking stack: pallet + cartons in front of the exit */
    const items = [];
    items.push({ pal: true, x0: -0.25, x1: 1.55, z0: 9.2, z1: 10.4 });
    const tones = ['#b58752', '#a7794a', '#c29766', '#9e7447'];
    let ti = 0;
    [[-0.22, 0.38], [0.4, 0.98], [1.0, 1.52]].forEach(function (cx) {
      [[9.25, 9.8], [9.82, 10.36]].forEach(function (cz) {
        items.push({ x0: cx[0], x1: cx[1], z0: cz[0], z1: cz[1], yb: H - 0.14, yt: H - 0.14 - 0.48, tone: tones[ti++ % 4] });
      });
    });
    [[-0.12, 0.5, 9.3, 9.85], [0.55, 1.15, 9.3, 9.85], [0.15, 0.75, 9.9, 10.35], [0.85, 1.45, 9.9, 10.35]].forEach(function (c) {
      items.push({ x0: c[0], x1: c[1], z0: c[2], z1: c[3], yb: H - 0.62, yt: H - 1.08, tone: tones[ti++ % 4] });
    });
    items.push({ x0: 0.1, x1: 0.6, z0: 9.4, z1: 9.9, yb: H - 1.08, yt: H - 1.46, tone: '#b58752' });
    items.push({ x0: 1.05, x1: 1.75, z0: 8.3, z1: 8.95, yb: H, yt: H - 0.55, tone: '#a7794a' });
    items.push({ x0: 1.2, x1: 1.7, z0: 8.35, z1: 8.85, yb: H - 0.55, yt: H - 0.92, tone: '#c29766' });
    items.push({ x0: -0.65, x1: -0.15, z0: 8.7, z1: 9.15, yb: H, yt: H - 0.42, tone: '#9e7447' });
    items.sort(function (a, b) {
      if (Math.abs(b.z0 - a.z0) > 0.05) return b.z0 - a.z0;
      const ya = a.pal ? H : a.yb, yb = b.pal ? H : b.yb;
      if (ya !== yb) return yb - ya;
      return Math.abs((b.x0 + b.x1) / 2) - Math.abs((a.x0 + a.x1) / 2);
    });
    let bx0 = 1e9, by0 = 1e9, bx1 = -1e9, by1 = -1e9;
    let stack = '<ellipse cx="' + r1(P(0.7, H, 9.4)[0]) + '" cy="' + r1(P(0, H, 9.4)[1]) + '" rx="150" ry="14" fill="url(#ssShadow)"/>';
    items.forEach(function (it) {
      const bb = it.pal ? { x0: it.x0, x1: it.x1, yt: H - 0.14, yb: H, z0: it.z0, z1: it.z1 } : it;
      const bnd = cuboidBounds(P, bb);
      bx0 = Math.min(bx0, bnd.x0); by0 = Math.min(by0, bnd.y0); bx1 = Math.max(bx1, bnd.x1); by1 = Math.max(by1, bnd.y1);
      stack += it.pal ? pallet(P, it.x0, it.x1, it.z0, it.z1, H) : carton(P, it, it.tone);
    });
    s += '<g class="scene-blocked">' + stack + '</g>';
    const pb = P.person(-1.3, 7.0, 1.78);
    s += worker(pb, { vest: 'orange', helmet: 'yellow', walk: true, shirt: '#33475e' });
    layout.corridor = {
      dets: { blocked: { x: bx0 - 6, y: by0 - 6, w: bx1 - bx0 + 12, h: by1 - by0 + 12 }, person: pb },
      zone: [P(-1.7, H, 11.9), P(1.7, H, 11.9), P(1.7, H, 4.9), P(-1.7, H, 4.9)]
    };
    return s;
  }

  function sceneDock() {
    const H = 3.0;
    const P = camera(800, 300, 900, H);
    const ZW = 11;
    const R = rng(21);
    let s = '';
    /* wall */
    s += '<rect width="1600" height="900" fill="url(#ssDockWall)"/>';
    for (let X = -10; X <= 10; X += 1.0) {
      const p = P(X, 0, ZW);
      s += '<line x1="' + r1(p[0]) + '" y1="0" x2="' + r1(p[0]) + '" y2="' + r1(P(0, H - 1.0, ZW)[1]) + '" stroke="#000" stroke-opacity=".12" stroke-width="1.2"/>';
    }
    s += P.rect(-11, -3.2, 11, -2.3, ZW, 'fill="url(#ssClerestory)"');
    for (let X = -10.5; X <= 10.5; X += 1.5) s += P.rect(X, -3.2, X + 0.06, -2.3, ZW, 'fill="#3d4650"');
    s += P.rect(-11, H - 1.0, 11, H, ZW, 'fill="#7c8186"');
    s += P.rect(-11, H - 1.03, 11, H - 0.97, ZW, 'fill="#5d6267"');
    const doors = [-5.6, 0, 5.6];
    doors.forEach(function (dx, i) {
      const x0 = dx - 1.5, x1 = dx + 1.5, top = H - 3.2;
      /* dock shelter / frame */
      s += P.rect(x0 - 0.25, top - 0.25, x1 + 0.25, H, ZW, 'fill="#1d1f22"');
      if (i === 0) {
        /* open door: trailer interior */
        const zt = 24;
        const a = [x0 + 0.15, top + 0.15], b2 = [x1 - 0.15, H];
        s += P.rect(a[0], a[1], b2[0], b2[1], ZW - 0.001, 'fill="#0d0f11"');
        s += P.poly([[a[0], a[1], ZW], [a[0], a[1], zt], [a[0], H, zt], [a[0], H, ZW]], 'fill="#a9adb0"');
        s += P.poly([[b2[0], a[1], ZW], [b2[0], a[1], zt], [b2[0], H, zt], [b2[0], H, ZW]], 'fill="#8d9195"');
        s += P.poly([[a[0], a[1], ZW], [b2[0], a[1], ZW], [b2[0], a[1], zt], [a[0], a[1], zt]], 'fill="#c3c6c8"');
        s += P.poly([[a[0], H, ZW], [b2[0], H, ZW], [b2[0], H, zt], [a[0], H, zt]], 'fill="#5d4c3a"');
        s += P.rect(a[0], a[1], b2[0], H, zt, 'fill="#25282b"');
        s += P.poly([[a[0], a[1], ZW + 2], [a[0], a[1], zt], [b2[0], a[1], zt], [b2[0], a[1], ZW + 2], [b2[0], H, ZW + 2], [b2[0], H, zt], [a[0], H, zt], [a[0], H, ZW + 2]], 'fill="#000" opacity=".25"');
        for (let k = 0; k < 3; k++) {
          const z0 = 14 + k * 2.6;
          s += pallet(P, dx - 1.1, dx - 0.05, z0, z0 + 1.2, H);
          s += cuboid(P, { x0: dx - 1.1, x1: dx - 0.05, yt: H - 1.6, yb: H - 0.14, z0: z0, z1: z0 + 1.2 }, { front: '#b28451', top: '#c89b68', side: '#8f6a40' }, 'stroke="rgba(0,0,0,.3)"');
          s += pallet(P, dx + 0.05, dx + 1.1, z0, z0 + 1.2, H);
          s += cuboid(P, { x0: dx + 0.05, x1: dx + 1.1, yt: H - 1.4, yb: H - 0.14, z0: z0, z1: z0 + 1.2 }, { front: '#d9d4c9', top: '#ebe7de', side: '#b8b3a8' }, 'stroke="rgba(0,0,0,.3)"');
        }
        s += P.rect(a[0], a[1], b2[0], H, ZW + 6, 'fill="#000" opacity=".22"');
        s += P.rect(a[0], H - 3.25, b2[0], H - 3.05, ZW - 0.002, 'fill="#e9ecee"');
        const tl = P(a[0] + 0.2, H - 2.9, ZW);
        s += '<text x="' + r1(tl[0]) + '" y="' + r1(tl[1] + 14) + '" font-family="Arial,Helvetica,sans-serif" font-weight="700" font-size="15" fill="#17406e" letter-spacing="1.5">NILE LOGISTICS · TRL-2214</text>';
      } else if (i === 1) {
        s += P.rect(x0, top, x1, H, ZW - 0.001, 'fill="url(#ssShutter)"');
        s += P.rect(x0, top, x1, H, ZW - 0.001, 'fill="url(#ssSlats)" opacity=".6"');
        for (let k = 0; k < 5; k++) s += P.rect(x0 + 0.25 + k * 0.52, top + 1.35, x0 + 0.62 + k * 0.52, top + 1.55, ZW - 0.002, 'fill="#2b3946"');
        s += P.rect(x0, H - 0.08, x1, H, ZW - 0.002, 'fill="#111"');
      } else {
        s += P.rect(x0, top, x1, H, ZW - 0.001, 'fill="url(#ssDaylight)"');
        s += P.rect(x0, H - 0.9, x1, H, ZW - 0.0015, 'fill="#9aa3a6"');
        s += P.rect(x0 + 0.4, H - 2.4, x1 + 0.2, H - 0.6, ZW + 9, 'fill="#e6e9ec"');
        s += P.rect(x0, top, x1, top + 1.45, ZW - 0.002, 'fill="url(#ssShutter)"');
        s += P.rect(x0, top, x1, top + 1.45, ZW - 0.002, 'fill="url(#ssSlats)" opacity=".6"');
        s += P.rect(x0, top + 1.38, x1, top + 1.48, ZW - 0.003, 'fill="#111"');
        s += P.poly([[x0, H, ZW], [x1, H, ZW], [x1 + 1.2, H, 6.5], [x0 - 0.6, H, 6.5]], 'fill="url(#ssDaySpill)"');
      }
      /* bumpers, guide posts, traffic light, number */
      s += P.rect(x0 - 0.1, H - 0.55, x0 + 0.15, H - 0.1, ZW - 0.01, 'fill="#0e0f10"');
      s += P.rect(x1 - 0.15, H - 0.55, x1 + 0.1, H - 0.1, ZW - 0.01, 'fill="#0e0f10"');
      s += P.rect(x1 + 0.4, H - 2.0, x1 + 0.62, H - 1.45, ZW - 0.01, 'rx="2" fill="#15171a"');
      const tg = P(x1 + 0.51, H - 1.86, ZW), tr = P(x1 + 0.51, H - 1.6, ZW);
      s += '<circle cx="' + r1(tg[0]) + '" cy="' + r1(tg[1]) + '" r="5" fill="' + (i === 0 ? '#ff3b30' : '#3a1210') + '"/><circle cx="' + r1(tr[0]) + '" cy="' + r1(tr[1]) + '" r="5" fill="' + (i === 0 ? '#0f2e17' : '#34d058') + '"/>';
      if (i === 0) s += '<circle cx="' + r1(tg[0]) + '" cy="' + r1(tg[1]) + '" r="18" fill="url(#ssGlowRed)"/>';
      s += P.rect(dx - 0.35, top - 0.95, dx + 0.35, top - 0.4, ZW, 'rx="3" fill="#f4f5f6" stroke="#1d1f22" stroke-width="2"');
      const nt = P(dx, top - 0.52, ZW);
      s += '<text x="' + r1(nt[0]) + '" y="' + r1(nt[1]) + '" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="800" font-size="30" fill="#1b1d20">D' + (i + 1) + '</text>';
    });
    /* floor */
    s += P.poly([[-30, H, ZW], [30, H, ZW], [30, H, 3.2], [-30, H, 3.2]], 'fill="url(#ssDockFloor)"');
    for (let k = 0; k < 18; k++) {
      const p = P(-8 + R() * 16, H, 4.5 + R() * 6);
      s += '<ellipse cx="' + r1(p[0]) + '" cy="' + r1(p[1]) + '" rx="' + r1(20 + R() * 70) + '" ry="' + r1(4 + R() * 9) + '" fill="#000" opacity="' + (0.05 + R() * 0.07).toFixed(2) + '"/>';
    }
    [9, 7.6, 6.2, 5].forEach(function (z) {
      s += '<line x1="0" y1="' + r1(P(0, H, z)[1]) + '" x2="1600" y2="' + r1(P(0, H, z)[1]) + '" stroke="#000" stroke-opacity=".13" stroke-width="1.5"/>';
    });
    doors.forEach(function (dx) {
      s += P.poly([[dx - 1.25, H, ZW], [dx + 1.25, H, ZW], [dx + 1.25, H, ZW - 1.7], [dx - 1.25, H, ZW - 1.7]], 'fill="#5a5f63" stroke="#2c2f32" stroke-width="2"');
      s += P.poly([[dx - 1.25, H, ZW - 1.62], [dx + 1.25, H, ZW - 1.62], [dx + 1.25, H, ZW - 1.75], [dx - 1.25, H, ZW - 1.75]], 'fill="url(#ssHazard)"');
      [[-1.75, -1.5], [1.5, 1.75]].forEach(function (bo) {
        s += cuboid(P, { x0: dx + bo[0], x1: dx + bo[1], yt: H - 1.1, yb: H, z0: ZW - 0.6, z1: ZW - 0.35 }, { front: '#f0c419', top: '#ffd84a', side: '#c79d0c' });
        s += P.rect(dx + bo[0], H - 0.75, dx + bo[1], H - 0.6, ZW - 0.601, 'fill="#1a1a1a"');
        s += P.rect(dx + bo[0], H - 0.4, dx + bo[1], H - 0.25, ZW - 0.601, 'fill="#1a1a1a"');
      });
    });
    /* pedestrian walkway */
    s += P.poly([[-30, H, 8.4], [30, H, 8.4], [30, H, 8.3], [-30, H, 8.3]], 'fill="#e3b724"');
    s += P.poly([[-30, H, 7.25], [30, H, 7.25], [30, H, 7.15], [-30, H, 7.15]], 'fill="#e3b724"');
    for (let X = -2.2; X <= 2.2; X += 0.55) {
      s += P.poly([[X, H, 8.3], [X + 0.3, H, 8.3], [X + 0.3, H, 7.25], [X, H, 7.25]], 'fill="#f1f1ef" opacity=".55"');
    }
    /* lights from above */
    [-6, 0, 6].forEach(function (lx) {
      const p = P(lx, H, 8);
      s += '<ellipse cx="' + r1(p[0]) + '" cy="' + r1(p[1]) + '" rx="260" ry="60" fill="url(#ssGlowW)" opacity=".16"/>';
    });
    /* stored pallets right */
    s += pallet(P, 7.2, 8.4, 8.6, 9.8, H);
    s += carton(P, { x0: 7.25, x1: 8.35, yt: H - 1.05, yb: H - 0.14, z0: 8.65, z1: 9.75 }, '#b58752');
    s += carton(P, { x0: 7.3, x1: 7.95, yt: H - 1.55, yb: H - 1.05, z0: 8.7, z1: 9.3 }, '#a7794a');
    s += pallet(P, -4.3, -3.1, 8.0, 9.2, H);
    s += cuboid(P, { x0: -4.3, x1: -3.1, yt: H - 1.35, yb: H - 0.14, z0: 8.0, z1: 9.2 }, { front: '#d9d4c9', top: '#ebe7de', side: '#b8b3a8' }, 'stroke="rgba(0,0,0,.25)"');
    s += cuboid(P, { x0: -4.3, x1: -3.1, yt: H - 1.35, yb: H - 0.14, z0: 8.0, z1: 9.2 }, { front: 'url(#ssWrap)', top: 'url(#ssWrap)', side: 'url(#ssWrap)' });
    /* person + forklift (forks pointing at the pedestrian) */
    const pb = P.person(-0.4, 7.7, 1.78);
    s += worker(pb, { vest: 'orange', helmet: 'white', walk: true, shirt: '#2f4256' });
    const fz = 6.2;
    const fb = P.box(1.95, H - 2.25, 5.05, H, fz);
    const spot = P(1.0, H, fz - 0.2);
    s += '<ellipse cx="' + r1(spot[0]) + '" cy="' + r1(spot[1]) + '" rx="70" ry="16" fill="url(#ssGlowBlue)"/>';
    s += forklift(fb, { flip: true, load: true });
    layout.dock = {
      dets: { person: pb, vehicle: fb },
      zone: [P(-4.4, H, 10.9), P(4.4, H, 10.9), P(4.4, H, 5.6), P(-4.4, H, 5.6)]
    };
    return s;
  }

  function sceneEntrance() {
    const H = 4.0;
    const P = camera(800, 360, 1000, H);
    const R = rng(11);
    let s = '';
    s += '<rect width="1600" height="900" fill="url(#ssDuskSky)"/>';
    for (let i = 0; i < 26; i++) s += '<circle cx="' + r1(R() * 1600) + '" cy="' + r1(R() * 180) + '" r="' + r1(0.6 + R()) + '" fill="#dfe7ff" opacity="' + (0.25 + R() * 0.4).toFixed(2) + '"/>';
    /* skyline */
    let x = -20;
    while (x < 1620) {
      const bw = 40 + R() * 120, bh = 18 + R() * 70;
      s += '<rect x="' + r1(x) + '" y="' + r1(362 - bh) + '" width="' + r1(bw) + '" height="' + r1(bh + 4) + '" fill="#151d2b"/>';
      for (let k = 0; k < bw * bh / 700; k++) {
        if (R() < 0.45) s += '<rect x="' + r1(x + 4 + R() * (bw - 10)) + '" y="' + r1(362 - bh + 4 + R() * (bh - 10)) + '" width="3" height="2" fill="#ffcf7a" opacity="' + (0.4 + R() * 0.5).toFixed(2) + '"/>';
      }
      if (R() < 0.12) {
        s += '<rect x="' + r1(x + bw * 0.4) + '" y="' + r1(362 - bh - 70) + '" width="9" height="72" fill="#121926"/>';
        s += '<circle cx="' + r1(x + bw * 0.4 + 4.5) + '" cy="' + r1(362 - bh - 72) + '" r="2.5" fill="#ff4b3a" class="ss-blink"/>';
      }
      x += bw + R() * 10;
    }
    s += '<rect x="0" y="342" width="1600" height="30" fill="#c98a5e" opacity=".12"/>';
    /* ground */
    s += '<rect y="360" width="1600" height="540" fill="url(#ssGround)"/>';
    s += P.poly([[-3.6, H, 3], [3.6, H, 3], [3.6, H, 400], [-3.6, H, 400]], 'fill="url(#ssAsphalt)"');
    [[-3.95, -3.6], [3.6, 3.95]].forEach(function (c) {
      s += P.poly([[c[0], H, 3], [c[1], H, 3], [c[1], H, 400], [c[0], H, 400]], 'fill="#8c8f8f"');
    });
    for (let z = 4; z < 200; z += 7) {
      s += P.poly([[-0.07, H, z], [0.07, H, z], [0.07, H, z + 3.2], [-0.07, H, z + 3.2]], 'fill="#e9d36a" opacity=".85"');
    }
    s += P.poly([[-3.6, H, 15.6], [0, H, 15.6], [0, H, 16.0], [-3.6, H, 16.0]], 'fill="#f2f2f0" opacity=".85"');
    for (let k = 0; k < 14; k++) {
      const x0 = -3.6 + k * (7.2 / 14);
      s += P.poly([[x0, H, 11.6], [x0 + 7.2 / 14, H, 11.6], [x0 + 7.2 / 14, H, 12.1], [x0, H, 12.1]], 'fill="' + (k % 2 ? '#1c1c1c' : '#f2c12e') + '"');
    }
    /* perimeter fence */
    const fz = 30;
    const fl = P(-3.9, H - 2.4, fz), fr = P(3.9, H - 2.4, fz), fb = P(0, H, fz);
    s += '<rect x="0" y="' + r1(fl[1]) + '" width="' + r1(fl[0]) + '" height="' + r1(fb[1] - fl[1]) + '" fill="url(#ssPalisade)"/>';
    s += '<rect x="' + r1(fr[0]) + '" y="' + r1(fr[1]) + '" width="' + r1(1600 - fr[0]) + '" height="' + r1(fb[1] - fr[1]) + '" fill="url(#ssPalisade)"/>';
    s += '<rect x="0" y="' + r1(fl[1] + 6) + '" width="' + r1(fl[0]) + '" height="2.5" fill="#56606a"/><rect x="' + r1(fr[0]) + '" y="' + r1(fr[1] + 6) + '" width="' + r1(1600 - fr[0]) + '" height="2.5" fill="#56606a"/>';
    s += '<rect x="0" y="' + r1(fb[1] - 14) + '" width="' + r1(fl[0]) + '" height="2.5" fill="#56606a"/><rect x="' + r1(fr[0]) + '" y="' + r1(fb[1] - 14) + '" width="' + r1(1600 - fr[0]) + '" height="2.5" fill="#56606a"/>';
    s += P.rect(-4.15, H - 2.9, -3.85, H, fz, 'fill="#3b434b"');
    s += P.rect(3.85, H - 2.9, 4.15, H, fz, 'fill="#3b434b"');
    /* far floodlight */
    const p2 = P(8.5, H - 8, 28), p2b = P(8.5, H, 28);
    s += '<line x1="' + r1(p2[0]) + '" y1="' + r1(p2[1]) + '" x2="' + r1(p2b[0]) + '" y2="' + r1(p2b[1]) + '" stroke="#2b3138" stroke-width="4"/>';
    s += '<ellipse cx="' + r1(p2[0] - 8) + '" cy="' + r1(p2[1] + 4) + '" rx="70" ry="44" fill="url(#ssGlowWarm)"/>';
    s += '<polygon points="' + r1(p2[0] - 16) + ',' + r1(p2[1] + 6) + ' ' + r1(p2[0] + 2) + ',' + r1(p2[1] + 6) + ' ' + r1(p2b[0] + 60) + ',' + r1(p2b[1] + 30) + ' ' + r1(p2b[0] - 150) + ',' + r1(p2b[1] + 30) + '" fill="url(#ssConeWarm)" opacity=".7"/>';
    /* car with headlights */
    const cz = 40;
    s += P.rect(-2.55, H - 1.45, -0.75, H - 0.3, cz, 'rx="3" fill="#2d3239"');
    s += P.rect(-2.35, H - 1.42, -0.95, H - 0.98, cz, 'rx="2" fill="#11161c"');
    [-2.3, -1.0].forEach(function (lx) {
      const p = P(lx, H - 0.7, cz);
      s += '<ellipse cx="' + r1(p[0]) + '" cy="' + r1(p[1]) + '" rx="34" ry="16" fill="url(#ssGlowW)" opacity=".95"/><circle cx="' + r1(p[0]) + '" cy="' + r1(p[1]) + '" r="3" fill="#fff"/>';
    });
    s += P.poly([[-2.5, H, cz - 0.5], [-0.8, H, cz - 0.5], [0.2, H, 22], [-3.4, H, 22]], 'fill="url(#ssBeam)" opacity=".35"');
    /* sign board */
    s += P.rect(-6.3, H - 1.4, -6.18, H, 21, 'fill="#3a3f45"');
    s += P.rect(-4.82, H - 1.4, -4.7, H, 21, 'fill="#3a3f45"');
    s += P.rect(-6.5, H - 2.7, -4.5, H - 1.4, 21, 'rx="2" fill="#123f7a" stroke="#d9e2ec" stroke-width="2"');
    const sg = P(-5.5, H - 2.25, 21);
    s += '<text x="' + r1(sg[0]) + '" y="' + r1(sg[1]) + '" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="700" font-size="13" fill="#fff" letter-spacing="1">CAIRO PLANT 2</text>';
    s += '<text x="' + r1(sg[0]) + '" y="' + r1(sg[1] + 18) + '" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-size="9.5" fill="#cfe0f5">GATE 1 · ALL VISITORS</text>';
    s += '<text x="' + r1(sg[0]) + '" y="' + r1(sg[1] + 30) + '" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-size="9.5" fill="#cfe0f5">REPORT TO SECURITY</text>';
    /* guard booth */
    s += '<ellipse cx="' + r1(P(6.3, H, 17)[0]) + '" cy="' + r1(P(0, H, 17)[1]) + '" rx="230" ry="38" fill="url(#ssGlowWarm)" opacity=".45"/>';
    const booth = { x0: 5.0, x1: 7.6, yt: H - 2.9, yb: H, z0: 17, z1: 20.5 };
    s += cuboid(P, booth, { front: '#bdb6a6', top: '#6d6a62', side: '#958e80' });
    s += P.poly([[5.0, H - 2.3, 17.6], [5.0, H - 2.3, 20], [5.0, H - 1.2, 20], [5.0, H - 1.2, 17.6]], 'fill="url(#ssWindowWarm)"');
    s += P.rect(5.3, H - 2.35, 7.3, H - 1.15, 16.99, 'fill="url(#ssWindowWarm)"');
    s += P.rect(6.25, H - 2.35, 6.32, H - 1.15, 16.98, 'fill="#5d5548"');
    s += P.rect(5.6, H - 1.95, 6.0, H - 1.15, 16.985, 'fill="#3b2f25" opacity=".75"');
    s += P.rect(5.3, H - 1.15, 7.3, H - 1.05, 16.98, 'fill="#6e6658"');
    s += cuboid(P, { x0: 4.8, x1: 7.8, yt: H - 3.12, yb: H - 2.9, z0: 16.7, z1: 20.8 }, { front: '#3c3f44', top: '#55595f', side: '#2f3236' });
    const st = P(6.3, H - 2.62, 16.98);
    s += '<text x="' + r1(st[0]) + '" y="' + r1(st[1]) + '" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="700" font-size="12" fill="#1b2b44" letter-spacing="2">SECURITY</text>';
    /* barrier */
    s += cuboid(P, { x0: 3.9, x1: 4.35, yt: H - 1.15, yb: H, z0: 15.8, z1: 16.25 }, { front: '#e7b81c', top: '#f6d153', side: '#b88f0b' });
    const segs = 12;
    for (let k = 0; k < segs; k++) {
      const a = 3.9 - (k + 1) * (7.4 / segs), b = 3.9 - k * (7.4 / segs);
      s += P.rect(a, H - 1.06, b, H - 0.93, 15.95, 'fill="' + (k % 2 ? '#f2f2f2' : '#d42f2a') + '"');
    }
    const bl = P(-3.45, H - 1.0, 15.95);
    s += '<circle cx="' + r1(bl[0]) + '" cy="' + r1(bl[1]) + '" r="4" fill="#ff3b30" class="ss-blink"/><circle cx="' + r1(bl[0]) + '" cy="' + r1(bl[1]) + '" r="16" fill="url(#ssGlowRed)" class="ss-blink"/>';
    /* bollards */
    [14, 15].forEach(function (z) {
      s += cuboid(P, { x0: 4.5, x1: 4.68, yt: H - 0.9, yb: H, z0: z, z1: z + 0.18 }, { front: '#e7b81c', top: '#f6d153', side: '#b88f0b' });
      s += P.rect(4.5, H - 0.7, 4.68, H - 0.6, z - 0.001, 'fill="#e9eef2"');
    });
    /* near floodlight */
    const p1 = P(-5.4, H - 7.5, 12.5), p1b = P(-5.4, H, 12.5);
    s += '<polygon points="' + r1(p1[0] + 40) + ',' + r1(p1[1] + 16) + ' ' + r1(p1[0] + 80) + ',' + r1(p1[1] + 16) + ' ' + r1(p1b[0] + 470) + ',' + r1(p1b[1] + 60) + ' ' + r1(p1b[0] + 30) + ',' + r1(p1b[1] + 60) + '" fill="url(#ssConeWarm)" opacity=".55"/>';
    s += '<ellipse cx="' + r1(p1b[0] + 260) + '" cy="' + r1(p1b[1] + 50) + '" rx="320" ry="70" fill="url(#ssGlowWarm)" opacity=".42"/>';
    s += '<line x1="' + r1(p1[0]) + '" y1="' + r1(p1[1]) + '" x2="' + r1(p1b[0]) + '" y2="' + r1(p1b[1]) + '" stroke="#2b3138" stroke-width="8"/>';
    s += '<line x1="' + r1(p1[0]) + '" y1="' + r1(p1[1] + 8) + '" x2="' + r1(p1[0] + 60) + '" y2="' + r1(p1[1] + 8) + '" stroke="#2b3138" stroke-width="5"/>';
    s += '<rect x="' + r1(p1[0] + 38) + '" y="' + r1(p1[1] + 4) + '" width="46" height="14" rx="3" fill="#30363d"/><rect x="' + r1(p1[0] + 41) + '" y="' + r1(p1[1] + 14) + '" width="40" height="4" fill="#fff4d6"/>';
    s += '<ellipse cx="' + r1(p1[0] + 61) + '" cy="' + r1(p1[1] + 18) + '" rx="80" ry="40" fill="url(#ssGlowWarm)"/>';
    /* people */
    const visitor = P.person(-2.2, 10.2, 1.76);
    const guard = P.person(2.9, 8.6, 1.8);
    s += worker(visitor, { shirt: '#25282e', pants: '#1c2230', hood: true, walk: true, skin: 'url(#ssSkin2)' });
    s += worker(guard, { vest: 'lime', shirt: '#1f2a3a', pants: '#1a2130', helmet: null, hair: '#1a1410' });
    layout.entrance = {
      dets: { guard: guard, visitor: visitor },
      zone: [P(-3.6, H, 24), P(5.2, H, 24), P(5.2, H, 9.2), P(-3.6, H, 9.2)]
    };
    return s;
  }

  function sceneChemical() {
    const H = 3.0;
    const P = camera(800, 340, 900, H);
    const ZB = 12, W = 6, C = -2.0;
    const R = rng(33);
    let s = '';
    s += '<rect width="1600" height="900" fill="#3a3d3b"/>';
    s += P.poly([[-W, C, 0.8], [W, C, 0.8], [W, C, ZB], [-W, C, ZB]], 'fill="url(#ssCorCeil)"');
    s += P.poly([[-W, C, 0.8], [-W, C, ZB], [-W, H, ZB], [-W, H, 0.8]], 'fill="url(#ssChemWallL)"');
    s += P.poly([[W, C, 0.8], [W, C, ZB], [W, H, ZB], [W, H, 0.8]], 'fill="url(#ssChemWallR)"');
    s += P.rect(-W, C, W, H, ZB, 'fill="#8e918b"');
    s += P.rect(-W, C, W, H, ZB, 'fill="url(#ssBlock)" opacity=".55"');
    s += P.poly([[-W, H, 0.8], [W, H, 0.8], [W, H, ZB], [-W, H, ZB]], 'fill="url(#ssChemFloor)"');
    /* bund / containment line */
    s += P.poly([[-5.4, H, 5.0], [5.4, H, 5.0], [5.4, H, 11.9], [-5.4, H, 11.9]], 'fill="none" stroke="#e1b324" stroke-width="5" stroke-linejoin="round"');
    /* sprinkler + cable tray */
    [[-1.2, '#c0392b'], [2.6, '#9aa3a8']].forEach(function (p) {
      s += P.poly([[p[0] - 0.05, C + 0.25, 0.8], [p[0] + 0.05, C + 0.25, 0.8], [p[0] + 0.05, C + 0.25, ZB], [p[0] - 0.05, C + 0.25, ZB]], 'fill="' + p[1] + '"');
    });
    [3, 6, 9].forEach(function (z) {
      s += P.poly([[-0.9, C, z], [0.9, C, z], [0.9, C, z + 0.35], [-0.9, C, z + 0.35]], 'fill="#fbfdff"');
      const g = P(0, C, z);
      s += '<ellipse cx="' + r1(g[0]) + '" cy="' + r1(g[1] + 8) + '" rx="' + r1(2600 / z) + '" ry="' + r1(600 / z) + '" fill="url(#ssGlowW)" opacity=".4"/>';
    });
    /* back-wall signs */
    s += P.rect(-2.1, H - 2.75, 0.5, H - 2.05, ZB - 0.01, 'rx="2" fill="#f6f6f2" stroke="#c62828" stroke-width="3"');
    const t1 = P(-0.8, H - 2.47, ZB);
    s += '<text x="' + r1(t1[0]) + '" y="' + r1(t1[1]) + '" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="800" font-size="13" fill="#b71c1c" letter-spacing="1">FLAMMABLE LIQUIDS</text>';
    s += '<text x="' + r1(t1[0]) + '" y="' + r1(t1[1] + 16) + '" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="700" font-size="10" fill="#222">NO NAKED FLAMES · NO SMOKING</text>';
    [-1.6, -0.8, 0.0].forEach(function (gx) {
      const c = P(gx, H - 1.65, ZB);
      const r = 900 * 0.26 / ZB;
      s += '<rect x="' + r1(c[0] - r) + '" y="' + r1(c[1] - r) + '" width="' + r1(r * 2) + '" height="' + r1(r * 2) + '" transform="rotate(45 ' + r1(c[0]) + ' ' + r1(c[1]) + ')" fill="#fff" stroke="#d32f2f" stroke-width="3"/>';
      s += '<path d="M' + r1(c[0] - 6) + ' ' + r1(c[1] + 8) + ' Q ' + r1(c[0] - 9) + ' ' + r1(c[1] - 2) + ' ' + r1(c[0] - 1) + ' ' + r1(c[1] - 11) + ' Q ' + r1(c[0] + 1) + ' ' + r1(c[1] - 2) + ' ' + r1(c[0] + 6) + ' ' + r1(c[1] - 3) + ' Q ' + r1(c[0] + 9) + ' ' + r1(c[1] + 4) + ' ' + r1(c[0] + 6) + ' ' + r1(c[1] + 8) + ' Z" fill="#1b1b1b"/>';
    });
    /* electrical panel + cable tray (fire origin) */
    s += P.rect(2.3, H - 2.7, 4.3, H - 0.35, ZB - 0.02, 'rx="2" fill="#b8bdbf" stroke="#5f6669" stroke-width="2"');
    s += P.rect(3.28, H - 2.65, 3.32, H - 0.4, ZB - 0.03, 'fill="#6b7275"');
    s += P.rect(2.45, H - 2.5, 2.8, H - 2.2, ZB - 0.03, 'fill="#ffd400"');
    s += P.rect(2.3, H - 3.6, 4.3, H - 3.45, ZB - 0.02, 'fill="#6b7275"');
    s += P.rect(3.0, H - 3.45, 3.12, H - 2.7, ZB - 0.02, 'fill="#3a3f42"');
    s += P.rect(3.4, H - 3.45, 3.5, H - 2.7, ZB - 0.02, 'fill="#3a3f42"');
    /* drums on spill pallets along back wall */
    function drum(cx, z, color) {
      const r = 0.29, top = H - 0.3 - 0.88;
      const a = P(cx - r, top, z), b = P(cx + r, H - 0.3, z);
      const rx = (b[0] - a[0]) / 2, ry = Math.max(3, rx * 0.28);
      let d = '<rect x="' + r1(a[0]) + '" y="' + r1(a[1]) + '" width="' + r1(rx * 2) + '" height="' + r1(b[1] - a[1]) + '" fill="url(#' + color + ')"/>';
      [0.33, 0.66].forEach(function (f) { d += '<rect x="' + r1(a[0]) + '" y="' + r1(a[1] + (b[1] - a[1]) * f) + '" width="' + r1(rx * 2) + '" height="2" fill="#000" opacity=".3"/>'; });
      d += '<rect x="' + r1(a[0] + rx * 0.5) + '" y="' + r1(a[1] + (b[1] - a[1]) * 0.4) + '" width="' + r1(rx) + '" height="' + r1((b[1] - a[1]) * 0.2) + '" fill="#f2f2ee" opacity=".9"/>';
      d += '<ellipse cx="' + r1(a[0] + rx) + '" cy="' + r1(a[1]) + '" rx="' + r1(rx) + '" ry="' + r1(ry) + '" fill="' + ({ ssDrumBlue: '#3b77c4', ssDrumRed: '#c4473c', ssDrumBlack: '#4a4d50' }[color]) + '"/>';
      return d;
    }
    s += cuboid(P, { x0: -5.6, x1: -1.6, yt: H - 0.3, yb: H, z0: 11.0, z1: 11.9 }, { front: '#e3b321', top: '#f3c93c', side: '#b58c10' });
    ['ssDrumBlue', 'ssDrumBlue', 'ssDrumRed', 'ssDrumBlack', 'ssDrumBlue', 'ssDrumRed'].forEach(function (c, i) {
      s += drum(-5.25 + i * 0.66, 11.3, c);
    });
    /* left wall racking with drums */
    const XL = -W + 0.02;
    [[H - 0.3, 0], [H - 1.75, 1]].forEach(function (lv) {
      s += P.poly([[XL, lv[0], 2.0], [XL, lv[0], 10.8], [XL, lv[0] + 0.12, 10.8], [XL, lv[0] + 0.12, 2.0]], 'fill="#e0611c"');
      for (let z = 2.3; z < 10.4; z += 0.75) {
        if (R() < 0.12) continue;
        const col = ['#2f6db3', '#2f6db3', '#b5382f', '#3d4044'][Math.floor(R() * 4)];
        const fogc = mix(col, '#3a3d3b', Math.min(0.5, z / 22));
        s += P.poly([[XL, lv[0] - 0.9, z], [XL, lv[0] - 0.9, z + 0.6], [XL, lv[0], z + 0.6], [XL, lv[0], z]], 'fill="' + fogc + '"');
        s += P.poly([[XL, lv[0] - 0.9, z], [XL, lv[0] - 0.9, z + 0.2], [XL, lv[0], z + 0.2], [XL, lv[0], z]], 'fill="#fff" opacity=".1"');
        s += P.poly([[XL, lv[0] - 0.6, z], [XL, lv[0] - 0.6, z + 0.6], [XL, lv[0] - 0.57, z + 0.6], [XL, lv[0] - 0.57, z]], 'fill="#000" opacity=".3"');
      }
    });
    for (let z = 2.0; z <= 10.8; z += 2.2) s += P.poly([[XL, C + 1.6, z], [XL, C + 1.6, z + 0.1], [XL, H, z + 0.1], [XL, H, z]], 'fill="#1d5596"');
    s += P.poly([[XL, C, 3], [XL, C, ZB], [XL, H, ZB], [XL, H, 3]], 'fill="url(#ssHazeL)" opacity=".5"');
    /* right wall: first-aid + eye-wash sign */
    s += P.poly([[W - 0.02, H - 2.0, 8.5], [W - 0.02, H - 2.0, 9.3], [W - 0.02, H - 1.5, 9.3], [W - 0.02, H - 1.5, 8.5]], 'fill="#16a34a"');
    s += P.poly([[W - 0.02, H - 1.9, 8.8], [W - 0.02, H - 1.9, 9.0], [W - 0.02, H - 1.6, 9.0], [W - 0.02, H - 1.6, 8.8]], 'fill="#fff"');
    /* fire at the panel */
    const fireBase = P(3.3, H - 0.25, ZB - 0.4);
    s += '<ellipse cx="' + r1(fireBase[0]) + '" cy="' + r1(P(0, H, 9.5)[1]) + '" rx="420" ry="90" fill="url(#ssGlowFire)" opacity=".55"/>';
    s += carton(P, { x0: 2.4, x1: 3.2, yt: H - 0.6, yb: H, z0: 11.0, z1: 11.6 }, '#7d5a36');
    s += carton(P, { x0: 3.3, x1: 4.2, yt: H - 0.5, yb: H, z0: 10.9, z1: 11.5 }, '#6c4c2c');
    s += fire(fireBase[0], fireBase[1], 190, 250, 7);
    /* smoke: rising column + layer under ceiling */
    let smoke = '';
    for (let i = 0; i < 9; i++) {
      const t = i / 8;
      smoke += '<ellipse class="ss-smoke s' + (i % 3) + '" cx="' + r1(fireBase[0] - 20 + Math.sin(i * 1.7) * 30 - t * 60) + '" cy="' + r1(fireBase[1] - 230 - t * 120) + '" rx="' + r1(70 + t * 90) + '" ry="' + r1(50 + t * 50) + '" fill="url(#ssSmoke)"/>';
    }
    smoke += P.poly([[-W, C, 4], [W, C, 4], [W, C + 1.0, ZB], [-W, C + 1.0, ZB]], 'fill="url(#ssSmokeLayer)" opacity=".8"');
    s += '<g class="scene-smoke">' + smoke + '</g>';
    /* IBC tote (front left) */
    const ibc = { x0: -4.7, x1: -3.5, yt: H - 1.2, yb: H - 0.12, z0: 6.0, z1: 7.2 };
    s += '<ellipse cx="' + r1(P(-4.1, H, 6.6)[0]) + '" cy="' + r1(P(0, H, 6.6)[1]) + '" rx="120" ry="16" fill="url(#ssShadow)"/>';
    s += cuboid(P, { x0: -4.75, x1: -3.45, yt: H - 0.12, yb: H, z0: 5.95, z1: 7.25 }, { front: '#3a3f44', top: '#4b5157', side: '#2b2f33' });
    s += cuboid(P, ibc, { front: '#dcdfd8', top: '#eceee9', side: '#bfc3bb' });
    s += P.poly([[-4.7, H - 0.62, 6.0], [-3.5, H - 0.62, 6.0], [-3.5, H - 0.12, 6.0], [-4.7, H - 0.12, 6.0]], 'fill="#c8a640" opacity=".35"');
    for (let k = 0; k <= 4; k++) {
      const gx = -4.7 + k * 0.3;
      s += '<line x1="' + r1(P(gx, 0, 5.98)[0]) + '" y1="' + r1(P(0, H - 1.22, 5.98)[1]) + '" x2="' + r1(P(gx, 0, 5.98)[0]) + '" y2="' + r1(P(0, H - 0.12, 5.98)[1]) + '" stroke="#5b6166" stroke-width="2.5"/>';
    }
    for (let k = 0; k <= 3; k++) {
      const gy = H - 1.22 + k * 0.36;
      s += '<line x1="' + r1(P(-4.7, 0, 5.98)[0]) + '" y1="' + r1(P(0, gy, 5.98)[1]) + '" x2="' + r1(P(-3.5, 0, 5.98)[0]) + '" y2="' + r1(P(0, gy, 5.98)[1]) + '" stroke="#5b6166" stroke-width="2.5"/>';
    }
    /* flammables cabinet (front right) */
    const cab = { x0: 4.4, x1: 5.7, yt: H - 1.7, yb: H, z0: 6.8, z1: 7.6 };
    s += cuboid(P, cab, { front: 'url(#ssCabinet)', top: '#f5d24a', side: '#b8890a' });
    s += P.rect(5.04, H - 1.6, 5.06, H - 0.1, 6.79, 'fill="#7a5a05"');
    s += P.rect(4.6, H - 1.35, 4.95, H - 1.05, 6.79, 'fill="#d32f2f"');
    const ct = P(5.05, H - 1.45, 6.79);
    s += '<text x="' + r1(ct[0]) + '" y="' + r1(ct[1]) + '" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="800" font-size="13" fill="#b71c1c">FLAMMABLE</text>';
    /* fire tint over everything */
    s += '<rect width="1600" height="900" fill="#ff7a1a" opacity=".05"/>';
    const pb = P.person(-0.9, 7.6, 1.78);
    s += worker(pb, { vest: 'orange', helmet: 'white', walk: true, shirt: '#344a62', back: false });
    layout.chemical = {
      dets: { person: pb, fire: { x: fireBase[0] - 120, y: fireBase[1] - 270, w: 240, h: 285 } },
      zone: [P(-5.4, H, 11.9), P(5.4, H, 11.9), P(5.4, H, 5.0), P(-5.4, H, 5.0)]
    };
    return s;
  }

  const builders = {
    entrance: sceneEntrance,
    dock: sceneDock,
    warehouse: sceneWarehouse,
    corridor: sceneCorridor,
    chemical: sceneChemical
  };
  const cache = {};
  const backgrounds = {};
  Object.keys(builders).forEach(function (key) {
    backgrounds[key] = function () {
      if (!cache[key]) cache[key] = builders[key]();
      return cache[key];
    };
  });

  /* ---------------------------------------------------------- shared defs */
  const DEFS = '' +
    '<filter id="ssBlur2" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.2"/></filter>' +
    '<radialGradient id="ssShadow"><stop offset="0" stop-color="#000" stop-opacity=".55"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>' +
    '<linearGradient id="ssShadeR" x1="0" x2="1"><stop offset=".45" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".38"/></linearGradient>' +
    '<radialGradient id="ssSkin" cx=".38" cy=".35" r=".75"><stop offset="0" stop-color="#d9a27c"/><stop offset="1" stop-color="#8f5d40"/></radialGradient>' +
    '<radialGradient id="ssSkin2" cx=".38" cy=".35" r=".75"><stop offset="0" stop-color="#a8755a"/><stop offset="1" stop-color="#5b3a28"/></radialGradient>' +
    '<radialGradient id="ssHelmW" cx=".35" cy=".25" r=".9"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#b9c0c6"/></radialGradient>' +
    '<radialGradient id="ssHelmY" cx=".35" cy=".25" r=".9"><stop offset="0" stop-color="#ffe680"/><stop offset="1" stop-color="#d49b00"/></radialGradient>' +
    '<radialGradient id="ssHelmB" cx=".35" cy=".25" r=".9"><stop offset="0" stop-color="#6aa5ff"/><stop offset="1" stop-color="#1d4f9c"/></radialGradient>' +
    '<linearGradient id="ssVestO" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff9a33"/><stop offset="1" stop-color="#df5f0b"/></linearGradient>' +
    '<linearGradient id="ssVestL" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e2fb52"/><stop offset="1" stop-color="#a5bf1d"/></linearGradient>' +
    '<linearGradient id="ssRefl" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#aeb7bf"/><stop offset=".5" stop-color="#f8fbfd"/><stop offset="1" stop-color="#9ea8b1"/></linearGradient>' +
    '<linearGradient id="ssFork" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffcf33"/><stop offset="1" stop-color="#cf9200"/></linearGradient>' +
    '<linearGradient id="ssCard" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c79a62"/><stop offset="1" stop-color="#9c7144"/></linearGradient>' +
    '<linearGradient id="ssWrap" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset=".35" stop-color="#fff" stop-opacity=".05"/><stop offset=".55" stop-color="#fff" stop-opacity=".2"/><stop offset="1" stop-color="#fff" stop-opacity=".04"/></linearGradient>' +
    '<radialGradient id="ssGlowW"><stop offset="0" stop-color="#fffdf4" stop-opacity=".9"/><stop offset=".35" stop-color="#fff6e0" stop-opacity=".3"/><stop offset="1" stop-color="#fff6e0" stop-opacity="0"/></radialGradient>' +
    '<radialGradient id="ssGlowWarm"><stop offset="0" stop-color="#ffdca0" stop-opacity=".95"/><stop offset=".4" stop-color="#ffc06b" stop-opacity=".3"/><stop offset="1" stop-color="#ffb055" stop-opacity="0"/></radialGradient>' +
    '<radialGradient id="ssGlowAmber"><stop offset="0" stop-color="#ffb02e" stop-opacity=".9"/><stop offset="1" stop-color="#ff8a00" stop-opacity="0"/></radialGradient>' +
    '<radialGradient id="ssGlowRed"><stop offset="0" stop-color="#ff4b3a" stop-opacity=".8"/><stop offset="1" stop-color="#ff2a1a" stop-opacity="0"/></radialGradient>' +
    '<radialGradient id="ssGlowGreen"><stop offset="0" stop-color="#4dff9a" stop-opacity=".55"/><stop offset="1" stop-color="#1fd16f" stop-opacity="0"/></radialGradient>' +
    '<radialGradient id="ssGlowBlue"><stop offset="0" stop-color="#5aa9ff" stop-opacity=".95"/><stop offset=".5" stop-color="#2f7dff" stop-opacity=".45"/><stop offset="1" stop-color="#2f7dff" stop-opacity="0"/></radialGradient>' +
    '<radialGradient id="ssGlowFire"><stop offset="0" stop-color="#ffb347" stop-opacity=".75"/><stop offset=".45" stop-color="#ff7a1a" stop-opacity=".28"/><stop offset="1" stop-color="#ff5a00" stop-opacity="0"/></radialGradient>' +
    '<radialGradient id="ssFlame" cx=".5" cy=".95" r=".95"><stop offset="0" stop-color="#ffe9a3"/><stop offset=".35" stop-color="#ffb02e"/><stop offset=".7" stop-color="#f05a17" stop-opacity=".95"/><stop offset="1" stop-color="#b3240c" stop-opacity=".2"/></radialGradient>' +
    '<radialGradient id="ssFlameMid" cx=".5" cy=".95" r=".9"><stop offset="0" stop-color="#fffbe6"/><stop offset=".45" stop-color="#ffd54a"/><stop offset="1" stop-color="#ff9a1f" stop-opacity=".3"/></radialGradient>' +
    '<radialGradient id="ssFlameCore" cx=".5" cy=".95" r=".9"><stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="#fff4c2"/><stop offset="1" stop-color="#ffe082" stop-opacity=".2"/></radialGradient>' +
    '<radialGradient id="ssSmoke"><stop offset="0" stop-color="#3f4144" stop-opacity=".7"/><stop offset=".6" stop-color="#4a4c50" stop-opacity=".35"/><stop offset="1" stop-color="#55585c" stop-opacity="0"/></radialGradient>' +
    '<linearGradient id="ssSmokeLayer" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2c2e31" stop-opacity=".85"/><stop offset="1" stop-color="#44474b" stop-opacity="0"/></linearGradient>' +
    '<radialGradient id="ssOil" cx=".45" cy=".4" r=".7"><stop offset="0" stop-color="#3a4448"/><stop offset=".7" stop-color="#20282c"/><stop offset="1" stop-color="#2f3a3f"/></radialGradient>' +
    '<linearGradient id="ssHazeL" x1="0" x2="1"><stop offset="0" stop-color="#2c3136" stop-opacity="0"/><stop offset="1" stop-color="#2c3136" stop-opacity=".78"/></linearGradient>' +
    '<linearGradient id="ssHazeR" x1="1" x2="0"><stop offset="0" stop-color="#2c3136" stop-opacity="0"/><stop offset="1" stop-color="#2c3136" stop-opacity=".78"/></linearGradient>' +
    '<linearGradient id="ssWhCeil" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#15171a"/><stop offset=".36" stop-color="#3c4147"/><stop offset="1" stop-color="#2a2e33"/></linearGradient>' +
    '<linearGradient id="ssWhFloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8e9294"/><stop offset=".3" stop-color="#717679"/><stop offset="1" stop-color="#4d5256"/></linearGradient>' +
    '<linearGradient id="ssCorCeil" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5e6361"/><stop offset="1" stop-color="#9da19d"/></linearGradient>' +
    '<linearGradient id="ssCorFloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#93a097"/><stop offset=".45" stop-color="#76847b"/><stop offset="1" stop-color="#55615a"/></linearGradient>' +
    '<linearGradient id="ssDoor" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8f9ba2"/><stop offset="1" stop-color="#76838b"/></linearGradient>' +
    '<linearGradient id="ssDockWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6e767d"/><stop offset=".55" stop-color="#9fa7ad"/><stop offset="1" stop-color="#8c9399"/></linearGradient>' +
    '<linearGradient id="ssDockFloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#85898b"/><stop offset="1" stop-color="#4f5356"/></linearGradient>' +
    '<linearGradient id="ssClerestory" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfe2f2"/><stop offset="1" stop-color="#93aec4"/></linearGradient>' +
    '<linearGradient id="ssShutter" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a3adb5"/><stop offset="1" stop-color="#7b8790"/></linearGradient>' +
    '<linearGradient id="ssDaylight" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eef4fa"/><stop offset="1" stop-color="#c4d0d9"/></linearGradient>' +
    '<linearGradient id="ssDaySpill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f5f9ff" stop-opacity=".45"/><stop offset="1" stop-color="#f5f9ff" stop-opacity="0"/></linearGradient>' +
    '<linearGradient id="ssDuskSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1324"/><stop offset=".22" stop-color="#18264a"/><stop offset=".34" stop-color="#3d4363"/><stop offset=".4" stop-color="#b57250"/><stop offset=".42" stop-color="#2a2a30"/></linearGradient>' +
    '<linearGradient id="ssGround" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2e3232"/><stop offset="1" stop-color="#1b1e1f"/></linearGradient>' +
    '<linearGradient id="ssAsphalt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#55575b"/><stop offset=".25" stop-color="#3a3d41"/><stop offset="1" stop-color="#2b2d31"/></linearGradient>' +
    '<linearGradient id="ssConeWarm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd9a0" stop-opacity=".45"/><stop offset="1" stop-color="#ffd9a0" stop-opacity="0"/></linearGradient>' +
    '<linearGradient id="ssBeam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff8e6" stop-opacity=".9"/><stop offset="1" stop-color="#fff8e6" stop-opacity="0"/></linearGradient>' +
    '<linearGradient id="ssWindowWarm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe5ae"/><stop offset="1" stop-color="#e6a25a"/></linearGradient>' +
    '<linearGradient id="ssChemWallL" x1="0" x2="1"><stop offset="0" stop-color="#a3a69f"/><stop offset="1" stop-color="#7f827c"/></linearGradient>' +
    '<linearGradient id="ssChemWallR" x1="1" x2="0"><stop offset="0" stop-color="#959891"/><stop offset="1" stop-color="#7a7d77"/></linearGradient>' +
    '<linearGradient id="ssChemFloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7e847d"/><stop offset="1" stop-color="#4d534e"/></linearGradient>' +
    '<linearGradient id="ssDrumBlue" x1="0" x2="1"><stop offset="0" stop-color="#123c72"/><stop offset=".35" stop-color="#3576c8"/><stop offset="1" stop-color="#11386a"/></linearGradient>' +
    '<linearGradient id="ssDrumRed" x1="0" x2="1"><stop offset="0" stop-color="#7a1b16"/><stop offset=".35" stop-color="#c8443a"/><stop offset="1" stop-color="#701a14"/></linearGradient>' +
    '<linearGradient id="ssDrumBlack" x1="0" x2="1"><stop offset="0" stop-color="#1a1b1d"/><stop offset=".35" stop-color="#4b4e52"/><stop offset="1" stop-color="#18191b"/></linearGradient>' +
    '<linearGradient id="ssCabinet" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6c623"/><stop offset="1" stop-color="#d39e06"/></linearGradient>' +
    '<pattern id="ssHazard" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="16" height="16" fill="#f0c419"/><rect width="8" height="16" fill="#1a1a1a"/></pattern>' +
    '<pattern id="ssPalisade" width="7" height="100" patternUnits="userSpaceOnUse"><rect x="1" width="3.2" height="100" fill="#5d6771"/><rect x="1" width="1" height="100" fill="#7d8791"/></pattern>' +
    '<pattern id="ssSlats" width="20" height="9" patternUnits="userSpaceOnUse"><rect y="7.5" width="20" height="1.5" fill="#46515a"/></pattern>' +
    '<pattern id="ssBlock" width="44" height="22" patternUnits="userSpaceOnUse"><rect width="44" height="1.2" fill="#5e615c"/><rect y="11" width="44" height="1.2" fill="#5e615c"/><rect x="0" width="1.2" height="11" fill="#5e615c"/><rect x="22" y="11" width="1.2" height="11" fill="#5e615c"/></pattern>';

  function ensureDefs() {
    if (typeof document === 'undefined' || !document.body) return;
    if (document.getElementById('ss-scene-defs')) return;
    const holder = document.createElement('div');
    holder.innerHTML = '<svg id="ss-scene-defs" width="0" height="0" aria-hidden="true" focusable="false" style="position:absolute;width:0;height:0;overflow:hidden"><defs>' + DEFS + '</defs></svg>';
    document.body.insertBefore(holder.firstChild, document.body.firstChild);
  }
  ensureDefs();

  /* -------------------------------------------------------------- overlays */
  function offlineSvg(camera) {
    return '<svg class="scene-svg offline-svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" role="img" aria-label="' + camera.id + ' offline">' +
      '<rect width="1600" height="900" fill="#0b0d10"/>' +
      '<g opacity=".9"><rect x="0" y="0" width="229" height="620" fill="#3a3d40"/><rect x="229" y="0" width="229" height="620" fill="#4a4636"/><rect x="458" y="0" width="229" height="620" fill="#2e4446"/><rect x="687" y="0" width="229" height="620" fill="#2f4130"/><rect x="916" y="0" width="229" height="620" fill="#41303f"/><rect x="1145" y="0" width="229" height="620" fill="#40302d"/><rect x="1374" y="0" width="226" height="620" fill="#252d44"/></g>' +
      '<g opacity=".9"><rect y="620" width="1600" height="60" fill="#14171b"/><rect y="680" width="400" height="220" fill="#1c2633"/><rect x="400" y="680" width="400" height="220" fill="#e9ecef" opacity=".25"/><rect x="800" y="680" width="800" height="220" fill="#101317"/></g>' +
      '<rect width="1600" height="900" fill="#05070a" opacity=".62"/>' +
      '<g transform="translate(800 382)"><circle r="62" fill="#0b0e12" stroke="#c94a4a" stroke-width="5"/><path d="M-26 -14 h36 a8 8 0 0 1 8 8 v4 l18 -10 v24 l-18 -10 v4 a8 8 0 0 1 -8 8 h-36 a8 8 0 0 1 -8 -8 v-12 a8 8 0 0 1 8 -8 z" fill="none" stroke="#e7eaee" stroke-width="5" stroke-linejoin="round"/><line x1="-36" y1="-36" x2="36" y2="36" stroke="#c94a4a" stroke-width="6" stroke-linecap="round"/></g>' +
      '<text x="800" y="500" text-anchor="middle" fill="#e9edf1" font-size="44" font-weight="700" letter-spacing="10" font-family="Arial,Helvetica,sans-serif">NO SIGNAL</text>' +
      '<text x="800" y="548" text-anchor="middle" fill="#9aa5b1" font-size="22" font-family="ui-monospace,Consolas,monospace">' + camera.id + ' · ' + camera.name + '</text>' +
      '<text x="800" y="584" text-anchor="middle" fill="#6f7b88" font-size="18" font-family="ui-monospace,Consolas,monospace">last frame ' + camera.lastFrame + ' · auto-reconnect enabled</text>' +
      '</svg>';
  }

  function zoneLabel(x, y, name, color) {
    const labelWidth = name.length * 10.5 + 34;
    return '<g transform="translate(' + (x + 14) + ',' + (y + 34) + ')">' +
      '<rect x="0" y="-23" width="' + labelWidth + '" height="30" rx="6" fill="#0b0f14" opacity=".78"/>' +
      '<rect x="0" y="-23" width="5" height="30" rx="2" fill="' + color + '"/>' +
      '<text x="14" y="-2" class="zone-label" fill="#f3f6f9">' + name + '</text>' +
      '</g>';
  }

  function zoneOverlay(camera) {
    const zones = SS.data.zones.filter(function (z) {
      return z.cameraIds.indexOf(camera.id) !== -1;
    });
    return zones.map(function (zone) {
      const points = zone.polygon.map(function (p) { return p.join(','); }).join(' ');
      return '<g class="zone-layer">' +
        '<polygon points="' + points + '" class="zone-poly" style="stroke:' + zone.color + ';fill:' + zone.color + '"/>' +
        zoneLabel(zone.polygon[0][0], zone.polygon[0][1], zone.name, zone.color) +
        '</g>';
    }).join('');
  }

  function zoneOverlayCustom(zone, editing) {
    const points = zone.polygon.map(function (p) { return p.join(','); }).join(' ');
    let vertices = '';
    if (editing) {
      vertices = zone.polygon.map(function (p, i) {
        return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="12" class="zone-vertex" data-index="' + i + '"/>';
      }).join('');
    }
    return '<g class="zone-layer zone-override">' +
      '<polygon points="' + points + '" class="zone-poly' + (editing ? ' is-editing' : '') + '" style="stroke:' + zone.color + ';fill:' + zone.color + '"/>' +
      zoneLabel(zone.polygon[0][0], zone.polygon[0][1], zone.name, zone.color) +
      vertices +
      '</g>';
  }

  function detectionColor(det) {
    if (det.type === 'fire') return '#ff4d4f';
    if (det.type === 'vehicle') return '#38bdf8';
    if (det.type === 'spill') return '#38bdf8';
    if (det.type === 'blocked') return '#fbbf24';
    return '#5b8cff';
  }

  function corners(x, y, w, h) {
    const l = Math.max(10, Math.min(w, h) * 0.2);
    return 'M' + x + ' ' + (y + l) + ' V' + y + ' H' + (x + l) +
      ' M' + (x + w - l) + ' ' + y + ' H' + (x + w) + ' V' + (y + l) +
      ' M' + (x + w) + ' ' + (y + h - l) + ' V' + (y + h) + ' H' + (x + w - l) +
      ' M' + (x + l) + ' ' + (y + h) + ' H' + x + ' V' + (y + h - l);
  }

  function detectionOverlay(camera, opts) {
    return (camera.detections || []).map(function (det) {
      const color = detectionColor(det);
      const pct = Math.round(det.conf * 100) + '%';
      const labelW = det.label.length * 10.2 + pct.length * 9.6 + 34;
      const focus = opts.highlight && (opts.highlight === det.type ||
        (opts.highlight === 'intrusion' && det.type === 'person') ||
        (opts.highlight === 'blocked_exit' && det.type === 'blocked') ||
        (opts.highlight === 'clutter' && det.type === 'blocked'));
      const critical = det.type === 'fire';
      let shape;
      if (det.shape === 'ellipse') {
        shape = '<ellipse cx="' + (det.x + det.w / 2) + '" cy="' + (det.y + det.h / 2) + '" rx="' + (det.w / 2) + '" ry="' + (det.h / 2) + '" class="det-box"/>';
      } else {
        shape = '<rect x="' + det.x + '" y="' + det.y + '" width="' + det.w + '" height="' + det.h + '" rx="3" class="det-box"/>' +
          '<path d="' + corners(det.x, det.y, det.w, det.h) + '" class="det-corners"/>';
      }
      let focusRing = '';
      if (focus) {
        focusRing = '<rect x="' + (det.x - 10) + '" y="' + (det.y - 10) + '" width="' + (det.w + 20) + '" height="' + (det.h + 20) + '" rx="6" class="focus-ring"/>';
      }
      let redact = '';
      if (opts.redact && det.type === 'person') {
        const rw = det.w * 0.42, rh = det.h * 0.16;
        redact = '<rect x="' + (det.x + (det.w - rw) / 2) + '" y="' + (det.y + det.h * 0.005) + '" width="' + rw + '" height="' + rh + '" rx="' + (rw / 2) + '" class="redact-blob"/>';
      }
      const ly = Math.max(4, det.y - 34);
      return '<g class="det ' + (critical ? 'det-critical ' : '') + (focus ? 'det-focus ' : '') + '">' +
        focusRing +
        '<g style="color:' + color + '">' + shape + '</g>' +
        '<g class="det-label" transform="translate(' + det.x + ',' + ly + ')">' +
        '<rect width="' + labelW + '" height="28" rx="5" fill="' + color + '"/>' +
        '<text x="10" y="19.5" fill="#0a0d12" font-size="16" font-weight="700" font-family="Inter,Segoe UI,Arial,sans-serif">' + det.label + '</text>' +
        '<text x="' + (labelW - 10) + '" y="19.5" text-anchor="end" fill="#0a0d12" fill-opacity=".72" font-size="15" font-weight="600" font-family="JetBrains Mono,Consolas,monospace">' + pct + '</text>' +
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
      '<span>' + (offline ? 'stream unavailable' : camera.resolution + ' · ' + camera.fps + ' fps · H.265') + '</span>' +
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
    ensureDefs();
    const offline = opts.offline || camera.status === 'offline';
    const sceneFn = backgrounds[camera.scene] || backgrounds.warehouse;
    const zoneHtml = opts.zoneOverride ? zoneOverlayCustom(opts.zoneOverride, opts.vertexEditing) : (opts.zones ? zoneOverlay(camera) : '');
    const overlay = offline ? '' : zoneHtml + (opts.detections ? detectionOverlay(camera, opts) : '');
    const svg = offline ? offlineSvg(camera) :
      '<svg class="scene-svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" role="img" aria-label="' + camera.name + ' camera view">' +
      sceneFn() + overlay + '</svg>';
    return '<div class="cam-frame' + (offline ? ' is-offline' : '') + (opts.compact ? ' compact' : '') + '">' +
      '<div class="cam-scene">' + svg + '</div>' +
      '<div class="cam-vignette"></div>' +
      '<div class="cam-scan"></div>' +
      (opts.hud ? hud(camera, { offline: offline, timestamp: opts.timestamp, replay: opts.replay, evidence: opts.evidence }) : '') +
      '</div>';
  }

  /* geometry used to author detections/zones in data.js (rounded screen coords) */
  function computeLayout() {
    Object.keys(builders).forEach(function (k) { backgrounds[k](); });
    const out = {};
    Object.keys(layout).forEach(function (k) {
      const L = layout[k];
      const dets = {};
      Object.keys(L.dets).forEach(function (d) {
        const b = L.dets[d];
        dets[d] = { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.w), h: Math.round(b.h) };
      });
      out[k] = {
        dets: dets,
        zone: L.zone.map(function (p) { return [Math.round(Math.max(8, Math.min(1592, p[0]))), Math.round(Math.max(8, Math.min(892, p[1])))]; })
      };
    });
    return out;
  }

  SS.scenes = {
    frame: frame,
    backgrounds: backgrounds,
    offline: offlineSvg,
    layout: computeLayout
  };
})();
