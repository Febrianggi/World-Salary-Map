/* ==========================================================================
   World Salary Map: model.js
   Fungsi bersama untuk dashboard dan landing page: estimasi gaji, paparan AI dan proyeksi kelompok per negara, dan deteksi negara pengunjung.
   ========================================================================== */
(function () {
  'use strict';

  function clamp(x, a, b) { return Math.min(Math.max(x, a), b); }

  /** Premi sektor yang diredam: (rasio sektor di negara / rasio di AS-Inggris) ^ elastisitas, dibatasi. */
  function sectorAdj(D, c, o) {
    if (!o.isic || !o.sp || !c.secR) return 1;
    var r = c.secR[o.isic];
    if (!r) return 1;
    var sc = D.meta.sectorClamp || [0.75, 1.35];
    return clamp(Math.pow(r / o.sp, D.meta.sectorElasticity || 0.5), sc[0], sc[1]);
  }

  function estUSD(D, c, o) {
    if (!c || !c.g) return null;
    if (o.direct && o.direct[c.iso3]) return o.direct[c.iso3];
    var v = c.g[o.g - 1] * o.f * sectorAdj(D, c, o);
    return {v: v, lo: v*o.lo, hi: v*o.hi, year: c.year,
      bounds: o.rangeDefault ? 'group_proxy' : 'anchor_proxy',
      kind: c.groupImputed.includes(o.g) ? 'struktur' : 'model'};
  }

  function minimum(c, cur, annual) {
    if (!c || c.mw == null) return null;
    // A survey may report pay in EUR and the statutory minimum in another currency.
    var v = cur === 'PPP' ? c.mwPpp : cur === 'LCU' ? (c.mwCur === c.cur ? c.mwLcu : null) : c.mw;
    return v == null ? null : v * (annual ? 12 : 1);
  }

  function outlook(c, o) {
    if (!c || !c.employment) return null;
    var code = String(o.isco).slice(0,2);
    if (!c.employment[code]) code = code[0];
    return c.employment[code] ? Object.assign({code:code}, c.employment[code]) : null;
  }

  // A dual signal flags exposure and a shrinking group. It does not attribute a decline to AI.
  function pressure(c, o) {
    var f = outlook(c, o);
    return f && o.genAI.score >= .5 && f.decline >= .5;
  }

  /** Tebak ISO3 negara dari zona waktu browser (tanpa jaringan). */
  function detectIso(D) {
    try {
      var tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
      var iso2 = D.tz && D.tz[tz];
      if (!iso2) return null;
      for (var i = 0; i < D.countries.length; i++) if (D.countries[i].iso2 === iso2) return D.countries[i].iso3;
    } catch (e) { /* zona waktu tidak tersedia */ }
    return null;
  }

  /** Lokasi GPS (izin browser) -> ISO3 lewat batas negara di peta 1:110m, tanpa layanan luar. */
  function locateIso(D, cb) {
    if (!navigator.geolocation || !window.d3 || !window.topojson || !window.WORLD_110M) { cb(null, 'unsupported'); return; }
    navigator.geolocation.getCurrentPosition(function (pos) {
      var pt = [pos.coords.longitude, pos.coords.latitude];
      var feats = topojson.feature(window.WORLD_110M, window.WORLD_110M.objects.countries).features;
      var num = null;
      for (var i = 0; i < feats.length; i++) if (d3.geoContains(feats[i], pt)) { num = String(feats[i].id); break; }
      var iso = null;
      if (num) D.countries.forEach(function (c) { if (String(c.num) === num) iso = c.iso3; });
      if (!iso) {
        // titik di luar poligon 1:110m (pulau kecil): ambil negara dengan titik tengah terdekat
        var best = Infinity;
        D.countries.forEach(function (c) { if (!c.pt) return; var d = d3.geoDistance(pt, c.pt); if (d < best) { best = d; iso = c.iso3; } });
        if (best > 0.08) iso = null;
      }
      cb(iso, iso ? null : 'notfound');
    }, function (err) { cb(null, err && err.code === 1 ? 'denied' : 'error'); }, { timeout: 12000, maximumAge: 600000 });
  }

  window.WSM = { clamp: clamp, sectorAdj: sectorAdj, estUSD: estUSD, outlook: outlook, pressure: pressure, minimum: minimum, detectIso: detectIso, locateIso: locateIso };
})();
