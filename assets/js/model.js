/* ==========================================================================
   World Salary Map: model.js
   Fungsi bersama untuk dashboard, halaman depan, dan asisten: pembuat elemen, bahasa, nama, median, estimasi gaji, proyeksi kelompok, dan deteksi negara pengunjung.
   ========================================================================== */
(function () {
  'use strict';

  function clamp(x, a, b) { return Math.min(Math.max(x, a), b); }
  function median(a) {
    var x = a.filter(function (v) { return v != null && isFinite(v); }).sort(function (p, q) { return p - q; });
    if (!x.length) return null;
    var m = Math.floor(x.length / 2);
    return x.length % 2 ? x[m] : (x[m - 1] + x[m]) / 2;
  }
  function norm(t) { return String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  /** Baca (tanpa v) atau simpan preferensi; diam bila localStorage diblokir. */
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } return null; }
  /** Bahasa tersimpan, atau tebakan dari bahasa browser. */
  function savedLang() {
    var s = store('pgd-lang');
    if (s === 'id' || s === 'en') return s;
    return /^id\b|^in\b|^ms\b/i.test(navigator.language || '') ? 'id' : 'en';
  }

  function append(e, k) {
    if (k == null || k === false) return;
    if (Array.isArray(k)) { k.forEach(function (x) { append(e, x); }); return; }
    e.appendChild(k.nodeType ? k : document.createTextNode(String(k)));
  }
  /** Buat elemen HTML. Teks selalu lewat textContent, jadi aman dari injeksi HTML. */
  function h(tag, attrs) {
    var e = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      var v = attrs[k];
      if (v == null || v === false) return;
      if (k === 'class') e.className = v;
      else if (k === 'text') e.textContent = v;
      else if (k === 'style' && typeof v === 'object') Object.assign(e.style, v);
      else if (k.slice(0, 2) === 'on' && typeof v === 'function') e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v === true ? '' : v);
    });
    for (var i = 2; i < arguments.length; i++) append(e, arguments[i]);
    return e;
  }

  /** Nama negara, pekerjaan, sektor, dan benua dalam bahasa `lang` ('id' atau 'en'). */
  var NAMES = {
    country: function (D, lang, c) { return lang === 'en' ? (c.nameEn || c.name) : c.name; },
    job: function (D, lang, o) { return lang === 'en' ? o.en : o.name; },
    sector: function (D, lang, k) { return lang === 'en' ? D.en.sectors[k] : D.sectors.find(function (s) { return s.key === k; }).name; },
    continent: function (D, lang, k) { return (lang === 'en' ? D.en.continents : D.continents)[k]; }
  };

  /** 7 warna berurutan dari variabel CSS (gelap ke terang di mode gelap, terang ke gelap di mode terang). */
  function ramp() {
    var cs = getComputedStyle(document.documentElement);
    var f = d3.interpolateLab(cs.getPropertyValue('--ramp-lo').trim(), cs.getPropertyValue('--ramp-hi').trim());
    return [0, 1, 2, 3, 4, 5, 6].map(function (i) { return f(0.06 + i * 0.94 / 6); });
  }

  var CONT_ORDER = ['AS', 'EU', 'AF', 'NA', 'SA', 'OC'];
  var AGG_MIN_YEAR = 2015;  // angka wilayah hanya memakai data dari tahun ini ke atas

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
      kind: c.groupImputed.includes(o.g) ? 'imputed_group' : 'model'};
  }

  function minimum(c, cur, annual) {
    if (!c || c.mw == null) return null;
    // A survey may report pay in EUR and the statutory minimum in another currency.
    var v = cur === 'PPP' ? c.mwPpp : cur === 'LCU' ? (c.mwCur === c.cur ? c.mwLcu : null) : c.mw;
    return v == null ? null : v * (annual ? 12 : 1);
  }

  /** Alasan sebuah negara tidak punya angka gaji. */
  function payGapText(c, lang) {
    var t = {
      none: ['ILOSTAT belum menerbitkan data gaji untuk negara ini.', 'ILOSTAT publishes no pay data for this country.'],
      too_old: ['Data gaji resmi terakhir berasal dari tahun ' + c.payGapYear + ', terlalu lama untuk dipakai.', 'The latest official pay figure dates from ' + c.payGapYear + ', too old to use.'],
      failed_check: ['Angka gaji di ILOSTAT tidak masuk akal dibandingkan PDB per kapita, jadi tidak dipakai.', 'The ILOSTAT pay figure is implausible next to GDP per capita, so it is not used.']
    }[c.payGap];
    return t ? t[lang === 'en' ? 1 : 0] : '';
  }

  /** Prospek 2029: riwayat negara itu sendiri, atau acuan kawasan (regional: true) bila riwayatnya tidak ada. */
  function outlook(c, o) {
    if (!c) return null;
    var code = String(o.isco).slice(0,2);
    if (c.employment) {
      if (!c.employment[code]) code = code[0];
      return c.employment[code] ? Object.assign({code:code}, c.employment[code]) : null;
    }
    return c.regional && c.regional[code] ? Object.assign({code:code, regional:true}, c.regional[code]) : null;
  }

  // A dual signal flags exposure and a shrinking group. It does not attribute a decline to AI.
  // It needs the country's own history: a regional reference says too little about one labour market.
  function pressure(c, o) {
    var f = outlook(c, o);
    return f && !f.regional && o.genAI.score >= .5 && f.decline >= .5;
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

  window.WSM = { h: h, clamp: clamp, median: median, norm: norm, store: store, savedLang: savedLang, NAMES: NAMES, ramp: ramp, CONT_ORDER: CONT_ORDER, AGG_MIN_YEAR: AGG_MIN_YEAR, sectorAdj: sectorAdj, estUSD: estUSD, payGapText: payGapText, outlook: outlook, pressure: pressure, minimum: minimum, detectIso: detectIso, locateIso: locateIso };
})();
