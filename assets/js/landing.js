/* ==========================================================================
   World Salary Map: landing.js
   Halaman depan: kalimat interaktif "Sebagai [pekerjaan] di [negara]" yang
   langsung menjawab gaji dan risiko AI, peta latar, tiga temuan.
   Memakai data/data.js dan assets/js/model.js yang sama dengan dashboard.
   ========================================================================== */
(function () {
  'use strict';
  var D = window.DASHBOARD_DATA, W = window.WSM;
  if (!D || !W) return;

  var $ = function (s) { return document.querySelector(s); };
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } return null; }
  function el(tag, attrs, kids) {
    var n = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      var v = attrs[k];
      if (v == null) return;
      if (k === 'text') n.textContent = v;
      else if (k === 'class') n.className = v;
      else if (k === 'style') Object.keys(v).forEach(function (s) { n.style[s] = v[s]; });
      else n.setAttribute(k, v);
    });
    (kids || []).forEach(function (c) { if (c != null) n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return n;
  }

  // ------------------------------------------------------------------ bahasa
  var LANG = (function () {
    var s = store('pgd-lang');
    if (s === 'id' || s === 'en') return s;
    return /^id\b|^in\b|^ms\b/i.test(navigator.language || '') ? 'id' : 'en';
  })();
  function L(id, en) { return LANG === 'en' ? en : id; }
  var NF0, NF1, NF2;
  function setFormats() {
    var loc = LANG === 'en' ? 'en-US' : 'id-ID';
    NF0 = new Intl.NumberFormat(loc, { maximumFractionDigits: 0 });
    NF1 = new Intl.NumberFormat(loc, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
    NF2 = new Intl.NumberFormat(loc, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function pp(p) { if (p == null) return '–'; return NF1.format(p * 100) + '%'; }
  function cName(c) { return LANG === 'en' ? (c.nameEn || c.name) : c.name; }
  function jobName(o) { return LANG === 'en' ? o.en : o.name; }
  function secName(k) { return LANG === 'en' ? D.en.sectors[k] : sectorBy.get(k).name; }
  function contName(k) { return LANG === 'en' ? D.en.continents[k] : D.continents[k]; }
  function median(a) {
    var x = a.filter(function (v) { return v != null && isFinite(v); }).sort(function (p, q) { return p - q; });
    if (!x.length) return null;
    var m = Math.floor(x.length / 2);
    return x.length % 2 ? x[m] : (x[m - 1] + x[m]) / 2;
  }
  function usd(v) { return 'US$ ' + NF0.format(v); }
  function local(v, cur) {
    var big = Math.abs(v) >= 100000;
    try {
      return new Intl.NumberFormat(LANG === 'en' ? 'en-US' : 'id-ID', { style: 'currency', currency: cur, notation: big ? 'compact' : 'standard', maximumFractionDigits: big ? 1 : 0 }).format(v);
    } catch (e) { return cur + ' ' + NF0.format(v); }
  }

  // ------------------------------------------------------------------ data
  var CONT_ORDER = ['AS', 'EU', 'AF', 'NA', 'SA', 'OC'];
  var AGG_MIN_YEAR = 2015;
  var occ = D.occupations.filter(function (o) { return o.genAI != null; });
  var byId = new Map(D.occupations.map(function (o) { return [o.id, o]; }));
  var byIso = new Map(D.countries.map(function (c) { return [c.iso3, c]; }));
  var byNum = new Map(D.countries.map(function (c) { return [String(c.num), c]; }));
  var sectorBy = new Map(D.sectors.map(function (s) { return [s.key, s]; }));

  var state = { job: 'kasir', iso: 'USA', how: 'default' };
  if (!byId.has(state.job)) state.job = occ[0].id;
  var guess = W.detectIso(D);
  if (guess && byIso.has(guess)) { state.iso = guess; state.how = 'tz'; }

  function ranked(c) {
    return occ.map(function (o) { return { o: o, p: o.genAI.score }; }).sort(function (a, b) { return b.p - a.p; });
  }

  // ------------------------------------------------------------------ pilihan
  function fillSelects() {
    var sj = $('#sel-job'); sj.textContent = '';
    D.sectors.forEach(function (s) {
      var list = occ.filter(function (o) { return o.sector === s.key; });
      if (!list.length) return;
      var g = el('optgroup', { label: secName(s.key) });
      list.sort(function (a, b) { return jobName(a).localeCompare(jobName(b), LANG); })
        .forEach(function (o) { g.appendChild(el('option', { value: o.id, text: jobName(o) })); });
      sj.appendChild(g);
    });
    sj.value = state.job;
    var sc = $('#sel-country'); sc.textContent = '';
    CONT_ORDER.forEach(function (k) {
      var list = D.countries.filter(function (c) { return c.cont === k; });
      if (!list.length) return;
      var g = el('optgroup', { label: contName(k) });
      list.sort(function (a, b) { return cName(a).localeCompare(cName(b), LANG); })
        .forEach(function (c) { g.appendChild(el('option', { value: c.iso3, text: cName(c) })); });
      sc.appendChild(g);
    });
    sc.value = state.iso;
    sj.setAttribute('aria-label', L('Pekerjaan', 'Occupation'));
    sc.setAttribute('aria-label', L('Negara', 'Country'));
  }

  // ------------------------------------------------------------------ jawaban
  function renderAnswer() {
    var o = byId.get(state.job), c = byIso.get(state.iso);
    $('#job-v').textContent = jobName(o);
    $('#country-v').textContent = cName(c);
    $('[data-i="as"]').textContent = L('Sebagai', /^[aeiou]/i.test(o.en) ? 'As an' : 'As a');

    var est = W.estUSD(D, c, o);
    $('#pay-k').textContent = L('Perkiraan gaji rata-rata', 'Estimated average pay');
    if (est) {
      var hasLocal = c.fx && c.cur && c.cur !== 'USD';
      $('#pay-v').textContent = hasLocal ? local(est.v * c.fx, c.cur) : usd(est.v);
      var basis = est.kind === 'bls' ? L('data resmi BLS', 'official BLS data') : est.kind === 'ons' ? L('data resmi ONS', 'official ONS data') : est.kind === 'ons_imputed' ? L('imputasi ONS','imputed ONS mean') : est.kind === 'struktur' ? L('kelompok diimputasi','imputed group') : L('estimasi model','model estimate');
      $('#pay-s').textContent = L('per bulan', 'per month') + (hasLocal ? ', ' + L('setara ', 'about ') + usd(est.v) : '') + '; ' + basis + (est.year ? ' (' + est.year + ')' : '');
    } else {
      $('#pay-v').textContent = L('Belum ada', 'Not yet');
      $('#pay-s').textContent = L('ILOSTAT belum punya data upah negara ini. Pilih negara lain atau lihat dashboard.', 'ILOSTAT has no wage data for this country yet. Pick another country or open the dashboard.');
    }

    var R = ranked(c);
    var group = W.outlook(c,o);
    var score = Math.round(o.genAI.score*100);
    $('#p29-k').textContent = L('Paparan tugas terhadap GenAI','GenAI task exposure');
    $('#p29-v').textContent = score + '/100';
    $('#p29-s').textContent = L('Skor ILO–NASK untuk ' + o.genAI.n + ' tugas. Peluang PHK pribadi belum diketahui.',
      'Mean across ' + o.genAI.n + ' tasks in ILO–NASK. This score does not measure layoff probability.');
    var fill = $('#meter-fill');
    fill.style.width = score + '%';
    fill.className = score >= 50 ? 'hi' : '';
    $('#meter-legend').textContent = group ?
      L('Peluang jumlah pekerja kelompok ISCO ' + group.code + ' di ' + cName(c) + ' turun pada ' + group.year + '–2029 sebesar ',
        'Chance of fewer workers in ISCO group ' + group.code + ' in ' + cName(c) + ' over ' + group.year + '–2029 is ') +
      (group.decline < .5 && group.decline >= .4995 ? '<50%' : pp(group.decline)) + L(' dari semua penyebab.', ' across all causes.') :
      L('Data lokal belum cukup untuk meramalkan jumlah pekerja kelompok ini hingga 2029.', 'Local data are insufficient for a 2029 employment forecast for this group.');

    var curPart = c.fx && c.cur && c.cur !== 'USD' ? '&m=LCU' : '';
    $('#cta-country').href = 'dashboard/#t=negaraku&n=' + c.iso3 + curPart;
    $('#cta-country').textContent = L('Ringkasan ' + cName(c), cName(c) + ' summary');
    $('#cta-job').href = 'dashboard/#t=pekerjaan&n=' + c.iso3 + curPart + '&kerja=' + encodeURIComponent(o.id);
    $('#cta-job').textContent = L('Profil pekerjaan ini', 'This job\'s profile');
    $('#f2-link').href = 'dashboard/#t=ai&n=' + c.iso3 + (R.some(function(x){return W.pressure(c,x.o);}) ? '&ai=both' : '&ai=top');
    markMap(true);
    renderRisky(c, R);
  }

  function setNote() {
    var n = $('#detect-note');
    if (state.how === 'tz') n.textContent = L('Negara ditebak dari zona waktu perangkatmu. Tidak ada data yang dikirim ke mana pun.', 'Country guessed from your device time zone. Nothing is sent anywhere.');
    else if (state.how === 'gps') n.textContent = L('Negara dari lokasi perangkatmu, dicocokkan dengan peta di browser ini. Tidak ada data yang dikirim ke mana pun.', 'Country from your device location, matched against the map in this browser. Nothing is sent anywhere.');
    else if (state.how === 'default') n.textContent = L('Zona waktu perangkat tidak dikenali, jadi halaman ini mulai dari Amerika Serikat. Ganti negaranya di atas.', 'Your device time zone was not recognised, so this page starts with the United States. Change the country above.');
    else n.textContent = '';
  }

  // ------------------------------------------------------------------ globe
  var globe = null, globeRot = null;
  function cssVar(name) { return getComputedStyle(document.documentElement).getPropertyValue(name).trim(); }
  function drawMap() {
    var host = $('#hero-map');
    if (!window.d3 || !window.topojson || !window.WORLD_110M || !window.WSMGlobe || !host) return;
    host.textContent = '';
    var w = Math.round(host.clientWidth || 520);
    var feats = topojson.feature(window.WORLD_110M, window.WORLD_110M.objects.countries).features
      .filter(function (f) { return String(f.id) !== '010'; });
    var vals = D.countries.filter(function (c) { return c.avg && c.year >= AGG_MIN_YEAR; }).map(function (c) { return c.avg; });
    var lo = cssVar('--ramp-lo') || '#A5E3EF', hi = cssVar('--ramp-hi') || '#0B4A5E';
    var steps = d3.range(7).map(function (i) { return d3.interpolateLab(lo, hi)(0.06 + i * 0.94 / 6); });
    var q = d3.scaleQuantile().domain(vals).range(steps);
    var c0 = byIso.get(state.iso);
    globe = WSMGlobe.create(host, {
      width: w, height: w, features: feats, cls: 'hero-globe',
      rotate: globeRot || (c0.pt ? [-c0.pt[0], -Math.max(-60, Math.min(60, c0.pt[1])), 0] : [-100, -8, 0]), zoom: 1,
      label: L('Globe rata-rata gaji per negara. Seret untuk memutar, klik negara untuk memilihnya.', 'Globe of average pay by country. Drag to rotate, click a country to pick it.'),
      fill: function (f) { var c = byNum.get(String(f.id)); return c && c.avg ? q(c.avg) : null; },
      landCls: landCls,
      onLand: function (node, f) {
        var c = byNum.get(String(f.id));
        if (!c) return;
        node.addEventListener('click', function () { pickCountry(c.iso3, 'user'); });
        var t = document.createElementNS('http://www.w3.org/2000/svg', 'title'); t.textContent = cName(c); node.appendChild(t);
      },
      onRotate: function (r) { globeRot = r; }
    });
    markMap(false);
  }
  function landCls(f) { var c = byNum.get(String(f.id)); return (c && c.avg ? '' : 'nodata') + (c && c.iso3 === state.iso ? ' sel' : ''); }
  function markMap(animate) {
    if (!globe) return;
    var c = byIso.get(state.iso);
    globe.setLandClass(landCls);
    globe.setPin(c.pt || null);
    if (c.pt && animate) globe.focus(c.pt, 1, true);
  }

  // ------------------------------------------------------------------ temuan
  function renderFinds() {
    var conts = CONT_ORDER.map(function (k) {
      var list = D.countries.filter(function (c) { return c.cont === k && Array.isArray(c.g) && c.year >= AGG_MIN_YEAR; });
      return { k: k, v: median(list.map(function (c) { return c.avg; })), n: list.length };
    }).filter(function (x) { return x.v != null; }).sort(function (a, b) { return b.v - a.v; });
    var top = conts[0], bot = conts[conts.length - 1];
    var allN = D.countries.filter(function (c) { return Array.isArray(c.g) && c.year >= AGG_MIN_YEAR; }).length;
    $('#f1-h').textContent = L('Gaji karyawan di ' + contName(top.k) + ' sekitar ' + NF0.format(top.v / bot.v) + ' kali ' + contName(bot.k),
      'Employees in ' + contName(top.k) + ' earn about ' + NF0.format(top.v / bot.v) + ' times as much as in ' + contName(bot.k));
    $('#f1-sub').textContent = L('Median antarnegara dari rata-rata gaji bulanan karyawan, US$, ' + allN + ' negara dengan data ' + AGG_MIN_YEAR + ' ke atas.',
      'Median across countries of average monthly employee pay, US$, ' + allN + ' countries with data from ' + AGG_MIN_YEAR + ' onward.');
    var bars = $('#f1-bars'); bars.textContent = '';
    conts.forEach(function (x) {
      bars.appendChild(el('div', { class: 'cbar' }, [
        el('span', { class: 'cbar-k', text: contName(x.k) }),
        el('span', { class: 'cbar-t', 'aria-hidden': 'true' }, [el('i', { style: { width: (x.v / top.v * 100) + '%' } })]),
        el('span', { class: 'cbar-v', text: usd(x.v) })
      ]));
    });
    $('#f1-link').textContent = L('Bandingkan semua negara', 'Compare every country');

    var A = D.aiStudy, ag = A.sectors.filter(function (s) { return s.key === 'pertanian'; })[0];
    $('#f3-h').textContent = L('Pertanian aman dari AI? Sebagian benar', 'Is farming safe from AI? Partly');
    var duo = $('#f3-duo'); duo.textContent = '';
    duo.appendChild(el('div', null, [el('span', { class: 'duo-v', text: pp(ag.medLlm) }), el('span', { class: 'duo-k', text: L('median generative AI exposure (Eloundou dkk. 2024)', 'median generative AI exposure (Eloundou et al. 2024)') })]));
    duo.appendChild(el('div', null, [el('span', { class: 'duo-v risk-ink', text: pp(ag.medFo) }), el('span', { class: 'duo-k', text: L('median probability of computerisation (Frey & Osborne 2017)', 'median probability of computerisation (Frey & Osborne 2017)') })]));
    $('#f3-text').textContent = L('Chatbot nyaris tidak menyentuh kerja ladang, tetapi mesin dan sensor bisa: ' + ag.nHigh + ' dari ' + ag.n + ' pekerjaan pertanian di katalog berprobability of computerisation di atas 70%. Proyeksi resmi AS untuk sektor ini ' + NF1.format(ag.growth) + '% hingga 2035.',
      'Chatbots barely touch field work, but machines and sensors can: ' + ag.nHigh + ' of ' + ag.n + ' farm jobs in the catalogue have a probability of computerisation above 70%. The official US projection for the sector is ' + NF1.format(ag.growth) + '% to 2035.');
    $('#f3-link').textContent = L('Cek klaim sektor lain', 'Check claims about other sectors');
  }
  function renderRisky(c, R) {
    var joint = R.filter(function(x) { return W.pressure(c,x.o); });
    if (joint.length) R = joint;
    $('#f2-h').textContent = joint.length ? L('Paparan AI dan penurunan lapangan kerja di ', 'AI exposure and declining employment in ') + cName(c) : L('Tugas paling terpapar GenAI', 'Tasks most exposed to GenAI');
    $('#f2-sub').textContent = joint.length ?
      L('Ada ' + joint.length + ' profesi dengan skor GenAI minimal 50 dan peluang jumlah pekerja kelompoknya turun minimal 50%. Batang menunjukkan skor tugas.',
        joint.length + ' occupations score at least 50 for GenAI with at least a 50% chance of a group employment decline. Bars show task scores.') :
      L('Skor global ILO–NASK per 100. Belum ada dua sinyal bersamaan yang dapat ditampilkan di sini.', 'Global ILO–NASK scores out of 100. No overlapping signals are available here.');
    var ol = $('#f2-list'); ol.textContent = '';
    R.slice(0, 10).forEach(function (x) {
      ol.appendChild(el('li', null, [el('a', { href: 'dashboard/#t=ai&n=' + c.iso3 + '&kerja=' + encodeURIComponent(x.o.id) }, [
        el('span', { class: 'jl-name', text: jobName(x.o) }),
        el('span', { class: 'jl-bar', 'aria-hidden': 'true' }, [el('i', { class: x.p >= 0.5 ? 'hi' : null, style: { width: (x.p * 100) + '%' } }), el('b')]),
        el('span', { class: 'jl-v', text: Math.round(x.p * 100) + "/100" })
      ])]));
    });
    $('#f2-link').textContent = L('Lihat semua di tab AI 2029', 'See them all in the AI 2029 tab');
  }

  function renderHow() {
    var steps = [
      [L('Kumpulkan data resmi', 'Collect official data'),
        L('Upah dan jumlah pekerja dari ILOSTAT untuk ' + D.meta.nCountries + ' negara, gaji per pekerjaan dari BLS (AS) dan ONS (Inggris), serta upah minimum dari BPS.',
          'Wages and employment from ILOSTAT for ' + D.meta.nCountries + ' countries, pay by occupation from the BLS (US) and ONS (UK), and minimum wages from BPS.')],
      [L('Perkirakan gaji tiap pekerjaan', 'Estimate pay for each job'),
        L('Rata-rata gaji kelompok jabatan di tiap negara dikalikan faktor pekerjaan dari data AS dan Inggris. Hasilnya estimasi, dan dashboard menandainya dengan pola titik.',
          'Each country\'s average pay by occupation group is multiplied by a job factor from US and UK data. The result is an estimate, and the dashboard marks it with a dotted fill.')],
      [L('Periksa risiko penggantian oleh AI','Assess the risk of AI replacement'),
        L('Bandingkan paparan tugas menurut ILO–NASK dengan tren tenaga kerja setempat. Proyeksi 2029 memakai riwayat kelompok pekerja dari ILOSTAT.',
          'Compare ILO–NASK task exposure with local employment trends. The 2029 outlook uses ILOSTAT histories for occupation groups.')]
    ];
    var ol = $('#steps'); ol.textContent = '';
    steps.forEach(function (s) { ol.appendChild(el('li', null, [el('h3', { text: s[0] }), el('p', { text: s[1] })])); });
    var note = $('#how-note'); note.textContent = '';
    note.appendChild(document.createTextNode(L('Semua angka dihitung ulang dengan Python dari file mentah di repo. Rumus, batasan, dan rujukan ada di ', 'Every number is recomputed in Python from the raw files in the repo. Formulas, limitations and references are in ')));
    note.appendChild(el('a', { href: 'dashboard/#t=metodologi', text: L('tab Metodologi', 'the Method tab') }));
    note.appendChild(document.createTextNode('.'));
  }

  // ------------------------------------------------------------------ teks statis
  function renderStatic() {
    document.documentElement.lang = LANG;
    document.title = L('World Salary Map | Gaji, risiko AI dan pekerjaan 2029','World Salary Map | Pay, AI risk and jobs in 2029');
    var T = {
      skip: L('Lewati ke konten', 'Skip to content'),
      brand: L('World Salary Map', 'World Salary Map'),
      open: L('Buka dashboard', 'Open dashboard'),
      in: L('di', 'in'),
      findsH: L('Yang terlihat dari datanya', 'What the data shows'),
      howH: L('Dari data ke ramalan', 'From data to forecast')
    };
    Object.keys(T).forEach(function (k) { var n = document.querySelector('[data-i="' + k + '"]'); if (n) n.textContent = T[k]; });
    $('.l-top .brand').setAttribute('aria-label', T.brand);
    $('#l-theme').setAttribute('aria-label', L('Ganti tema terang/gelap', 'Switch light/dark theme'));
    $('#l-theme').title = L('Tema terang/gelap', 'Light/dark theme');
    $('#lbl-locate').textContent = L('Pakai lokasi saya', 'Use my location');
    $('#foot-sources').textContent = L('Sumber: ILO–NASK 2025, ILOSTAT (ILO, CC BY 4.0); U.S. BLS OEWS 2021 dan 2025, Proyeksi 2025-35; ONS ASHE 2026; O*NET; Frey & Osborne (2017); Eloundou dkk. (2024); WEF Future of Jobs 2025; Pew Research Center 2025; Ipsos AI Monitor 2026; BPS. Estimasi gaji dan ramalan 2029 adalah hasil model.',
      'Sources: ILO–NASK 2025, ILOSTAT (ILO, CC BY 4.0); U.S. BLS OEWS 2021 and 2025, Projections 2025-35; ONS ASHE 2026; O*NET; Frey & Osborne (2017); Eloundou et al. (2024); WEF Future of Jobs 2025; Pew Research Center 2025; Ipsos AI Monitor 2026; BPS. Pay estimates and the 2029 forecast are model results.');
    $('#foot-repo').textContent = L('Kode dan data di GitHub', 'Code and data on GitHub');
    $('#foot-log').textContent = L('Catatan perubahan', 'Changelog');
    $('#foot-log').href = 'https://github.com/gregopradana-ship-it/World-Salary-Map/blob/main/docs/' + (LANG === 'en' ? 'CHANGELOG.md' : 'CHANGELOG.id.md');
    document.querySelectorAll('#l-lang button').forEach(function (b) { b.setAttribute('aria-checked', String(b.dataset.v === LANG)); });
  }

  function renderAll() {
    setFormats();
    renderStatic();
    fillSelects();
    renderFinds();
    renderHow();
    renderAnswer();
    setNote();
  }

  // ------------------------------------------------------------------ aksi
  function pickCountry(iso, how) {
    if (!byIso.has(iso)) return;
    state.iso = iso; state.how = how;
    $('#sel-country').value = iso;
    renderAnswer(); setNote();
  }
  $('#sel-job').addEventListener('change', function (e) { state.job = e.target.value; renderAnswer(); });
  $('#sel-country').addEventListener('change', function (e) { pickCountry(e.target.value, 'user'); });
  document.querySelectorAll('#l-lang button').forEach(function (b) {
    b.addEventListener('click', function () { LANG = b.dataset.v; store('pgd-lang', LANG); renderAll(); drawMap(); });
  });
  $('#l-theme').addEventListener('click', function () {
    var cur = document.documentElement.getAttribute('data-theme');
    var dark = cur ? cur === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
    var next = dark ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    store('pgd-theme', next);
    drawMap();
  });
  try { window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', drawMap); } catch (e) { /* browser lama */ }
  $('#btn-locate').addEventListener('click', function () {
    var btn = this, lbl = $('#lbl-locate');
    btn.disabled = true; btn.setAttribute('aria-busy', 'true');
    lbl.textContent = L('Mencari lokasi…', 'Finding location…');
    W.locateIso(D, function (iso, err) {
      btn.disabled = false; btn.removeAttribute('aria-busy');
      lbl.textContent = L('Pakai lokasi saya', 'Use my location');
      if (iso && byIso.has(iso)) { pickCountry(iso, 'gps'); return; }
      var msg = {
        denied: L('Izin lokasi ditolak. Pilih negara lewat daftar di atas.', 'Location permission was denied. Pick the country from the list above.'),
        unsupported: L('Browser ini tidak mendukung lokasi. Pilih negara lewat daftar di atas.', 'This browser does not support location. Pick the country from the list above.'),
        notfound: L('Lokasimu tidak cocok dengan negara mana pun di peta. Pilih negara lewat daftar di atas.', 'Your location did not match any country on the map. Pick the country from the list above.')
      }[err] || L('Lokasi tidak bisa dibaca. Coba lagi, atau pilih negara lewat daftar di atas.', 'Location could not be read. Try again, or pick the country from the list above.');
      $('#detect-note').textContent = msg;
    });
  });
  var rt = null;
  window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(drawMap, 200); });

  renderAll();
  drawMap();
  document.body.classList.add('ready');
})();
