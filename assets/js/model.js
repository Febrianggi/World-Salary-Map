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
  /* Kotak jajar genjang yang tingginya berubah (lihat "bentuk" di style.css): tingginya diteruskan ke --h agar pergeseran sisinya tetap. */
  var BOX = /(^| )(card|lead-block|answer|find|filterbar|drawer|wsm-panel|tile|sector-card|claim-card|int-btn|note|hl2029|more-filters|is29|search-pop|tooltip|wsm-nudge|wsm-msg|sp-item|bar-row)( |$)/;
  var boxes = window.ResizeObserver && new ResizeObserver(function (list) {
    list.forEach(function (x) { if (x.target.offsetHeight) x.target.style.setProperty('--h', x.target.offsetHeight + 'px'); });
  });
  function measure(e) { if (boxes && BOX.test(e.className)) boxes.observe(e, { box: 'border-box' }); }
  if (boxes) document.querySelectorAll('body [class]').forEach(measure);   // kotak yang sudah ada di HTML

  /** Buat elemen HTML. Teks selalu lewat textContent, jadi aman dari injeksi HTML. */
  function h(tag, attrs) {
    var e = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      var v = attrs[k];
      if (v == null || v === false) return;
      if (k === 'class') { e.className = v; measure(e); }
      else if (k === 'text') e.textContent = v;
      else if (k === 'style' && typeof v === 'object') Object.keys(v).forEach(function (p) { if (p.slice(0, 2) === '--') e.style.setProperty(p, v[p]); else e.style[p] = v[p]; });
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

  /** Perubahan gaji rata-rata, harga, dan daya beli dari awal sampai akhir deret, dalam persen. */
  function payPower(c) {
    var s = c && c.payHist;
    if (!s) return null;
    var pay = s.n[s.n.length - 1] / s.n[0], price = 1 / s.p[0];
    return { from: s.y[0], to: s.y[s.y.length - 1], pay: (pay - 1) * 100, price: (price - 1) * 100, real: (pay / price - 1) * 100 };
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

  var EDU_RANK = { N: 0, H: 1, P: 2, S: 2, A: 3, B: 4, M: 5, D: 6 };
  // Bobot redaksi, bukan hasil model: minat, gaji, prospek, ketahanan AI.
  var PRIORITY = { bal: [40, 20, 20, 20], pay: [30, 50, 10, 10], out: [30, 10, 50, 10], ai: [30, 10, 10, 50] };

  function corr(a, b) {
    var ma = a.reduce(function (p, q) { return p + q; }) / a.length, mb = b.reduce(function (p, q) { return p + q; }) / b.length, x = 0, u = 0, v = 0;
    a.forEach(function (_, i) { x += (a[i] - ma) * (b[i] - mb); u += Math.pow(a[i] - ma, 2); v += Math.pow(b[i] - mb, 2); });
    return x / Math.sqrt(u * v);
  }
  /** Peringkat persentil 0-1 di antara semua pekerjaan; nilai kosong tetap null. */
  function ranks(vals) {
    var s = vals.filter(function (v) { return v != null; });
    return vals.map(function (v) {
      if (v == null) return null;
      var below = 0, same = 0;
      s.forEach(function (w) { if (w < v) below++; else if (w === v) same++; });
      return (below + same / 2) / s.length;
    });
  }

  /** Pekerjaan dari jurusan lain yang berbagi minimal dua pekerjaan khas (satu, bila tidak ada). Yang ada di lebih dari 6 jurusan (dosen, guru SMA) tidak dihitung khas. */
  function nearJobs(D, major) {
    var n = {}, out = {};
    D.majors.forEach(function (m) { m.jobs.forEach(function (j) { n[j] = (n[j] || 0) + 1; }); });
    var own = major.jobs.filter(function (j) { return n[j] <= 6; });
    var shared = D.majors.map(function (m) { return m === major ? 0 : m.jobs.filter(function (j) { return own.indexOf(j) >= 0; }).length; });
    var need = Math.min(2, Math.max.apply(null, shared)) || 1;
    D.majors.forEach(function (m, i) { if (shared[i] >= need) m.jobs.forEach(function (j) { out[j] = true; }); });
    return out;
  }

  /** Bobot dari nama prioritas ('pay') atau susunan sendiri ('50-20-20-10'); yang tidak terbaca atau nol semua menjadi Seimbang. */
  function weights(priority) {
    if (Object.prototype.hasOwnProperty.call(PRIORITY, priority)) return PRIORITY[priority];
    var w = /^\d{1,3}(-\d{1,3}){3}$/.test(priority || '') ? priority.split('-').map(Number) : [];
    return w.some(Boolean) ? w : PRIORITY.bal;
  }
  /**
   * Semua susunan bobot kelipatan 5% untuk faktor yang punya data: 1.771 untuk empat faktor, 231 untuk tiga.
   * Tetap, jadi angka kestabilan selalu sama untuk pilihan yang sama.
   */
  function weightGrid(used) {
    var out = [];
    (function add(k, left, w) {
      if (k === 4) { if (!left) out.push(w); return; }
      for (var x = 0; x <= (used[k] ? left : 0); x++) add(k + 1, left - x, w.concat(x));
    })(0, 20, []);
    return out;
  }

  /**
   * Urutkan pekerjaan untuk satu orang. q: { interests: 'IC' (urut, maks. 3), major: id, edu: 'B', priority: 'bal' atau '50-20-20-10' }.
   * Tiap faktor adalah peringkat pekerjaan itu di antara seluruh katalog, jadi satuannya sama.
   * Hasil: main (di dalam jurusan; tanpa jurusan: semua pekerjaan dengan minat 25% teratas) dan other (di luar jurusan,
   * minat 25% teratas, dari jurusan yang berdekatan dan paling tinggi S1; bila tidak ada, pekerjaan yang
   * tidak menuntut gelar). Di dua daftar yang luas itu, satu kode ISCO empat digit hanya tampil sekali; sisanya disebut di `alike`.
   */
  function recommend(D, c, q) {
    var jobs = D.occupations, want = 'RIASEC'.split('').map(function (k) { var i = (q.interests || '').indexOf(k); return i < 0 ? 0 : 3 - i; });
    var some = want.some(Boolean), major = q.major && D.majors.find(function (m) { return m.id === q.major; });
    var f = [
      ranks(jobs.map(function (o) { return some ? corr(want, o.ri) : null; })),
      ranks(jobs.map(function (o) { var e = estUSD(D, c, o); return e && e.v; })),
      ranks(jobs.map(function (o) { var x = outlook(c, o); return x && -x.decline; })),
      ranks(jobs.map(function (o) { return -o.genAI.score; }))
    ];
    var used = f.map(function (x) { return x.some(function (v) { return v != null; }); });
    var cap = q.edu ? EDU_RANK[q.edu] : 9;
    var list = jobs.map(function (o, i) { return { o: o, f: f.map(function (x) { return x[i]; }), inMajor: !major || major.jobs.indexOf(o.id) >= 0 }; })
      .filter(function (r) { return !(r.o.ep && EDU_RANK[r.o.ep.edu] > cap); });
    // Faktor tanpa data dianggap di tengah (0,5) untuk satu pekerjaan, atau dilepas bila kosong untuk semua.
    function score(r, w) {
      var t = 0, n = 0;
      w.forEach(function (x, k) { if (used[k]) { t += x * (r.f[k] == null ? 0.5 : r.f[k]); n += x; } });
      return n ? t / n : 0.5;   // bobot hanya pada faktor yang datanya kosong: semua setara
    }
    var grid = weightGrid(used);
    function top(pool, w) { return pool.slice().sort(function (a, b) { return score(b, w) - score(a, w) || a.o.id.localeCompare(b.o.id); }); }
    function pick(pool, wide) {
      var w = weights(q.priority), out = top(pool, w), seen = {};
      if (wide) out = pool = out.filter(function (r) {
        var first = seen[r.o.isco];
        if (first) { first.alike.push(r.o); return false; }
        seen[r.o.isco] = r; r.alike = []; return true;
      });
      out.forEach(function (r) { r.score = score(r, w); });
      // Kestabilan: seberapa sering pekerjaan ini masuk `within` besar bila bobotnya diganti. Tidak bermakna bila pilihannya hanya sedikit.
      out.within = pool.length > 20 ? 10 : 3;
      if (pool.length > 2 * 3) {
        out.forEach(function (r) { r.stable = 0; });
        grid.forEach(function (g) {
          var s = pool.map(function (r) { return score(r, g); }), cut = s.slice().sort(function (a, b) { return b - a; })[out.within - 1];
          pool.forEach(function (r, i) { if (s[i] >= cut) r.stable += 1 / grid.length; });
        });
      }
      return out;
    }
    function beyond() {
      var near = nearJobs(D, major), edu = function (r) { return r.o.ep ? EDU_RANK[r.o.ep.edu] : 9; };
      var fit = list.filter(function (r) { return !r.inMajor && r.f[0] >= 0.75; });
      var a = pick(fit.filter(function (r) { return near[r.o.id] && edu(r) <= EDU_RANK.B; }), true);
      a.near = a.length > 0;
      return a.near ? a : pick(fit.filter(function (r) { return edu(r) <= EDU_RANK.S; }), true);
    }
    return { used: used, major: major, tries: grid.length,
      main: pick(list.filter(function (r) { return r.inMajor && (major || !some || r.f[0] >= 0.75); }), !major),
      other: major && some ? beyond() : [] };
  }

  /**
   * Pekerjaan yang dekat dengan `from`: berbagi minimal satu keterampilan utama dan profil minatnya mirip (korelasi 0,8 ke atas).
   * goal: 'pay' = gaji minimal 10% lebih tinggi, 'ai' = paparan GenAI minimal 5 poin lebih rendah, 'both' = keduanya.
   * Yang paling dekat di atas. up: umumnya menuntut pendidikan lebih tinggi (tanpa ijazah dan SMA dianggap setara).
   */
  function careerMoves(D, c, from, goal) {
    var now = estUSD(D, c, from), edu = function (o) { return o.ep ? Math.max(1, EDU_RANK[o.ep.edu]) : 9; };
    return D.occupations.map(function (o) {
      var e = estUSD(D, c, o);
      return { o: o, shared: o.skills.filter(function (k) { return from.skills.indexOf(k) >= 0; }), learn: o.skills.filter(function (k) { return from.skills.indexOf(k) < 0; }),
        fit: corr(from.ri, o.ri), usd: e && e.v, pay: e && now ? e.v / now.v - 1 : null, ai: Math.round(o.genAI.score * 100) - Math.round(from.genAI.score * 100), up: edu(o) > edu(from) };
    }).filter(function (m) {
      return m.o !== from && m.shared.length && m.fit >= 0.8 && (goal === 'ai' || m.pay >= 0.1) && (goal === 'pay' || m.ai <= -5);
    }).sort(function (a, b) { return b.shared.length - a.shared.length || b.fit - a.fit; });
  }

  /**
   * Tombol tema. Mengikuti perangkat sampai pengunjung memilih sendiri, dan ikut berubah bila tema diganti di tab lain.
   * onChange dipanggil sesudahnya untuk bagian yang warnanya digambar lewat skrip (globe). Hasil: fungsi untuk memperbarui label.
   */
  function bindTheme(btn, L, onChange) {
    var root = document.documentElement, device = window.matchMedia('(prefers-color-scheme: dark)');
    function chosen() { var t = store('pgd-theme'); return t === 'dark' || t === 'light' ? t : null; }
    function label() {
      var t = root.getAttribute('data-theme') === 'dark' ? L('Ganti ke tema terang', 'Switch to light theme') : L('Ganti ke tema gelap', 'Switch to dark theme');
      btn.setAttribute('aria-label', t); btn.title = t;
    }
    function apply(t) {
      if (t === root.getAttribute('data-theme')) return;
      root.setAttribute('data-theme', t);
      document.querySelector('meta[name="theme-color"]').content = t === 'dark' ? '#070B12' : '#EEF2FF';
      label(); onChange();
    }
    btn.addEventListener('click', function () { var t = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'; store('pgd-theme', t); apply(t); });
    function follow() { apply(chosen() || (device.matches ? 'dark' : 'light')); }
    if (device.addEventListener) device.addEventListener('change', follow);
    window.addEventListener('storage', function (e) { if (e.key === 'pgd-theme') follow(); });
    label(); return label;
  }

  var OLD_YEAR = 2018;   // data gaji sebelum tahun ini ditandai lama dan tidak ikut peringkat negara

  /**
   * Bandingkan satu pekerjaan antarnegara menurut daya beli (PPP$ per bulan). q: { area: 'AS' atau '', picks: [iso3], n: 5 }.
   * Hasil: home, lalu list berisi n negara teratas di area itu dan negara pilihan. times = daya beli dibanding negara asal.
   */
  function whereToWork(D, home, o, q) {
    function row(c) {
      var e = estUSD(D, c, o);
      return e && c.ppp ? { c: c, usd: e.v, ppp: e.v * c.ppp, year: e.year, old: e.year < OLD_YEAR } : null;
    }
    var all = D.countries.map(row).filter(function (r) { return r && !r.old; }).sort(function (a, b) { return b.ppp - a.ppp; });
    all.forEach(function (r, i) { r.rank = i + 1; });
    var find = function (c) { return all.find(function (r) { return r.c === c; }) || row(c); };
    var me = home && find(home), list = all.filter(function (r) { return r.c !== home && (!q.area || r.c.cont === q.area); }).slice(0, q.n == null ? 5 : q.n);
    (q.picks || []).forEach(function (iso) {
      var c = D.countries.find(function (x) { return x.iso3 === iso; }), r = c && c !== home && find(c);
      if (r) { r.pick = true; if (list.indexOf(r) < 0) list.push(r); }
    });
    list.sort(function (a, b) { return b.ppp - a.ppp; });
    list.forEach(function (r) { r.times = me ? r.ppp / me.ppp : null; });
    return { home: me, list: list, n: all.length };
  }
  /** Gaji dalam mata uang negara tujuan yang daya belinya sama dengan `amount` di negara asal. */
  function samePower(from, to, amount) {
    return from && to && from.fx && from.ppp && to.fx && to.ppp ? amount / from.fx * from.ppp / to.ppp * to.fx : null;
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

  /** Isi kartu untuk satu pekerjaan di satu negara, selalu per bulan dalam mata uang setempat. */
  function jobCard(D, lang, c, o) {
    var L = function (id, en) { return lang === 'en' ? en : id; }, e = estUSD(D, c, o), foreign = c.fx && c.cur && c.cur !== 'USD', num = function (v, opt) { return new Intl.NumberFormat(lang === 'en' ? 'en-US' : 'id-ID', opt).format(v); };
    var usd = function (v) { return 'US$ ' + num(v, { maximumFractionDigits: 0 }); };
    var pay = function (v) { return foreign ? num(v * c.fx, { style: 'currency', currency: c.cur, notation: v * c.fx >= 1e5 ? 'compact' : 'standard', maximumFractionDigits: v * c.fx >= 1e5 ? 1 : 0 }) : usd(v); };
    var official = { bls: 'BLS', ons: 'ONS' }[e.kind];
    return {
      title: [NAMES.job(D, lang, o), L('di ', 'in ') + NAMES.country(D, lang, c)], value: pay(e.v),
      note: L('rata-rata per bulan', 'average per month') + (foreign ? L(', setara ', ', about ') + usd(e.v) : ''),
      range: { lo: e.lo, avg: e.v, hi: e.hi, loText: pay(e.lo), hiText: pay(e.hi), label: L('Separuh pekerja di tengah', 'Middle half of workers') },
      source: (official ? L('Data resmi ', 'Official data from the ') + official : L('Perkiraan dari data ILO', 'Estimate from ILO data')) + ', ' + e.year,
      name: o.id + '-' + c.iso3.toLowerCase()
    };
  }
  /**
   * Gambar 1200 x 630 untuk dibagikan, dengan warna tema yang sedang dipakai. x: { title, value, note, range atau bars: [[label, persen, teks]], source, name }.
   * Ponsel membuka menu berbagi, perangkat lain mengunduh PNG. Hasil: 'saved', 'shared', 'closed' (dibatalkan), atau 'failed'.
   */
  function shareCard(x) {
    var cv = document.createElement('canvas'), g = cv.getContext('2d'), css = getComputedStyle(document.documentElement), logo = new Image();
    var col = function (n) { return css.getPropertyValue(n).trim(); }, HEAD = '"Space Grotesk", sans-serif', BODY = '"Open Sans", sans-serif';
    cv.width = 1200; cv.height = 630;
    function text(t, left, y, size, weight, font, color, max) {   // mengecil sampai muat
      for (g.font = weight + ' ' + size + 'px ' + font; max && size > 18 && g.measureText(t).width > max; size -= 2) g.font = weight + ' ' + (size - 2) + 'px ' + font;
      g.fillStyle = col(color); g.fillText(t, left, y);
    }
    function bar(left, right, y, color) { g.lineCap = 'round'; g.lineWidth = 18; g.strokeStyle = col(color); g.beginPath(); g.moveTo(left, y); g.lineTo(right, y); g.stroke(); }
    function draw() {
      var bg = g.createLinearGradient(0, 0, 1200, 630); bg.addColorStop(0, col('--page-a')); bg.addColorStop(1, col('--page-b'));
      g.fillStyle = bg; g.fillRect(0, 0, 1200, 630);
      // panel miring bersudut bulat, bentuk yang sama dengan kotak di situs
      g.beginPath(); g.moveTo(84, 54); g.lineTo(1146, 54); g.lineTo(1116, 576); g.lineTo(54, 576); g.closePath();
      g.lineJoin = 'round'; g.lineWidth = 42; g.strokeStyle = col('--hair-strong'); g.stroke();
      g.lineWidth = 38; g.fillStyle = g.strokeStyle = col('--sheet-a'); g.stroke(); g.fill();
      g.drawImage(logo, 866, 78, 230, 230);
      text('World Salary Map', 96, 108, 28, 600, HEAD, '--ink-2');
      g.font = '600 36px ' + HEAD;
      if (g.measureText(x.title.join(' ')).width <= 740) text(x.title.join(' '), 96, 188, 46, 600, HEAD, '--ink', 740);
      else x.title.forEach(function (t, i) { text(t, 96, 160 + i * 42, 34, 600, HEAD, '--ink', 740); });
      text(x.value, 92, 312, 118, 700, HEAD, '--data', 740);
      text(x.note, 96, 366, 30, 400, BODY, '--ink-2', 980);
      if (x.range) {
        var r = x.range, end = r.hi * 1.25, at = function (v) { return 106 + 970 * v / end; };
        bar(106, 1076, 442, '--inset-2'); bar(at(r.lo), at(r.hi), 442, '--data');
        g.beginPath(); g.arc(at(r.avg), 442, 13, 0, 7); g.fillStyle = col('--sheet-a'); g.fill(); g.lineWidth = 5; g.strokeStyle = col('--ink'); g.stroke();
        text(r.label + ': ' + r.loText + ' – ' + r.hiText, 96, 498, 28, 600, BODY, '--ink', 980);
      } else {
        var top = Math.max.apply(null, x.bars.map(function (b) { return Math.abs(b[1]); })) || 1;
        x.bars.forEach(function (b, i) { var y = 428 + i * 50; text(b[0], 96, y + 10, 28, 400, BODY, '--ink-2'); bar(236, 236 + 620 * Math.abs(b[1]) / top, y, i ? '--ink-3' : '--data'); text(b[2], 276 + 620 * Math.abs(b[1]) / top, y + 10, 28, 600, BODY, '--ink'); });
      }
      text(x.source, 96, 562, 24, 400, BODY, '--ink-2', 480);
      g.textAlign = 'right'; text('gregopradana-ship-it.github.io/World-Salary-Map', 1100, 562, 24, 400, BODY, '--ink-2');
      return new Promise(function (ok, no) { cv.toBlob(function (b) { return b ? ok(b) : no(); }, 'image/png'); });
    }
    var svg = document.querySelector('.brand-mark').cloneNode(true);
    svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); svg.setAttribute('width', 460); svg.setAttribute('height', 460);
    logo.src = 'data:image/svg+xml,' + encodeURIComponent(svg.outerHTML);
    return Promise.all([logo.decode(), document.fonts.load('700 118px "Space Grotesk"'), document.fonts.load('600 28px "Open Sans"')]).then(draw).then(function (blob) {
      var file = new File([blob], 'world-salary-map-' + x.name + '.png', { type: 'image/png' });
      if (window.matchMedia('(pointer: coarse)').matches && navigator.canShare && navigator.canShare({ files: [file] })) {
        return navigator.share({ files: [file], title: x.title.join(' ') }).then(function () { return 'shared'; }, function (e) { if (e.name === 'AbortError') return 'closed'; throw e; });
      }
      var a = h('a', { href: URL.createObjectURL(blob), download: file.name }); a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 3000);
      return 'saved';
    }).catch(function () { return 'failed'; });
  }
  /** Tombol yang membuat kartu dari isi terbaru. say menerima kalimat hasilnya. */
  function shareButton(btn, L, make, say) {
    btn.addEventListener('click', function () {
      btn.disabled = true; btn.setAttribute('aria-busy', 'true');
      shareCard(make()).then(function (r) {
        btn.disabled = false; btn.removeAttribute('aria-busy'); btn.focus();
        say({ saved: L('Gambar tersimpan di folder unduhan.', 'The image is in your downloads folder.'), shared: L('Gambar dibagikan.', 'The image was shared.'), closed: '', failed: L('Gambar gagal dibuat. Coba lagi, atau ambil tangkapan layar.', 'The image could not be made. Try again, or take a screenshot.') }[r]);
      });
    });
    return btn;
  }

  window.WSM = { h: h, measure: measure, clamp: clamp, median: median, norm: norm, store: store, savedLang: savedLang, NAMES: NAMES, ramp: ramp, bindTheme: bindTheme, CONT_ORDER: CONT_ORDER, AGG_MIN_YEAR: AGG_MIN_YEAR, sectorAdj: sectorAdj, estUSD: estUSD, payGapText: payGapText, payPower: payPower, jobCard: jobCard, shareButton: shareButton, outlook: outlook, pressure: pressure, minimum: minimum, recommend: recommend, PRIORITY: PRIORITY, weights: weights, whereToWork: whereToWork, careerMoves: careerMoves, samePower: samePower, detectIso: detectIso, locateIso: locateIso };
})();
