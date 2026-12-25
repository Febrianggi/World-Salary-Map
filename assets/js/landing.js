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
  var el = W.h, median = W.median, store = W.store;

  // ------------------------------------------------------------------ bahasa
  var LANG = W.savedLang();
  function L(id, en) { return LANG === 'en' ? en : id; }
  var NF0, NF1;
  function setFormats() {
    var loc = LANG === 'en' ? 'en-US' : 'id-ID';
    NF0 = new Intl.NumberFormat(loc, { maximumFractionDigits: 0 });
    NF1 = new Intl.NumberFormat(loc, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  }

  function pp(p) { if (p == null) return '–'; return NF1.format(p * 100) + '%'; }
  function cName(c) { return W.NAMES.country(D, LANG, c); }
  function jobName(o) { return W.NAMES.job(D, LANG, o); }
  function secName(k) { return W.NAMES.sector(D, LANG, k); }
  function contName(k) { return W.NAMES.continent(D, LANG, k); }
  function usd(v) { return 'US$ ' + NF0.format(v); }
  function local(v, cur) {
    var big = Math.abs(v) >= 100000;
    try {
      return new Intl.NumberFormat(LANG === 'en' ? 'en-US' : 'id-ID', { style: 'currency', currency: cur, notation: big ? 'compact' : 'standard', maximumFractionDigits: big ? 1 : 0 }).format(v);
    } catch (e) { return cur + ' ' + NF0.format(v); }
  }

  // ------------------------------------------------------------------ data
  var CONT_ORDER = W.CONT_ORDER, AGG_MIN_YEAR = W.AGG_MIN_YEAR;
  var occ = D.occupations.filter(function (o) { return o.genAI != null; });
  var byId = new Map(D.occupations.map(function (o) { return [o.id, o]; }));
  var byIso = new Map(D.countries.map(function (c) { return [c.iso3, c]; }));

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
      var basis = est.kind === 'bls' ? L('data resmi BLS', 'official BLS data') : est.kind === 'ons' ? L('data resmi ONS', 'official ONS data') : est.kind === 'ons_imputed' ? L('imputasi ONS','imputed ONS mean') : est.kind === 'imputed_group' ? L('kelompok hasil imputasi','imputed group') : L('estimasi model','model estimate');
      $('#pay-s').textContent = L('per bulan', 'per month') + (hasLocal ? ', ' + L('setara ', 'about ') + usd(est.v) : '') + '; ' + basis + (est.year ? ' (' + est.year + ')' : '');
    } else {
      $('#pay-v').textContent = L('Belum ada', 'Not yet');
      $('#pay-s').textContent = W.payGapText(c, LANG);
    }
    $('#btn-image').hidden = !est;

    var R = ranked(c);
    var group = W.outlook(c,o);
    var score = Math.round(o.genAI.score*100);
    $('#p29-k').textContent = L('Paparan tugas terhadap GenAI','GenAI task exposure');
    $('#p29-v').textContent = score + '/100';
    $('#p29-s').textContent = L('Skor ILO–NASK untuk ' + o.genAI.n + ' tugas. Peluang seseorang terkena PHK belum diketahui.',
      'Mean across ' + o.genAI.n + ' tasks in ILO–NASK. This score does not measure layoff probability.');
    var fill = $('#meter-fill');
    fill.style.width = score + '%';
    fill.className = score >= 50 ? 'hi' : '';
    $('#outlook-text').textContent = group ?
      L('Peluang jumlah pekerja kelompok ISCO ' + group.code + ' di ' + cName(c) + ' turun pada ' + group.year + '–2029 sebesar ',
        'Chance of fewer workers in ISCO group ' + group.code + ' in ' + cName(c) + ' over ' + group.year + '–2029 is ') +
      (group.decline < .5 && group.decline >= .4995 ? '<50%' : pp(group.decline)) + L(' dari semua penyebab.', ' across all causes.') +
      (group.regional ? L(' Angka ini acuan kawasan karena negara ini tidak punya riwayat survei yang cukup.', ' This is a regional reference, because the country has no usable survey history.') : '') :
      L('Data lokal belum cukup untuk meramalkan jumlah pekerja kelompok ini hingga 2029.', 'Local data are insufficient for a 2029 employment forecast for this group.');

    var curPart = c.fx && c.cur && c.cur !== 'USD' ? '&m=LCU' : '';
    $('#cta-country').href = 'dashboard/#t=negaraku&n=' + c.iso3 + curPart;
    $('#cta-country').textContent = L('Ringkasan ' + cName(c), cName(c) + ' summary');
    $('#cta-job').href = 'dashboard/#t=pekerjaan&n=' + c.iso3 + curPart + '&kerja=' + encodeURIComponent(o.id);
    $('#cta-job').textContent = L('Profil pekerjaan ini', 'This job\'s profile');
    $('#f2-link').href = 'dashboard/#t=ai&n=' + c.iso3 + (R.some(function(x){return W.pressure(c,x.o);}) ? '&ai=both' : '&ai=top');
    drawMap();
    renderCareer(c);
    renderRisky(c, R);
  }

  /** Enam pintu masuk ke Cari Karier, dengan negara yang sedang dipilih. */
  function renderCareer(c) {
    $('#career-h').textContent = L('Belum tahu mau kerja apa?', 'Not sure what job to go for?');
    $('#career-sub').textContent = L('Mulai dari hal yang kamu suka. Di halaman berikutnya kamu bisa menambah jurusan dan melihat pekerjaan yang cocok di ', 'Start with something you like. On the next page you can add your major and see matching jobs in ') + cName(c) + '.';
    var list = $('#career-list'); list.textContent = '';
    [['R', 'Memakai alat dan mesin', 'Working with tools and machines'], ['I', 'Memecahkan soal sulit', 'Solving hard problems'], ['A', 'Merancang dan berkarya', 'Designing and creating'],
      ['S', 'Mengajar dan merawat orang', 'Teaching and caring for people'], ['E', 'Memimpin dan menjual', 'Leading and selling'], ['C', 'Merapikan data dan angka', 'Keeping data and numbers in order']].forEach(function (x) {
      list.appendChild(el('a', { class: 'btn big', href: 'dashboard/#t=karier&n=' + c.iso3 + '&mi=' + x[0], text: L(x[1], x[2]) }));
    });
  }

  function setNote() {
    var n = $('#detect-note');
    if (state.how === 'tz') n.textContent = L('Negara ditebak dari zona waktu perangkatmu. Tidak ada data yang dikirim ke mana pun.', 'Country guessed from your device time zone. Nothing is sent anywhere.');
    else if (state.how === 'gps') n.textContent = L('Negara dari lokasi perangkatmu, dicocokkan dengan peta di browser ini. Tidak ada data yang dikirim ke mana pun.', 'Country from your device location, matched against the map in this browser. Nothing is sent anywhere.');
    else if (state.how === 'default') n.textContent = L('Zona waktu perangkat tidak dikenali, jadi halaman ini mulai dari Amerika Serikat. Ganti negaranya di atas.', 'Your device time zone was not recognised, so this page starts with the United States. Change the country above.');
    else n.textContent = '';
  }

  // ------------------------------------------------------------------ globe
  var globe = null, root = document.documentElement, OPEN_MS = 3000;
  function cssVar(name) { return getComputedStyle(document.documentElement).getPropertyValue(name).trim(); }
  /** Tinggi dan warna tiap negara = perkiraan gaji pekerjaan yang sedang dipilih. */
  function drawMap(stay) {
    var opening = root.classList.contains('opening');   // saat pembuka, globe masih rata dan tanpa label
    var host = $('#hero-map');
    if (!window.d3 || !window.topojson || !window.WORLD_110M || !window.WSMGlobe || !host) return;
    var c0 = byIso.get(state.iso), o = byId.get(state.job);
    if (!globe) {
      globe = WSMGlobe.create(WSMGlobe.itemsFor(D), {
        center: c0.pt ? [c0.pt[0] - 70, c0.pt[1]] : [40, 8], inset: 56,
        onSelect: function (it) { pickCountry(it.key, 'user'); }
      });
      host.insertBefore(globe.el, host.firstChild);
    }
    var ctl = host.querySelector('.globe-ctl'); if (ctl) ctl.remove();
    host.insertBefore(globe.controls(L), $('#map-cap'));
    var pay = new Map(D.countries.map(function (c) { var e = W.estUSD(D, c, o); return [c.iso3, e && e.v]; }));
    var vals = Array.from(pay.values()).filter(Boolean), top = d3.max(vals), none = cssVar('--g-nodata');
    var color = d3.scaleQuantile().domain(vals).range(W.ramp());
    var work = W.whereToWork(D, c0, o, {}), goals = work.list.filter(function (r) { return r.c.pt; });
    globe.update({
      label: L('Globe perkiraan gaji ', 'Globe of estimated pay for ') + jobName(o) + L(' per negara. Tombol panah memutar, tambah dan kurang memperbesar, Enter memilih negara di tengah.', ' by country. Arrow keys rotate, plus and minus zoom, Enter picks the country in the centre.'),
      paint: function (it) {
        var v = pay.get(it.key), c = byIso.get(it.key);
        return { color: v ? color(v) : none, height: v && !opening ? v / top : 0, text: c ? cName(c) + ', ' + (v ? usd(v) : L('tanpa data gaji', 'no pay data')) : it.name };
      },
      tags: opening ? [] : [{ key: state.iso, text: cName(c0) + (pay.get(state.iso) ? ' · ' + usd(pay.get(state.iso)) : '') }].concat(goals.map(function (r) { return { key: r.c.iso3, text: cName(r.c) + ' · ' + usd(pay.get(r.c.iso3)) }; })),
      only: state.how === 'user' || state.how === 'gps' ? [state.iso] : null,
      links: opening ? null : { from: state.iso, to: goals.map(function (r) { return r.c.iso3; }) }
    });
    var aim = c0.pt ? WSMGlobe.frameFor(c0.pt, goals.map(function (r) { return r.c.pt; }), 42) : null;
    if (opening) globe.enter(aim || [40, 8], 0.95, OPEN_MS); else if (aim && stay !== true) globe.focus(aim, 0.95);
    $('#map-cap').textContent = L('Warna menunjukkan perkiraan gaji ', 'Colour shows estimated pay for ') + jobName(o) + L(' di tiap negara. ', ' in each country. ') + (globe.flat ? '' : L('Klik negara untuk menaikkan negara itu saja, atau tekan 3D untuk semuanya. ', 'Click a country to raise it alone, or press 3D for all of them. ')) + L('Garis menuju lima negara dengan daya beli tertinggi untuk pekerjaan ini. ', 'The lines lead to the five countries where pay for this job buys the most. ');
    $('#map-cap').appendChild(el('a', { href: 'dashboard/#t=karier&cr=mana&n=' + state.iso + '&pj=' + encodeURIComponent(o.id), text: L('Bandingkan negara', 'Compare countries') }));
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
    $('#f2-h').textContent = joint.length ? L('Paparan AI dan penurunan lapangan kerja di ', 'AI exposure and declining employment in ') + cName(c) : L('Pekerjaan paling terpapar GenAI', 'Occupations most exposed to GenAI');
    $('#f2-sub').textContent = joint.length ?
      L(joint.length + ' profesi mendapat skor GenAI minimal 50 dan peluang jumlah pekerja kelompoknya turun minimal 50%. Batang menunjukkan skor tugas.',
        joint.length + (joint.length === 1 ? ' occupation scores' : ' occupations score') + ' at least 50 for GenAI with at least a 50% chance of a group employment decline. Bars show task scores.') :
      L('Skor global ILO–NASK per 100. Belum ada profesi dengan dua sinyal sekaligus untuk ditampilkan di sini.', 'Global ILO–NASK scores out of 100. No overlapping signals are available here.');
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
  var themeLabel = null;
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
    if (themeLabel) themeLabel();
    $('#lbl-locate').textContent = L('Pakai lokasi saya', 'Use my location');
    $('#open-skip').textContent = L('Lewati', 'Skip');
    $('#lbl-image').textContent = L('Bagikan sebagai gambar', 'Share as an image');
    $('#foot-sources').textContent = L('Sumber: ILO–NASK 2025, ILOSTAT (ILO, CC BY 4.0); U.S. BLS OEWS 2021 dan 2025, Proyeksi 2025-35; ONS ASHE 2026; Frey & Osborne (2017); Eloundou dkk. (2024); WEF Future of Jobs 2025; Pew Research Center 2025; Ipsos AI Monitor 2026; BPS. Estimasi gaji dan ramalan 2029 adalah hasil model.',
      'Sources: ILO–NASK 2025, ILOSTAT (ILO, CC BY 4.0); U.S. BLS OEWS 2021 and 2025, Projections 2025-35; ONS ASHE 2026; Frey & Osborne (2017); Eloundou et al. (2024); WEF Future of Jobs 2025; Pew Research Center 2025; Ipsos AI Monitor 2026; BPS. Pay estimates and the 2029 forecast are model results.');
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
    b.addEventListener('click', function () { LANG = b.dataset.v; store('pgd-lang', LANG); renderAll(); });
  });
  themeLabel = W.bindTheme($('#l-theme'), L, drawMap);
  W.shareButton($('#btn-image'), L, function () { return W.jobCard(D, LANG, byIso.get(state.iso), byId.get(state.job)); }, function (t) { $('#detect-note').textContent = t; });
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

  renderAll();
  // ------------------------------------------------------------------ pembuka
  /** Globe halaman ini muncul sendirian di layar kosong, pindah ke tempatnya, lalu teks menyusul. */
  function open() {
    if (!globe || globe.flat) { root.classList.remove('opening'); drawMap(); return; }
    var box = globe.el.getBoundingClientRect(), w = root.clientWidth, hh = window.innerHeight, skips = ['wheel', 'touchmove', 'keydown'];
    $('#hero-map').style.setProperty('--fly', 'translate(' + (w / 2 - box.left - box.width / 2) + 'px,' + (hh / 2 - box.top - box.height / 2) + 'px) scale(' + Math.min(w * 0.94, hh * 0.9) / box.width + ')');
    var timer = setTimeout(function () { root.classList.add('settle'); timer = setTimeout(function () { show(true); }, box.top > hh / 2 ? 450 : 1000); }, OPEN_MS * 0.5);   // di HP tempatnya di bawah layar: teks tidak menunggu
    function show(stay) {
      clearTimeout(timer); skips.forEach(function (e) { window.removeEventListener(e, show); });
      try { sessionStorage.setItem('wsm-open', '1'); } catch (e) { /* penyimpanan diblokir */ }
      root.classList.remove('opening', 'lit', 'settle'); root.classList.add('opened');
      drawMap(stay === true);
    }
    skips.forEach(function (e) { window.addEventListener(e, show, { passive: true }); });
    $('#open-skip').addEventListener('click', show);
    requestAnimationFrame(function () { requestAnimationFrame(function () { root.classList.add('lit'); }); });
  }
  document.addEventListener('DOMContentLoaded', function () { drawMap(); if (root.classList.contains('opening')) open(); });   // berkas globe dimuat setelah skrip ini
  document.body.classList.add('ready');
})();
