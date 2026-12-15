/* ==========================================================================
   Peta Gaji Dunia / World Salary Map: model.js
   Fungsi bersama untuk dashboard dan landing page: estimasi gaji, peluang
   tergeser 2029 per negara, dan deteksi negara pengunjung.
   ========================================================================== */
(function () {
  'use strict';

  function clamp(x, a, b) { return Math.min(Math.max(x, a), b); }
  function sigmoid(z) { return 1 / (1 + Math.exp(-z)); }
  function logit(p) { p = clamp(p, 1e-6, 1 - 1e-6); return Math.log(p / (1 - p)); }

  /** Premi sektor yang diredam: (rasio sektor di negara / rasio di AS-Inggris) ^ elastisitas, dibatasi. */
  function sectorAdj(D, c, o) {
    if (!o.isic || !o.sp || !c.secR) return 1;
    var r = c.secR[o.isic];
    if (!r) return 1;
    var sc = D.meta.sectorClamp || [0.75, 1.35];
    return clamp(Math.pow(r / o.sp, D.meta.sectorElasticity || 0.5), sc[0], sc[1]);
  }

  /** Estimasi gaji bulanan (US$) satu pekerjaan di satu negara; AS dan Inggris memakai data resmi. */
  function estUSD(D, c, o) {
    if (!c) return null;
    if (c.iso3 === 'USA' && o.us) return { v: o.us.mean / 12, lo: o.us.p25 / 12, hi: o.us.p75 / 12, kind: 'bls' };
    var ukfx = D.meta.ukFx;
    if (c.iso3 === 'GBR' && o.uk && ukfx) {
      var m = o.uk.mean / ukfx / 12;
      return { v: m, lo: o.uk.p25 ? o.uk.p25 / ukfx / 12 : m * o.lo, hi: o.uk.p75 ? o.uk.p75 / ukfx / 12 : m * o.hi, kind: 'ons' };
    }
    if (!c.g) return null;
    var base = c.g[o.g - 1];
    if (!base) return null;
    var v = base * o.f * sectorAdj(D, c, o);
    return { v: v, lo: v * o.lo, hi: v * o.hi, kind: c.method === 'estimasi' ? 'struktur' : 'model' };
  }

  /** Penyesuaian log-odds negara dari model panel ILO (nol untuk AS dan negara tanpa data upah).
      Interaksi upah x paparan memakai peluang komputerisasi dan paparan LLM pekerjaan itu sendiri. */
  function countryOffset(D, c, o) {
    var B = D.forecast && D.forecast.b;
    if (!B || !c || c.lwz == null) return 0;
    var g = B.g2[String(o.isco).slice(0, 2)] || B.g1[String(o.isco).slice(0, 1)] || [0, 0];
    var xz = o.fo != null ? (o.fo - B.mu[0]) / B.sd[0] : g[0];
    var lz = o.llm != null ? (o.llm - B.mu[1]) / B.sd[1] : g[1];
    var b = B.b, dw = c.lwz - B.wUS;
    // paling jauh menghapus pengaruh peluang komputerisasi (batas cap), tidak membaliknya
    return b[3] * dw + Math.max(b[4] * dw, -B.cap) * xz + b[5] * dw * lz;
  }

  /** Peluang tergeser hingga 2029 untuk pekerjaan o di negara c (tanpa negara: model dasar AS). */
  function p29(D, c, o) {
    if (o.p29 == null) return null;
    if (!c) return o.p29;
    return sigmoid(logit(o.p29) + countryOffset(D, c, o));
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

  window.WSM = { clamp: clamp, sigmoid: sigmoid, logit: logit, sectorAdj: sectorAdj, estUSD: estUSD, countryOffset: countryOffset, p29: p29, detectIso: detectIso, locateIso: locateIso };
})();
