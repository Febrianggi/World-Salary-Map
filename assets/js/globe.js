/* ==========================================================================
   World Salary Map: globe.js
   Globe 3D untuk halaman depan dan dashboard. Setiap negara adalah balok yang
   tingginya sebanding dengan nilainya. Digambar dengan WebGL2 tanpa pustaka 3D;
   browser tanpa WebGL2 mendapat globe SVG datar dengan kontrol yang sama.
   ========================================================================== */
(function () {
  'use strict';
  var RAD = Math.PI / 180;
  var CAM = 6;           // jarak kamera dalam jari-jari globe
  var FIT = 0.82;        // jari-jari globe terhadap setengah sisi terpendek; sisanya untuk balok yang menjulang
  var MAX_H = 0.2;       // tinggi balok tertinggi, dalam jari-jari globe
  var EDGE = 5;          // panjang sisi segitiga terpanjang (derajat) supaya permukaan mengikuti lengkung bola
  var MORPH = 700, TURN = 900, FLY = 1300;
  var reduce = function () { return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches; };
  function clamp(x, a, b) { return Math.min(Math.max(x, a), b); }
  function css(name) { return getComputedStyle(document.documentElement).getPropertyValue(name).trim(); }
  function rgb(str) { var c = d3.rgb(str || '#888'); return [c.r / 255, c.g / 255, c.b / 255]; }
  function unit(lon, lat) { var c = Math.cos(lat * RAD); return [c * Math.sin(lon * RAD), Math.sin(lat * RAD), c * Math.cos(lon * RAD)]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function norm(a) { var l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }

  // ------------------------------------------------------------------ bentuk
  function span(a, b) { return Math.hypot((a[0] - b[0]) * Math.cos((a[1] + b[1]) / 2 * RAD), a[1] - b[1]); }
  function mid(a, b) { return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; }

  /** Ubah semua negara menjadi balok: tutup atas, dinding, dan garis batas. Titik = prisma segi enam. */
  function buildMesh(items) {
    var tri = [], line = [];   // tiap titik: x y z, naik (0 dasar, 1 atap), nx ny nz, indeks negara
    function put(out, p, up, n, i) { out.push(p[0], p[1], p[2], up, n[0], n[1], n[2], i); }
    // Sisi dibelah di tengah hanya berdasarkan panjangnya sendiri, jadi segitiga yang bersebelahan tetap rapat.
    function cap(a, b, c, i) {
      var ab = span(a, b), bc = span(b, c), ca = span(c, a), m = Math.max(ab, bc, ca), h;
      if (m > EDGE) {
        if (m === ab) { h = mid(a, b); cap(a, h, c, i); cap(h, b, c, i); }
        else if (m === bc) { h = mid(b, c); cap(a, b, h, i); cap(a, h, c, i); }
        else { h = mid(c, a); cap(a, b, h, i); cap(h, b, c, i); }
        return;
      }
      [a, b, c].forEach(function (q) { var p = unit(q[0], q[1]); put(tri, p, 1, p, i); });
    }
    function wall(a, b, i) {
      if (span(a, b) > EDGE) { var h = mid(a, b); wall(a, h, i); wall(h, b, i); return; }
      var p = unit(a[0], a[1]), q = unit(b[0], b[1]);
      var n = norm(cross([q[0] - p[0], q[1] - p[1], q[2] - p[2]], p));
      put(tri, p, 0, n, i); put(tri, q, 0, n, i); put(tri, q, 1, n, i);
      put(tri, p, 0, n, i); put(tri, q, 1, n, i); put(tri, p, 1, n, i);
      put(line, p, 1, p, i); put(line, q, 1, q, i);
    }
    function polygon(rings, i) {
      var flat = [], holes = [];
      rings.forEach(function (raw, k) {
        // Fiji melintasi bujur 180: teruskan bujurnya (181, 182, ...) supaya sisinya tidak memutari bola
        var turnBy = 0, r = raw.map(function (q, j) {
          if (j) turnBy -= 360 * Math.round((q[0] - raw[j - 1][0]) / 360);
          return [q[0] + turnBy, q[1]];
        });
        if (k) holes.push(flat.length / 2);
        for (var j = 0; j < r.length - 1; j++) { flat.push(r[j][0], r[j][1]); wall(r[j], r[j + 1], i); }
      });
      var t = earcut.default(flat, holes, 2);
      var at = function (k) { return [flat[2 * k], flat[2 * k + 1]]; };
      for (var k = 0; k < t.length; k += 3) cap(at(t[k]), at(t[k + 1]), at(t[k + 2]), i);
    }
    items.forEach(function (it, i) {
      if (it.feature) {
        var g = it.feature.geometry;
        (g.type === 'Polygon' ? [g.coordinates] : g.coordinates).forEach(function (rings) { polygon(rings, i); });
      } else {
        var lat = clamp(it.lonlat[1], -85, 85), ring = d3.range(7).map(function (k) {
          var a = k % 6 * 60 * RAD; return [it.lonlat[0] + 0.95 * Math.cos(a) / Math.cos(lat * RAD), lat + 0.95 * Math.sin(a)];
        });
        polygon([ring], i);
      }
    });
    var sphere = [], nx = 96, ny = 48;
    for (var y = 0; y < ny; y++) for (var x = 0; x < nx; x++) {
      var q = [[x, y], [x + 1, y], [x + 1, y + 1], [x, y], [x + 1, y + 1], [x, y + 1]];
      q.forEach(function (c) { var p = unit(c[0] / nx * 360 - 180, c[1] / ny * 180 - 90); put(sphere, p, 0, p, -1); });
    }
    return { land: new Float32Array(tri), line: new Float32Array(line), sphere: new Float32Array(sphere) };
  }

  /** Titik di antara a dan b mengikuti lingkaran besar; t dari 0 sampai 1. */
  function between(a, b, t) {
    var w = Math.acos(clamp(a[0] * b[0] + a[1] * b[1] + a[2] * b[2], -1, 1)), s = Math.sin(w);
    if (s < 1e-4) return a;
    var x = Math.sin((1 - t) * w) / s, y = Math.sin(t * w) / s;
    return [a[0] * x + b[0] * y, a[1] * x + b[1] * y, a[2] * x + b[2] * y];
  }
  /** Garis antarnegara sebagai tabung tipis yang melengkung di atas balok. links: [{ a, b, ha, hb }], arah satuan dan tinggi ujungnya. */
  function buildArcs(links) {
    var out = [], N = 56, SIDES = 6, R = 0.0055;
    links.forEach(function (l) {
      var w = Math.acos(clamp(l.a[0] * l.b[0] + l.a[1] * l.b[1] + l.a[2] * l.b[2], -1, 1));
      if (w < 0.01) return;
      var peak = Math.min(0.19, 0.05 + 0.13 * w), pts = d3.range(N + 1).map(function (i) {
        var t = i / N, r = 1.004 + l.ha + (l.hb - l.ha) * t + peak * Math.sin(Math.PI * t), p = between(l.a, l.b, t);
        return [p[0] * r, p[1] * r, p[2] * r];
      });
      var side = norm(cross(l.a, l.b));   // tegak lurus bidang lengkungan, tetap sepanjang garis
      var ring = pts.map(function (p, i) {
        var q = pts[Math.min(N, i + 1)], o = pts[Math.max(0, i - 1)], up = norm(cross(side, [q[0] - o[0], q[1] - o[1], q[2] - o[2]]));
        return d3.range(SIDES).map(function (k) {
          var c = Math.cos(k * 2 * Math.PI / SIDES), s = Math.sin(k * 2 * Math.PI / SIDES);
          return [0, 1, 2].map(function (j) { return side[j] * c + up[j] * s; });
        });
      });
      function put(i, k) { var n = ring[i][k % SIDES], p = pts[i]; out.push(p[0] + n[0] * R, p[1] + n[1] * R, p[2] + n[2] * R, i / N, n[0], n[1], n[2], -1); }
      for (var i = 0; i < N; i++) for (var k = 0; k < SIDES; k++) { put(i, k); put(i + 1, k); put(i + 1, k + 1); put(i, k); put(i + 1, k + 1); put(i, k + 1); }
    });
    return new Float32Array(out);
  }

  // ------------------------------------------------------------------ WebGL2
  var VS = '#version 300 es\n' +
    'in vec3 pos; in float up; in vec3 nrm; in float idx;\n' +
    'uniform mat3 rot; uniform vec3 view; uniform vec4 pick; uniform sampler2D data; uniform float lift;\n' +
    'out vec3 vN; out vec3 vP; out vec3 vDir; flat out int vI; out vec3 vCol; out float vUp;\n' +
    'void main(){\n' +
    '  vI=int(idx+.5); vec4 d = idx<0. ? vec4(0.) : texelFetch(data, ivec2(vI,0), 0);\n' +
    '  float r = idx<0. ? 1. : 1.003 + d.a*up + lift*up;\n' +
    '  vec3 p = rot*pos*r; vN = rot*nrm; vP = p; vDir = pos; vCol = d.rgb; vUp = up;\n' +
    '  float w = ' + CAM.toFixed(1) + ' - p.z, n = ' + (CAM - 1.5).toFixed(1) + ', f = ' + (CAM + 1.5).toFixed(1) + ';\n' +
    '  vec2 xy = p.xy*view.xy*view.z;\n' +
    '  xy = (xy - pick.xy*w)*pick.zw;\n' +              // pick.zw membesarkan satu piksel di bawah kursor sampai memenuhi layar
    '  gl_Position = vec4(xy, (w*(f+n)-2.*f*n)/(f-n), w);\n' +
    '}';
  var FS = '#version 300 es\n' +
    'precision highp float;\n' +
    'in vec3 vN; in vec3 vP; in vec3 vDir; flat in int vI; in vec3 vCol; in float vUp;\n' +
    'uniform float grow; uniform int mode; uniform int hot; uniform vec3 hi; uniform vec3 lo; uniform vec3 rim; uniform vec4 grat; uniform vec4 stroke; uniform vec3 ink;\n' +
    'out vec4 o;\n' +
    'float ruler(float v,float s,float w){ float g=abs(fract(v/s-.5)-.5)*s; return w>s*.5 ? 0. : 1.-smoothstep(0.,w*1.2,g); }\n' +
    'void main(){\n' +
    '  if(mode==2){ int k=vI+1; o=vec4(float(k&255)/255., float(k>>8)/255., 0., 1.); return; }\n' +
    '  if(mode==3){ o = vI==hot ? vec4(ink,1.) : stroke; o.rgb*=o.a; return; }\n' +
    '  if(mode==4 && vUp>grow) discard;\n' +
    '  vec3 n=normalize(vN); if(n.z<0.) n=-n;\n' +
    '  float light=max(dot(n,normalize(vec3(-.45,.6,.75))),0.);\n' +
    '  if(mode==0){\n' +
    '    vec3 c=mix(lo,hi,light);\n' +
    '    float lat=degrees(asin(clamp(vDir.y,-1.,1.))), lon=degrees(atan(vDir.x,vDir.z));\n' +
    '    float w=min(fwidth(lon), fwidth(degrees(atan(-vDir.x,-vDir.z))));\n' +      // atan melompat di bujur 180
    '    float g=max(ruler(lat,15.,fwidth(lat)), abs(lat)>75.5 ? 0. : ruler(lon,15.,w));\n' +
    '    c=mix(c,grat.rgb,g*grat.a);\n' +
    '    float e=1.-dot(normalize(vP), normalize(vec3(0.,0.,' + CAM.toFixed(1) + ')-vP));\n' +
    '    c=mix(c,rim,smoothstep(.72,1.,e)*.55); o=vec4(c,1.); return;\n' +
    '  }\n' +
    '  if(mode==4){ o=vec4(ink*(.8+.2*light),1.); return; }\n' +
    '  vec3 c=vCol*(.74+.36*light);\n' +
    '  if(vUp<.999) c*=mix(.7,.9,vUp);\n' +            // dinding lebih gelap ke arah dasar
    '  if(vI==hot) c=mix(c,ink,.28);\n' +
    '  o=vec4(c,1.);\n' +
    '}';

  function glRenderer(canvas, mesh, count) {
    var gl = canvas.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true });
    if (!gl) return null;
    function shader(type, src) {
      var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      return s;
    }
    var P = gl.createProgram();
    gl.attachShader(P, shader(gl.VERTEX_SHADER, VS)); gl.attachShader(P, shader(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(P);
    if (!gl.getProgramParameter(P, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(P));
    gl.useProgram(P);
    var U = {};
    ['rot', 'view', 'pick', 'data', 'lift', 'grow', 'mode', 'hot', 'hi', 'lo', 'rim', 'grat', 'stroke', 'ink'].forEach(function (k) { U[k] = gl.getUniformLocation(P, k); });
    var vao = {}, size = {}, buf = {};
    mesh.arc = new Float32Array(0);
    ['sphere', 'land', 'line', 'arc'].forEach(function (k) {
      vao[k] = gl.createVertexArray(); gl.bindVertexArray(vao[k]);
      gl.bindBuffer(gl.ARRAY_BUFFER, buf[k] = gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, mesh[k], gl.STATIC_DRAW);
      [['pos', 3, 0], ['up', 1, 12], ['nrm', 3, 16], ['idx', 1, 28]].forEach(function (a) {
        var l = gl.getAttribLocation(P, a[0]); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, a[1], gl.FLOAT, false, 32, a[2]);
      });
      size[k] = mesh[k].length / 8;
    });
    var tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    // sasaran 1 x 1 piksel untuk membaca negara di bawah kursor
    var fbo = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    [[gl.RGBA8, gl.COLOR_ATTACHMENT0], [gl.DEPTH_COMPONENT16, gl.DEPTH_ATTACHMENT]].forEach(function (a) {
      var rb = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, rb); gl.renderbufferStorage(gl.RENDERBUFFER, a[0], 1, 1);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, a[1], gl.RENDERBUFFER, rb);
    });
    gl.enable(gl.DEPTH_TEST); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    var px = new Uint8Array(4);

    function pass(mode, part, prim) { gl.uniform1i(U.mode, mode); gl.bindVertexArray(vao[part]); gl.drawArrays(prim, 0, size[part]); }
    function common(v) {
      gl.uniformMatrix3fv(U.rot, false, v.rot); gl.uniform3f(U.view, v.sx, v.sy, v.zoom);
      gl.uniform1f(U.lift, 0); gl.uniform1i(U.hot, v.hot);
    }
    return {
      paint: function (values) { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, count, 1, 0, gl.RGBA, gl.FLOAT, values); },
      arcs: function (links) {
        var a = buildArcs(links);
        gl.bindBuffer(gl.ARRAY_BUFFER, buf.arc); gl.bufferData(gl.ARRAY_BUFFER, a, gl.DYNAMIC_DRAW); size.arc = a.length / 8;
      },
      theme: function (t) {
        gl.uniform3fv(U.hi, t.hi); gl.uniform3fv(U.lo, t.lo); gl.uniform3fv(U.rim, t.rim); gl.uniform3fv(U.ink, t.ink);
        gl.uniform4fv(U.grat, t.grat); gl.uniform4fv(U.stroke, t.stroke);
      },
      draw: function (v) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height);
        gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        common(v); gl.uniform4f(U.pick, 0, 0, 1, 1);
        pass(0, 'sphere', gl.TRIANGLES); pass(1, 'land', gl.TRIANGLES);
        if (size.arc) { gl.uniform1f(U.grow, v.grow); pass(4, 'arc', gl.TRIANGLES); }
        gl.enable(gl.BLEND); gl.uniform1f(U.lift, 0.0012); gl.uniform1i(U.hot, v.mark); pass(3, 'line', gl.LINES); gl.disable(gl.BLEND);
      },
      pick: function (v, x, y) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.viewport(0, 0, 1, 1); gl.clearColor(0, 0, 0, 1);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        common(v); gl.uniform4f(U.pick, x / v.w * 2 - 1, 1 - y / v.h * 2, v.w, v.h);
        pass(2, 'sphere', gl.TRIANGLES); pass(2, 'land', gl.TRIANGLES);
        gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
        return px[0] + px[1] * 256 - 1;
      }
    };
  }

  // ------------------------------------------------------------------ cadangan SVG
  function svgRenderer(host, items) {
    var svg = d3.select(host).append('svg').attr('class', 'globe-svg').attr('aria-hidden', 'true');
    var proj = d3.geoOrthographic().clipAngle(90).precision(0.4), path = d3.geoPath(proj);
    var sea = svg.append('path'), grat = svg.append('path').attr('fill', 'none');
    var shapes = svg.append('g').selectAll('path').data(items).join('path').attr('data-i', function (d, i) { return i; });
    var arcs = svg.append('g').attr('fill', 'none'), dot = d3.geoCircle().radius(0.95), theme;
    return {
      paint: function (values) { shapes.attr('fill', function (d, i) { return d3.rgb(values[4 * i] * 255, values[4 * i + 1] * 255, values[4 * i + 2] * 255); }); },
      theme: function (t) { theme = t; },
      arcs: function (links) { arcs.selectAll('path').data(links).join('path').attr('stroke-width', 2); },
      draw: function (v) {
        svg.attr('viewBox', '0 0 ' + v.w + ' ' + v.h);
        proj.translate([v.w / 2, v.h / 2]).scale(v.radius).rotate([-v.lon, -v.lat]);
        sea.attr('d', path({ type: 'Sphere' })).attr('fill', theme.css.ocean).attr('stroke', theme.css.rim);
        grat.attr('d', path(d3.geoGraticule()())).attr('stroke', theme.css.grat);
        shapes.attr('d', function (d) { return path(d.feature || dot.center(d.lonlat)()); })
          .attr('stroke', function (d, i) { return i === v.mark ? theme.css.ink : theme.css.stroke; }).attr('stroke-width', function (d, i) { return i === v.mark ? 2 : 0.6; });
        arcs.selectAll('path').attr('d', function (l) { return path({ type: 'LineString', coordinates: [l.from, l.to] }); }).attr('stroke', theme.css.ink);
      },
      pick: function (v, x, y) {
        var b = host.getBoundingClientRect(), el = document.elementFromPoint(b.left + x, b.top + y);
        return el && el.dataset && el.dataset.i != null ? +el.dataset.i : -1;
      }
    };
  }

  // ------------------------------------------------------------------ globe
  var mesh = null;   // balok dibangun sekali, dipakai bersama oleh semua globe dengan daftar negara yang sama
  function meshFor(items) { if (!mesh || mesh.items !== items) { mesh = buildMesh(items); mesh.items = items; } return mesh; }

  /**
   * items: [{ key, feature | lonlat }], tetap selama globe hidup. key dipakai pemanggil untuk mengenali negara.
   * opts: backdrop (hiasan buram di belakang halaman: resolusi rendah, tanpa kontrol), center [lon, lat], inset (lebar tombol di kanan atas, px), onSelect(item), onHover(item, event), onLeave(), onTurn([lon, lat]) saat diputar pengunjung.
   * Pemanggil memindahkan `el` ke mana pun lalu memanggil update(); balok dan warna bergerak halus ke nilai baru.
   */
  function create(items, opts) {
    var h = window.WSM.h, n = items.length, at = new Map(items.map(function (it, i) { return [it.key, i]; }));
    var live = h('span', { class: 'sr-only', 'aria-live': 'polite' });
    var aim = h('i', { class: 'g-aim', 'aria-hidden': 'true' });
    var el = h('div', opts.backdrop ? { class: 'globe globe-bg', 'aria-hidden': 'true' } : { class: 'globe', tabindex: '0', role: 'application' }, live);
    var canvas = h('canvas', { 'aria-hidden': 'true' }), draw = null;
    try { draw = window.earcut && glRenderer(canvas, meshFor(items), n); } catch (e) { if (window.console) console.warn('WebGL2 tidak dipakai:', e.message); }
    var flat = !draw;
    if (flat) draw = svgRenderer(el, items); else el.appendChild(canvas);
    el.appendChild(aim);

    var now = new Float32Array(4 * n), from = now, to = now;   // r g b tinggi, per negara
    var info = [], tags = [], fly = null, grow = 1, route = '', hot = -1;
    // Yang menonjol: semua negara (all), atau hanya kunci di `only`. Pilihan tombol 3D diingat di browser ini.
    var store = window.WSM.store, all = store('pgd-3d') !== '0', only = null, asked = '', btn3d = null;
    var lon = (opts.center || [100, 8])[0], lat = (opts.center || [100, 8])[1], zoom = 1, W = 0, H = 0;
    var spin = null, morph = null, turn = null, queued = false, seen = true;

    function view() {
      var a = -lon * RAD, b = lat * RAD, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
      var k = FIT * Math.sqrt(CAM * CAM - 1), m = Math.min(W, H);
      // kolom demi kolom: putar terhadap sumbu kutub, lalu miringkan ke lintang tengah
      return { rot: [ca, sb * sa, -cb * sa, 0, cb, sb, sa, -sb * ca, cb * ca], sx: k * m / W, sy: k * m / H, zoom: zoom,
        w: W, h: H, hot: hot, mark: hot < 0 && only && only.length === 1 ? at.get(only[0]) : hot, grow: grow, lon: lon, lat: lat, radius: FIT * m / 2 * zoom };
    }
    /** Posisi layar sebuah titik di ketinggian r, atau null bila berada di balik bola. */
    function place(p, r) {
      var v = view(), q = unit(p[0], p[1]), M = v.rot;
      var x = (M[0] * q[0] + M[3] * q[1] + M[6] * q[2]) * r, y = (M[1] * q[0] + M[4] * q[1] + M[7] * q[2]) * r, z = (M[2] * q[0] + M[5] * q[1] + M[8] * q[2]) * r;
      if (z / r < (flat ? 0.02 : 1 / CAM)) return null;
      var w = flat ? 0 : CAM - z;
      return flat ? [W / 2 + x * v.radius, H / 2 - y * v.radius] : [W / 2 * (1 + x * v.sx * zoom / w), H / 2 * (1 - y * v.sy * zoom / w)];
    }
    function frame(t) {
      queued = false;
      var busy = false;
      if (morph) {
        var k = d3.easeCubicOut(Math.min(1, (t - morph) / MORPH));
        now = from.map(function (x, i) { return x + (to[i] - x) * k; });
        if (k >= 1) { morph = null; now = to; } else busy = true;
        draw.paint(now);
      }
      if (fly) {
        var f = Math.min(1, (t - fly) / FLY); grow = d3.easeCubicInOut(f);
        if (f >= 1) fly = null; else busy = true;
      }
      if (turn) {
        var u = Math.min(1, (t - turn.t0) / (turn.ms || TURN)), e = (turn.ease || d3.easeCubicInOut)(u);
        lon = turn.a[0] + turn.d[0] * e; lat = turn.a[1] + turn.d[1] * e; zoom = turn.a[2] + turn.d[2] * e;
        if (u >= 1) turn = null; else busy = true;
      } else if (spin) {
        var dt = Math.min(40, t - spin.t); spin.t = t;
        move(spin.x * dt, spin.y * dt);
        spin.x *= Math.exp(-dt / 320); spin.y *= Math.exp(-dt / 320);
        if (Math.hypot(spin.x, spin.y) < 0.004) spin = null; else busy = true;
      }
      if (W && H) { draw.draw(view()); label(); }
      if (busy) queue();
    }
    // Hanya menggambar saat ada yang berubah dan globe terlihat di layar.
    function queue() { if (!queued && seen) { queued = true; requestAnimationFrame(frame); } }
    function move(dx, dy) { lon = ((lon + dx + 540) % 360) - 180; lat = clamp(lat + dy, -80, 80); if (opts.onTurn) opts.onTurn([lon, lat]); }
    function label() {
      var taken = [];
      tags.forEach(function (tag) {
        var it = items[tag.i], p = it && it.lonlat && place(it.lonlat, 1.003 + (flat ? 0 : now[4 * tag.i + 3]));
        tag.el.hidden = !p;
        if (!p) return;
        var w = tag.el.offsetWidth, back = Math.max(0, p[0] - 6 + w - (p[1] < 200 ? W - (opts.inset || 0) : W));   // geser ke kiri bila menyentuh tepi, garisnya tetap di negara
        var x = p[0] - back - 14, y = p[1] - 46;
        // label yang menimpa label lebih penting disembunyikan; namanya tetap ada di daftar di samping globe
        if (taken.some(function (b) { return x < b[0] + b[2] + 4 && b[0] < x + w + 4 && Math.abs(y - b[1]) < 30; })) { tag.el.hidden = true; return; }
        taken.push([x, y, w]);
        tag.el.style.setProperty('--back', back + 'px');
        tag.el.style.transform = 'translate(' + (p[0] - back).toFixed(1) + 'px,' + p[1].toFixed(1) + 'px)';
      });
    }
    function resize() {
      var w = el.clientWidth, hh = el.clientHeight, dpr = opts.backdrop ? 0.4 : Math.min(2, window.devicePixelRatio || 1);
      if (!w || !hh) return;
      if (w === W && hh === H && canvas.width === Math.round(w * dpr)) return;
      W = w; H = hh; canvas.width = Math.round(w * dpr); canvas.height = Math.round(hh * dpr);
      queue();
    }

    // ---- penunjuk: satu jari atau mouse memutar, dua jari memutar sekaligus memperbesar
    var ptr = new Map(), moved = 0, last = null;
    function xy(e) { var b = el.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; }
    function setHot(i, e) {
      if (i !== hot) { hot = i; queue(); }
      el.classList.toggle('can-pick', i >= 0 && !!items[i].key);
      if (i >= 0 && opts.onHover) opts.onHover(items[i], e); else if (opts.onLeave) opts.onLeave();
    }
    function gauge() { var a = Array.from(ptr.values()); return a.length < 2 ? null : Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]); }
    el.addEventListener('pointerdown', function (e) {
      if (e.target.closest('button')) return;
      ptr.set(e.pointerId, xy(e)); moved = ptr.size > 1 ? 99 : 0; spin = turn = null; last = { t: e.timeStamp, x: 0, y: 0 };
      try { el.setPointerCapture(e.pointerId); } catch (x) { /* penunjuk sudah dilepas */ }
      el.classList.add('by-pointer');
    });
    el.addEventListener('pointermove', function (e) {
      var p = xy(e), was = ptr.get(e.pointerId);
      if (!was) { if (e.pointerType !== 'touch') setHot(draw.pick(view(), p[0], p[1]), e); return; }
      var dx = p[0] - was[0], dy = p[1] - was[1], gap = gauge();
      moved += Math.abs(dx) + Math.abs(dy);
      if (moved < 5) return;
      el.classList.add('dragging'); if (hot >= 0) setHot(-1);
      ptr.set(e.pointerId, p);
      var k = 60 / (FIT * Math.min(W, H) / 2 * zoom) / ptr.size;
      move(-dx * k, dy * k);
      if (gap) zoom = clamp(zoom * gauge() / gap, 0.9, 5);
      var dt = Math.max(1, e.timeStamp - last.t);
      last = { t: e.timeStamp, x: 0.6 * last.x - 0.4 * dx * k / dt, y: 0.6 * last.y + 0.4 * dy * k / dt };
      queue();
    });
    /** Memilih negara selalu menaikkannya, juga bila negara itu sudah terpilih dan globe sedang rata. */
    function choose(i) { asked = ''; opts.onSelect(items[i]); }
    function release(e) {
      if (!ptr.delete(e.pointerId)) return;
      if (ptr.size) return;
      el.classList.remove('dragging');
      if (e.type === 'pointercancel') return;
      if (moved < 5) { var p = xy(e), i = draw.pick(view(), p[0], p[1]); if (i >= 0 && items[i].key) { if (opts.onLeave) opts.onLeave(); choose(i); } return; }
      if (e.timeStamp - last.t < 60 && !reduce()) { spin = { x: last.x, y: last.y, t: performance.now() }; queue(); }
    }
    el.addEventListener('pointerup', release); el.addEventListener('pointercancel', release);
    el.addEventListener('pointerleave', function () { if (!ptr.size) setHot(-1); });
    // Roda mouse tetap menggulir halaman; Ctrl + roda (atau cubit di trackpad) memperbesar.
    el.addEventListener('wheel', function (e) { if (e.ctrlKey) { e.preventDefault(); zoomBy(Math.exp(-e.deltaY / 200)); } }, { passive: false });

    // ---- papan ketik: panah memutar, + dan - memperbesar, Enter memilih negara di titik bidik
    var speak = null;
    el.addEventListener('keydown', function (e) {
      if (e.target !== el || e.altKey || e.ctrlKey || e.metaKey) return;
      el.classList.remove('by-pointer');
      var step = 10 / zoom, m = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] }[e.key];
      if (m) move(m[0], m[1]);
      else if (e.key === '+' || e.key === '=') zoomBy(1.3);
      else if (e.key === '-') zoomBy(1 / 1.3);
      else if (e.key === 'Enter') { var i = draw.pick(view(), W / 2, H / 2); if (i >= 0 && items[i].key) choose(i); }
      else return;
      e.preventDefault(); spin = turn = null; hot = draw.pick(view(), W / 2, H / 2); queue();
      clearTimeout(speak); speak = setTimeout(function () { live.textContent = hot >= 0 && info[hot] ? info[hot].text || '' : ''; }, 250);
    });
    el.addEventListener('blur', function () { hot = -1; queue(); });

    function zoomBy(f) { focus([lon, lat], clamp((turn ? turn.a[2] + turn.d[2] : zoom) * f, 0.9, 5)); }
    /** Putar (dan perbesar) sampai [lon, lat] ada di tengah. */
    function focus(c, z, instant) {
      if (opts.backdrop) z = 1.08;   // seluruh bola tetap masuk bingkai
      spin = null;
      var a = [lon, lat, zoom], d = [((c[0] - lon + 540) % 360 + 360) % 360 - 180, clamp(c[1], -70, 70) - lat, (z || 1) - zoom];
      if (instant || reduce()) { lon += d[0]; lat += d[1]; zoom += d[2]; turn = null; } else turn = { a: a, d: d, t0: performance.now() };
      queue();
    }
    /** Pembuka halaman: berputar dengan kecepatan tetap, lalu melambat dan berhenti tepat di [lon, lat]. */
    function enter(c, z, ms) {
      lon = c[0] + 480; lat = 18; zoom = z;
      turn = { a: [lon, lat, zoom], d: [-480, c[1] - lat, 0], t0: performance.now(), ms: ms, ease: function (u) { return u < 0.4 ? u / 0.6 : 1 - Math.pow(1 - (u - 0.4) / 0.6, 3) / 3; } };
      queue();
    }
    /** Satu negara yang naik sendirian diberi tinggi minimal, supaya negara bernilai kecil tetap terlihat menonjol. */
    function rise(key, v) {
      if (flat) return 0;
      if (!only) return all ? v : 0;
      return only.indexOf(key) < 0 ? 0 : only.length === 1 ? 0.75 + 0.25 * v : v;
    }
    /** Tombol perbesar, perkecil, dan 3D. L(id, en) memilih bahasa. */
    function controls(L) {
      function btn(text, label, fn) { return h('button', { type: 'button', class: 'btn small', 'aria-label': label, title: label, onclick: fn }, text); }
      btn3d = flat ? null : btn('3D', L('3D: naikkan semua negara', '3D: raise every country'), function () {
        all = !(all && !only); only = null; store('pgd-3d', all ? '1' : '0'); update(update.last);
      });
      if (btn3d) btn3d.setAttribute('aria-pressed', String(all && !only));
      return h('div', { class: 'globe-ctl' }, btn('+', L('Perbesar globe', 'Zoom in'), function () { zoomBy(1.3); }), btn('−', L('Perkecil globe', 'Zoom out'), function () { zoomBy(1 / 1.3); }), btn3d);
    }
    /**
     * paint(item) -> { color, height 0..1, text } ; tags: [{ key, text }] untuk label, yang terpenting dulu;
     * links: { from: key, to: [key] } untuk garis antarnegara (boleh kosong); only: [key] bila hanya negara itu yang naik.
     */
    function update(o) {
      el.setAttribute('aria-label', o.label);
      info = items.map(o.paint);
      draw.theme({ hi: rgb(css('--ocean-hi')), lo: rgb(css('--ocean-lo')), rim: rgb(css('--data')), ink: rgb(css('--ink')),
        grat: rgb(css('--ink')).concat(0.09), stroke: rgb(css('--map-stroke')).concat(0.75),
        css: { ocean: css('--ocean-lo'), rim: css('--rim'), grat: css('--grat'), ink: css('--ink'), stroke: css('--map-stroke') } });
      var wish = (o.only || []).join();
      if (wish !== asked) { asked = wish; only = o.only || null; }   // tombol 3D menang sampai negara lain dipilih
      if (btn3d) btn3d.setAttribute('aria-pressed', String(all && !only));
      var next = new Float32Array(4 * n);
      info.forEach(function (x, i) { next.set(rgb(x.color).concat(MAX_H * rise(items[i].key, clamp(x.height || 0, 0, 1))), 4 * i); });
      // saat pertama tampil, balok tumbuh dari permukaan; sesudahnya bergerak dari nilai lama
      from = update.last ? now : next.map(function (x, i) { return i % 4 === 3 ? 0 : x; }); to = next;
      if (reduce()) { now = next; morph = null; } else { now = from; morph = performance.now(); }
      draw.paint(now);
      tags.forEach(function (x) { x.el.remove(); });
      tags = (o.tags || []).map(function (x, i) {
        var e = h('div', { class: 'g-tag' + (i ? ' minor' : ''), hidden: true, text: x.text }); el.appendChild(e); return { i: at.get(x.key), el: e };
      });
      var end = function (k) { return items[at.get(k)]; }, a = o.links && end(o.links.from);
      draw.arcs(a && a.lonlat ? o.links.to.map(end).filter(function (b) { return b && b.lonlat; }).map(function (b) {
        return { from: a.lonlat, to: b.lonlat, a: unit(a.lonlat[0], a.lonlat[1]), b: unit(b.lonlat[0], b.lonlat[1]), ha: next[4 * items.indexOf(a) + 3], hb: next[4 * items.indexOf(b) + 3] };
      }) : []);
      var way = o.links ? o.links.from + o.links.to.join() : '';
      if (way !== route) { route = way; if (way && !reduce()) { grow = 0; fly = performance.now(); } else { grow = 1; fly = null; } }
      update.last = o; resize(); queue();
    }

    new ResizeObserver(resize).observe(el);
    new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; queue(); }, { rootMargin: '80px' }).observe(el);
    if (!flat) canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); });
    if (!flat) canvas.addEventListener('webglcontextrestored', function () { draw = glRenderer(canvas, meshFor(items), n); update(update.last); });

    return { el: el, flat: flat, update: update, focus: focus, enter: enter, controls: controls,
      forget: function () { asked = ''; } };   // supaya negara terpilih naik lagi walau tombol 3D sempat ditekan
  }

  /** Daftar isi globe: semua daratan di peta 1:110m, ditambah titik untuk negara yang terlalu kecil untuk peta itu. */
  function itemsFor(D) {
    var world = window.WORLD_110M, byNum = new Map(D.countries.map(function (c) { return [String(c.num), c]; }));
    var land = topojson.feature(world, world.objects.countries).features.filter(function (f) { return String(f.id) !== '010'; }).map(function (f) {
      var c = f.id != null && byNum.get(String(f.id));
      return { key: c ? c.iso3 : null, name: f.properties.name, feature: f, lonlat: c ? c.pt : null };
    });
    var drawn = new Set(land.map(function (x) { return x.key; }));
    return land.concat(D.countries.filter(function (c) { return c.pt && !drawn.has(c.iso3); }).map(function (c) { return { key: c.iso3, lonlat: c.pt }; }));
  }

  /** Titik pandang untuk garis dari `home` ke `pts`: bergeser ke arah tujuan, tetapi paling jauh `reach` derajat supaya negara asal tetap terlihat. */
  function frameFor(home, pts, reach) {
    var a = unit(home[0], home[1]), m = [0, 0, 0];
    pts.forEach(function (p) { var q = unit(p[0], p[1]); m = [m[0] + q[0], m[1] + q[1], m[2] + q[2]]; });
    if (!pts.length || Math.hypot(m[0], m[1], m[2]) < 0.01) return home;
    m = norm(m);
    var w = Math.acos(clamp(a[0] * m[0] + a[1] * m[1] + a[2] * m[2], -1, 1)) / RAD, c = between(a, m, w > 1 ? Math.min(0.6, reach / w) : 0);
    return [Math.atan2(c[0], c[2]) / RAD, clamp(Math.asin(clamp(c[1], -1, 1)) / RAD, -30, 38)];
  }

  window.WSMGlobe = { create: create, itemsFor: itemsFor, frameFor: frameFor };
})();
