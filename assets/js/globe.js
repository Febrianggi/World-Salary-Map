/* ==========================================================================
   World Salary Map: globe.js
   Globe 3D (proyeksi ortografis d3) yang bisa diputar dengan menyeret,
   tombol panah, atau tombol di layar. Dipakai dashboard dan halaman depan.
   ========================================================================== */
(function () {
  'use strict';
  var uid = 0;
  var reduce = function () { return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches; };

  /**
   * opts: width, height, features, fill(f) -> warna atau null, cls(f) -> kelas tambahan,
   * points [{ lonlat, fill, cls, data }], rotate [lambda, phi], zoom (1 = seluruh globe),
   * label (aria), onLand(node, f) dan onPoint(node, p) untuk memasang hover/klik,
   * onRotate(rotate) dipanggil setelah diputar.
   */
  function create(host, o) {
    var id = 'g' + (++uid);
    var W = o.width, H = o.height;
    var R = Math.min(W, H) / 2 - 10;
    var proj = d3.geoOrthographic().translate([W / 2, H / 2]).scale(R * (o.zoom || 1))
      .rotate(o.rotate || [0, -10, 0]).clipAngle(90).precision(0.4);
    var path = d3.geoPath(proj);
    var grat = d3.geoGraticule10();

    var svg = d3.select(host).append('svg')
      .attr('class', 'globe ' + (o.cls || ''))
      .attr('viewBox', '0 0 ' + W + ' ' + H)
      .attr('role', 'img').attr('tabindex', 0)
      .attr('aria-label', o.label || 'Globe');
    var defs = svg.append('defs');
    var ocean = defs.append('radialGradient').attr('id', id + '-ocean').attr('cx', '38%').attr('cy', '32%').attr('r', '75%');
    ocean.append('stop').attr('offset', '0%').attr('class', 'g-ocean-hi');
    ocean.append('stop').attr('offset', '100%').attr('class', 'g-ocean-lo');
    var shade = defs.append('radialGradient').attr('id', id + '-shade').attr('cx', '36%').attr('cy', '30%').attr('r', '78%');
    shade.append('stop').attr('offset', '0%').attr('class', 'g-shade-hi');
    shade.append('stop').attr('offset', '55%').attr('class', 'g-shade-mid');
    shade.append('stop').attr('offset', '100%').attr('class', 'g-shade-lo');
    var glow = defs.append('radialGradient').attr('id', id + '-glow');
    glow.append('stop').attr('offset', '0%').attr('class', 'g-glow-in');
    glow.append('stop').attr('offset', '100%').attr('class', 'g-glow-out');

    var shadowEl = svg.append('ellipse').attr('class', 'g-shadow').attr('fill', 'url(#' + id + '-glow)');
    var sphere = svg.append('path').attr('class', 'g-sphere').attr('fill', 'url(#' + id + '-ocean)');
    var gratEl = svg.append('path').attr('class', 'g-grat');
    var land = svg.append('g').attr('class', 'g-land').selectAll('path').data(o.features).join('path')
      .attr('class', function (f) { return 'land ' + (o.landCls ? o.landCls(f) : ''); })
      .attr('fill', function (f) { return o.fill ? o.fill(f) : null; });
    if (o.onLand) land.each(function (f) { o.onLand(this, f); });
    var pts = svg.append('g').attr('class', 'g-pts').selectAll('circle').data(o.points || []).join('circle')
      .attr('class', function (p) { return 'dot ' + (p.cls || ''); }).attr('r', 4.5)
      .attr('fill', function (p) { return p.fill; });
    if (o.onPoint) pts.each(function (p) { o.onPoint(this, p); });
    var pin = svg.append('circle').attr('class', 'g-pin').attr('r', 7).attr('display', 'none');
    svg.append('path').attr('class', 'g-shadeov').attr('fill', 'url(#' + id + '-shade)');
    var rim = svg.append('path').attr('class', 'g-rim');
    var pinAt = null;

    function redraw() {
      var r = proj.scale();
      shadowEl.attr('cx', W / 2).attr('cy', H / 2 + r * 0.98).attr('rx', r * 0.75).attr('ry', r * 0.09);
      var sp = path({ type: 'Sphere' });
      sphere.attr('d', sp); svg.select('.g-shadeov').attr('d', sp); rim.attr('d', sp);
      gratEl.attr('d', path(grat));
      land.attr('d', path);
      var c = proj.invert([W / 2, H / 2]);
      pts.each(function (p) {
        var vis = c && d3.geoDistance(p.lonlat, c) < Math.PI / 2 - 0.02;
        var xy = vis ? proj(p.lonlat) : null;
        d3.select(this).attr('display', xy ? null : 'none').attr('cx', xy ? xy[0] : 0).attr('cy', xy ? xy[1] : 0);
      });
      if (pinAt && c && d3.geoDistance(pinAt, c) < Math.PI / 2 - 0.02) {
        var q = proj(pinAt); pin.attr('display', null).attr('cx', q[0]).attr('cy', q[1]);
      } else pin.attr('display', 'none');
    }

    function clampPhi(p) { return Math.max(-75, Math.min(75, p)); }
    function setRotate(r) { proj.rotate([r[0], clampPhi(r[1]), 0]); redraw(); if (o.onRotate) o.onRotate(proj.rotate()); }

    // seret untuk memutar (sentuh atau mouse); klik tetap berfungsi bila geseran kecil
    var start = null;
    svg.call(d3.drag().clickDistance(5)
      .on('start', function () { svg.interrupt(); start = proj.rotate(); svg.classed('dragging', true); })
      .on('drag', function (e) {
        var k = 75 / proj.scale();
        var r = proj.rotate();
        setRotate([r[0] + e.dx * k, r[1] - e.dy * k]);
      })
      .on('end', function () { svg.classed('dragging', false); }));
    // cincin fokus hanya untuk keyboard, bukan setelah klik atau seret
    svg.on('pointerdown.focus', function () { svg.classed('by-pointer', true); });
    svg.on('keydown', function (e) {
      svg.classed('by-pointer', false);
      var r = proj.rotate(), step = 12;
      var m = { ArrowLeft: [step, 0], ArrowRight: [-step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
      if (!m) return;
      e.preventDefault();
      setRotate([r[0] + m[0], r[1] + m[1]]);
    });

    /** Putar (dan perbesar) sehingga titik [lon, lat] ada di tengah. */
    function focus(lonlat, zoom, animate) {
      var to = [-lonlat[0], clampPhi(-lonlat[1]), 0];
      var s1 = R * (zoom || 1);
      if (!animate || reduce()) { proj.scale(s1); setRotate(to); return; }
      var from = proj.rotate(), s0 = proj.scale();
      var dl = ((to[0] - from[0] + 540) % 360) - 180;
      var ir = d3.interpolate([from[0], from[1]], [from[0] + dl, to[1]]), is = d3.interpolate(s0, s1);
      svg.transition().duration(900).ease(d3.easeCubicInOut).tween('rotate', function () {
        return function (t) { proj.scale(is(t)); var r = ir(t); proj.rotate([r[0], r[1], 0]); redraw(); };
      }).on('end', function () { if (o.onRotate) o.onRotate(proj.rotate()); });
    }
    function zoomBy(f) { proj.scale(Math.max(R * 0.9, Math.min(R * 4, proj.scale() * f))); redraw(); }
    function setPin(lonlat) { pinAt = lonlat || null; redraw(); }
    function setFill(fn) { land.attr('fill', fn); }
    function setLandClass(fn) { land.attr('class', function (f) { return 'land ' + fn(f); }); }

    redraw();
    return { svg: svg.node(), proj: proj, redraw: redraw, focus: focus, setPin: setPin, setFill: setFill, setLandClass: setLandClass, zoomBy: zoomBy, rotate: function () { return proj.rotate(); }, scale: function () { return proj.scale() / R; } };
  }

  window.WSMGlobe = { create: create };
})();
