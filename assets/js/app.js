/* ==========================================================================
   World Salary Map: app.js
   Vanilla JS + d3 (hanya proyeksi peta). Dua bahasa (ID/EN). Semua teks data
   dimasukkan lewat textContent (aman dari HTML injection).
   ========================================================================== */
(function () {
  'use strict';
  var D = window.DASHBOARD_DATA;
  var view = document.getElementById('view');
  if (!D) { view.textContent = 'Data tidak ditemukan (data/data.js). Data not found.'; return; }

  // ------------------------------------------------------------------ helpers
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  var WSM = window.WSM, h = WSM.h, median = WSM.median, clamp = WSM.clamp, norm = WSM.norm, store = WSM.store;
  var SVGNS = 'http://www.w3.org/2000/svg';
  function s(tag, attrs) {
    var e = document.createElementNS(SVGNS, tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      var v = attrs[k];
      if (v == null || v === false) return;
      if (k === 'text') e.textContent = v;
      else if (k.slice(0, 2) === 'on' && typeof v === 'function') e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v);
    });
    for (var i = 2; i < arguments.length; i++) { var c = arguments[i]; if (c) e.appendChild(c); }
    return e;
  }
  var PATHS = {
    chev: 'M6 9l6 6 6-6', check: 'M5 12l5 5L20 7', cross: 'M6 6l12 12M18 6L6 18', half: 'M5 12h14', clock: 'M12 7v5l3 2M12 21a9 9 0 1 1 0-18 9 9 0 0 1 0 18z',
    up: 'M12 19V5M5 12l7-7 7 7', down: 'M12 5v14M5 12l7 7 7-7', close: 'M6 6l12 12M18 6L6 18', reset: 'M4 5v5h5M4.6 14.5A8 8 0 1 0 6 7.2L4 10', download: 'M12 4v11M7 10l5 5 5-5M5 20h14',
    table: 'M4 5h16v14H4zM4 10h16M10 5v14', arrow: 'M5 12h14M13 6l6 6-6 6', image: 'M4 5h16v14H4zM4 16l5-5 4 4 2-2 5 5M15.5 9.5h.01', pin: 'M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z'
  };
  function icon(name) {
    var sv = s('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true', width: 14, height: 14, fill: 'none', stroke: 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
    sv.appendChild(s('path', { d: PATHS[name] }));
    return sv;
  }
  function debounce(fn, ms) { var t; return function () { var a = arguments, me = this; clearTimeout(t); t = setTimeout(function () { fn.apply(me, a); }, ms); }; }

  // ------------------------------------------------------------------ language
  var LANG = 'id';
  function L(id, en) { return LANG === 'en' ? en : id; }
  var NF0, NF1, NF2, NF3, NFC, PCT;
  function setLocale() {
    var loc = LANG === 'en' ? 'en-US' : 'id-ID';
    NF0 = new Intl.NumberFormat(loc, { maximumFractionDigits: 0 });
    NF1 = new Intl.NumberFormat(loc, { maximumFractionDigits: 1 });
    NF3 = new Intl.NumberFormat(loc,{maximumFractionDigits:3,minimumFractionDigits:3});
    NF2 = new Intl.NumberFormat(loc, { maximumFractionDigits: 2 });
    NFC = new Intl.NumberFormat(loc, { notation: 'compact', maximumFractionDigits: 1 });
    PCT = new Intl.NumberFormat(loc, { maximumFractionDigits: 1, signDisplay: 'exceptZero' });
  }
  var EN = D.en;

  // ------------------------------------------------------------------ data
  var countries = D.countries;
  var byIso = new Map(countries.map(function (c) { return [c.iso3, c]; }));
  var salC = countries.filter(function (c) { return Array.isArray(c.g); });
  var occ = D.occupations;
  var byId = new Map(occ.map(function (o) { return [o.id, o]; }));
  var sectors = D.sectors;
  var sectorBy = new Map(sectors.map(function (x) { return [x.key, x]; }));
  var CONT_ORDER = WSM.CONT_ORDER, AGG_MIN_YEAR = WSM.AGG_MIN_YEAR;
  var SC = D.meta.sectorClamp || [0.75, 1.35], SE = D.meta.sectorElasticity || 0.5;
  var AI_LEVEL = { L: 1, M: 2, H: 3, V: 4 };
  var A = D.aiStudy;

  function grp(g) { return LANG === 'en' ? EN.groups[g] : D.groups[g]; }
  function secName(k) { return WSM.NAMES.sector(D, LANG, k); }
  function isicName(c) { return LANG === 'en' ? EN.isic[c] : D.isic[c]; }
  function skillName(k) { return (LANG === 'en' ? EN.skills[k] : D.skills[k]) || k; }
  function eduName(k) { return LANG === 'en' ? EN.edu[k] : D.edu[k]; }
  function experName(k) { return LANG === 'en' ? EN.exper[k] : D.exper[k]; }
  function trainName(k) { return LANG === 'en' ? EN.train[k] : D.train[k]; }
  function aiName(k) { return k ? (LANG === 'en' ? EN.ai[k] : D.ai[k]) : null; }
  function wefName(k) { return LANG === 'en' ? EN.wef[k] : D.wef[k]; }
  function contName(k) { return WSM.NAMES.continent(D, LANG, k); }
  function cName(c) { return WSM.NAMES.country(D, LANG, c); }
  function regName(c) { return LANG === 'en' ? (c.regEn || c.reg || '') : (c.reg || ''); }
  function jobName(o) { return WSM.NAMES.job(D, LANG, o); }
  function jobAlt(o) { return LANG === 'en' ? o.name : o.en; }
  function jobDesc(o) { return LANG === 'en' ? o.descEn : o.desc; }
  function pct100(p, nd) { return p == null ? '–' : (nd ? NF1 : NF0).format(p * 100) + '%'; }
  function pp(p) { return p == null ? '–' : NF0.format(p * 100) + '/100'; }
  function signed(x) { return (x > 0 ? '+' : '') + NF1.format(x) + '%'; }
  function chance(p) { return (p < .5 && p >= .4995) ? '<50%' : pct100(p,true); }
  function minimum(c, cur) { return WSM.minimum(c, cur || state.cur, state.per === 'y'); }

  function qualityBadge(c) {
    if (c.baseYear!==c.year) return h('span',{class:'badge est',text:L('Disesuaikan','Scaled')});
    if (c.groupImputed.length) return h('span',{class:'badge est',text:L('Sebagian diimputasi','Partial imputation')});
    return h('span',{class:'badge ok',title:c.src},swatch(false),L('Resmi ILO','Official ILO'));
  }
  /** Lencana cara gaji sebuah negara diperoleh, dipakai di tabel dan profil negara. */
  function methodBadge(c) {
    if (c.method === 'official') return qualityBadge(c);
    if (c.method === 'estimated') return h('span', { class: 'badge est', title: c.src }, swatch(true), L('Struktur diestimasi', 'Estimated structure'));
    return h('span', { class: 'badge', title: WSM.payGapText(c, LANG) }, c.method === 'minimum_only' ? L('Upah minimum saja', 'Minimum wage only') : L('Tanpa data gaji', 'No pay data'));
  }
  function evidenceNote(c) {
    var items = [];
    if (c.g) {
      items.push(c.src + (c.method==='estimated' ? L(', kelompok dari model Ridge',', groups from a Ridge model') : '') + ' · ' + c.baseYear + (c.cls ? ' · ' + c.cls : ''));
      if (c.baseYear !== c.year) items.push(L('Gaji kelompok disesuaikan ke ', 'Group pay scaled to ') + c.year);
      if (c.groupImputed.length) items.push(L('Kelompok hasil imputasi Ridge ', 'Ridge-imputed groups ') + c.groupImputed.join(', '));
      if (c.cls === 'ISCO-88') items.push(L('Padanan kelompok ISCO-08 bersifat perkiraan', 'Approximate match to ISCO-08 groups'));
      if (c.year < 2018) items.push(L('Data lama. Bandingkan dengan hati-hati', 'Older data. Compare with care'));
      if (c.secYear && c.secYear !== c.year) items.push(L('Survei sektor ', 'Sector survey ') + c.secYear);
    }
    else items.push(WSM.payGapText(c, LANG).replace(/\.$/, ''));
    if (c.mwLcu && c.mwCur) items.push(L('Upah minimum ', 'Minimum wage ') + c.mwYear + ' · ' + c.mwCur + ' ' + NF0.format(c.mwLcu) + L(' per bulan',' per month') + (c.mwNote ? ' (DKI Jakarta)' : ''));
    if (c.ses && c.ses.TOTAL) items.push(L('Pembanding Eurostat 2022, bruto per bulan untuk tempat kerja dengan 10+ pekerja ', 'Eurostat 2022 comparison, gross monthly pay for workplaces with 10+ employees ') + '€' + NF0.format(c.ses.TOTAL) + L(' (cakupan berbeda)', ' (different coverage)'));
    return h('p',{class:'note',text:items.join('. ') + (items.length ? '.' : '')});
  }

  /** Riwayat dan contoh tugas diunduh sekali, saat panel pekerjaan pertama kali dibuka. Panel digambar ulang begitu datanya tiba. */
  var historyTag = null;
  function needHistory() {
    if (window.EMPLOYMENT_HISTORY || historyTag) return;
    historyTag = h('script', { src: '../data/history.js' });
    historyTag.onload = function () { if (state.job) openDrawer(); };
    historyTag.onerror = function () { historyTag.remove(); historyTag = null; };   // dicoba lagi saat panel berikutnya dibuka
    document.head.appendChild(historyTag);
  }
  /** Garis skala mendatar beserta angkanya. */
  function yGrid(svg, y, left, right, fmt) {
    y.ticks(4).forEach(function (t) {
      svg.appendChild(s('line', { class: 'grid-l', x1: left, x2: right, y1: y(t), y2: y(t) }));
      svg.appendChild(s('text', { class: 'ax', x: left - 6, y: y(t) + 4, 'text-anchor': 'end', text: fmt(t) }));
    });
  }
  /** Garis tegak dan keterangan pada tahun yang paling dekat dengan kursor. */
  function yearMark(svg, x, pts, W, top, bottom, tip) {
    var mark = s('line', { class: 'cross', y1: top, y2: bottom, visibility: 'hidden' });
    svg.appendChild(mark);
    svg.addEventListener('pointermove', function (e) {
      var box = svg.getBoundingClientRect(), px = (e.clientX - box.left) * W / box.width;
      var p = pts.reduce(function (a, b) { return Math.abs(x(b.y) - px) < Math.abs(x(a.y) - px) ? b : a; });
      mark.setAttribute('x1', x(p.y)); mark.setAttribute('x2', x(p.y)); mark.setAttribute('visibility', 'visible');
      showTip(e, function (el) { tip(el, p); });
    });
    svg.addEventListener('pointerleave', function () { mark.setAttribute('visibility', 'hidden'); hideTip(); });
  }
  /**
   * Dua pihak berhadapan. rows: [nama ukuran, angka kiri, angka kanan, format, arah]; arah 1 = yang lebih tinggi lebih baik, -1 = yang lebih dekat ke nol.
   * Baris tanpa format berisi teks saja.
   */
  function duel(left, right, rows) {
    var side = function (v, other, r) {
      if (!r[3]) return h('td', null, h('span', { class: 'duel-t', text: v || '–' }));
      var win = v != null && other != null && r[3](v) !== r[3](other) && (r[4] > 0 ? v > other : Math.abs(v) < Math.abs(other)), top = Math.max(Math.abs(v || 0), Math.abs(other || 0)) || 1;
      return h('td', { class: win ? 'win' : null }, h('span', { text: v == null ? '–' : r[3](v) }), win ? h('span', { class: 'sr-only', text: L(' (lebih baik)', ' (better)') }) : null,
        h('span', { class: 'cf-bar', 'aria-hidden': 'true' }, h('i', { style: { width: Math.abs(v || 0) / top * 100 + '%' } })));
    };
    return h('div', null, h('table', { class: 'duel' },
      h('thead', null, h('tr', null, h('th', { scope: 'col' }, left[0], h('span', { class: 'job-en', text: left[1] })), h('td'), h('th', { scope: 'col' }, right[0], h('span', { class: 'job-en', text: right[1] })))),
      h('tbody', null, rows.map(function (r) { return h('tr', null, side(r[1], r[2], r), h('th', { scope: 'row', text: r[0] }), side(r[2], r[1], r)); }))),
      h('p', { class: 'small muted', text: L('Batang berwarna menandai nilai yang lebih baik: gaji atau upah yang lebih tinggi, atau selisih gaji, paparan AI, dan risiko yang lebih rendah.', 'The coloured bar marks the better value: higher pay, or a lower pay gap, AI exposure or risk.') }));
  }
  function duelSelect(label, first, value, fill, changed) {
    var se = h('select', { onchange: function () { changed(se.value); } }, h('option', { value: '', text: first }), fill);
    se.value = value;
    return h('label', { class: 'field' }, h('span', { text: label }), slot(se));
  }
  function countryDuel(c) {
    var x = state.vs !== c.iso3 && byIso.get(state.vs), o = byId.get(state.mapJob);
    if (!x || !x.g) { x = null; state.vs = ''; }
    var ppp = function (v) { return money(v, { code: 'PPP' }); }, pct = function (v) { return NF1.format(v) + '%'; };
    var both = function (f) { return [f(c), f(x)]; };
    var row = function (name, f, fmt, dir) { return [name].concat(both(f), [fmt, dir]); };
    var form = h('div', { class: 'toolbar career-form' },
      duelSelect(L('Terhadap', 'Against'), L('Pilih negara…', 'Pick a country…'), state.vs, countries.filter(function (y) { return y.g && y !== c; }).sort(function (a, b) { return cName(a).localeCompare(cName(b), LANG); }).map(function (y) { return h('option', { value: y.iso3, text: cName(y) }); }), function (v) { state.vs = v; render(); refocus('.duel-card select'); }),
      x ? h('label', { class: 'field' }, h('span', { text: L('Pekerjaan yang dibandingkan', 'Job to compare') }), slot(jobSelect())) : null);
    var say = null, a = x && conv(c.avg, c, 'PPP'), b = x && conv(x.avg, x, 'PPP');
    if (a && b) say = a / b < 1.05 && b / a < 1.05 ? L('Setelah disesuaikan dengan harga setempat, gaji rata-rata di kedua negara hampir sama.', 'After local prices, average pay is almost the same in both countries.')
      : L('Setelah disesuaikan dengan harga setempat, gaji rata-rata di ' + cName(a > b ? c : x) + ' adalah ' + NF1.format(Math.max(a / b, b / a)) + ' kali gaji rata-rata di ' + cName(a > b ? x : c) + '.', 'After local prices, average pay in ' + cName(a > b ? c : x) + ' is ' + NF1.format(Math.max(a / b, b / a)) + ' times that in ' + cName(a > b ? x : c) + '.');
    var out = card(L('Bandingkan dengan negara lain', 'Compare with another country'), x ? null : L('Pilih negara lain untuk melihat keduanya berdampingan.', 'Pick a country to see both side by side.'), h('div', null, form,
      x ? h('p', { class: 'finding' }, h('strong', { text: say || '' })) : null,
      x ? duel([cName(c), L('data ', 'data ') + c.year], [cName(x), L('data ', 'data ') + x.year], [
        row(L('Gaji rata-rata, PPP$ ', 'Average pay, PPP$ ') + perLabel(), function (y) { return conv(y.avg, y, 'PPP'); }, ppp, 1),
        row(L('Gaji ', 'Pay for ') + jobName(o) + ', PPP$', function (y) { return conv(estUSD(y, o).v, y, 'PPP'); }, ppp, 1),
        row(L('Upah minimum, PPP$', 'Minimum wage, PPP$'), function (y) { return y.mwNote ? null : minimum(y, 'PPP'); }, ppp, 1),
        row(L('Selisih gaji pria dan wanita', 'Gender pay gap'), function (y) { return y.gap; }, pct, -1),
        row(L('Skor paparan AI tenaga kerja', 'AI exposure of the workforce'), function (y) { return y.emp && y.emp.p != null ? y.emp.p * 100 : null; }, function (v) { return NF0.format(v) + '/100'; }, -1),
        row(L('Peluang jumlah pekerja di kelompok ' + jobName(o) + ' berkurang hingga 2029', 'Chance of fewer workers in the group of ' + jobName(o) + ' by 2029'), function (y) { var f = WSM.outlook(y, o); return f ? f.decline * 100 : null; }, function (v) { return NF0.format(v) + '%'; }, -1)
      ]) : null), null, x ? L('PPP$ menghilangkan pengaruh perbedaan harga antarnegara. Tahun dan cakupan survei berbeda, jadi selisih kecil tidak berarti banyak.', 'PPP$ evens out prices between countries. Survey years and coverage differ, so small gaps mean little.') + (c.mwNote || x.mwNote ? L(' Upah minimum Indonesia ditetapkan per provinsi, jadi tidak dibandingkan di sini.', ' Indonesia sets its minimum wage by province, so it is left out here.') : '') +
        [c, x].filter(function (y) { return y.regional; }).map(function (y) { return L(' Peluang 2029 untuk ' + cName(y) + ' memakai acuan kawasan.', ' The 2029 chance for ' + cName(y) + ' uses a regional reference.'); }).join('') : null);
    out.classList.add('duel-card');
    return out;
  }
  /** Kembalikan fokus ke pilihan yang baru diubah setelah halaman digambar ulang. */
  function refocus(sel) { var e = $(sel); if (e) e.focus({ preventScroll: true }); }
  /** Bagian panel pekerjaan: pekerjaan ini berhadapan dengan pekerjaan lain, di negara atau wilayah yang sedang dipilih. */
  function jobDuel(o) {
    var host = h('section');
    function fill() {
      var x = state.vsJob !== o.id && byId.get(state.vsJob), c = fcCountry(), vals = jobValues();
      if (!x) { x = null; state.vsJob = ''; }
      var both = function (f) { return x ? [f(o), f(x)] : []; };
      var row = function (name, f, fmt, dir) { return [name].concat(both(f), [fmt, dir]); };
      host.textContent = '';
      host.appendChild(h('h3', { text: L('Bandingkan dengan pekerjaan lain', 'Compare with another job') }));
      host.appendChild(duelSelect(L('Terhadap', 'Against'), L('Pilih pekerjaan…', 'Pick a job…'), state.vsJob, sectors.map(function (sx) {
        return h('optgroup', { label: secName(sx.key) }, occ.filter(function (y) { return y.sector === sx.key && y !== o; }).map(function (y) { return h('option', { value: y.id, text: jobName(y) }); }));
      }), function (v) { state.vsJob = v; writeHash(); fill(); $('select', host).focus(); }));
      if (x) host.appendChild(duel([jobName(o), secName(o.sector)], [jobName(x), secName(x.sector)], [
        row(L('Gaji di ', 'Pay in ') + regionName(), function (y) { var v = vals.get(y.id); return v ? v.v : null; }, function (v) { return money(v, { compact: true }); }, 1),
        row(L('Paparan tugas terhadap AI', 'Task exposure to AI'), function (y) { return y.genAI.score * 100; }, function (v) { return NF0.format(v) + '/100'; }, -1),
        c ? row(L('Peluang jumlah pekerja di kelompoknya berkurang hingga 2029', 'Chance of fewer workers in its group by 2029'), function (y) { var f = WSM.outlook(c, y); return f ? f.decline * 100 : null; }, function (v) { return NF0.format(v) + '%'; }, -1) : null,
        row(L('Pendidikan yang umum di AS', 'Typical education in the US'), function (y) { return y.ep && y.ep.edu ? eduName(y.ep.edu) : ''; })
      ].filter(Boolean)));
    }
    fill();
    return host;
  }

  /** Jumlah pekerja kelompok menurut survei, lalu satu titik ramalan 2029 dengan rentang galatnya. */
  function historyChart(c, f) {
    if (!window.EMPLOYMENT_HISTORY) return null;   // sedang diunduh, lihat needHistory
    var raw = EMPLOYMENT_HISTORY[c.iso3] && EMPLOYMENT_HISTORY[c.iso3][f.code];
    if (!raw) return null;
    var pts = raw.slice(1).map(function (v, i) { return { y: raw[0] + i, v: v }; }).filter(function (p) { return p.v != null; });
    var last = pts[pts.length - 1], at = function (g) { return last.v * (1 + g / 100); };
    var end = { y: 2029, v: at(f.growth), lo: at(f.lo), hi: at(f.hi) };
    var many = function (v) { return new Intl.NumberFormat(LANG === 'en' ? 'en' : 'id', { notation: 'compact', maximumSignificantDigits: 3 }).format(v * 1000); };
    var host = h('div', { class: 'scatter-wrap' });
    function draw() {
      var W = Math.max(260, host.clientWidth || 520), H = 200, m = { l: 46, r: 58, t: 14, b: 26 };
      var x = d3.scaleLinear().domain([pts[0].y, 2029]).range([m.l, W - m.r]);
      var y = d3.scaleLinear().domain([0, Math.max(end.hi, d3.max(pts, function (p) { return p.v; }))]).nice(4).range([H - m.b, m.t]);
      var svg = s('svg', { class: 'scatter hist', viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label':
        L('Jumlah pekerja ', 'Workers, ') + isoGroupName(f.code) + ', ' + cName(c) + ': ' + many(pts[0].v) + L(' pada ', ' in ') + pts[0].y + ', ' + many(last.v) + L(' pada ', ' in ') + last.y + L('. Ramalan 2029 ', '. Outlook for 2029 ') + many(end.v) + L(', rentang ', ', range ') + many(end.lo) + L(' sampai ', ' to ') + many(end.hi) + '.' });
      yGrid(svg, y, m.l, W - m.r, many);
      [pts[0].y, last.y, 2029].forEach(function (t, i) {
        if (i === 0 && x(last.y) - x(t) < 40) return;
        svg.appendChild(s('text', { class: 'ax' + (t === 2029 ? ' y29' : ''), x: x(t), y: H - 8, 'text-anchor': 'middle', text: t }));
      });
      svg.appendChild(s('path', { class: 'obs', d: d3.line(function (p) { return x(p.y); }, function (p) { return y(p.v); })(pts) }));
      svg.appendChild(s('path', { class: 'proj', d: 'M' + x(last.y) + ',' + y(last.v) + 'L' + x(2029) + ',' + y(end.v) }));
      svg.appendChild(s('path', { class: 'err', d: 'M' + x(2029) + ',' + y(end.lo) + 'V' + y(end.hi) + 'm-5,0h10M' + (x(2029) - 5) + ',' + y(end.lo) + 'h10' }));
      svg.appendChild(s('circle', { class: 'dot', cx: x(last.y), cy: y(last.v), r: 4 }));
      svg.appendChild(s('circle', { class: 'dot y29', cx: x(2029), cy: y(end.v), r: 5 }));
      svg.appendChild(s('text', { class: 'ax val', x: x(2029) + 10, y: y(end.v) + 4, text: many(end.v) }));
      yearMark(svg, x, pts.concat(end), W, m.t, H - m.b, function (el, p) { tipLines(el, many(p.v) + L(' pekerja', ' workers'), p.y + (p === end ? L(' · ramalan', ' · outlook') : L(' · survei', ' · survey')), p === end ? [[L('Rentang 90%', '90% range'), many(p.lo) + ' – ' + many(p.hi)]] : null); });
      host.textContent = ''; host.appendChild(svg);
    }
    requestAnimationFrame(draw);
    var wt = withTable(host, [L('Tahun', 'Year'), L('Pekerja', 'Workers')], pts.map(function (p) { return [p.y + '', many(p.v)]; }).concat([['2029 · ' + L('ramalan', 'outlook'), many(end.v) + ' (' + many(end.lo) + ' – ' + many(end.hi) + ')']]));
    return h('figure', { class: 'hist-fig' },
      h('figcaption', null, h('span', null, L('Jumlah pekerja kelompok ini, ', 'Workers in this group, ') + pts[0].y + '–2029'), wt.tool), wt.body,
      h('p', { class: 'note', text: L('Garis penuh adalah hasil survei. Garis putus-putus menuju satu ramalan untuk 2029; tahun di antaranya tidak diramalkan. Garis tegak menunjukkan rentang galat 90%.', 'The solid line is survey data. The dashed line leads to a single outlook for 2029; the years between are not forecast. The upright bar is the 90% error range.') }));
  }

  function shareBtn(make) {
    return WSM.shareButton(h('button', { type: 'button', class: 'btn ghost', title: L('Bagikan sebagai gambar', 'Share as an image') }, icon('image'), h('span', { text: L('Bagikan', 'Share') })), L, make, function (t) { if (t) toast(t); });
  }
  /** Gaji rata-rata yang diterima dan nilainya setelah disamakan ke harga tahun terakhir. */
  function payPowerCard(c) {
    var title = L('Apakah kenaikan gaji mengimbangi kenaikan harga?', 'Did pay keep up with prices?'), P = WSM.payPower(c);
    if (!P) return card(title, null, h('p', { class: 'muted', text: c.curNote ?
      L('Survei negara ini melaporkan gaji dalam euro, bukan mata uangnya sendiri. Perubahan kurs akan tercampur dengan kenaikan gaji, sehingga daya belinya tidak dihitung.', 'This country\'s survey reports pay in euros, not in its own currency. Exchange rate changes would mix with pay rises, so purchasing power is not worked out.') :
      L('Belum bisa dihitung. Perhitungan ini memerlukan sedikitnya lima tahun data gaji dari survei yang sama tanpa jeda panjang, dan data negara ini belum memenuhinya.', 'Not available yet. It takes at least five years of pay from the same survey without long gaps, and this country does not have them.') }));
    var S = c.payHist, per = state.per === 'y' ? 12 : 1;
    var pts = S.y.map(function (y, i) { return { y: y, n: S.n[i] * per, r: S.n[i] / S.p[i] * per }; }), a = pts[0], z = pts[pts.length - 1];
    var m = function (v) { return money(v, { code: c.cur }); };
    var move = function (v) { return Math.abs(v) < 0.05 ? L('tidak berubah', 'did not change') : (v > 0 ? L('naik ', 'rose ') : L('turun ', 'fell ')) + NF1.format(Math.abs(v)) + '%'; };
    var found = Math.abs(P.real) < 1 ? L('Daya belinya hampir sama dengan tahun ', 'Purchasing power is almost the same as in ') + P.from + '.' : L('Daya belinya ', 'Purchasing power ') + move(P.real) + L(' sejak ', ' since ') + P.from + '.';
    var rest = L(' Sampai ', ' Up to ') + P.to + L(', gaji rata-rata ', ', average pay ') + move(P.pay) + L(' dan harga ', ' and prices ') + move(P.price) + '.';
    var nameR = L('Menurut harga ', 'At ') + z.y + L('', ' prices'), nameN = L('Gaji yang diterima', 'Pay as received');
    var host = h('div', { class: 'scatter-wrap' });
    function draw() {
      var W = Math.max(260, host.clientWidth || 520), H = 220, g = { l: 46, r: 14, t: 12, b: 26 };
      var x = d3.scaleLinear().domain([a.y, z.y]).range([g.l + 8, W - g.r]);
      var y = d3.scaleLinear().domain([0, d3.max(pts, function (p) { return Math.max(p.n, p.r); })]).nice(4).range([H - g.b, g.t]);
      var svg = s('svg', { class: 'scatter hist', viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': cName(c) + '. ' + found + rest });
      yGrid(svg, y, g.l, W - g.r, (y.domain()[1] >= 10000 ? NFC : NF0).format);
      [a.y, z.y].forEach(function (t, i) { svg.appendChild(s('text', { class: 'ax', x: x(t), y: H - 8, 'text-anchor': i ? 'end' : 'start', text: t })); });
      ['n', 'r'].forEach(function (k) {
        svg.appendChild(s('path', { class: k === 'r' ? 'obs' : 'paid', d: d3.line(function (p) { return x(p.y); }, function (p) { return y(p[k]); })(pts) }));
        pts.forEach(function (p) { svg.appendChild(s('circle', { class: 'dot ' + k, cx: x(p.y), cy: y(p[k]), r: 4 })); });
      });
      yearMark(svg, x, pts, W, g.t, H - g.b, function (el, p) { tipLines(el, m(p.r), p.y + ' · ' + nameR.toLowerCase(), [[nameN, m(p.n)]]); });
      host.textContent = ''; host.appendChild(svg);
    }
    requestAnimationFrame(draw);
    var wt = withTable(host, [L('Tahun', 'Year'), nameN, nameR], pts.map(function (p) { return [p.y + '', m(p.n), m(p.r)]; }));
    return card(title, c.cur + ' ' + perLabel() + ', ' + a.y + '–' + z.y,
      h('div', { class: 'split' },
        h('div', null, h('p', { class: 'finding' }, h('strong', { text: found }), rest),
          h('p', { class: 'finding small muted' }, L('Rata-rata seluruh karyawan dari satu survei yang sama (ILOSTAT), dibagi indeks harga konsumen Bank Dunia. ', 'Average of all employees from one and the same survey (ILOSTAT), divided by the World Bank consumer price index. '),
            S.cut ? L('Data sesudah ' + z.y + ' tidak disambung karena ada jeda panjang atau lompatan yang menandakan cara surveinya berubah.', 'Data after ' + z.y + ' is not joined, because of a long gap or a jump that points to a change in the survey.') : L('Komposisi pekerjanya juga bisa berubah, misalnya saat pekerja bergaji rendah kehilangan pekerjaan.', 'The mix of workers can change too, for example when low-paid workers lose their jobs.'))),
        h('div', null, h('div', { class: 'legend' }, h('span', null, h('i', { class: 'ln', 'aria-hidden': 'true' }), nameR), h('span', null, h('i', { class: 'ln paid', 'aria-hidden': 'true' }), nameN)), wt.body)),
      [shareBtn(function () {
        return { title: [L('Daya beli gaji', 'Purchasing power of pay'), L('di ', 'in ') + cName(c)], value: Math.abs(P.real) < 1 ? L('hampir sama', 'almost flat') : move(P.real), note: L('dari ', 'from ') + P.from + L(' sampai ', ' to ') + P.to,
          bars: [[L('Gaji', 'Pay'), P.pay, signed(P.pay)], [L('Harga', 'Prices'), P.price, signed(P.price)]], source: L('ILOSTAT dan Bank Dunia', 'ILOSTAT and World Bank'), name: 'daya-beli-' + c.iso3.toLowerCase() };
      }), wt.tool]);
  }

  function groupOutlook(c, o) {
    var box = h('div', {class:'stack-s outlook'});
    var f = WSM.outlook(c,o), pay = c && c.realPay && c.realPay[o.g];
    box.appendChild(h('h4',{class:'mini-h',text: L('Prospek kelompok hingga 2029','Group outlook to 2029') + (c ? ' · '+cName(c) : '')}));
    if (!c) {
      box.appendChild(h('p',{class:'note',text:L('Pilih negara untuk melihat proyeksi tenaga kerja dan upah riil.', 'Choose a country for employment and real pay projections.')}));
      return box;
    }
    if (f) {
      box.appendChild(h('p',{class:'outlook-basis'},h('span',{class:'badge '+(f.regional?'est':'ok')},swatch(f.regional),f.regional?L('Acuan kawasan','Regional reference'):L('Riwayat negara ini','This country\'s history')),' ISCO '+f.code+' · '+isoGroupName(f.code)+' · '+f.year+'–2029'));
      if (f.regional) box.appendChild(h('p',{class:'note',text:L('Negara ini tidak punya riwayat survei yang cukup. Angka di bawah menggambarkan kelompok yang sama di negara lain dengan kawasan, pendapatan, dan pengangguran yang mirip.','This country has no usable survey history. The figures below describe the same group in countries with a similar region, income and unemployment rate.')}));
      else if (f.code.length===1) box.appendChild(h('p',{class:'note',text:L('Survei negara ini tidak memuat subkelompok profesi ini, jadi angka di bawah memakai kelompok besarnya.','This country\'s survey does not cover the occupation\'s own subgroup, so the figures below use the wider major group.')}));
      var chart = f.regional ? null : historyChart(c, f);
      if (chart) box.appendChild(chart);
      box.appendChild(tableEl([L('Jumlah pekerja','Employment'),L('Proyeksi','Outlook')],[
        [L('Perubahan total','Total change'),signed(f.growth)],
        [L('Rentang galat historis 90%','90% historical error range'),signed(f.lo)+' / '+signed(f.hi)],
        [L('Peluang jumlah pekerja turun','Chance of fewer workers'),chance(f.decline)],
        [L('Peluang pangsa pekerja turun','Chance of falling share'),pct100(f.share,true)]
      ]));
      box.appendChild(h('p',{class:'note',text:L('Semua penyebab termasuk perubahan permintaan. Jumlah pekerja bisa naik sementara pangsanya turun.','Includes all causes, such as changes in demand. Headcount can rise while its share falls.')}));
      if (c.iso3==='USA' && o.ep && o.ep.pct!=null) box.appendChild(h('p',{class:'note',text:L('Berbeda dari proyeksi BLS untuk profesi ini saja (','This differs from the BLS projection for this occupation alone (')+signed(o.ep.pct)+L(', 2025–35). Angka di atas mencakup seluruh kelompok ISCO, memakai survei rumah tangga, dan berakhir pada 2029.',', 2025–35). The figures above cover the whole ISCO group, use the household survey and end in 2029.')}));
    } else box.appendChild(h('p',{class:'note',text:L('Belum ada proyeksi untuk kelompok ini.', 'No projection is available for this group.')}));
    if (pay) {
      box.appendChild(h('p',null,h('strong',{text:L('Upah riil ', 'Real pay ') + '· '+grp(o.g)+' · '+pay.year+'–2029. '}),
        L('Skenario acuannya menganggap daya beli tidak berubah. Rentang galat historis 90% ','The baseline holds purchasing power flat. The 90% historical error range is ')+signed(pay.lo)+L(' hingga ',' to ')+signed(pay.hi)+'.'));
    } else box.appendChild(h('p',{class:'small muted',text:L('Riwayat untuk upah riil belum cukup.', 'Insufficient history for real pay.')}));
    return box;
  }

  function aiEvidence(c, o) {
    var g = o.genAI;
    var box = h('div',{class:'stack-s'},
      h('div',{class:'hl2029'},h('div',{class:'big29',text:pp(g.score)}),
        h('p',{text:L('Paparan GenAI untuk ', 'GenAI exposure across ') + g.n + L(' tugas kelompok ', ' tasks in ') + g.title + ' · ILO–NASK 2025.'}),
        h('p',{class:'small muted',text:L('Skor global ini menunjukkan kemampuan teknis AI. Peluang seseorang kehilangan pekerjaan belum dapat dihitung.', 'This global score describes technical capability. Individual job loss probabilities are unknown.')})));
    if (WSM.pressure(c,o)) box.appendChild(h('p',{class:'note',text:L('Dua sinyal muncul bersama. Paparan tugas minimal 50/100 dan peluang jumlah pekerja kelompok menyusut mencapai 50% atau lebih. Penyebabnya belum diketahui.', 'Both signals are present. Exposure reaches 50/100 and the chance of group contraction reaches at least 50%. The cause is unknown.')}));
    var samples = h('details',{class:'how'},h('summary',{text:L('Tugas mana yang bisa diambil alih AI?', 'Which tasks could AI take over?')}),
      h('p',{class:'note',text:L('Contoh pada dua ujung rentang skor. Teks asli ILO dalam bahasa Inggris.', 'Examples from both ends of the score range, in the original ILO wording.')}));
    (g.examples || []).forEach(function(ex,i){
      samples.appendChild(h('p',null,h('strong',{text:(i ? L('Terendah','Lowest') : L('Tertinggi','Highest'))+' · '+pp(ex[1])+'  '}),h('span',{lang:'en',text:ex[0]})));
    });
    box.appendChild(samples);
    box.appendChild(groupOutlook(c,o));
    if (c && c.ses && c.ses[o.g]) box.appendChild(h('p',{class:'note',text:'Eurostat SES 2022 · '+grp(o.g)+' · €'+NF0.format(c.ses[o.g])+L(' bruto per bulan untuk tempat kerja dengan 10+ pekerja.', ' gross per month for workplaces with 10+ employees.')}));
    return box;
  }

  function diagnostics(md) {
    var V=D.forecast.validation, P=D.payCheck;
    var para=function(id,en,cls){md.appendChild(h('p',{class:cls||null,text:L(id,en)}));};
    var pts=function(x){return NF1.format(x*100)+'%';};
    var skill=function(x){return pts(x[0])+' ('+pts(x[1])+L(' sampai ',' to ')+pts(x[2])+')';};
    para('Uji model mengukur tren kelompok. Tidak ada label PHK akibat AI. AUC mengukur urutan risiko: 0,5 setara tebakan acak. Untuk Brier dan log loss, angka lebih kecil lebih baik.', 'The tests measure group trends. No labels identify AI layoffs. AUC measures ranking, and 0.5 equals chance. Lower Brier scores and log loss are better.','note');
    para('Lima pengujian dimulai pada 2017–2021. Setiap model memakai hasil yang selesai sebelum tahun awal dan meramalkan empat atau lima tahun ke depan. Jendela saling tumpang tindih. Data historis dapat memuat revisi terbaru.',
      'Five rolling tests start in 2017–2021. Training outcomes end before each origin. Horizons span four or five years. Windows overlap and historical releases can contain revisions.');
    para('Acuan kawasan diuji lebih ketat. Seluruh data negara yang diuji disembunyikan, karena acuan itu dipakai untuk negara tanpa riwayat.', 'The regional reference faces a harder test. All data from the tested country are hidden, because the reference serves countries without a history.');
    var keys=['employment','major_employment','regional'];
    var labels=[L('Riwayat negara, ISCO 2 digit','Country history, 2-digit ISCO'),L('Riwayat negara, ISCO 1 digit','Country history, 1-digit ISCO'),L('Acuan kawasan, ISCO 2 digit','Regional reference, 2-digit ISCO')];
    var names={base:L('Angka dasar','Base rate'),boost:'Gradient boosting',logistic:'Logistic regression',decline:L('Gabungan (dipakai)','Combined (used)'),share:L('Pangsa, gabungan','Share, combined')};
    md.appendChild(tableEl([L('Peluang turun','Chance of decline'),'N','AUC','Brier','Log loss'],keys.flatMap(function(k,i){
      return Object.keys(names).map(function(m){var r=V[k];
        return [labels[i]+' · '+names[m],NF0.format(r.n),NF3.format(r[m].auc),NF3.format(r[m].brier),NF3.format(r[m].logloss)];});
    })));
    para('Galat absolut rata-rata pada perubahan log. Kolom terakhir menunjukkan perbaikan model gabungan terhadap asumsi tidak berubah, dengan rentang 90% dari pengambilan ulang negara.', 'Mean absolute error in log changes. The last column shows how much the combined model improves on assuming no change, with a 90% range from resampling countries.');
    md.appendChild(tableEl([L('Seri','Series'),L('Tetap','No change'),L('Tren berlanjut','Trend'),'Ridge',L('Gabungan','Combined'),L('Perbaikan','Improvement')],keys.concat('monthly_pay').map(function(k,i){
      var r=V[k]; return [labels[i]||L('Upah riil','Real pay')].concat(['flat','drift','ridge','combined'].map(function(m){return NF3.format(r.mae[m]);}),skill(r.maeSkill));
    })));
    para('Untuk upah riil, perbaikannya tidak berbeda nyata dari nol, sehingga dashboard memakai asumsi daya beli tetap.', 'For real pay the improvement is not distinguishable from zero, so the dashboard holds purchasing power flat.');
    para('Rentang galat 90% yang dihitung hanya dari data latih memuat '+pts(V.employment.coverage)+' hasil sebenarnya. Rentang yang ditampilkan sudah dilebarkan sampai memuat 90% kasus uji.', 'Ranges set from training data alone contained '+pts(V.employment.coverage)+' of actual outcomes against a 90% target. The ranges on display are widened until they contain 90% of the test cases.');
    para('Kalibrasi jumlah pekerja, ISCO dua digit. Setiap baris mengelompokkan prediksi historis menurut kisaran peluang. Peluang di atas 80% jarang muncul dan meleset, jadi jangan dibaca sebagai kepastian.', 'Calibration for two-digit ISCO headcount declines. Each row groups historical predictions by probability range. Chances above 80% are rare and missed, so do not read them as certainty.','note');
    md.appendChild(tableEl([L('Kisaran','Band'),'N',L('Prediksi','Predicted'),L('Terjadi','Observed')],D.forecast.calibration.map(function(b){return [b[0]+'–'+b[1]+'%',NF0.format(b[2]),pct100(b[3],true),pct100(b[4],true)];})));
    para('Imputasi diuji dengan menyembunyikan semua kelompok satu negara bergiliran. Angka berikut mengukur galat kelompok.',
      'Imputation hides all groups of one country at a time. Errors refer to occupation groups.');
    md.appendChild(tableEl([L('Imputasi kelompok','Group imputation'),'MdAPE','P90'],[L('Rata-rata nasional','National mean'),L('Median regional','Regional median'),'KNN','Ridge',L('Regresi berantai','Chained regression')].map(function(k,i){
      return [k,NF1.format(V.missing.median[i])+'%',NF1.format(V.missing.p90[i])+'%'];
    })));
    para('Posisi gaji sebuah profesi di dalam kelompoknya diuji dengan menebak Inggris dari AS dan sebaliknya, untuk '+P.n+' profesi yang ada di keduanya. Galat di negara lain belum bisa diukur dan mungkin lebih besar.',
      'The position of a job\'s pay within its group is tested by predicting the UK from the US and the reverse, for the '+P.n+' occupations present in both. The error in other countries cannot be measured yet and may be larger.');
    md.appendChild(tableEl([L('Penerapan pola gaji profesi ke negara lain','Occupation pay transfer'),'MdAPE','P90'],[[L('AS ke Inggris','US to UK'),P.usToUk],[L('Inggris ke AS','UK to US'),P.ukToUs],[L('Tanpa faktor profesi','Without the job factor'),P.groupOnly]].map(function(x){return [x[0],NF1.format(x[1].median)+'%',NF1.format(x[1].p90)+'%'];})));
  }

  // ------------------------------------------------------------------ state + URL
  var state = {
    tab: 'ringkasan', cont: 'ALL', iso: '', per: 'm', cur: 'USD', lang: '',
    metric: 'avg', mapJob: 'software-developer',
    q: '', sec: '', grp: '', edu: '', tag: '', sort: 'pay', dir: 'desc',
    csort: 'avg', cdir: 'desc', sector: '', job: '', aiView: 'top',
    minat: '', jur: '', pend: '', pri: 'bal', cari: '', area: '', pilih: '', mau: 'pay', naik: '', vs: '', vsJob: ''
  };
  var HASH_KEYS = { tab: 't', cont: 'b', iso: 'n', per: 'p', cur: 'm', lang: 'l', metric: 'peta', mapJob: 'pj', q: 'q', sec: 's', grp: 'g', edu: 'e', tag: 'tag', sort: 'urut', dir: 'arah', sector: 'sektor', job: 'kerja', aiView: 'ai', minat: 'mi', jur: 'jr', pend: 'pd', pri: 'pr', cari: 'cr', area: 'ar', pilih: 'ke', mau: 'mau', naik: 'nk', vs: 'vs', vsJob: 'vk' };
  var DEFAULTS = JSON.parse(JSON.stringify(state));
  function readHash() {
    var p = new URLSearchParams(location.hash.replace(/^#/, ''));
    Object.keys(HASH_KEYS).forEach(function (k) { var v = p.get(HASH_KEYS[k]); if (v != null) state[k] = v; });
    if (state.iso && !byIso.has(state.iso)) state.iso = '';
    if (state.iso) state.cont = byIso.get(state.iso).cont || state.cont;
    if (!D.continents[state.cont]) state.cont = 'ALL';
    if (state.cur === 'LCU' && !state.iso) state.cur = 'USD';
    if (state.job && !byId.has(state.job)) state.job = '';
    if (!byId.has(state.mapJob)) state.mapJob = 'software-developer';
    if (state.lang !== 'id' && state.lang !== 'en') state.lang = '';
    if (state.tab === 'indonesia') state.tab = 'negaraku';
  }
  function writeHash() {
    var p = new URLSearchParams();
    Object.keys(HASH_KEYS).forEach(function (k) { if (state[k] && state[k] !== DEFAULTS[k]) p.set(HASH_KEYS[k], state[k]); });
    var str = p.toString();
    try { history.replaceState(null, '', str ? '#' + str : location.pathname + location.search); } catch (e) { /* file:// */ }
  }
  function pickLang() {
    return state.lang || WSM.savedLang();
  }

  // ------------------------------------------------------------------ model
  function sectorAdj(c, o) { return WSM.sectorAdj(D, c, o); }
  function estUSD(c, o) { return WSM.estUSD(D, c, o); }
  function fcCountry() { return state.iso ? byIso.get(state.iso) : null; }
  function pc(o) { return o.genAI.score; }
  function isEst(kind) { return kind !== 'bls' && kind !== 'ons'; }
  function curCode() {
    if (state.cur === 'PPP') return 'PPP';
    if (state.cur === 'LCU' && state.iso) return byIso.get(state.iso).cur || 'USD';
    return 'USD';
  }
  function conv(vUSD, c, cur) {
    if (vUSD == null || !isFinite(vUSD)) return null;
    cur = cur || state.cur;
    var v = vUSD;
    if (cur === 'PPP') { if (!c || !c.ppp) return null; v = vUSD * c.ppp; }
    else if (cur === 'LCU') { if (!c || !c.fx) return null; v = vUSD * c.fx; }
    return state.per === 'y' ? v * 12 : v;
  }
  function money(v, opts) {
    opts = opts || {};
    if (v == null || !isFinite(v)) return '–';
    var code = opts.code || curCode();
    var compact = opts.compact && Math.abs(v) >= 10000;
    var fmt = compact ? NFC : (Math.abs(v) < 100 ? NF1 : NF0);
    if (code === 'PPP') return 'PPP$ ' + fmt.format(v);
    if (code === 'USD') return 'US$ ' + fmt.format(v);
    try {
      return new Intl.NumberFormat(LANG === 'en' ? 'en-US' : 'id-ID', { style: 'currency', currency: code, notation: compact ? 'compact' : 'standard', maximumFractionDigits: compact ? 1 : (Math.abs(v) < 100 ? 1 : 0) }).format(v);
    } catch (e) { return code + ' ' + fmt.format(v); }
  }
  function perLabel() { return state.per === 'y' ? L('per tahun', 'per year') : L('per bulan', 'per month'); }
  function curLabel() {
    var c = curCode();
    if (c === 'PPP') return L('PPP$ (dolar internasional 2021)', 'PPP$ (2021 international dollars)');
    if (c === 'USD') return 'US$';
    return c;
  }
  function regionCountries(agg) {
    if (state.iso) { var c = byIso.get(state.iso); return c && c.g ? [c] : []; }
    return salC.filter(function (c) { return (state.cont === 'ALL' || c.cont === state.cont) && (!agg || c.year >= AGG_MIN_YEAR); });
  }
  function regionName() {
    if (state.iso) return cName(byIso.get(state.iso));
    return state.cont === 'ALL' ? L('dunia', 'the world') : contName(state.cont);
  }
  function regionTitle() {
    if (state.iso) return cName(byIso.get(state.iso));
    return state.cont === 'ALL' ? L('Dunia', 'World') : contName(state.cont);
  }

  var cache = null, cacheKey = '';
  function jobValues() {
    var key = [state.cont, state.iso, state.cur, state.per].join('|');
    if (cache && key === cacheKey) return cache;
    cacheKey = key; cache = new Map();
    var list = regionCountries(true);
    occ.forEach(function (o) {
      if (state.iso) {
        var c = list[0]; var e = c && estUSD(c, o);
        cache.set(o.id, e && conv(e.v,c) != null ? { v: conv(e.v, c), lo: conv(e.lo, c), hi: conv(e.hi, c), n: 1, kind: e.kind } : null);
        return;
      }
      var vs = [], los = [], his = [];
      list.forEach(function (c) { var e = estUSD(c, o); if (!e) return; var v = conv(e.v, c); if (v == null) return; vs.push(v); los.push(conv(e.lo, c)); his.push(conv(e.hi, c)); });
      cache.set(o.id, vs.length ? { v: median(vs), lo: median(los), hi: median(his), n: vs.length, kind: 'median' } : null);
    });
    return cache;
  }
  function countryAvg(c, cur) { return c && c.avg ? conv(c.avg, c, cur) : null; }
  function regionAvg() {
    var list = regionCountries(true);
    if (state.iso) return list[0] ? countryAvg(list[0]) : null;
    return median(list.map(function (c) { return countryAvg(c); }));
  }

  // ------------------------------------------------------------------ tooltip & toast
  var tipEl = $('#tooltip');
  function showTip(evt, build) {
    tipEl.textContent = '';
    build(tipEl);
    tipEl.hidden = false;
    var x, y;
    if (evt && evt.clientX != null && /^(mouse|pointer)/.test(evt.type)) { x = evt.clientX; y = evt.clientY; }
    else if (evt && evt.target && evt.target.getBoundingClientRect) { var r = evt.target.getBoundingClientRect(); x = r.left + r.width / 2; y = r.top; }
    else { x = 20; y = 20; }
    var tw = tipEl.offsetWidth, th = tipEl.offsetHeight;
    var left = x + 14, top = y + 14;
    if (left + tw > window.innerWidth - 8) left = x - tw - 14;
    if (top + th > window.innerHeight - 8) top = y - th - 14;
    tipEl.style.left = Math.max(8, left) + 'px';
    tipEl.style.top = Math.max(8, top) + 'px';
  }
  function hideTip() { tipEl.hidden = true; }
  function tipLines(el, value, label, rows) {
    el.appendChild(h('div', { class: 'tt-v', text: value }));
    el.appendChild(h('div', { class: 'tt-l', text: label }));
    (rows || []).forEach(function (r) { if (r) el.appendChild(h('div', { class: 'tt-row' }, h('span', { class: 'tt-l', text: r[0] }), h('span', { text: r[1] }))); });
  }
  function toast(msg) {
    var t = $('#toast'); t.textContent = msg; t.hidden = false;
    clearTimeout(toast._t); toast._t = setTimeout(function () { t.hidden = true; }, 2200);
  }

  // ------------------------------------------------------------------ UI parts
  function swatch(est) { return h('span', { class: 'sw ' + (est ? 'dither' : 'solid'), 'aria-hidden': 'true' }); }
  function badgeFor(kind) {
    var b = function (est, text, title) { return h('span', { class: 'badge ' + (est ? 'est' : 'ok'), title: title }, swatch(est), text); };
    if (kind === 'bls') return b(false, L('Resmi BLS', 'Official BLS'), L('Data resmi BLS OEWS Mei 2025', 'Official BLS OEWS data, May 2025'));
    if (kind === 'ons_imputed') return b(true,L('Imputasi ONS','ONS imputation'),L('Rata-rata diimputasi','Mean imputed'));
    if (kind === 'ons') return b(false, L('Resmi ONS', 'Official ONS'), L('Data resmi ONS ASHE 2026 (sementara), pekerja penuh waktu', 'Official ONS ASHE 2026 (provisional), full-time employees'));
    if (kind === 'median') return b(true, L('Median estimasi', 'Median estimate'), L('Median estimasi model di negara-negara wilayah ini', 'Median of model estimates across the countries in this area'));
    if (kind === 'imputed_group') return b(true, L('Estimasi (struktur)', 'Estimate (structure)'), L('Negara tanpa rincian jabatan dari ILO: struktur kelompok diestimasi', 'Country without an ILO occupation breakdown: group structure estimated'));
    return b(true, L('Estimasi', 'Estimate'), L('Estimasi model dari data resmi ILO', 'Model estimate from official ILO data'));
  }
  function yearBadge(c) {
    if (!c || !c.year) return null;
    if (c.year < 2018) return h('span', { class: 'badge old', title: L('Data lama: angka bisa jauh di bawah kondisi sekarang', 'Old data: figures may be well below current levels') }, icon('clock'), L('Data ', 'Data ') + c.year);
    return h('span', { class: 'badge', title: L('Tahun referensi data', 'Reference year') }, L('Data ', 'Data ') + c.year);
  }
  function tile(label, value, sub, hero) {
    return h('div', { class: 'tile' + (hero ? ' hero' : '') }, h('div', { class: 't-label', text: label }), h('div', { class: 't-value', text: value }), sub ? h('div', { class: 't-sub' }, sub) : null);
  }
  /** Bingkai miring untuk select dan input, yang tidak bisa punya ::before sendiri. */
  function slot(el) { return h('span', { class: 'slot' }, el); }
  function card(title, sub, body, tools, foot, id) {
    var isEyebrow = typeof sub === 'string' && sub.length <= 72 && !/\.\s|\.$/.test(sub) && !/^(Klik|Click|Pilih|Open|Tiap|Each|Batang|Dotted|Setiap|Lolos|Pass|Dua|Both|Jumlah|Number|Kanada|Canada|Rupiah)/i.test(sub);
    var headLeft = isEyebrow
      ? h('div', null, h('div', { class: 'card-eyebrow', text: sub }), h('h3', { text: title }))
      : h('div', null, h('h3', { text: title }), sub ? h('div', { class: 'sub', text: sub }) : null);
    return h('section', { class: 'card', id: id || null },
      h('div', { class: 'card-head' }, headLeft, tools ? h('div', { class: 'card-tools' }, tools) : null),
      body, foot ? h('div', { class: 'card-foot' }, foot) : null);
  }
  function aiDots(code) {
    var n = AI_LEVEL[code] || 0;
    var w = h('span', { class: 'dots', 'aria-hidden': 'true' });
    for (var i = 1; i <= 4; i++) w.appendChild(h('i', { class: i <= n ? 'on' + n : '' }));
    return h('span', { class: 'ai-cell', title: L('AI exposure relatif (BLS): ', 'Relative AI exposure (BLS): ') + (aiName(code) || 'n/a') }, w, aiName(code) || '–');
  }
  function growth(p) {
    if (p == null) return h('span', { class: 'muted', text: '–' });
    var up = p > 0, down = p < 0;
    return h('span', { class: up ? 'trend-up' : down ? 'trend-down' : 'muted', title: L('Proyeksi perubahan lapangan kerja di AS 2025–35 (BLS)', 'Projected US employment change 2025–35 (BLS)') }, up ? icon('up') : down ? icon('down') : null, ' ' + PCT.format(p) + '%');
  }
  function riskTag(o) {
    if (o.aiClass === 'high') return h('span', { class: 'rtag high', title: L('Probability of computerisation di atas 70% (Frey & Osborne 2017)', 'Probability of computerisation above 70% (Frey & Osborne 2017)') }, L('Risiko tinggi', 'High risk'));
    if (o.aiClass === 'resilient') return h('span', { class: 'rtag res', title: L('Lolos keempat uji bukti AI-resilient', 'Passes all four AI-resilience tests') }, L('AI-resilient', 'AI-resilient'));
    return null;
  }
  function keyLegend() {
    return h('p', { class: 'key' },
      h('span', null, L('Pada grafik batang dan tabel:', 'In bar charts and tables:')),
      h('span', null, swatch(false), L('solid fill = data resmi', 'solid fill = official data')),
      h('span', null, swatch(true), L('dotted fill = estimasi model', 'dotted fill = model estimate')),
      h('button', { class: 'linkish', type: 'button', onclick: function () { go('metodologi'); } }, L('Cara estimasi dihitung', 'How estimates are made')));
  }
  /** Jalankan setelah bingkai berikutnya tergambar, jadi tombol yang diklik berubah lebih dulu sebelum pekerjaan berat dimulai. */
  function afterPaint(fn) { requestAnimationFrame(function () { setTimeout(fn, 0); }); }
  var queued = false, toTop = false;
  function renderSoon() {
    if (queued) return;
    queued = true;
    afterPaint(function () { queued = false; render(); if (toTop) window.scrollTo({ top: 0 }); toTop = false; });
  }
  function go(tab, extra) {
    state.tab = tab; if (extra) Object.assign(state, extra);
    toTop = true; syncTabs(); renderSoon();
  }

  /** Bar horizontal (HTML). rows: {label, sub, value, text, hl, est, pips, onClick, tip} */
  function barChart(rows, opts) {
    opts = opts || {};
    var wrap = h('div', { class: 'bars-wrap' + (opts.ref ? ' has-ref' : '') });
    if (!rows.length) { wrap.appendChild(h('p', { class: 'empty', text: opts.empty || L('Tidak ada data untuk pilihan ini.', 'No data for this selection.') })); return wrap; }
    var max = opts.max || Math.max.apply(null, rows.map(function (r) { return r.value || 0; }).concat(opts.ref ? [opts.ref.value] : []));
    var grid = h('div', { class: 'bars' + (opts.emph ? ' emph' : '') + (opts.compact ? ' compact' : '') + (opts.twoCol ? ' two-col' : ''), style: opts.twoCol ? { '--rows': Math.ceil(rows.length / 2) } : null });
    var refFrac = opts.ref && max > 0 ? clamp(opts.ref.value / max, 0, 1) : null;
    rows.forEach(function (r) {
      var frac = max > 0 ? clamp((r.value || 0) / max, 0, 1) : 0;
      var row = h('div', { class: 'bar-row', role: r.onClick ? 'button' : null, tabindex: r.onClick ? '0' : null, 'aria-label': r.label + ': ' + r.text });
      var lab = h('div', { class: 'bar-label' }, h('span', { class: 'bl-main', text: r.label }), r.sub ? h('span', { class: 'bl-sub', text: r.sub }) : null);
      var end = h('div', { class: 'bar-end' },
        h('span', { class: 'bar-val', text: r.text }),
        r.pips ? h('span', { class: 'pips', 'aria-hidden': 'true' }, r.pips.map(function (p) { return h('i', { class: p ? 'on' : '' }); })) : null);
      var meta = h('div', { class: 'bar-meta' }, lab, end);
      var track = h('div', { class: 'bar-track' },
        h('div', { class: 'bar' + (r.hl ? ' hl' : '') + (r.est ? ' est dither' : '') + (r.risk ? ' risk' : ''), style: { width: (frac * 100).toFixed(2) + '%' } }),
        refFrac != null ? h('span', { class: 'ref-tick' + (opts.ref.cls ? ' ' + opts.ref.cls : ''), 'aria-hidden': 'true', style: { left: (refFrac * 100).toFixed(2) + '%' } }) : null);
      row.appendChild(meta); row.appendChild(track);
      var show = function (e) { showTip(e, function (el) { tipLines(el, r.text, r.label + (r.sub ? ' · ' + r.sub : ''), r.tip); }); };
      row.addEventListener('pointermove', show);
      row.addEventListener('pointerleave', hideTip);
      row.addEventListener('focus', show);
      row.addEventListener('blur', hideTip);
      if (r.onClick) {
        row.addEventListener('click', function () { hideTip(); r.onClick(); });
        row.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); hideTip(); r.onClick(); } });
      }
      grid.appendChild(row);
    });
    wrap.appendChild(grid);
    if (refFrac != null) {
      var lbl = h('div', { class: 'ref-label' + (opts.ref.cls ? ' ' + opts.ref.cls : ''), style: { left: (refFrac * 100).toFixed(2) + '%', top: '0px' }, text: opts.ref.label });
      wrap.appendChild(lbl);
      requestAnimationFrame(function () {
        var gr = wrap.getBoundingClientRect(), lw = lbl.getBoundingClientRect().width;
        if (lw > 0 && gr.width > 0) {
          var x = gr.width * refFrac;
          var minX = lw / 2 + 4, maxX = gr.width - lw / 2 - 4;
          if (maxX > minX) lbl.style.left = clamp(x, minX, maxX) + 'px';
        }
      });
    }
    return wrap;
  }
  function tableEl(headers, rows, numCols) {
    var t = h('table', { class: 'data' });
    var thr = h('tr'); headers.forEach(function (x, i) { thr.appendChild(h('th', { class: (numCols ? numCols.indexOf(i) >= 0 : i) ? 'num' : null, scope: 'col', text: x })); });
    t.appendChild(h('thead', null, thr));
    var tb = h('tbody');
    rows.forEach(function (r) { var tr = h('tr'); r.forEach(function (x, i) { tr.appendChild(h('td', { class: (numCols ? numCols.indexOf(i) >= 0 : i) ? 'num' : null, text: x })); }); tb.appendChild(tr); });
    t.appendChild(tb);
    return h('div', { class: 'table-wrap' }, t);
  }
  function withTable(chartEl, headers, rows, numCols) {
    var tbl = tableEl(headers, rows, numCols); tbl.hidden = true;
    var btn = h('button', { class: 'btn ghost', type: 'button', 'aria-pressed': 'false' }, icon('table'), h('span', { text: L('Tabel', 'Table') }));
    btn.addEventListener('click', function () {
      var on = btn.getAttribute('aria-pressed') !== 'true';
      btn.setAttribute('aria-pressed', String(on));
      tbl.hidden = !on; chartEl.hidden = on;
      btn.lastChild.textContent = on ? L('Grafik', 'Chart') : L('Tabel', 'Table');
    });
    return { body: h('div', null, chartEl, tbl), tool: btn };
  }
  function chartCard(title, sub, rows, opts, headers, foot) {
    var chart = barChart(rows, opts || {});
    var wt = withTable(chart, headers || [L('Nama', 'Name'), L('Nilai', 'Value')], rows.map(function (r) { return [r.label + (r.sub ? ' (' + r.sub + ')' : ''), r.text]; }));
    return card(title, sub, wt.body, [opts && opts.tools, wt.tool], foot);
  }
  function selectJob(id) { state.job = id; openDrawer(); writeHash(); }
  function selectCountry(iso) {
    state.iso = iso || '';
    if (iso) state.cont = byIso.get(iso).cont || state.cont;
    if (!iso && state.cur === 'LCU') state.cur = 'USD';
    renderSoon();
  }
  function jobRow(o, v, extra) {
    return Object.assign({ label: jobName(o), sub: secName(o.sector), value: v.v, text: money(v.v, { compact: true }), est: isEst(v.kind), onClick: function () { selectJob(o.id); } }, extra || {});
  }

  // ------------------------------------------------------------------ static text & filters
  var TABS = { ringkasan: ['Ringkasan', 'Overview'], pekerjaan: ['Pekerjaan', 'Occupations'], karier: ['Cari Karier', 'Find a Career'], ai: ['AI & Masa Depan 2029', 'AI & the Future 2029'], negara: ['Negara', 'Countries'], sektor: ['Sektor', 'Sectors'], negaraku: ['Negara Anda', 'Your Country'], metodologi: ['Metodologi & Sumber', 'Method & Sources'] };
  var TABS_SHORT = { ringkasan: ['Ringkasan', 'Overview'], pekerjaan: ['Pekerjaan', 'Jobs'], karier: ['Cari Karier', 'Careers'], ai: ['AI 2029', 'AI 2029'], negara: ['Negara', 'Countries'], sektor: ['Sektor', 'Sectors'], negaraku: ['Negara Anda', 'Your Country'], metodologi: ['Metode', 'Method'] };
  var themeLabel = null;
  function applyStatic() {
    document.documentElement.lang = LANG;
    document.title = L('World Salary Map | Gaji dan risiko AI','World Salary Map | Pay and AI risk');
    $('#brand-title').textContent = L('World Salary Map', 'World Salary Map');
    $('#tagline').textContent = L('Gaji ' + D.meta.nOccupations + ' profesi di ' + D.meta.nCountries + ' negara, paparan AI dan prospek kerja hingga 2029.', 'Pay for ' + D.meta.nOccupations + ' occupations across ' + D.meta.nCountries + ' countries, AI exposure and the outlook to 2029.');
    $('.skip').textContent = L('Lewati ke konten', 'Skip to content');
    $('#lbl-share').textContent = L('Salin tautan', 'Copy link');
    $('#btn-share').setAttribute('aria-label', L('Salin tautan tampilan ini', 'Copy a link to this view'));
    if (themeLabel) themeLabel();
    $('#tabs').setAttribute('aria-label', L('Bagian dashboard', 'Dashboard sections'));
    $('#filters').setAttribute('aria-label', L('Filter global', 'Global filters'));
    $$('#tabs button').forEach(function (b) {
      var t = b.dataset.tab;
      $('.lbl', b).textContent = L(TABS_SHORT[t][0], TABS_SHORT[t][1]);
      b.setAttribute('aria-label', L(TABS[t][0], TABS[t][1]));
      b.title = L(TABS[t][0], TABS[t][1]);
    });
    $('#brand-link').setAttribute('aria-label', L('World Salary Map, halaman depan', 'World Salary Map, home page'));
    $('#f-search').placeholder = L('Cari profesi, negara, atau sektor…', 'Search jobs, countries, or sectors…');
    $('#f-search').setAttribute('aria-label', L('Cari profesi, negara, atau sektor', 'Search occupations, countries, or sectors'));
    $('#f-search-list').setAttribute('aria-label', L('Hasil pencarian cepat', 'Quick search results'));
    $('#lbl-reset-geo').textContent = L('Atur ulang', 'Reset');
    $('#btn-reset-geo').setAttribute('aria-label', L('Atur ulang filter wilayah ke seluruh dunia', 'Reset area filter to whole world'));
    $('#lbl-cont').textContent = L('Benua', 'Continent');
    $('#lbl-country').textContent = L('Negara', 'Country');
    $('#lbl-per').textContent = L('Periode', 'Period');
    $('#lbl-cur').textContent = L('Mata uang', 'Currency');
    $('#f-per button[data-v="m"]').textContent = L('Bulanan', 'Monthly');
    $('#f-per button[data-v="y"]').textContent = L('Tahunan', 'Yearly');
    $('#f-cur button[data-v="LCU"]').textContent = L('Lokal', 'Local');
    $('#f-cur button[data-v="USD"]').title = L('Dolar AS, kurs pasar tahun data', 'US dollars at the market rate of the data year');
    $('#f-cur button[data-v="PPP"]').title = L('Dolar internasional (paritas daya beli 2021)', 'International dollars (2021 purchasing power parity)');
    $('#foot-sources').textContent = L('Sumber: ILO–NASK 2025, Statistics Canada, Eurostat, World Bank, ILOSTAT (ILO, CC BY 4.0) · U.S. BLS OEWS 2025, Proyeksi 2025–35 & AI exposure · ONS ASHE 2026 · Frey & Osborne (2017) · Eloundou dkk. (2024) · WEF Future of Jobs 2025 · Pew Research Center 2025 · Ipsos AI Monitor 2026 · BPS & SK Gubernur (UMP 2027). Estimasi gaji dan ramalan 2029 adalah hasil model; lihat Metodologi & Sumber.',
      'Sources: ILO–NASK 2025, Statistics Canada, Eurostat, World Bank, ILOSTAT (ILO, CC BY 4.0) · U.S. BLS OEWS 2025, Projections 2025–35 & AI exposure · ONS ASHE 2026 · Frey & Osborne (2017) · Eloundou et al. (2024) · WEF Future of Jobs 2025 · Pew Research Center 2025 · Ipsos AI Monitor 2026 · BPS & provincial decrees (UMP 2027). Pay estimates and the 2029 forecast are model results; see Method & Sources.');
    $('#foot-build').textContent = L('Data disusun ', 'Dataset built ') + D.meta.built + ' · ' + D.meta.nOccupations + L(' pekerjaan · ', ' occupations · ') + D.meta.nCountries + L(' negara · Kode MIT.', ' countries · MIT-licensed code.');
    var fc = $('#f-cont'); fc.textContent = '';
    fc.appendChild(h('option', { value: 'ALL', text: L('Seluruh dunia', 'Whole world') }));
    CONT_ORDER.forEach(function (k) { fc.appendChild(h('option', { value: k, text: contName(k) })); });
  }
  function buildFilters() {
    var fc = $('#f-cont');
    fc.addEventListener('change', function () { state.cont = fc.value; state.iso = ''; if (state.cur === 'LCU') state.cur = 'USD'; renderSoon(); });
    $('#f-country').addEventListener('change', function (e) { selectCountry(e.target.value); });
    $('#btn-reset-geo').addEventListener('click', function () {
      state.cont = 'ALL'; state.iso = ''; if (state.cur === 'LCU') state.cur = 'USD'; render();
    });
    // Pencarian cepat global (profesi, negara, sektor)
    var qs = $('#f-search'), qpop = $('#f-search-list'), qIdx = -1, qItems = [];
    function closeSearch() { qpop.hidden = true; qs.setAttribute('aria-expanded', 'false'); qs.removeAttribute('aria-activedescendant'); qIdx = -1; }
    function highlightSearch() {
      var activeEl = null;
      $$('.sp-item', qpop).forEach(function (el, i) {
        var on = i === qIdx;
        el.classList.toggle('active', on);
        el.setAttribute('aria-selected', String(on));
        if (on) activeEl = el;
      });
      if (activeEl) {
        qs.setAttribute('aria-activedescendant', activeEl.id);
        var a = activeEl.getBoundingClientRect(), b = qpop.getBoundingClientRect();   // hanya daftarnya yang bergulir, bukan halaman
        qpop.scrollTop += Math.min(0, a.top - b.top) || Math.max(0, a.bottom - b.bottom);
      } else qs.removeAttribute('aria-activedescendant');
    }
    function pickSearch(it) {
      qs.value = ''; closeSearch();
      if (window.innerWidth <= 520) qs.blur();   // kolomnya menutup lagi di ponsel
      if (it.kind === 'job') selectJob(it.id);
      else if (it.kind === 'country') selectCountry(it.id);
      else if (it.kind === 'sector') go('sektor', { sector: it.id });
    }
    function runSearch() {
      var raw = qs.value.trim(), terms = norm(raw).split(/\s+/).filter(Boolean);
      qpop.textContent = ''; qItems = []; qIdx = -1;
      if (!terms.length || document.activeElement !== qs) { closeSearch(); return; }   // fokus bisa sudah pindah sebelum jeda 90 ms habis
      var match = function (txt) { var hay = norm(txt); for (var i = 0; i < terms.length; i++) if (hay.indexOf(terms[i]) < 0) return false; return true; };
      var mJobs = occ.filter(function (o) { return match(o.name + ' ' + o.en + ' ' + secName(o.sector)); }).slice(0, 5);
      var mC = countries.filter(function (c) { return match(c.name + ' ' + (c.nameEn || '') + ' ' + c.iso3); }).slice(0, 4);
      var mS = sectors.filter(function (sx) { return match(sx.name + ' ' + (EN.sectors[sx.key] || '')); }).slice(0, 3);
      function addGroup(title, arr) {
        if (!arr.length) return;
        qpop.appendChild(h('div', { class: 'sp-group', text: title }));
        arr.forEach(function (it) {
          var idx = qItems.length; qItems.push(it);
          var btn = h('button', { type: 'button', id: 'sp-opt-' + idx, class: 'sp-item', role: 'option', tabindex: '-1', 'aria-selected': 'false', onclick: function () { pickSearch(it); } },
            h('span', { class: 'sp-main', text: it.label }),
            it.meta ? h('span', { class: 'sp-meta', text: it.meta }) : null);
          btn.addEventListener('pointerenter', function () { qIdx = idx; highlightSearch(); });
          qpop.appendChild(btn);
        });
      }
      addGroup(L('Pekerjaan', 'Occupations'), mJobs.map(function (o) { return { kind: 'job', id: o.id, label: jobName(o), meta: secName(o.sector) }; }));
      addGroup(L('Negara', 'Countries'), mC.map(function (c) { return { kind: 'country', id: c.iso3, label: cName(c), meta: contName(c.cont) }; }));
      addGroup(L('Sektor', 'Sectors'), mS.map(function (sx) { return { kind: 'sector', id: sx.key, label: secName(sx.key), meta: L('Sektor', 'Sector') }; }));
      if (!qItems.length) qpop.appendChild(h('p', { class: 'sp-empty', text: L('Tidak ada hasil untuk "' + raw + '".', 'No results for "' + raw + '".') }));
      qpop.hidden = false; qs.setAttribute('aria-expanded', 'true');
    }
    qs.addEventListener('input', debounce(runSearch, 90));
    qs.addEventListener('focus', function () { if (qs.value.trim()) runSearch(); });
    qs.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { closeSearch(); qs.blur(); return; }
      if (e.key === 'Enter' && qIdx < 0) runSearch();   // jangan pakai hasil lama saat mengetik cepat
      if (qpop.hidden || !qItems.length) return;
      if (e.key === 'ArrowDown') { e.preventDefault(); qIdx = (qIdx + 1) % qItems.length; highlightSearch(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); qIdx = (qIdx - 1 + qItems.length) % qItems.length; highlightSearch(); }
      else if (e.key === 'Enter') { e.preventDefault(); pickSearch(qItems[qIdx >= 0 ? qIdx : 0]); }
    });
    qpop.addEventListener('mousedown', function (e) { e.preventDefault(); });   // fokus tetap di kolom, jadi klik tidak menutup daftar lebih dulu
    qs.addEventListener('blur', closeSearch);
    document.addEventListener('keydown', function (e) {
      var tag = e.target && e.target.tagName;
      var inField = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (e.target && e.target.isContentEditable);
      if ((e.key === '/' && !inField && !e.metaKey && !e.ctrlKey && !e.altKey) || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k')) {
        e.preventDefault(); qs.focus(); qs.select();
      }
    });
    function press(b) { $$('button', b.parentNode).forEach(function (x) { x.setAttribute('aria-checked', String(x === b)); }); renderSoon(); }
    $$('#f-per button').forEach(function (b) { b.addEventListener('click', function () { state.per = b.dataset.v; press(b); }); });
    $$('#f-cur button').forEach(function (b) { b.addEventListener('click', function () { if (b.disabled) return; state.cur = b.dataset.v; press(b); }); });
    $$('#f-lang button').forEach(function (b) {
      b.addEventListener('click', function () { setLang(b.dataset.v, true); });
    });
    if (window.ResizeObserver) new ResizeObserver(function () { placeMark($('#tabs [aria-current]')); }).observe($('#tabs'));
    $$('#tabs button').forEach(function (b) {
      b.addEventListener('click', function () { go(b.dataset.tab); });
      b.addEventListener('focus', function () { b.scrollIntoView({ block: 'nearest', inline: 'nearest' }); });
    });
    themeLabel = WSM.bindTheme($('#btn-theme'), L, function () { afterPaint(repaintMap); });
    $('#btn-share').addEventListener('click', function () {
      state.lang = LANG; writeHash();
      var url = location.href;
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(function () { toast(L('Tautan disalin', 'Link copied')); }, function () { toast(url); });
      else toast(url);
    });
  }
  function setLang(lang, user) {
    LANG = lang; setLocale(); cache = null;
    if (user) { state.lang = lang; store('pgd-lang', lang); }
    applyStatic(); render();
  }
  /** Sorot tab: satu lempeng di belakang tab aktif. Bergeser saat tab diganti, langsung pas saat ukurannya berubah. */
  function placeMark(b, slide) {
    var mark = $('#tab-mark');
    if (!slide || !mark.style.width) { mark.style.transition = 'none'; setTimeout(function () { mark.style.transition = ''; }, 50); }
    mark.style.width = b.offsetWidth + 'px';
    mark.style.transform = 'translateX(' + b.offsetLeft + 'px)';
  }
  function syncTabs() {
    $$('#tabs button').forEach(function (b) {
      var on = b.dataset.tab === state.tab;
      if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
      if (on) placeMark(b, true);
      if (on) b.parentNode.scrollTo({ left: b.offsetLeft - (b.parentNode.clientWidth - b.offsetWidth) / 2 });   // di ponsel deret tabnya bisa digeser
    });
  }
  function syncFilters() {
    $('#f-cont').value = state.cont;
    var fk = $('#f-country'); fk.textContent = '';
    fk.appendChild(h('option', { value: '', text: state.cont === 'ALL' ? L('Semua negara', 'All countries') : L('Semua negara di ', 'All countries in ') + contName(state.cont) }));
    (state.cont === 'ALL' ? CONT_ORDER : [state.cont]).forEach(function (k) {
      var og = h('optgroup', { label: contName(k) });
      countries.filter(function (c) { return c.cont === k; })
        .sort(function (a, b) { return cName(a).localeCompare(cName(b), LANG); })
        .forEach(function (c) { og.appendChild(h('option', { value: c.iso3, text: cName(c) + (c.g ? '' : c.mw ? L(' (hanya upah minimum)', ' (minimum wage only)') : L(' (tanpa data gaji)', ' (no pay data)')) })); });
      fk.appendChild(og);
    });
    fk.value = state.iso;
    $('#btn-reset-geo').hidden = !state.iso && state.cont === 'ALL';
    $$('#f-per button').forEach(function (b) { b.setAttribute('aria-checked', String(b.dataset.v === state.per)); });
    $$('#f-lang button').forEach(function (b) { b.setAttribute('aria-checked', String(b.dataset.v === LANG)); });
    $$('#f-cur button').forEach(function (b) {
      b.setAttribute('aria-checked', String(b.dataset.v === state.cur));
      if (b.dataset.v === 'LCU') { b.disabled = !state.iso; b.title = state.iso ? L('Mata uang lokal: ', 'Local currency: ') + (byIso.get(state.iso).cur || '') : L('Pilih satu negara untuk melihat mata uang lokal', 'Pick one country to see its local currency'); }
    });
    syncTabs();
    var note;
    if (state.iso) {
      var c = byIso.get(state.iso);
      if (c.curNote && state.cur === 'LCU') note = L(c.curNote,'ILOSTAT reports pay in EUR for this survey.');
      else if (!c.g) note = WSM.payGapText(c, LANG);
      else note = L('Tahun gaji ', 'Pay year ') + c.year + (c.baseYear !== c.year ? L(' · basis ', ' · base ')+c.baseYear : '') + (c.method === 'estimated' ? L(' · struktur jabatan diestimasi', ' · occupation structure estimated') : '') + '.';
    } else note = L('Angka wilayah: median antarnegara, data ' + AGG_MIN_YEAR + ' ke atas.', 'Area figures: median across countries, data from ' + AGG_MIN_YEAR + ' onward.');
    $('#filter-note').textContent = note;
  }

  // ------------------------------------------------------------------ MAP
  var CONT_BOX = { AF: [[-20, -36], [55, 38]], AS: [[26, -12], [150, 56]], EU: [[-25, 34], [45, 71]], NA: [[-170, 6], [-52, 74]], SA: [[-85, -56], [-33, 13]], OC: [[110, -48], [180, 2]] };
  function mapValue(c, cur) {
    if (!c) return null;
    if (state.metric === 'mw') return minimum(c,cur);
    if (state.metric === 'job') { var e = estUSD(c, byId.get(state.mapJob)); return e ? conv(e.v, c, cur) : null; }
    return c.avg ? conv(c.avg, c, cur) : null;
  }
  function mapTitle(short) {
    if (state.metric === 'mw') return short ? L('upah minimum', 'minimum wage') : L('Upah minimum bulanan', 'Monthly minimum wage');
    if (state.metric === 'job') { var o = byId.get(state.mapJob); return short ? jobName(o) : L('Estimasi gaji: ', 'Estimated pay: ') + jobName(o); }
    return short ? L('rata-rata gaji', 'average pay') : L('Rata-rata gaji karyawan', 'Average pay of employees');
  }
  // Satu globe untuk seluruh sesi: tiap render hanya memindahkannya dan mengganti nilainya, sehingga perubahan ukuran bergerak halus.
  var globe = null, globeKey = null, globeFocus = false, lastMap = null;
  /** Warna globe dan legendanya digambar skrip, jadi hanya bagian itu yang diulang saat tema berganti. */
  function repaintMap() {
    followRegion();
    if (!lastMap || !lastMap.host.isConnected) return;
    var old = lastMap.leg; old.replaceWith(renderMap(lastMap.host, lastMap.o));
  }
  var CONT_ZOOM = { AF: 1.55, AS: 1.35, EU: 2.6, NA: 1.45, SA: 1.75, OC: 1.8 };
  function mapCur() { return state.cur === 'PPP' ? 'PPP' : 'USD'; }
  var globeList = null;
  function globeItems() { return globeList || (globeList = WSMGlobe.itemsFor(D)); }
  /** Warna dan tinggi tiap negara untuk satu benua (atau 'ALL'); dipakai peta dan globe latar. */
  function shade(cont, valueOf) {
    var inView = function (c) { return cont === 'ALL' || !cont || c.cont === cont; }, vals = [];
    countries.forEach(function (c) { if (!inView(c)) return; var v = valueOf(c); if (v != null) vals.push(v); });
    var scale = (vals.length >= 7 ? d3.scaleQuantile().domain(vals) : d3.scaleQuantize().domain([d3.min(vals) || 0, d3.max(vals) || 1])).range(WSM.ramp());
    var top = d3.max(vals) || 1, none = getComputedStyle(document.documentElement).getPropertyValue('--g-nodata').trim();
    return { vals: vals, scale: scale, paint: function (it) {
      var c = byIso.get(it.key), v = c ? valueOf(c) : null, on = c && inView(c), color = v == null ? none : scale(v);
      return { v: v, color: on ? color : d3.interpolateRgb(color, none)(0.7), height: v == null || !on ? 0 : v / top };
    } };
  }
  /** Putar globe ke satu negara, satu benua, atau seluruh dunia. */
  function lookAt(g, c, cont, instant) {
    var b = CONT_BOX[cont];
    if (c && c.pt) g.focus([c.pt[0], c.pt[1] - (g.flat ? 0 : 20)], 1.35, instant);   // dilihat miring supaya dinding baloknya tampak
    else if (b) g.focus([(b[0][0] + b[1][0]) / 2, (b[0][1] + b[1][1]) / 2], CONT_ZOOM[cont], instant);
    else if (!instant) g.focus([100, 8], 1);
  }
  // Globe buram di belakang halaman: mengikuti wilayah yang dipilih.
  var back = null, backKey = null, backDone = null;
  function followRegion() {
    if (!back) return;
    var c = byIso.get(state.iso), cont = c ? c.cont : state.cont, key = (c ? c.iso3 : '') + '|' + cont, theme = document.documentElement.dataset.theme;
    if (key + theme === backDone) return;
    backDone = key + theme;
    var S = shade(cont, function (x) { return x.avg ? conv(x.avg, x, 'USD') : null; }),
      css = getComputedStyle(document.documentElement), pick = css.getPropertyValue('--globe-pick').trim(), sea = css.getPropertyValue('--ocean-hi').trim();   // daratan dipudarkan, negara yang dituju menyala
    back.update({ label: '', paint: function (it) { var p = S.paint(it); p.color = c && it.key === c.iso3 ? pick : d3.interpolateRgb(p.color, sea)(0.5); return p; }, only: c ? [c.iso3] : null });
    if (key !== backKey) { lookAt(back, c, cont, backKey === null); backKey = key; }
  }
  function startBackdrop() {
    var g = WSMGlobe.create(globeItems(), { backdrop: true });
    if (g.flat) return;   // tanpa WebGL2 latarnya tetap polos
    back = g; document.body.appendChild(g.el); followRegion();
  }
  /** Pilihan `o` dipakai tampilan "Di negara mana?": { val(c), title, links: [iso3], tags, focus }. Tanpa itu, peta Ringkasan. */
  function renderMap(host, o) {
    o = o || {};
    var cur = o.val ? 'PPP' : mapCur(), mapValue_ = o.val || function (c) { return mapValue(c, cur); };
    var focusCont = o.val ? 'ALL' : state.iso ? byIso.get(state.iso).cont : state.cont;
    var S = shade(focusCont, mapValue_), vals = S.vals, scale = S.scale, RAMP = scale.range();
    if (!globe) globe = WSMGlobe.create(globeItems(), {
      center: [100, 8], inset: 56,
      onSelect: function (it) { hideTip(); if (onWorkMap()) togglePick(it.key); else selectCountry(it.key); },
      onHover: function (it, e) { if (onWorkMap()) workTip(it, e); else mapTip(it, e); },
      onLeave: hideTip,
      onTurn: function (c) { if (back) back.focus(c, 1, true); }   // globe latar ikut berputar, tidak ikut membesar
    });
    host.textContent = '';
    host.appendChild(globe.el);
    if (globeFocus) globe.el.focus({ preventScroll: true });  // pemilihan lewat papan ketik tidak kehilangan fokus
    var c1 = state.iso && byIso.get(state.iso), v1 = c1 && mapValue_(c1);
    globe.update({
      label: L('Globe ', 'Globe of ') + (o.title || mapTitle()) + L('. Tombol panah memutar, tambah dan kurang memperbesar, Enter memilih negara di tengah. Tabel lengkap ada di tab Negara.', '. Arrow keys rotate, plus and minus zoom, Enter picks the country in the centre. The full table is in the Countries tab.'),
      paint: function (it) {
        var p = S.paint(it), c = byIso.get(it.key);
        p.text = c ? cName(c) + ', ' + (p.v == null ? L('tidak ada data', 'no data') : money(p.v, { code: cur })) : it.name;
        return p;
      },
      links: o.links ? { from: state.iso, to: o.links } : null,
      only: o.links ? [state.iso].concat(o.links) : state.iso ? [state.iso] : null,
      tags: o.tags || (c1 ? [{ key: state.iso, text: cName(c1) + (v1 == null ? '' : ' · ' + money(v1, { code: cur, compact: true })) }] : [])
    });
    var key = o.focus ? o.focus.join() : (state.iso || '') + '|' + (focusCont || 'ALL');
    if (globeKey !== key) {
      if (o.focus) globe.focus(o.focus, 0.9, globeKey === null);
      else lookAt(globe, c1, focusCont, globeKey === null);
      globeKey = key;
    }
    host.appendChild(globe.controls(L));
    var leg = h('div', { class: 'legend' });
    var th = scale.quantiles ? scale.quantiles() : scale.thresholds();
    var lo = d3.min(vals), hi = d3.max(vals);
    var edges = [lo].concat(th).concat([hi]);
    var ramp = h('div', { class: 'ramp', role: 'img', 'aria-label': L('Skala dari ', 'Scale from ') + money(lo, { code: cur, compact: true }) + L(' sampai ', ' to ') + money(hi, { code: cur, compact: true }) });
    RAMP.forEach(function (col, i) {
      ramp.appendChild(h('i', { style: { background: col }, title: money(edges[i], { code: cur, compact: true }) + L(' sampai ', ' to ') + money(edges[i + 1], { code: cur, compact: true }) }));
    });
    leg.appendChild(h('div', { class: 'ramp-wrap' }, ramp, h('div', { class: 'ramp-labels' }, h('span', { text: money(lo, { code: cur, compact: true }) }), h('span', { text: money(hi, { code: cur, compact: true }) }))));
    leg.appendChild(h('span', null, h('i', { class: 'sw nodata', 'aria-hidden': 'true' }), L('Tidak ada data', 'No data')));
    leg.appendChild(h('span', { class: 'legend-note', text: (globe.flat ? '' : o.links ? L('Hanya negara yang dibandingkan yang naik, setinggi nilainya. Tombol 3D menaikkan semuanya. ', 'Only the compared countries rise, in proportion to their value. The 3D button raises every country. ') :
      state.iso ? L('Negara yang dipilih dinaikkan. Tombol 3D menaikkan semuanya. ', 'The selected country is raised. The 3D button raises the others. ') :
      L('Tinggi negara sebanding dengan nilainya. Tombol 3D meratakannya. ', 'Country height is proportional to its value. The 3D button flattens it. ')) + L('Warna membagi negara di area ini ke 7 kelompok berjumlah sama. Seret untuk memutar, cubit atau Ctrl + roda untuk memperbesar. ', 'Colour splits the countries shown into 7 equal-sized groups. Drag to rotate, pinch or Ctrl + scroll to zoom. ') + (cur === 'PPP' ? 'PPP$' : 'US$') + ' ' + perLabel() + (state.cur === 'LCU' && !o.val ? L('; peta memakai US$ agar antarnegara sebanding.', '; the map uses US$ so countries are comparable.') : '.') }));
    lastMap = { host: host, o: o, leg: leg };
    return leg;
  }
  function mapTip(it, e) {
    var c = byIso.get(it.key), cur = mapCur(), v = c ? mapValue(c, cur) : null;
    showTip(e, function (el) {
      if (!c) { tipLines(el, L('Di luar katalog', 'Not in the catalogue'), it.name); return; }
      var rows = [], year = state.metric === 'mw' ? c.mwYear : state.metric === 'job' ? (estUSD(c, byId.get(state.mapJob)) || {}).year : c.year;
      if (year) rows.push([L('Tahun data', 'Data year'), String(year)]);
      if (state.metric === 'avg' && c.avgM && c.avgF) rows.push([L('Pria / Wanita', 'Men / Women'), money(conv(c.avgM, c, cur), { code: cur, compact: true }) + ' / ' + money(conv(c.avgF, c, cur), { code: cur, compact: true })]);
      if (c.method === 'estimated' && state.metric !== 'mw') rows.push([L('Metode', 'Method'), L('struktur jabatan diestimasi', 'occupation structure estimated')]);
      if (state.metric === 'mw' && c.mwNote) rows.push([L('Catatan', 'Note'), L('UMP DKI Jakarta (provinsi tertinggi)', 'DKI Jakarta provincial minimum (highest)')]);
      tipLines(el, v != null ? money(v, { code: cur }) : L('Tidak ada data', 'No data'), cName(c) + ' · ' + mapTitle(true), rows);
    });
  }

  // ------------------------------------------------------------------ VIEW: Ringkasan
  function leadSentence(list, c1, vals) {
    var fm = function (v) { return money(v, { compact: true }); };
    if (c1) {
      if (!c1.g) return WSM.payGapText(c1, LANG) + (c1.mw ? L(' Yang tersedia hanya upah minimum.', ' Only the minimum wage is available.') : '') + L(' Prospek kelompok pekerjaan 2029 tetap ada di tab AI 2029.', ' The 2029 outlook by occupation group is still in the AI 2029 tab.');
      var ranked = occ.map(function (o) { return { o: o, v: vals.get(o.id) }; }).filter(function (x) { return x.v; }).sort(function (a, b) { return b.v.v - a.v.v; });
      var t = L('Data tahun ', 'Data year ') + c1.year + '. ' + L('Rata-rata pria ', 'Men earn ') + fm(conv(c1.avgM, c1)) + L(', wanita ', ', women ') + fm(conv(c1.avgF, c1)) + L('.', ' on average.');
      if (ranked.length) t += L(' Estimasi tertinggi: ', ' Highest estimate: ') + jobName(ranked[0].o) + ' (' + fm(ranked[0].v.v) + L('); terendah: ', '); lowest: ') + jobName(ranked[ranked.length - 1].o) + ' (' + fm(ranked[ranked.length - 1].v.v) + ').';
      return t;
    }
    var base = L('Median dari ' + list.length + ' negara dengan data tahun ' + AGG_MIN_YEAR + ' ke atas.', 'Median of ' + list.length + ' countries with data from ' + AGG_MIN_YEAR + ' onward.');
    if (state.cont === 'ALL') {
      var conts = CONT_ORDER.map(function (k) { return { k: k, v: median(salC.filter(function (c) { return c.cont === k && c.year >= AGG_MIN_YEAR; }).map(function (c) { return countryAvg(c); })) }; })
        .filter(function (x) { return x.v != null; }).sort(function (a, b) { return b.v - a.v; });
      return base + L(' Benua tertinggi: ', ' Highest continent: ') + contName(conts[0].k) + ' (' + fm(conts[0].v) + L('); terendah: ', '); lowest: ') + contName(conts[conts.length - 1].k) + ' (' + fm(conts[conts.length - 1].v) + ').';
    }
    var cs = list.map(function (c) { return { c: c, v: countryAvg(c) }; }).filter(function (x) { return x.v != null; }).sort(function (a, b) { return b.v - a.v; });
    return cs.length ? base + L(' Tertinggi: ', ' Highest: ') + cName(cs[0].c) + ' (' + fm(cs[0].v) + L('); terendah: ', '); lowest: ') + cName(cs[cs.length - 1].c) + ' (' + fm(cs[cs.length - 1].v) + ').' : base;
  }
  function guide() {
    if (store('pgd-guide-hidden') === '1') {
      return h('div', { class: 'guide-restore' },
        h('button', { type: 'button', class: 'linkish', onclick: function () { store('pgd-guide-hidden', '0'); render(); } },
          L('Tampilkan panduan singkat', 'Show quick guide')));
    }
    var steps = [
      [L('Pilih wilayah', 'Pick an area'), L('Benua, negara, periode, dan mata uang di kotak filter berlaku untuk semua tab.', 'Continent, country, period and currency in the filter box apply to every tab.')],
      [L('Baca peta dan daftar', 'Read the map and lists'), L('Arahkan kursor untuk melihat angka persisnya; dotted fill berarti estimasi.', 'Hover for exact figures; dotted fills mean estimates.')],
      [L('Buka satu pekerjaan', 'Open one occupation'), L('Klik nama pekerjaan untuk gaji, perbandingan negara, dan risiko AI hingga 2029. Tab Negara Anda merangkum satu negara.', 'Click an occupation for pay, country comparison and the AI exposure and the 2029 outlook. The Your Country tab sums up one country.')]
    ];
    var dismiss = h('button', { type: 'button', class: 'guide-close', 'aria-label': L('Tutup panduan singkat', 'Dismiss quick guide'), title: L('Tutup panduan', 'Dismiss guide'), onclick: function () { store('pgd-guide-hidden', '1'); render(); } }, icon('close'));
    return h('div', { class: 'guide-wrap' },
      h('ol', { class: 'guide', 'aria-label': L('Cara memakai dashboard', 'How to use the dashboard') }, steps.map(function (st) { return h('li', null, h('strong', { text: st[0] }), h('span', { text: st[1] })); })),
      dismiss);
  }
  function leadBlock(avg, mw, gap, list, c1, vals) {
    var left = h('div', null,
      h('h2', { text: L('Rata-rata gaji karyawan di ', 'Average pay of employees in ') + regionName() }),
      h('p', { class: 'context', text: L('Dalam ', 'In ') + curLabel() + ' ' + perLabel() + '.' }),
      h('p', { class: 'hero-figure' }, money(avg, { compact: true }), h('span', { class: 'unit', text: perLabel() })),
      h('p', { class: 'lead-text', text: leadSentence(list, c1, vals) }));
    var facts = h('dl', { class: 'facts' });
    var fact = function (label, value, small, linkText, onClick, cls) {
      facts.appendChild(h('div', { class: cls || null }, h('dt', { text: label }), h('dd', null, value, small ? h('small', null, small) : null, linkText ? h('span', { class: 'fact-action' }, h('button', { class: 'linkish', type: 'button', onclick: onClick, text: linkText })) : null)));
    };
    fact(state.iso ? L('Upah minimum', 'Minimum wage') : L('Upah minimum (median)', 'Minimum wage (median)'), money(mw, { compact: true }), c1 && c1.mwYear ? L('tahun ', 'year ') + c1.mwYear + (c1.mwNote ? L(', UMP DKI Jakarta', ', DKI Jakarta UMP') : '') : L('data ILO', 'ILO data'));
    fact(L('Selisih gaji pria dan wanita', 'Gender pay gap'), gap == null ? '–' : NF1.format(gap) + '%', L('belum disesuaikan dengan jabatan', 'not adjusted for job'));
    var exposed = occ.filter(function(o){return pc(o)>=.5;}).length;
    fact(L('Paparan GenAI','GenAI exposure'),exposed + ' / '+occ.length,L('profesi mencapai 50/100 di indeks tugas global.', 'occupations score at least 50/100 on the global task index.'),L('Lihat AI 2029','See AI 2029'),function(){go('ai');},'is29');
    if (c1) fact(L('Sumber data', 'Data source'), c1.method === 'estimated' ? L('ILO + estimasi', 'ILO + estimate') : 'ILO', c1.method === 'estimated' ? L('struktur jabatan diestimasi', 'occupation structure estimated') : c1.year ? L('survei tahun ', 'survey year ') + c1.baseYear : c1.mw ? L('hanya upah minimum', 'minimum wage only') : L('tanpa data gaji', 'no pay data'));
    else fact(L('Negara dengan data gaji', 'Countries with pay data'), NF0.format(regionCountries(false).length), L('dari ', 'of ') + countries.length + L(' negara/wilayah', ' countries/territories'));
    return h('section', { class: 'lead-block', 'aria-label': L('Ringkasan ', 'Summary of ') + regionName() }, left, h('div', null, facts));
  }
  function sectorRowsFor(list) {
    return Object.keys(D.isic).map(function (c) {
      var v = list.length === 1 ? (list[0].sec && list[0].sec[c] ? conv(list[0].sec[c], list[0]) : null)
        : (function () { var arr = list.map(function (x) { return x.sec && x.sec[c] ? conv(x.sec[c], x) : null; }).filter(function (x) { return x != null; }); return arr.length >= 5 ? median(arr) : null; })();
      return v == null ? null : { label: isicName(c), sub: 'ISIC ' + c, value: v, text: money(v, { compact: true }) };
    }).filter(Boolean).sort(function (a, b) { return b.value - a.value; });
  }
  function viewRingkasan() {
    var root = h('div', { class: 'stack' });
    var list = regionCountries(true);
    var vals = jobValues();
    var avg = regionAvg();
    var c1 = state.iso ? byIso.get(state.iso) : null;
    var mw = state.iso ? minimum(c1) : median(countries.filter(function (c) { return c.mw && (state.cont === 'ALL' || c.cont === state.cont); }).map(function (c) { return minimum(c); }));
    var gap = state.iso ? (c1 && c1.gap) : median(list.map(function (c) { return c.gap; }));
    root.appendChild(leadBlock(avg, mw, gap, list, c1, vals));
    root.appendChild(guide());

    var seg = h('div', { class: 'seg', role: 'radiogroup', 'aria-label': L('Ukuran di peta', 'Map measure') });
    [['avg', L('Rata-rata', 'Average')], ['job', L('Per pekerjaan', 'Per occupation')], ['mw', L('Upah minimum', 'Minimum wage')]].forEach(function (m) {
      seg.appendChild(h('button', { type: 'button', role: 'radio', 'aria-checked': String(state.metric === m[0]), onclick: function () { state.metric = m[0]; render(); } }, m[1]));
    });
    var tools = [seg];
    if (state.metric === 'job') {
      var sel = jobSelect();
      sel.setAttribute('aria-label', L('Pekerjaan untuk peta', 'Occupation for the map'));
      tools.push(slot(sel));
    }
    var mapHost = h('div', { class: 'map-wrap' });
    root.appendChild(card(mapTitle(), L('Klik negara untuk melihat profilnya · ', 'Click a country to see its profile · ') + (state.cur === 'PPP' ? 'PPP$' : 'US$') + ' ' + perLabel(), mapHost, tools));
    requestAnimationFrame(function () { var leg = renderMap(mapHost); mapHost.parentNode.insertBefore(leg, mapHost.nextSibling); });

    var ranked = occ.map(function (o) { return { o: o, v: vals.get(o.id) }; }).filter(function (x) { return x.v && x.v.v; }).sort(function (a, b) { return b.v.v - a.v.v; });
    var rowsOf = function (arr) { return arr.map(function (x) { return jobRow(x.o, x.v, { tip: [[L('Rentang P25–P75', 'P25–P75 range'), money(x.v.lo, { compact: true }) + ' – ' + money(x.v.hi, { compact: true })], state.iso ? null : [L('Negara', 'Countries'), NF0.format(x.v.n)]] }); }); };
    var top = ranked.slice(0, 12), bottom = ranked.slice(-12).reverse();
    root.appendChild(keyLegend());
    var maxv = top.length ? top[0].v.v : 1;
    root.appendChild(h('div', { class: 'grid two' },
      chartCard(L('Pekerjaan bergaji tertinggi', 'Highest-paid occupations'), regionTitle() + ' · ' + curLabel() + ' ' + perLabel(), rowsOf(top), {}, [L('Pekerjaan', 'Occupation'), L('Gaji', 'Pay')], L('Klik untuk melihat rincian. ', 'Click for details. ') + (state.iso ? '' : L('Nilai = median antarnegara.', 'Values = median across countries.'))),
      chartCard(L('Pekerjaan bergaji terendah', 'Lowest-paid occupations'), regionTitle() + ' · ' + curLabel() + ' ' + perLabel(), rowsOf(bottom), { max: maxv }, [L('Pekerjaan', 'Occupation'), L('Gaji', 'Pay')], L('Skala sama dengan grafik tertinggi agar bisa dibandingkan.', 'Same scale as the highest-paid chart, so the two can be compared.'))));

    var grpRows = [];
    for (var gi = 1; gi <= 9; gi++) {
      var gv = state.iso ? (c1 && c1.g ? conv(c1.g[gi - 1], c1) : null) : median(list.map(function (c) { return conv(c.g[gi - 1], c); }));
      if (gv != null) grpRows.push({ label: grp(gi), sub: 'ISCO ' + gi, value: gv, text: money(gv, { compact: true }), est: !!(c1 && (c1.groupImputed.includes(gi) || c1.baseYear!==c1.year)) });
    }
    /* 9 kelompok di samping 21 sektor menyisakan ruang kosong, jadi keduanya selebar halaman. */
    var second, wide = !!state.iso || state.cont === 'ALL';
    if (!state.iso && state.cont === 'ALL') {
      var contRows = CONT_ORDER.map(function (k) {
        var cl = salC.filter(function (c) { return c.cont === k && c.year >= AGG_MIN_YEAR; });
        var v = median(cl.map(function (c) { return countryAvg(c); }));
        return v == null ? null : { label: contName(k), sub: cl.length + L(' negara', ' countries'), value: v, text: money(v, { compact: true }), onClick: function () { state.cont = k; render(); } };
      }).filter(Boolean).sort(function (a, b) { return b.value - a.value; });
      second = chartCard(L('Median rata-rata gaji per benua', 'Median average pay by continent'), L('Klik benua untuk memperbesar · ', 'Click a continent to zoom in · ') + curLabel() + ' ' + perLabel(), contRows, { twoCol: true }, [L('Benua', 'Continent'), L('Median', 'Median')]);
    } else if (!state.iso) {
      var cRows = regionCountries(false).map(function (c) {
        var v = countryAvg(c);
        return v == null ? null : { label: cName(c), sub: L('data ', 'data ') + c.year, value: v, text: money(v, { compact: true }), onClick: function () { selectCountry(c.iso3); } };
      }).filter(Boolean).sort(function (a, b) { return b.value - a.value; });
      var box = h('div', { class: 'scroll-y' }, barChart(cRows, { compact: true }));
      var wt = withTable(box, [L('Negara', 'Country'), L('Rata-rata', 'Average')], cRows.map(function (r) { return [r.label, r.text]; }));
      second = card(L('Rata-rata gaji per negara · ', 'Average pay by country · ') + contName(state.cont), L('Klik negara untuk profil · ', 'Click a country for its profile · ') + curLabel() + ' ' + perLabel(), wt.body, [wt.tool]);
    } else {
      second = chartCard(L('Rata-rata gaji per sektor (ISIC)', 'Average pay by sector (ISIC)'), cName(c1) + (c1.secYear ? L(' · data ', ' · data ') + c1.secYear : ''), sectorRowsFor([c1]), { twoCol: true }, [L('Sektor', 'Sector'), L('Rata-rata', 'Average')], c1.secScaled ? L('Disesuaikan ke tahun referensi ', 'Scaled to the reference year ') + c1.year + L(' memakai rata-rata total ILO.', ' with the ILO national average.') : null);
    }
    root.appendChild(h('div', { class: wide ? 'stack' : 'grid two' },
      chartCard(L('Gaji per kelompok jabatan (ISCO-08)', 'Pay by occupation group (ISCO-08)'), (state.iso ? regionTitle() : L('Median antarnegara · ', 'Median across countries · ') + regionTitle()) + ' · ' + curLabel() + ' ' + perLabel(), grpRows, { twoCol: wide }, [L('Kelompok', 'Group'), L('Rata-rata', 'Average')], L('Sumber: ILOSTAT (rata-rata gaji bulanan karyawan per kelompok jabatan).', 'Source: ILOSTAT (average monthly pay of employees by occupation group).')),
      second));
    return root;
  }

  // ------------------------------------------------------------------ VIEW: Pekerjaan
  function filteredJobs() {
    var vals = jobValues();
    var terms = norm(state.q).trim().split(/\s+/).filter(Boolean);
    var rows = occ.filter(function (o) {
      if (state.sec && o.sector !== state.sec) return false;
      if (state.grp && String(o.g) !== state.grp) return false;
      if (state.edu && (!o.ep || o.ep.edu !== state.edu)) return false;
      if (state.tag) {
        if (state.tag === 'p70') { var pp = pc(o); if (pp == null || pp < 0.5) return false; }
        else if (state.tag === 'risk-high') { if (o.aiClass !== 'high') return false; }
        else if (state.tag === 'resilient') { if (o.aiClass !== 'resilient') return false; }
        else if (state.tag.indexOf('ai-') === 0) { if (o.ai !== state.tag.slice(3)) return false; }
        else if (o.wef.indexOf(state.tag) < 0) return false;
      }
      if (terms.length) {
        var hay = norm([o.name, o.en, o.desc, o.descEn, secName(o.sector), o.isco, o.soc, (o.skills || []).map(function (k) { return D.skills[k] + ' ' + EN.skills[k]; }).join(' ')].join(' '));
        for (var i = 0; i < terms.length; i++) if (hay.indexOf(terms[i]) < 0) return false;
      }
      return true;
    }).map(function (o) {
      var nm = norm(o.name + ' ' + o.en);
      var tier = terms.length && !terms.every(function (t) { return nm.indexOf(t) >= 0; }) ? 1 : 0;
      return { o: o, v: vals.get(o.id), tier: tier };
    });
    var dir = state.dir === 'asc' ? 1 : -1, key = state.sort;
    rows.sort(function (a, b) {
      if (a.tier !== b.tier) return a.tier - b.tier;
      var x, y;
      if (key === 'name') return dir * jobName(a.o).localeCompare(jobName(b.o), LANG);
      if (key === 'growth') { x = a.o.ep ? a.o.ep.pct : null; y = b.o.ep ? b.o.ep.pct : null; }
      else if (key === 'risk') { x = pc(a.o); y = pc(b.o); }
      else if (key === 'group') { x = a.o.g; y = b.o.g; }
      else { x = a.v ? a.v.v : null; y = b.v ? b.v.v : null; }
      if (x == null && y == null) return 0; if (x == null) return 1; if (y == null) return -1;
      return dir * (x - y);
    });
    return rows;
  }
  function viewPekerjaan() {
    var root = h('div', { class: 'stack' });
    root.appendChild(h('p', { class: 'lead' }, L('Gaji ', 'Pay ') , h('strong', { text: perLabel() }), L(' di ', ' in '), h('strong', { text: regionName() }), L(' dalam ', ' in '), h('strong', { text: curLabel() }), state.iso ? '. ' : L(' (median antarnegara). ', ' (median across countries). '), L('Klik baris untuk melihat rincian, perbandingan negara, prospek, dan risiko AI.', 'Click a row for details, country comparison, outlook and AI risk.')));
    root.appendChild(keyLegend());
    var tb = h('div', { class: 'toolbar' });
    var moreRow = h('div', { class: 'more-filters', hidden: !(state.grp || state.edu) });
    var chipsHost = h('div', { class: 'active-chips', hidden: true });
    var qi = h('input', { type: 'search', placeholder: L('mis. perawat, data, pilot…', 'e.g. nurse, data, pilot…'), 'aria-label': L('Cari pekerjaan', 'Search occupations'), value: state.q });
    var tableHost = h('div', { class: 'card' });
    var count = h('span', { class: 'count' });
    var selects = {};
    var moreBtn = h('button', { class: 'btn keep-lbl', type: 'button', 'aria-expanded': String(!!(state.grp || state.edu)) });
    var tagLabels = {
      p70: L('Skor GenAI ≥ 50', 'GenAI score ≥ 50'), 'risk-high': L('Risiko > 70%', 'Risk > 70%'), resilient: 'AI-resilient',
      fast_grow: L('WEF: tumbuh tercepat', 'WEF: fastest growing'), big_grow: L('WEF: pertambahan terbesar', 'WEF: largest growth'),
      fast_decline: L('WEF: menurun tercepat', 'WEF: fastest declining'), big_decline: L('WEF: penurunan terbesar', 'WEF: largest decline'),
      'ai-V': L('BLS AI sangat tinggi', 'BLS AI very high'), 'ai-H': L('BLS AI tinggi', 'BLS AI high'),
      'ai-M': L('BLS AI sedang', 'BLS AI moderate'), 'ai-L': L('BLS AI rendah', 'BLS AI low')
    };
    function updateMoreBtn() {
      var n = (state.grp ? 1 : 0) + (state.edu ? 1 : 0);
      moreBtn.textContent = L('Filter lanjutan', 'More filters') + (n ? ' (' + n + ')' : '');
      moreBtn.setAttribute('aria-pressed', String(!moreRow.hidden));
    }
    function renderChips() {
      chipsHost.textContent = '';
      var items = [];
      if (state.q) items.push([L('Cari: ', 'Search: ') + state.q, function () { state.q = ''; qi.value = ''; refresh(); }]);
      if (state.sec) items.push([L('Sektor: ', 'Sector: ') + secName(state.sec), function () { state.sec = ''; selects.sec.value = ''; refresh(); }]);
      if (state.grp) items.push(['ISCO ' + state.grp + ' · ' + grp(Number(state.grp)), function () { state.grp = ''; selects.grp.value = ''; refresh(); }]);
      if (state.edu) items.push([L('Pendidikan: ', 'Education: ') + eduName(state.edu), function () { state.edu = ''; selects.edu.value = ''; refresh(); }]);
      if (state.tag) items.push([tagLabels[state.tag] || state.tag, function () { state.tag = ''; selects.tag.value = ''; refresh(); }]);
      chipsHost.hidden = !items.length;
      if (!items.length) return;
      items.forEach(function (it) {
        chipsHost.appendChild(h('button', { type: 'button', class: 'fchip', onclick: it[1], 'aria-label': L('Hapus filter ', 'Remove filter ') + it[0] }, h('span', { text: it[0] }), icon('close')));
      });
      chipsHost.appendChild(h('button', { type: 'button', class: 'linkish', onclick: function () {
        state.q = ''; qi.value = ''; state.sec = ''; state.grp = ''; state.edu = ''; state.tag = '';
        Object.keys(selects).forEach(function (k) { selects[k].value = ''; });
        refresh();
      }, text: L('Hapus semua', 'Clear all') }));
    }
    var refresh = function () { writeHash(); updateMoreBtn(); renderChips(); renderJobsTable(tableHost, count); };
    moreBtn.addEventListener('click', function () {
      moreRow.hidden = !moreRow.hidden;
      moreBtn.setAttribute('aria-expanded', String(!moreRow.hidden));
      updateMoreBtn();
    });
    qi.addEventListener('input', debounce(function () { state.q = qi.value; refresh(); }, 120));
    tb.appendChild(h('label', { class: 'field grow' }, h('span', { text: L('Cari', 'Search') }), slot(qi)));
    function sel(host, label, key, options) {
      var se = h('select', { 'aria-label': label });
      options.forEach(function (op) { se.appendChild(h('option', { value: op[0], text: op[1] })); });
      se.value = state[key];
      se.addEventListener('change', function () { state[key] = se.value; refresh(); });
      selects[key] = se;
      host.appendChild(h('label', { class: 'field' }, h('span', { text: label }), slot(se)));
    }
    sel(tb, L('Sektor', 'Sector'), 'sec', [['', L('Semua sektor', 'All sectors')]].concat(sectors.map(function (x) { return [x.key, secName(x.key)]; })));
    sel(tb, L('AI & tren', 'AI & trends'), 'tag', [['', L('Semua', 'All')], ['p70', L('Skor GenAI ≥ 50', 'GenAI score ≥ 50')], ['risk-high', L('Risiko teknis > 70% (Frey & Osborne)', 'Technical risk > 70% (Frey & Osborne)')], ['resilient', L('AI-resilient (4 uji bukti)', 'AI-resilient (4 tests)')],
      ['fast_grow', L('WEF: tumbuh tercepat', 'WEF: fastest growing')], ['big_grow', L('WEF: pertambahan terbesar', 'WEF: largest growth')], ['fast_decline', L('WEF: menurun tercepat', 'WEF: fastest declining')], ['big_decline', L('WEF: penurunan terbesar', 'WEF: largest decline')],
      ['ai-V', L('AI exposure BLS sangat tinggi', 'BLS AI exposure very high')], ['ai-H', L('AI exposure BLS tinggi', 'BLS AI exposure high')], ['ai-M', L('AI exposure BLS sedang', 'BLS AI exposure moderate')], ['ai-L', L('AI exposure BLS rendah', 'BLS AI exposure low')]]);
    sel(moreRow, L('Kelompok ISCO', 'ISCO group'), 'grp', [['', L('Semua kelompok', 'All groups')]].concat([1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (k) { return [String(k), k + ' · ' + grp(k)]; })));
    sel(moreRow, L('Pendidikan (AS)', 'Education (US)'), 'edu', [['', L('Semua jenjang', 'All levels')]].concat(['D', 'M', 'B', 'A', 'P', 'S', 'H', 'N'].map(function (k) { return [k, eduName(k)]; })));
    var dl = h('button', { class: 'btn', type: 'button', title: L('Unduh tabel yang sedang tampil (CSV)', 'Download the table as shown (CSV)') }, icon('download'), h('span', { text: 'CSV' }));
    dl.addEventListener('click', downloadJobsCsv);
    tb.appendChild(h('div', { class: 'tb-end' }, moreBtn, count, dl));
    updateMoreBtn();
    renderChips();
    root.appendChild(tb);
    root.appendChild(moreRow);
    root.appendChild(chipsHost);
    root.appendChild(tableHost);
    renderJobsTable(tableHost, count);
    root.appendChild(h('p',{class:'card-foot', text:L('GenAI mengukur paparan tugas per 100. Pilih profesi untuk melihat tugas dan proyeksi kelompok hingga 2029. Proyeksi AS mengacu pada 2025–2035.', 'GenAI measures task exposure out of 100. Open an occupation for tasks and group forecasts to 2029. US outlook covers 2025–2035.')}));
    return root;
  }
  function renderJobsTable(host, countEl) {
    var rows = filteredJobs();
    countEl.textContent = NF0.format(rows.length) + L(' pekerjaan', ' occupations');
    var maxv = Math.max.apply(null, rows.map(function (r) { return r.v ? r.v.v : 0; }).concat([1]));
    var t = h('table', { class: 'data jobs' });
    function th(label, key, num) {
      var cell = h('th', { class: num ? 'num' : null, scope: 'col' });
      if (key) {
        if (state.sort === key) cell.setAttribute('aria-sort', state.dir === 'asc' ? 'ascending' : 'descending');
        var b = h('button', { type: 'button' }, label, state.sort === key ? (state.dir === 'asc' ? ' ▲' : ' ▼') : '');
        b.addEventListener('click', function () { if (state.sort === key) state.dir = state.dir === 'asc' ? 'desc' : 'asc'; else { state.sort = key; state.dir = key === 'name' ? 'asc' : 'desc'; } writeHash(); renderJobsTable(host, countEl); });
        cell.appendChild(b);
      } else cell.textContent = label;
      return cell;
    }
    t.appendChild(h('thead', null, h('tr', null, th(L('Pekerjaan', 'Occupation'), 'name'), th(L('Kelompok', 'Group'), 'group'), th(L('Gaji', 'Pay'), 'pay', true), th(L('Rentang P25–P75', 'P25–P75 range'), null, true), th(L('Proyeksi AS', 'US outlook'), 'growth', true), th(L('GenAI /100', 'GenAI /100'), 'risk', true))));
    var tbody = h('tbody');
    if (!rows.length) tbody.appendChild(h('tr', null, h('td', { colspan: 6, class: 'empty', text: L('Tidak ada pekerjaan yang cocok. Coba kata kunci lain atau hapus filter.', 'No matching occupations. Try another keyword or clear the filters.') })));
    function addRow(r) {
      var o = r.o, v = r.v;
      var tr = h('tr', { tabindex: '0', 'aria-label': jobName(o) + ', ' + (v ? money(v.v) : L('tanpa data', 'no data')) });
      tr.addEventListener('click', function () { selectJob(o.id); });
      tr.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); selectJob(o.id); } });
      var wef = o.wef.map(function (w) { return h('span', { class: 'badge', title: 'WEF Future of Jobs 2025: ' + wefName(w) }, icon(w.indexOf('grow') >= 0 ? 'up' : 'down'), 'WEF'); });
      tr.appendChild(h('td', null, h('div', { class: 'job-name' }, jobName(o), ' ', wef), h('div', { class: 'job-en', text: jobAlt(o) + ' · ' + secName(o.sector) })));
      tr.appendChild(h('td', { class: 'muted small', text: o.g + ' · ' + grp(o.g) }));
      var mini = h('span', { class: 'mini', 'aria-hidden': 'true' }, h('i', { class: v && isEst(v.kind) ? 'dither no-edge' : null, style: { width: (v ? v.v / maxv * 100 : 0) + '%' } }));
      tr.appendChild(h('td', { class: 'num' }, v ? money(v.v) : '–', mini));
      tr.appendChild(h('td', { class: 'num muted small', text: v ? money(v.lo, { compact: true }) + ' – ' + money(v.hi, { compact: true }) : '–' }));
      tr.appendChild(h('td', { class: 'num' }, growth(o.ep ? o.ep.pct : null)));
      var p29v = pc(o);
      tr.appendChild(h('td', { class: 'num', title: L('Skor GenAI: rata-rata ', 'GenAI score: mean of ') + o.genAI.n + L(' tugas ILO–NASK. Ukuran lain, probability of computerisation (Frey & Osborne): ', ' ILO–NASK tasks. A different measure, probability of computerisation (Frey & Osborne): ') + pct100(o.fo) }, h('span', { class: 'risk-cell' }, h('span', { class: 'pbar', 'aria-hidden': 'true' }, h('i', { class: p29v >= 0.5 ? 'hi' : null, style: { width: ((p29v || 0) * 100) + '%' } })), pp(p29v), p29v >= 0.5 ? h('span', { class: 'rtag high', text: L('Terpapar', 'Exposed') }) : o.aiClass === 'resilient' ? riskTag(o) : null)));
      tbody.appendChild(tr);
    }
    // Baris yang langsung terlihat dulu, sisanya menyusul sedikit demi sedikit supaya halaman tetap bisa diklik.
    var next = 0;
    function more() {
      if (next && !t.isConnected) return;   // tabel sudah diganti
      rows.slice(next, next += 40).forEach(addRow);
      if (next < rows.length) setTimeout(more, 0);
    }
    more();
    t.appendChild(tbody);
    host.textContent = '';
    host.appendChild(h('div', { class: 'table-wrap' }, t));
  }
  function csvCell(x) { var s2 = String(x == null ? '' : x); return /[",\n]/.test(s2) ? '"' + s2.replace(/"/g, '""') + '"' : s2; }
  function downloadJobsCsv() {
    var rows = filteredJobs();
    // nama kolom selalu bahasa Inggris, sama dengan berkas di data/export
    var head = ['id', 'occupation_en', 'occupation_id', 'sector', 'isco08', 'group', 'area', 'currency', 'period', 'pay', 'p25', 'p75', 'us_outlook_2025_35_pct', 'genai_score_0_100', 'probability_computerisation_fo2017', 'llm_exposure_beta', 'ai_class',
      'pay_year', 'pay_method', 'range_source', 'employment_isco', 'outlook_basis', 'base_year', 'growth_pct', 'decline_probability', 'share_decline_probability'];
    var lines = [head.join(',')];
    rows.forEach(function (r) {
      var o = r.o, v = r.v;
      var c = fcCountry(), pay = estUSD(c,o), f = WSM.outlook(c,o);
      lines.push([o.id, o.en, o.name, secName(o.sector), o.isco, grp(o.g), regionTitle(), curCode(), perLabel(), v ? Math.round(v.v) : '', v ? Math.round(v.lo) : '', v ? Math.round(v.hi) : '', o.ep ? o.ep.pct : '', pc(o) == null ? '' : Math.round(pc(o)*100), o.fo == null ? '' : o.fo, o.llm == null ? '' : o.llm, o.aiClass,
        pay ? pay.year : '', pay ? pay.kind : v ? 'area_median' : '', pay ? pay.bounds : '',
        f ? f.code : '', f ? (f.regional ? 'regional' : 'local') : '', f ? f.year : '', f ? f.growth : '', f ? f.decline : '', f ? f.share : ''].map(csvCell).join(','));
    });
    var blob = new Blob(['﻿' + lines.join('\n')], { type: 'text/csv;charset=utf-8' });
    var a = h('a',{href:URL.createObjectURL(blob),download:'occupation-pay-'+(state.iso || state.cont || 'all').toLowerCase()+'.csv'});
    document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }

  // ------------------------------------------------------------------ VIEW: AI & Masa Depan
  var VERDICT = { supported: ['Didukung data', 'Supported by data', 'check'], partly: ['Sebagian benar', 'Partly true', 'half'], not_supported: ['Tidak didukung', 'Not supported', 'cross'] };
  var SIG = {
    gen: { low: ['rendah', 'low'], mid: ['sedang', 'moderate'], high: ['tinggi', 'high'] },
    auto: { low: ['rendah', 'low'], mid: ['sedang', 'moderate'], high: ['tinggi', 'high'] },
    demand: { up: ['naik', 'rising'], flat: ['stabil', 'flat'], down: ['melemah', 'weakening'], mixed: ['campuran', 'mixed'] }
  };
  function stanceName(k) { var x = { aman: ['Aman dari AI', 'Safe from AI'], berubah: ['Berubah, tidak hilang', 'Changing, not disappearing'], campuran: ['Campuran', 'Mixed'], terancam: ['Terancam', 'At risk'] }[k]; return x ? L(x[0], x[1]) : k; }
  function sigText(kind, v) { var x = SIG[kind][v]; return L(x[0], x[1]); }
  function scatter(host) {
    host.drawnWidth = host.clientWidth;
    var pts = occ.filter(function (o) { return o.fo != null && o.llm != null; });
    var W = Math.max(300, host.clientWidth || 800), Hh = Math.round(Math.min(520, Math.max(300, W * 0.55)));
    var m = { l: 48, r: 16, t: 16, b: 44 };
    var x = d3.scaleLinear().domain([0, 1]).range([m.l, W - m.r]);
    var y = d3.scaleLinear().domain([0, 1]).range([Hh - m.b, m.t]);
    var svg = s('svg', { class: 'scatter', viewBox: '0 0 ' + W + ' ' + Hh, role: 'img', 'aria-label': L('Diagram pencar probability of computerisation dan LLM exposure untuk ', 'Scatter plot of probability of computerisation and LLM exposure for ') + pts.length + L(' pekerjaan. Gunakan tombol Tabel untuk daftar lengkap.', ' occupations. Use the Table button for the full list.') });
    [0, 0.25, 0.5, 0.75, 1].forEach(function (t) {
      svg.appendChild(s('line', { class: 'grid-l', x1: x(t), x2: x(t), y1: m.t, y2: Hh - m.b }));
      svg.appendChild(s('line', { class: 'grid-l', x1: m.l, x2: W - m.r, y1: y(t), y2: y(t) }));
      svg.appendChild(s('text', { class: 'ax', x: x(t), y: Hh - m.b + 16, 'text-anchor': 'middle', text: NF0.format(t * 100) + '%' }));
      svg.appendChild(s('text', { class: 'ax', x: m.l - 6, y: y(t) + 4, 'text-anchor': 'end', text: NF0.format(t * 100) + '%' }));
    });
    svg.appendChild(s('line', { class: 'thr', x1: x(0.7), x2: x(0.7), y1: m.t, y2: Hh - m.b }));
    svg.appendChild(s('line', { class: 'thr', x1: m.l, x2: W - m.r, y1: y(0.5), y2: y(0.5) }));
    svg.appendChild(s('text', { class: 'ax-t', x: (m.l + W - m.r) / 2, y: Hh - 6, 'text-anchor': 'middle', text: W < 560 ? L('Probability of computerisation (FO 2017)', 'Computerisation (FO 2017)') : L('Probability of computerisation (Frey & Osborne 2017)', 'Probability of computerisation (Frey & Osborne 2017)') }));
    svg.appendChild(s('text', { class: 'ax-t', x: 12, y: (m.t + Hh - m.b) / 2, 'text-anchor': 'middle', transform: 'rotate(-90 12 ' + (m.t + Hh - m.b) / 2 + ')', text: W < 560 ? L('LLM exposure', 'LLM exposure') : L('LLM exposure (Eloundou dkk. 2024)', 'LLM exposure (Eloundou et al. 2024)') }));
    var q = [[x(0.02), y(0.97), L('generative AI', 'Generative AI'), 'start'], [x(0.98), y(0.97), L('Keduanya', 'Both'), 'end'], [x(0.98), y(0.03) - 4, L('Mesin & rutin', 'Machines & routine'), 'end'], [x(0.02), y(0.03) - 4, L('Paling tahan', 'Most resilient'), 'start']];
    var cls = function (o) { return o.aiClass === 'high' ? 'hi' : o.aiClass === 'resilient' ? 'res' : 'oth'; };
    pts.sort(function (a, b) { return (cls(a) !== 'oth') - (cls(b) !== 'oth'); });
    pts.forEach(function (o) {
      var c = s('circle', { class: 'pt ' + cls(o), cx: x(o.fo), cy: y(o.llm), r: 4.5 });
      var show = function (e) { showTip(e, function (el) { tipLines(el, jobName(o), secName(o.sector), [[L('Skor GenAI', 'GenAI score'), pp(pc(o))], [L('Probability of computerisation', 'Probability of computerisation'), pct100(o.fo)], [L('LLM exposure', 'LLM exposure'), pct100(o.llm)]]); }); };
      c.addEventListener('pointermove', show); c.addEventListener('pointerleave', hideTip);
      c.addEventListener('click', function () { hideTip(); selectJob(o.id); });
      svg.appendChild(c);
    });
    q.forEach(function (a) { svg.appendChild(s('text', { class: 'quad', x: a[0], y: a[1] + 10, 'text-anchor': a[3], text: a[2] })); });
    host.textContent = ''; host.appendChild(svg);
  }
  function viewAI() {
    var root = h('div', { class: 'stack' });
    var vals = jobValues();
    var C = A.counts, c1 = fcCountry(), ca = D.forecast.canada;
    var P = occ.map(function(o){return {o:o,p:pc(o),f:WSM.outlook(c1,o)};}).sort(function(a,b){return b.p-a.p;});
    var exposed = P.filter(function(x){return x.p>=.5;});
    var joint = exposed.filter(function(x){return WSM.pressure(c1,x.o);});
    var covered = P.filter(function(x){return x.f && !x.f.regional;});
    var regional = !covered.length && P.some(function(x){return x.f;});
    var local = covered.length > 0;
    var thresholds=[.4,.5,.6].map(function(t){return exposed.filter(function(x){return x.f && x.f.decline>=t;}).length;});
    root.appendChild(h('section',{class:'lead-block'},
      h('div',null,
        h('h2',null,h('span',{class:'y29'},'2029'),' ',L('Pekerjaan mana yang berisiko digantikan AI?', 'Which jobs are at risk of AI replacement?')),
        h('p',{class:'hero-figure lime-ink'},NF0.format(exposed.length),h('span',{class:'unit',text:L('dari '+P.length+' profesi mencapai skor GenAI 50/100','of '+P.length+' occupations score at least 50/100 for GenAI')})),
        h('p',{class:'lead-text',text:L('Periksa dua hal. Bisakah GenAI mengerjakan tugasnya? Apakah jumlah pekerja di kelompok itu diperkirakan turun? Keduanya bisa terjadi bersamaan tanpa membuktikan AI penyebabnya.',
          'Ask two questions. Could GenAI perform the tasks? Could employment in that group shrink? Both can occur without AI causing the decline.')}),
        local ? null : h('p',{class:'note'},c1 ? L('Negara ini tidak punya riwayat survei yang cukup, jadi peluang turun di daftar memakai acuan kawasan. Saringan dua sinyal hanya untuk negara dengan riwayat sendiri.', 'This country has no usable survey history, so the decline chances in the list use a regional reference. The both-signals filter needs a country\'s own history.') : L('Untuk menilai tren setempat, pilih negara atau buka ', 'For local trends, select a country or open '),
          c1 ? null : h('button',{type:'button',class:'linkish',onclick:function(){go('negaraku');}},L('Negara Anda','Your Country')))),
      h('dl',{class:'facts'},[
        [L('Dua sinyal','Both signals'),local ? joint.length+' / '+covered.length : '–', local ? cName(c1)+L(', profesi dengan proyeksi kelompok',', jobs with group projections') : c1 ? L('butuh riwayat negara sendiri','needs the country\'s own history') : L('Pilih satu negara','Select a country')],
        [L('Paparan tertimbang','Weighted exposure'), c1 && c1.emp ? pp(c1.emp.p) : '–', c1 && c1.emp ? L('Komposisi pekerja ','Workforce mix ')+c1.emp.y+L(', bobot AS dalam kelompok',', US mix within groups') : L('Butuh data pekerja lokal','Local weights needed')],
        [L('Pekerja berkurang','Fewer workers'),NF1.format(ca[2025].decreased)+'%',L('perusahaan pengguna AI di Kanada, 2025','Canadian businesses using AI, 2025')],
        [L('Jumlah pekerja tetap','Unchanged staffing'),NF1.format(ca[2025]['did not change'])+'%',L('survei yang sama, semua industri','same survey, all industries')]
      ].map(function(r){return h('div',null,h('dt',{text:r[0]}),h('dd',null,r[1],h('small',{text:r[2]})));}))));
    var aiNav = h('nav', { class: 'subnav', 'aria-label': L('Lompat ke bagian AI 2029', 'Jump to AI 2029 sections') },
      [['ai-tasks', L('Paparan tugas', 'Task exposure')], ['ai-machine', L('Risiko mesin', 'Machine risk')], ['ai-resilient', L('Tahan AI', 'AI-resilient')], ['ai-claims', L('Uji klaim sektor', 'Sector claims')], ['ai-sentiment', L('Sentimen publik', 'Public sentiment')]].map(function (it) {
        return h('button', { type: 'button', class: 'subnav-pill', onclick: function () { var el = document.getElementById(it[0]); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, text: it[1] });
      }));
    root.appendChild(aiNav);
    root.appendChild(h('p',{class:'note',text:L('Dua sinyal berarti skor tugas minimal 50/100 dan peluang jumlah pekerja kelompok turun minimal 50% hingga 2029. Ambang ini dipilih untuk menyaring daftar. Skor tugas tidak mengukur peluang seseorang di-PHK.',
      'Both signals means at least 50/100 task exposure and at least a 50% chance of group employment falling by 2029. These are screening thresholds. Task scores do not measure individual layoff risk.')}));
    if(local) root.appendChild(h('details',{class:'how'},h('summary',{text:L('Seberapa peka hasilnya terhadap ambang?', 'How sensitive are the results to the cutoff?')}),
      h('p',{class:'note',text:L('Skor paparan tetap minimal 50. Jika peluang penurunan jumlah pekerja dibatasi pada 40%, 50%, lalu 60%, jumlah profesi yang memenuhi kedua syarat berubah sebagai berikut.', 'Hold exposure at 50 or above. Changing the group decline cutoff to 40%, 50% and 60% gives the following counts.')}),
      tableEl([L('Batas peluang','Decline cutoff'),'40%','50%','60%'],[[cName(c1)].concat(thresholds)])));
    var segP = h('div',{class:'seg',role:'radiogroup','aria-label':L('Saring daftar','Filter list')});
    var filters=[['top',L('20 teratas','Top 20')],['p70',L('Skor ≥ 50','Score ≥ 50')],['all',L('Semua','All')]];
    if (local) filters.unshift(['both',L('Dua sinyal','Both signals')]);
    var active = !local && state.aiView==='both' ? 'top' : state.aiView;
    filters.forEach(function(m){
      segP.appendChild(h('button',{type:'button',role:'radio','aria-checked':String(active===m[0]),onclick:function(){state.aiView=m[0];render();}},m[1]));
    });
    var listP=active==='both'?joint:active==='p70'?exposed:active==='all'?P:P.slice(0,20);
    var rowsP=listP.map(function(x){
      var o=x.o, v=vals.get(o.id);
      var detail=x.f ? L('Turun ', 'Decline ')+chance(x.f.decline)+' · ISCO '+x.f.code+(x.f.regional ? L(' (kawasan)',' (regional)') : '') : secName(o.sector);
      return {label:jobName(o),sub:detail+(v?' · '+money(v.v,{compact:true}):''),value:x.p,text:pp(x.p),
        risk:!!WSM.pressure(c1,o),onClick:function(){selectJob(o.id);},
        tip:[['ISCO-08',o.isco],[L('Tugas','Tasks'),String(o.genAI.n)],[L('Paparan','Exposure'),pp(x.p)]]};
    });
    var chartP=h('div',{class:active==='all'?'scroll-y':null},rowsP.length?barChart(rowsP,{max:1,compact:true,ref:{value:.5,label:'50',cls:'lime'}}):
      h('p',{class:'empty',text:L('Belum ada profesi dengan dua sinyal. Pilih 20 teratas untuk melihat paparan.', 'No occupation meets both thresholds. Select Top 20 to see exposure.')}));
    var wtP=withTable(chartP,[L('Pekerjaan','Occupation'),'GenAI','ISCO',L('Jumlah turun','Headcount decline'),L('Pangsa turun','Share decline')],
      listP.map(function(x){return [jobName(x.o),pp(x.p),x.f?x.f.code:'–',x.f?chance(x.f.decline):'–',x.f?pct100(x.f.share,true):'–'];}));
    var cardP=card(L('Paparan tugas terhadap GenAI','Task exposure to GenAI'),
      L('Pilih profesi untuk melihat contoh tugas dan rentang proyeksi. Angka turun mengacu pada jumlah pekerja kelompok. Merah menandai dua sinyal.', 'Open a job for tasks and forecast ranges. Decline refers to group headcount. Red marks both signals.'),
      wtP.body,[segP,wtP.tool],L('Skor ILO–NASK sama di semua negara. Proyeksi ILOSTAT dihitung per kelompok ISCO.' + (regional ? ' Peluang turun di sini memakai acuan kawasan.' : ''),'ILO–NASK scores apply globally. Our forecasts use ILOSTAT data by ISCO group.' + (regional ? ' Decline chances here are a regional reference.' : '')),'ai-tasks');
    cardP.classList.add('is29');
    root.appendChild(cardP);
    root.appendChild(card(L('Saat AI mengambil alih tugas, apa yang terjadi pada pekerja?', 'What happens to workers when AI takes over tasks?'),
      L('Kanada, survei perusahaan pengguna AI pada kuartal II tiap tahun.', 'Canada, businesses using AI surveyed in the second quarter of each year.'),
      tableEl([L('Dampak yang dilaporkan','Reported impact'),'2024','2025'],[
        ['no extent',L('Tidak ada tugas yang berkurang','No task reduction')],
        ['large extent',L('Tugas berkurang banyak','Large task reduction')],
        ['increased',L('Jumlah pekerja naik','Staffing increased')],
        ['did not change',L('Jumlah pekerja tetap','Staffing unchanged')],
        ['decreased',L('Jumlah pekerja turun','Staffing decreased')]
      ].map(function(m){return [m[1],NF1.format(ca[2024][m[0]])+'%',NF1.format(ca[2025][m[0]])+'%'];})),null,
      L('Statistics Canada. Dua baris pertama menunjukkan ujung skala pertanyaan tugas. Tiga baris terakhir menjawab pertanyaan terpisah tentang jumlah pekerja.', 'Statistics Canada. The first two rows show the extremes of the task question. The last three answer a separate staffing question.')));
    root.appendChild(h('p',{class:'note',text:L('Di AS, '+D.forecast.us.grew+' dari '+D.forecast.us.fell+' profesi yang pangsanya turun pada 2021–2025 justru menambah pekerja. Itu sebabnya jumlah dan pangsa ditampilkan terpisah.',
      'In the US, '+D.forecast.us.grew+' of '+D.forecast.us.fell+' occupations losing share during 2021–2025 still added workers. That is why headcount and share appear separately.')}));
    // A. risiko tinggi
    var high = occ.filter(function (o) { return o.aiClass === 'high'; }).sort(function (a, b) { return b.fo - a.fo || (b.aiEvDown.reduce(function (p, q) { return p + q; }, 0) - a.aiEvDown.reduce(function (p, q) { return p + q; }, 0)); });
    var corr = high.filter(function (o) { return o.aiEvDown.reduce(function (p, q) { return p + q; }, 0) >= 2; });
    var list = state.aiFo === 'corr' ? corr : high;
    var showAll = false;
    var segA = h('div', { class: 'seg', role: 'radiogroup', 'aria-label': L('Saring daftar', 'Filter list') });
    [['all', L('Semua > 70%', 'All > 70%')], ['corr', L('Didukung ≥ 2 bukti', 'Backed by ≥ 2 signals')]].forEach(function (m) {
      segA.appendChild(h('button', { type: 'button', role: 'radio', 'aria-checked': String((state.aiFo || 'all') === m[0]), onclick: function () { state.aiFo = m[0]; render(); } }, m[1]));
    });
    var hostA = h('div');
    var evNames = [L('Proyeksi AS 2025–35 turun', 'US 2025–35 projection falls'), L('WEF 2025: menurun', 'WEF 2025: declining'), L('AI exposure/LLM tinggi', 'High AI/LLM exposure')];
    function drawA() {
      var arr = showAll ? list : list.slice(0, 20);
      var rows = arr.map(function (o) {
        var v = vals.get(o.id);
        return { label: jobName(o), sub: secName(o.sector) + (v ? ' · ' + money(v.v, { compact: true }) : ''), value: o.fo, text: pct100(o.fo), est: true, pips: o.aiEvDown, onClick: function () { selectJob(o.id); },
          tip: o.aiEvDown.map(function (e, i) { return [evNames[i], e ? L('ya', 'yes') : L('tidak', 'no')]; }) };
      });
      hostA.textContent = '';
      hostA.appendChild(barChart(rows, { max: 1, compact: true }));
      if (list.length > 20) hostA.appendChild(h('button', { class: 'linkish', type: 'button', onclick: function () { showAll = !showAll; drawA(); } }, showAll ? L('Tampilkan 20 teratas', 'Show top 20') : L('Tampilkan semua ' + list.length + ' pekerjaan', 'Show all ' + list.length + ' occupations')));
    }
    drawA();
    var wtA = withTable(hostA, [L('Pekerjaan', 'Occupation'), L('Peluang', 'Probability'), L('Proyeksi AS', 'US outlook'), 'WEF', L('LLM exposure', 'LLM exposure')],
      list.map(function (o) { return [jobName(o), pct100(o.fo), o.ep && o.ep.pct != null ? PCT.format(o.ep.pct) + '%' : '–', o.wef.map(wefName).join(', ') || '–', pct100(o.llm)]; }));
    root.appendChild(card(L('Risiko teknis: probability of computerisation di atas 70%', 'Technical risk: probability of computerisation above 70%'),
      L('Batang bertitik = probability of computerisation (estimasi model). Kotak kecil = bukti terkini: proyeksi AS turun, WEF menurun, AI exposure tinggi.', 'Dotted bar = probability of computerisation (model estimate). Small squares = recent signals: US projection falls, WEF declining, high AI exposure.'),
      wtA.body, [segA, wtA.tool], L('Gaji di bawah nama mengikuti wilayah dan mata uang yang dipilih. Klik pekerjaan untuk bukti lengkap.', 'Pay under each name follows the selected area and currency. Click an occupation for the full evidence.'), 'ai-machine'));

    // B. dua jenis risiko
    var hostB = h('div', { class: 'scatter-wrap' });
    var legB = h('p', { class: 'key' }, h('span', null, h('i', { class: 'pt-key hi' }), L('Risiko tinggi (> 70%)', 'High risk (> 70%)')), h('span', null, h('i', { class: 'pt-key res' }), L('AI-resilient', 'AI-resilient')), h('span', null, h('i', { class: 'pt-key oth' }), L('Lainnya', 'Other')), h('span', null, L('Garis putus-putus: ambang 70% dan paparan 50%.', 'Dashed lines: 70% threshold and 50% exposure.')));
    var wtB = withTable(h('div', null, hostB, legB), [L('Pekerjaan', 'Occupation'), L('Probability of computerisation', 'Probability of computerisation'), L('LLM exposure', 'LLM exposure'), L('Kelas', 'Class')],
      occ.filter(function (o) { return o.fo != null; }).sort(function (a, b) { return b.fo - a.fo; }).map(function (o) { return [jobName(o), pct100(o.fo), pct100(o.llm), o.aiClass === 'high' ? L('Risiko tinggi', 'High risk') : o.aiClass === 'resilient' ? L('AI-resilient', 'AI-resilient') : '–']; }));
    root.appendChild(card(L('Dua jenis risiko: mesin dan generative AI', 'Two kinds of risk: machines and generative AI'),
      L('Setiap titik satu pekerjaan. Kanan = mudah diotomatisasi mesin atau perangkat lunak rutin; atas = banyak tugas yang bisa dipercepat model bahasa. Klik titik untuk melihat rincian.', 'Each dot is one occupation. Right = easy to automate with machines or routine software; top = many tasks a language model can speed up. Click a dot for details.'),
      wtB.body, [wtB.tool]));
    requestAnimationFrame(function () {
      scatter(hostB);
      if (!window.ResizeObserver) return;
      new ResizeObserver(debounce(function () {   // hanya grafik ini yang bergantung pada lebar layar
        if (hostB.isConnected && hostB.clientWidth && hostB.clientWidth !== hostB.drawnWidth) { hideTip(); scatter(hostB); }
      }, 250)).observe(hostB);
    });

    // C. AI-resilient
    var res = occ.filter(function (o) { return o.aiClass === 'resilient'; }).sort(function (a, b) { return a.fo - b.fo || a.llm - b.llm; });
    var t = h('table', { class: 'data res-table' });
    t.appendChild(h('thead', null, h('tr', null, [L('Pekerjaan', 'Occupation'), L('Gaji', 'Pay'), L('GenAI /100', 'GenAI /100'), L('Probability of computerisation', 'Probability of computerisation'), L('LLM exposure', 'LLM exposure'), L('AI exposure (BLS)', 'AI exposure (BLS)'), L('Proyeksi AS 2025–35', 'US outlook 2025–35'), 'WEF 2025'].map(function (x, i) { return h('th', { class: i && i < 7 ? 'num' : null, scope: 'col', text: x }); }))));
    var tb = h('tbody');
    res.forEach(function (o) {
      var v = vals.get(o.id);
      var tr = h('tr', { tabindex: '0' });
      tr.addEventListener('click', function () { selectJob(o.id); });
      tr.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); selectJob(o.id); } });
      tr.appendChild(h('td', null, h('div', { class: 'job-name', text: jobName(o) }), h('div', { class: 'job-en', text: secName(o.sector) })));
      tr.appendChild(h('td', { class: 'num', text: v ? money(v.v, { compact: true }) : '–' }));
      tr.appendChild(h('td', { class: 'num lime-ink', text: pp(pc(o)) }));
      tr.appendChild(h('td', { class: 'num' }, h('span', { class: 'ok-cell' }, icon('check'), pct100(o.fo, true))));
      tr.appendChild(h('td', { class: 'num' }, h('span', { class: 'ok-cell' }, icon('check'), pct100(o.llm))));
      tr.appendChild(h('td', { class: 'num' }, h('span', { class: 'ok-cell' }, icon('check'), aiName(o.ai) || '–')));
      tr.appendChild(h('td', { class: 'num' }, growth(o.ep ? o.ep.pct : null)));
      tr.appendChild(h('td', { text: o.wef.length ? o.wef.map(wefName).join(', ') : '–' }));
      tb.appendChild(tr);
    });
    t.appendChild(tb);
    root.appendChild(card(L('Pekerjaan AI-resilient menurut empat indikator AS', 'AI-resilient occupations on four US indicators'),
      L('Lolos empat uji sekaligus: probability of computerisation < 30%, LLM exposure < 30%, AI exposure BLS rendah atau sedang, dan proyeksi lapangan kerja AS tidak turun.', 'Pass four tests at once: probability of computerisation < 30%, LLM exposure < 30%, BLS AI exposure low or moderate, and no projected US job decline.'),
      h('div', { class: 'table-wrap' }, t), null,
      L('Kesamaan mereka: kerja fisik di tempat yang tidak teratur, keputusan cepat dengan risiko keselamatan, atau sentuhan langsung dengan orang, yaitu hambatan otomatisasi yang disebut Frey & Osborne (2017) dan Autor (2015). "Tahan" berarti sulit digantikan, bukan tidak berubah.', 'What they share: physical work in unstructured places, quick decisions with safety stakes, or hands-on contact with people, the bottlenecks to automation named by Frey & Osborne (2017) and Autor (2015). "Resilient" means hard to replace, not unchanged.'), 'ai-resilient'));

    // D. uji klaim sektor
    var secs = A.sectors.slice().sort(function (a, b) { return b.claims - a.claims || a.key.localeCompare(b.key); });
    var grid = h('div', { class: 'claim-grid' });
    var rest = h('div', { class: 'claim-grid' }); rest.hidden = true;
    secs.forEach(function (x) {
      var vd = VERDICT[x.verdict];
      var cardEl = h('article', { class: 'claim-card v-' + x.verdict },
        h('header', null, h('h4', { text: secName(x.key) }), h('span', { class: 'verdict' }, icon(vd[2]), L(vd[0], vd[1]))),
        h('p', { class: 'claim-count', text: x.claims ? L('Disebut aman dari AI di ' + x.claims + ' dari ' + A.media.items.length + ' judul media', 'Called safe from AI in ' + x.claims + ' of ' + A.media.items.length + ' media headlines') : L('Tidak disebut di korpus media', 'Not mentioned in the media corpus') }),
        h('dl', { class: 'sig' },
          h('div', null, h('dt', { text: L('generative AI', 'Generative AI') }), h('dd', null, h('span', { class: 'sig-v s-' + x.gen, text: sigText('gen', x.gen) }), h('small', { text: L('median paparan ', 'median exposure ') + pct100(x.medLlm) }))),
          h('div', null, h('dt', { text: L('Otomatisasi', 'Automation') }), h('dd', null, h('span', { class: 'sig-v s-' + x.auto, text: sigText('auto', x.auto) }), h('small', { text: L('median ', 'median ') + pct100(x.medFo) + L('; ' + pct100(x.shareHigh) + ' pekerjaan > 70%', '; ' + pct100(x.shareHigh) + ' of jobs > 70%') }))),
          h('div', null, h('dt', { text: L('Permintaan s.d. 2035', 'Demand to 2035') }), h('dd', null, h('span', { class: 'sig-v d-' + x.demand, text: sigText('demand', x.demand) }), h('small', { text: L('AS ', 'US ') + (x.growth == null ? '–' : PCT.format(x.growth) + '%') + ' · WEF ' + x.wefGrow + '↑ ' + x.wefDecline + '↓' })))),
        h('p', { class: 'claim-foot', text: L(x.nResilient + ' AI-resilient · ' + x.nHigh + ' risiko tinggi · ' + x.n + ' pekerjaan', x.nResilient + ' AI-resilient · ' + x.nHigh + ' high risk · ' + x.n + ' occupations') }));
      cardEl.addEventListener('click', function () { go('pekerjaan', { sec: x.key, sort: 'risk', dir: 'desc', tag: '' }); });
      cardEl.setAttribute('tabindex', '0'); cardEl.setAttribute('role', 'button');
      cardEl.setAttribute('aria-label', secName(x.key) + ': ' + L(vd[0], vd[1]));
      cardEl.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go('pekerjaan', { sec: x.key, sort: 'risk', dir: 'desc', tag: '' }); } });
      (x.claims ? grid : rest).appendChild(cardEl);
    });
    var nRest = rest.childNodes.length;
    var restBtn = h('button', { class: 'linkish', type: 'button', 'aria-expanded': 'false' }, L('Tampilkan ' + nRest + ' sektor lain yang tidak disebut media', 'Show the ' + nRest + ' other sectors not mentioned by the media'));
    restBtn.addEventListener('click', function () {
      var on = rest.hidden; rest.hidden = !on; restBtn.setAttribute('aria-expanded', String(on));
      restBtn.textContent = on ? L('Sembunyikan sektor lain', 'Hide the other sectors') : L('Tampilkan ' + nRest + ' sektor lain yang tidak disebut media', 'Show the ' + nRest + ' other sectors not mentioned by the media');
    });
    var pert = A.sectors.filter(function (x) { return x.key === 'pertanian'; })[0], kes = A.sectors.filter(function (x) { return x.key === 'kesehatan'; })[0];
    root.appendChild(card(L('Future proof? Klaim publik diuji dengan data', 'Future proof? Public claims tested with data'),
      L('Tiap sektor dinilai dengan tiga sinyal terpisah. Didukung = minimal dua sinyal baik dan tidak ada sinyal buruk; tidak didukung = minimal dua sinyal buruk. Klik kartu untuk melihat pekerjaannya.', 'Each sector is scored on three separate signals. Supported = at least two good signals and no bad one; not supported = at least two bad signals. Click a card to see its occupations.'),
      h('div', { class: 'stack-s' }, grid, nRest ? restBtn : null, rest), null,
      L('Contoh: klaim "pertanian tidak akan digantikan AI" benar untuk generative AI (median paparan ' + pct100(pert.medLlm) + '), tetapi pekerjaan ladangnya rawan mesin (median peluang ' + pct100(pert.medFo) + '; Marinoudi dkk. 2019). Kesehatan didukung data: peluang median ' + pct100(kes.medFo, true) + ' dan proyeksi AS ' + PCT.format(kes.growth) + '%, dengan AI sebagai alat bantu (Topol 2019).',
        'Example: the claim "agriculture will not be replaced by AI" holds for generative AI (median exposure ' + pct100(pert.medLlm) + '), but its field jobs are exposed to machinery (median probability ' + pct100(pert.medFo) + '; Marinoudi et al. 2019). Health is supported: median probability ' + pct100(kes.medFo, true) + ' and a US projection of ' + PCT.format(kes.growth) + '%, with AI as an aid (Topol 2019).'), 'ai-claims'));

    // E. sentimen publik
    var pew = h('div', { class: 'dotplot' });
    pew.appendChild(h('div', { class: 'dp-head' }, h('span'), h('span', { class: 'dp-scale' }, h('span', { text: '0%' }), h('span', { text: '50%' }), h('span', { text: '100%' })), h('span', { class: 'dp-num', text: L('Peluang FO', 'FO prob.') })));
    A.pew.forEach(function (p) {
      var row = h('div', { class: 'dp-row' },
        h('span', { class: 'dp-label', text: LANG === 'en' ? p.en : p.id }),
        h('span', { class: 'dp-track' }, h('i', { class: 'dp-line', style: { left: Math.min(p.public, p.experts) + '%', width: Math.abs(p.public - p.experts) + '%' } }),
          h('i', { class: 'dp-exp', style: { left: p.experts + '%' }, title: L('Pakar AI ', 'AI experts ') + p.experts + '%' }),
          h('i', { class: 'dp-pub', style: { left: p.public + '%' }, title: L('Publik AS ', 'US public ') + p.public + '%' })),
        h('span', { class: 'dp-num', text: pct100(p.fo) }));
      row.addEventListener('pointermove', function (e) { showTip(e, function (el) { tipLines(el, LANG === 'en' ? p.en : p.id, L('Persen yang memperkirakan pekerjaan ini berkurang dalam 20 tahun', 'Share expecting fewer of these jobs within 20 years'), [[L('Publik AS', 'US public'), p.public + '%'], [L('Pakar AI', 'AI experts'), p.experts + '%'], [L('Probability of computerisation', 'Probability of computerisation'), pct100(p.fo)], [L('LLM exposure', 'LLM exposure'), pct100(p.llm)]]); }); });
      row.addEventListener('pointerleave', hideTip);
      pew.appendChild(row);
    });
    pew.appendChild(h('p', { class: 'key' }, h('span', null, h('i', { class: 'dp-pub-k' }), L('Publik AS (n = 5.410)', 'US public (n = 5,410)')), h('span', null, h('i', { class: 'dp-exp-k' }), L('Pakar AI (n = 1.013)', 'AI experts (n = 1,013)'))));
    var wtP = withTable(pew, [L('Pekerjaan', 'Occupation'), L('Publik AS', 'US public'), L('Pakar AI', 'AI experts'), L('Peluang FO', 'FO probability'), L('LLM exposure', 'LLM exposure')], A.pew.map(function (p) { return [LANG === 'en' ? p.en : p.id, p.public + '%', p.experts + '%', pct100(p.fo), pct100(p.llm)]; }));
    var ipsRows = A.ipsos.map(function (x) { return { label: x.iso3 === 'ALL' ? L('Rata-rata 32 negara', '32-country average') : (byIso.get(x.iso3) ? cName(byIso.get(x.iso3)) : x.country), value: x.replace, text: x.replace + '%', hl: x.iso3 === (state.iso && A.ipsos.some(function (y) { return y.iso3 === state.iso; }) ? state.iso : 'IDN'), tip: [[L('Akan mengubah pekerjaan saya', 'Will change my job'), x.change + '%']] }; });
    var stRows = ['aman', 'berubah', 'campuran', 'terancam'].filter(function (k) { return A.media.stances[k]; }).map(function (k) {
      return { label: stanceName(k), value: A.media.stances[k], text: A.media.stances[k] + L(' judul', A.media.stances[k] === 1 ? ' headline' : ' headlines') };
    });
    var claimRows = A.sectors.filter(function (x) { return x.claims; }).sort(function (a, b) { return b.claims - a.claims; }).map(function (x) { return { label: secName(x.key), value: x.claims, text: x.claims + L(' judul', x.claims === 1 ? ' headline' : ' headlines') }; });
    var mediaList = h('details', { class: 'how' }, h('summary', { text: L('Lihat ' + A.media.items.length + ' judul media', 'See the ' + A.media.items.length + ' media headlines') }),
      h('ul', { class: 'src-list' }, A.media.items.map(function (m) { return h('li', null, h('a', { href: m.url, target: '_blank', rel: 'noopener', text: m.title }), h('span', { class: 'muted', text: ' · ' + m.outlet + (m.date ? ', ' + m.date : '') + ' · ' + stanceName(m.stance) })); })));
    root.appendChild(h('div', { class: 'grid two', id: 'ai-sentiment' },
      card(L('Apa kata publik dan pakar?', 'What do the public and experts say?'), L('Pew Research Center 2025: persen yang memperkirakan AI membuat pekerjaan ini berkurang dalam 20 tahun. Kolom kanan: probability of computerisation dari data.', 'Pew Research Center 2025: share expecting AI to reduce these jobs within 20 years. Right column: probability of computerisation from the data.'), wtP.body, [wtP.tool],
        L('Publik meremehkan risiko sopir truk (33%, sedangkan pakar 62%) dan pengacara, tetapi lebih cemas soal guru daripada pakar. Data model sejalan dengan pakar untuk sopir truk (peluang 79%).', 'The public underrates the risk for truck drivers (33% vs 62% of experts) and lawyers, but worries more about teachers than experts do. The model data side with experts on truck drivers (79% probability).')),
      chartCard(L('Pekerja yang mengira AI akan mengganti pekerjaannya dalam 5 tahun', 'Workers who expect AI to replace their job within 5 years'), L('Ipsos AI Monitor 2026, 32 negara (n = 23.532), hanya responden yang bekerja', 'Ipsos AI Monitor 2026, 32 countries (n = 23,532), employed respondents only'), ipsRows, { emph: true, max: 100 }, [L('Negara', 'Country'), L('Persen', 'Share')],
        L('Pekerja Indonesia jauh lebih cemas (56%) daripada rata-rata global (35%), padahal 87% juga memperkirakan pekerjaannya berubah, bukan hilang. Sampel daring Indonesia lebih urban dan berpendidikan.', 'Indonesian workers are far more worried (56%) than the global average (35%), yet 87% also expect their job to change rather than vanish. The Indonesian online sample is more urban and educated.'))));
    root.appendChild(h('div', { class: 'stack' },
      chartCard(L('Sikap dalam judul media Indonesia', 'Stance in Indonesian media headlines'), L(A.media.items.length + ' judul tentang pekerjaan dan AI, dikumpulkan lewat mesin pencari pada 15 Des 2026', A.media.items.length + ' headlines about jobs and AI, collected through a search engine on 15 Dec 2026'), stRows, { twoCol: true }, [L('Sikap', 'Stance'), L('Jumlah', 'Count')],
        h('span', null, L('Dikodekan manual, lalu dicek dengan aturan kata kunci di Python: cocok pada ' + pct100(A.media.agreement) + ' judul. ', 'Coded by hand, then checked with keyword rules in Python: they agree on ' + pct100(A.media.agreement) + ' of headlines. '), mediaList)),
      chartCard(L('Sektor yang paling sering disebut aman', 'Sectors most often called safe'), L('Jumlah judul yang menyebut sektor itu tidak tergantikan AI', 'Number of headlines calling the sector irreplaceable by AI'), claimRows, { twoCol: true }, [L('Sektor', 'Sector'), L('Judul', 'Headlines')],
        L('Narasi publik terpusat pada bidang kesehatan, kreatif, dan pendidikan. Data mendukung klaim untuk kesehatan dan pendidikan, tetapi hanya sebagian untuk bidang kreatif karena generative AI exposure penulis, desainer, dan editor tinggi.', 'Public narratives cluster on health, creative work and education. The data support health and education, but only partly creative work because writers, designers and editors are highly exposed to generative AI.'))));
    return root;
  }

  // ------------------------------------------------------------------ VIEW: Negara
  function viewNegara() {
    if (state.iso) return countryProfile(byIso.get(state.iso));
    var root = h('div', { class: 'stack' });
    root.appendChild(h('p', { class: 'lead', text: L('Daftar negara di ' + regionName() + '. Klik baris untuk profil negara: gaji per kelompok jabatan, per sektor, upah minimum, kesenjangan gender, dan estimasi tiap pekerjaan.', 'Countries in ' + regionName() + '. Click a row for a country profile: pay by occupation group and sector, minimum wage, gender gap, and estimates for every occupation.') }));
    var list = countries.filter(function (c) { return state.cont === 'ALL' || c.cont === state.cont; });
    var key = state.csort, dir = state.cdir === 'asc' ? 1 : -1;
    var get = { name: cName, year: function (c) { return c.year || c.mwYear; }, avg: function (c) { return countryAvg(c); }, mw: function (c) { return c.mw ? minimum(c) : null; }, gap: function (c) { return c.gap; }, ratio: function (c) { return c.mw && c.avg && c.mwYear===c.year && !c.mwNote ? c.mw / c.avg * 100 : null; } };
    list.sort(function (a, b) {
      var x = get[key](a), y = get[key](b);
      if (key === 'name') return dir * String(x).localeCompare(String(y), LANG);
      if (x == null && y == null) return 0; if (x == null) return 1; if (y == null) return -1; return dir * (x - y);
    });
    var t = h('table', { class: 'data' });
    function th(label, k, num) {
      var cell = h('th', { class: num ? 'num' : null, scope: 'col' });
      if (key === k) cell.setAttribute('aria-sort', dir > 0 ? 'ascending' : 'descending');
      cell.appendChild(h('button', { type: 'button', onclick: function () { if (state.csort === k) state.cdir = state.cdir === 'asc' ? 'desc' : 'asc'; else { state.csort = k; state.cdir = k === 'name' ? 'asc' : 'desc'; } render(); } }, label, key === k ? (dir > 0 ? ' ▲' : ' ▼') : ''));
      return cell;
    }
    t.appendChild(h('thead', null, h('tr', null, th(L('Negara', 'Country'), 'name'), th(L('Tahun data', 'Data year'), 'year', true), th(L('Rata-rata gaji', 'Average pay'), 'avg', true), th(L('Upah minimum', 'Minimum wage'), 'mw', true), th(L('UM ÷ rata-rata', 'Min. ÷ average'), 'ratio', true), th(L('Kesenjangan gender', 'Gender gap'), 'gap', true), h('th', { scope: 'col', text: L('Metode', 'Method') }))));
    var tb = h('tbody');
    list.forEach(function (c) {
      var tr = h('tr', { tabindex: '0' });
      tr.addEventListener('click', function () { selectCountry(c.iso3); });
      tr.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); selectCountry(c.iso3); } });
      tr.appendChild(h('td', null, h('div', { class: 'job-name', text: cName(c) }), h('div', { class: 'job-en', text: contName(c.cont) + (regName(c) ? ' · ' + regName(c) : '') })));
      tr.appendChild(h('td', { class: 'num' }, c.year && c.year < 2018 ? yearBadge(c) : String(c.year || c.mwYear || '–')));
      tr.appendChild(h('td', { class: 'num', text: money(countryAvg(c)) }));
      tr.appendChild(h('td',{class:'num'}, c.mw ? money(minimum(c)) : '–', c.mw ? h('div',{class:'job-en',text:c.mwYear+(c.mwNote?' · DKI Jakarta':'')}) : null));
      tr.appendChild(h('td', { class: 'num', text: get.ratio(c) ? NF0.format(get.ratio(c)) + '%' : '–' }));
      tr.appendChild(h('td', { class: 'num', text: c.gap != null ? NF1.format(c.gap) + '%' : '–' }));
      tr.appendChild(h('td', null, methodBadge(c)));
      tb.appendChild(tr);
    });
    t.appendChild(tb);
    root.appendChild(card(L('Negara · ', 'Countries · ') + regionTitle(), list.length + L(' negara/wilayah · ', ' countries/territories · ') + curLabel() + ' ' + perLabel(), h('div', { class: 'table-wrap' }, t), null, L('Rasio upah minimum hanya untuk tahun yang sama dan mengecualikan acuan DKI. Kesenjangan gender = selisih rata-rata gaji bulanan pria dan wanita ÷ rata-rata pria, tanpa penyesuaian jam kerja atau jabatan.', 'Minimum wage ratios require matching years and exclude the Jakarta proxy. Gender gap = difference between men\'s and women\'s average monthly pay ÷ men\'s average, not adjusted for hours or job.')));
    return root;
  }
  function countryProfile(c) {
    var root = h('div', { class: 'stack' });
    root.appendChild(h('div', { class: 'card' },
      h('div', { class: 'card-head' },
        h('div', null, h('h3', { class: 'h-country', text: cName(c) }), h('div', { class: 'sub', text: contName(c.cont) + (regName(c) ? ' · ' + regName(c) : '') + (c.cur ? L(' · mata uang ', ' · currency ') + c.cur : '') })),
        h('div', { class: 'card-tools' }, yearBadge(c), methodBadge(c),
          h('button', { class: 'btn', type: 'button', onclick: function () { selectCountry(''); } }, icon('close'), h('span', { text: L('Semua negara', 'All countries') })))),
      c.curNote ? h('p',{class:'small muted',text:L(c.curNote,'ILOSTAT reports pay in EUR for this survey.')}) : null));
    if (!c.g) {
      if (c.mw) root.appendChild(h('div', { class: 'kpis' }, tile(L('Upah minimum ', 'Minimum wage ')+perLabel(), money(minimum(c)), L('Tahun ', 'Year ') + c.mwYear + ' · ILO', true)));
      root.appendChild(h('p', { class: 'note', text: WSM.payGapText(c, LANG) + L(' Karena itu estimasi gaji per pekerjaan tidak tersedia.', ' Pay by occupation is therefore not available.') }));
      root.appendChild(h('div', { class: 'card-tools' }, h('button', { class: 'btn', type: 'button', onclick: function () { go('ai'); } }, L('Lihat prospek pekerjaan 2029', 'See the 2029 job outlook'))));
      return root;
    }
    var kp = h('div', { class: 'kpis' });
    kp.appendChild(tile(L('Rata-rata gaji karyawan', 'Average pay of employees'), money(countryAvg(c)), curLabel() + ' ' + perLabel(), true));
    kp.appendChild(tile(L('Pria', 'Men'), money(conv(c.avgM, c), { compact: true }), L('rata-rata', 'average')));
    kp.appendChild(tile(L('Wanita', 'Women'), money(conv(c.avgF, c), { compact: true }), c.gap != null ? L('kesenjangan ', 'gap ') + NF1.format(c.gap) + '%' : L('rata-rata', 'average')));
    kp.appendChild(tile(L('Upah minimum', 'Minimum wage'), c.mw ? money(minimum(c), { compact: true }) : '–', c.mw ? L('Tahun ', 'Year ') + c.mwYear + (c.mwNote ? ' · DKI Jakarta' : '') : L('tidak tersedia', 'not available')));
    kp.appendChild(tile(L('Kurs (lokal per US$)', 'Rate (local per US$)'), c.fx ? NF1.format(c.fx) + ' ' + (c.cur || '') : '–', c.ppp ? L('Faktor PPP: ', 'PPP factor: ') + NF1.format(c.ppp) + '×' : L('PPP tidak tersedia', 'PPP not available')));
    root.appendChild(kp);
    root.appendChild(evidenceNote(c));
    if (c.mwNote) root.appendChild(h('p', { class: 'note', text: L(c.mwNote, 'The ILO reference value is the 2024 DKI Jakarta provincial minimum wage. See the Your Country tab (Indonesia) for 2027 minimum wages in every province.') }));
    root.appendChild(countryDuel(c));
    root.appendChild(payPowerCard(c));
    var grpRows = [];
    for (var gi = 1; gi <= 9; gi++) {
      var v = conv(c.g[gi - 1], c);
      var md = c.gMed && c.gMed[gi] ? conv(c.gMed[gi], c) : null;
      var filled = c.groupImputed.includes(gi) || c.year!==c.baseYear;
      grpRows.push({ label: grp(gi), sub: 'ISCO ' + gi + (filled ? L(' · diestimasi', ' · estimated') : ''), value: v, text: money(v, { compact: true }), est: filled, tip: md ? [[L('Median', 'Median'), money(md, { compact: true })]] : null });
    }
    root.appendChild(h('div', { class: 'stack' },
      chartCard(L('Rata-rata gaji per kelompok jabatan', 'Average pay by occupation group'), (c.cls || 'ISCO') + ' · ' + curLabel() + ' ' + perLabel(), grpRows, { twoCol: true }, [L('Kelompok', 'Group'), L('Rata-rata', 'Average')], c.gMed ? L('Arahkan kursor untuk melihat median.', 'Hover to see the median.') : null),
      chartCard(L('Rata-rata gaji per sektor (ISIC Rev.4)', 'Average pay by sector (ISIC Rev.4)'), c.secYear ? L('Data sektor ', 'Sector data ') + c.secYear : L('Data sektor tidak tersedia', 'No sector data'), sectorRowsFor([c]), { twoCol: true }, [L('Sektor', 'Sector'), L('Rata-rata', 'Average')])));
    var vals = new Map(occ.map(function (o) { var e = estUSD(c, o); return [o.id, e && conv(e.v,c) != null ? { v: conv(e.v, c), lo: conv(e.lo, c), hi: conv(e.hi, c), kind: e.kind } : null]; }));
    var ranked = occ.filter(function (o) { return vals.get(o.id); }).sort(function (a, b) { return vals.get(b.id).v - vals.get(a.id).v; });
    var rows = ranked.slice(0, 15).map(function (o) { return jobRow(o, vals.get(o.id)); });
    var mid = ranked.slice(Math.floor(ranked.length / 2) - 7, Math.floor(ranked.length / 2) + 8).map(function (o) { return jobRow(o, vals.get(o.id)); });
    root.appendChild(h('div', { class: 'grid two' },
      chartCard(L('15 pekerjaan bergaji tertinggi', '15 highest-paid occupations'), L('Estimasi di ', 'Estimates for ') + cName(c), rows, {}, [L('Pekerjaan', 'Occupation'), L('Gaji', 'Pay')]),
      chartCard(L('Pekerjaan di sekitar median', 'Occupations around the median'), L('Gambaran gaji menengah di ', 'Middle-of-the-range pay in ') + cName(c), mid, { max: rows.length ? rows[0].value : null }, [L('Pekerjaan', 'Occupation'), L('Gaji', 'Pay')], h('span', null, L('Lihat semua di tab ', 'See them all in the '), h('button', { class: 'linkish', type: 'button', onclick: function () { go('pekerjaan'); } }, L('Pekerjaan', 'Occupations')), L('.', ' tab.')))));
    return root;
  }

  // ------------------------------------------------------------------ VIEW: Sektor
  function viewSektor() {
    var root = h('div', { class: 'stack' });
    var vals = jobValues();
    root.appendChild(h('p', { class: 'lead', text: L('Sembilan belas sektor yang mengelompokkan ' + occ.length + ' pekerjaan. Angka kartu = median gaji pekerjaan di sektor itu (' + regionName() + ', ' + curLabel() + ' ' + perLabel() + '). Klik kartu untuk daftar pekerjaannya.', 'Nineteen sectors grouping ' + occ.length + ' occupations. Card value = median pay of the occupations in that sector (' + regionName() + ', ' + curLabel() + ' ' + perLabel() + '). Click a card for its occupations.') }));
    var grid = h('div', { class: 'sector-grid' });
    var official = state.iso === 'USA' || state.iso === 'GBR';
    var secMed = {};
    sectors.forEach(function (sx) { secMed[sx.key] = median(occ.filter(function (o) { return o.sector === sx.key; }).map(function (o) { var v = vals.get(o.id); return v ? v.v : null; })); });
    var secMax = Math.max.apply(null, Object.keys(secMed).map(function (k) { return secMed[k] || 0; }).concat([1]));
    sectors.forEach(function (sx) {
      var jobs = occ.filter(function (o) { return o.sector === sx.key; });
      var top = jobs.filter(function (o) { return vals.get(o.id); }).sort(function (a, b) { return vals.get(b.id).v - vals.get(a.id).v; })[0];
      var b = h('button', { class: 'sector-card', type: 'button', 'aria-pressed': String(state.sector === sx.key) },
        h('span', { class: 'sc-name', text: secName(sx.key) }),
        h('span', { class: 'sc-val', text: money(secMed[sx.key], { compact: true }) }),
        h('span', { class: 'sc-bar' + (official ? '' : ' dither no-edge'), 'aria-hidden': 'true', style: { width: ((secMed[sx.key] || 0) / secMax * 100).toFixed(1) + '%', background: official ? 'var(--data)' : null } }),
        h('span', { class: 'sc-meta', text: jobs.length + L(' pekerjaan', ' occupations') + (top ? L(' · tertinggi: ', ' · highest: ') + jobName(top) : '') }));
      b.addEventListener('click', function () { state.sector = state.sector === sx.key ? '' : sx.key; render(); });
      grid.appendChild(b);
    });
    root.appendChild(grid);
    if (state.sector) {
      var sx = sectorBy.get(state.sector);
      var rows = occ.filter(function (o) { return o.sector === sx.key && vals.get(o.id); }).sort(function (a, b) { return vals.get(b.id).v - vals.get(a.id).v; })
        .map(function (o) { var v = vals.get(o.id); return jobRow(o, v, { sub: jobAlt(o), tip: [[L('Rentang (P25–P75)', 'Range (P25–P75)'), money(v.lo, { compact: true }) + ' – ' + money(v.hi, { compact: true })], [L('Probability of computerisation', 'Probability of computerisation'), pct100(o.fo)]] }); });
      var avg = regionAvg();
      root.appendChild(chartCard(L('Pekerjaan di sektor ', 'Occupations in ') + secName(sx.key), regionTitle() + ' · ' + curLabel() + ' ' + perLabel(), rows, avg ? { ref: { value: avg, label: L('Rata-rata gaji karyawan ', 'Average employee pay ') + money(avg, { compact: true }) } } : {}, [L('Pekerjaan', 'Occupation'), L('Gaji', 'Pay')]));
    }
    root.appendChild(chartCard(L('Rata-rata gaji per sektor ekonomi (ISIC Rev.4)', 'Average pay by economic sector (ISIC Rev.4)'), (state.iso ? regionTitle() : L('Median antarnegara · ', 'Median across countries · ') + regionTitle()) + L(' · data resmi ILOSTAT', ' · official ILOSTAT data'), sectorRowsFor(regionCountries(true)), {}, [L('Sektor', 'Sector'), L('Rata-rata', 'Average')], L('Pada tampilan wilayah, sektor yang datanya ada di kurang dari 5 negara tidak ditampilkan.', 'Sectors with fewer than 5 countries are hidden in area views.')));
    return root;
  }

  // ------------------------------------------------------------------ VIEW: Indonesia
  var PROV_EN = { 'Rata-rata upah buruh, Agustus 2025': 'Average wage, August 2025', 'Rata-rata upah buruh, Mei 2026': 'Average wage, May 2026', 'Rata-rata upah buruh, Agustus 2026': 'Average wage, August 2026' };
  function indonesiaExtras() {
    var root = h('div', { class: 'stack' });
    var I = D.indonesia;
    var rp = function (v, compact) { return money(v, { code: 'IDR', compact: compact }); };
    var ump = I.ump.slice().sort(function (a, b) { return b.ump - a.ump; });
    var bpsLast = I.bps[I.bps.length - 1];
    var lab = function (x) { return LANG === 'en' ? (PROV_EN[x.label] || x.label) : x.label; };
    var kp = h('div', { class: 'kpis' });
    kp.appendChild(tile(L('Rata-rata upah buruh nasional', 'National average wage'), rp(bpsLast.value, true), lab(bpsLast) + ' (BPS)', true));
    kp.appendChild(tile(L('UMP ', 'UMP ') + I.umpYear + L(' tertinggi', ' highest'), rp(ump[0].ump, true), ump[0].prov));
    kp.appendChild(tile(L('UMP ', 'UMP ') + I.umpYear + L(' terendah', ' lowest'), rp(ump[ump.length - 1].ump, true), ump[ump.length - 1].prov));
    kp.appendChild(tile(L('Median UMP ', 'Median UMP ') + I.umpYear, rp(median(ump.map(function (x) { return x.ump; })), true), ump.length + L(' provinsi', ' provinces')));
    kp.appendChild(tile(L('Kenaikan upah rata-rata', 'Average wage growth'), PCT.format((bpsLast.value / I.bps[0].value - 1) * 100) + '%', L('Agustus 2025 → Agustus 2026', 'August 2025 → August 2026')));
    root.appendChild(kp);
    var umpRows = ump.map(function (x) { return { label: x.prov, value: x.ump, text: rp(x.ump), tip: [[L('Terhadap rata-rata upah buruh nasional', 'vs national average wage'), PCT.format((x.ump / bpsLast.value - 1) * 100) + '%']] }; });
    var chart = barChart(umpRows, { compact: true, ref: { value: bpsLast.value, label: L('Rata-rata upah buruh ', 'Average wage ') + rp(bpsLast.value, true) } });
    var wt = withTable(chart, [L('Provinsi', 'Province'), 'UMP ' + I.umpYear], umpRows.map(function (r) { return [r.label, r.text]; }));
    var above = ump.filter(function (x) { return x.ump > bpsLast.value; }).length;
    root.appendChild(card(L('Upah Minimum Provinsi (UMP) ', 'Provincial minimum wage (UMP) ') + I.umpYear, L('Rupiah per bulan, berlaku 1 Januari ' + I.umpYear + '. Garis putus-putus = rata-rata upah buruh nasional (BPS).', 'Rupiah per month, effective 1 January ' + I.umpYear + '. Dashed line = national average wage (BPS).'), wt.body, [wt.tool],
      L(above + ' dari ' + ump.length + ' provinsi punya UMP ' + I.umpYear + ' di atas rata-rata upah buruh nasional ' + lab(bpsLast).replace('Rata-rata upah buruh, ', '') + '. Sumber: ' + I.umpSource + '. UMK kabupaten/kota bisa lebih tinggi.', above + ' of ' + ump.length + ' provinces have a ' + I.umpYear + ' UMP above the national average wage of August 2026. Source: provincial governor decrees (compiled by Katadata, 9 Dec 2026). District minimum wages (UMK) can be higher.')));
    root.appendChild(h('div', { class: 'note' }, h('strong', { text: L('Catatan definisi. ', 'Definition note. ') }), L('BPS melaporkan rata-rata upah buruh/karyawan/pegawai (upah bersih). ILOSTAT mengolah ulang data Sakernas dengan definisi harmonis antarnegara, sehingga angkanya bisa sedikit berbeda dari rilis BPS. Sumber BPS: ' + I.bpsSource + '.', 'BPS reports the average net wage of employees. ILOSTAT reprocesses the Sakernas labour force survey with harmonised definitions, so its figures can differ slightly from BPS releases. BPS source: national labour force survey (Sakernas), official statistics news of 5 Nov 2025, 5 Aug 2026 and the August 2026 release.')));
    return root;
  }

  // ------------------------------------------------------------------ VIEW: Negara Anda
  var autoPicked = false, locMsg = '';
  function isoGroupName(code) {
    if (D.isco2[code]) return LANG === 'en' ? D.isco2[code][1] : D.isco2[code][0];
    if (/^[1-9]$/.test(code)) return grp(Number(code));
    if (code === '0') return L('Angkatan bersenjata', 'Armed forces');
    return L('Kelompok ', 'Group ') + code;
  }
  function locateMe(btn) {
    btn.disabled = true;
    locMsg = L('Mencari lokasi…', 'Finding your location…');
    $('.loc-msg') && ($('.loc-msg').textContent = locMsg);
    WSM.locateIso(D, function (iso, err) {
      var c = iso && byIso.get(iso);
      if (c) { autoPicked = false; locMsg = L('Lokasi ditemukan: ', 'Location found: ') + cName(c) + '.'; selectCountry(iso); }
      else { locMsg = err === 'denied' ? L('Izin lokasi ditolak. Pilih negara secara manual.', 'Location permission was denied. Pick a country by hand.') : L('Lokasi tidak bisa dipakai. Pilih negara secara manual.', 'Your location is not available. Pick a country by hand.'); render(); }
    });
  }
  function countryPicker() {
    var sel = h('select', { 'aria-label': L('Pilih negara', 'Pick a country') });
    sel.appendChild(h('option', { value: '', text: L('Pilih negara…', 'Pick a country…') }));
    countries.slice().sort(function (a, b) { return cName(a).localeCompare(cName(b), LANG); })
      .forEach(function (c) { sel.appendChild(h('option', { value: c.iso3, text: cName(c) })); });
    sel.value = state.iso;
    sel.addEventListener('change', function () { autoPicked = false; locMsg = ''; selectCountry(sel.value); });
    var loc = h('button', { class: 'btn', type: 'button' }, icon('pin'), L('Pakai lokasi saya', 'Use my location'));
    loc.addEventListener('click', function () { locateMe(loc); });
    return h('div', { class: 'country-tools' }, slot(sel), loc);
  }
  /** Isi negara dari zona waktu bila pengunjung belum memilih. */
  function guessCountry() {
    var det = !state.iso && WSM.detectIso(D);
    if (det && byIso.get(det) && byIso.get(det).g) { autoPicked = true; state.iso = det; state.cont = byIso.get(det).cont; syncFilters(); }
  }
  /** Posisi gaji yang diketik pengunjung terhadap rentang gaji pekerjaannya. Dihitung di browser; tidak masuk tautan. */
  function payStandCard(c) {
    var o = byId.get(state.mapJob), e = estUSD(c, o), k = (c.fx || 1) * (state.per === 'y' ? 12 : 1), code = c.fx ? c.cur || 'USD' : 'USD';
    var m = function (v) { return money(v, { code: code, compact: true }); };
    var lo = e.lo * k, hi = e.hi * k, avg = e.v * k, out = h('div'), said = h('p', { class: 'finding', role: 'status' });
    var official = e.bounds === 'bls' || e.bounds === 'ons';
    function fill() {
      var me = ownPay && ownPay.v, end = clamp((me || 0) * 1.08, hi * 1.3, hi * 1.9), at = function (v) { return Math.min(100, v / end * 100).toFixed(1) + '%'; };
      said.textContent = ''; out.textContent = '';
      said.appendChild(h('strong', { text: !me ? L('Isi gajimu untuk melihat posisinya. ', 'Enter your pay to see where it stands. ') : me < lo ? L('Gajimu di bawah rentang tengah. ', 'Your pay is below the middle range. ') : me > hi ? L('Gajimu di atas rentang tengah. ', 'Your pay is above the middle range. ') : L('Gajimu berada di rentang tengah. ', 'Your pay is within the middle range. ') }));
      said.appendChild(document.createTextNode(L('Untuk ' + jobName(o) + ' di ' + cName(c) + ', separuh pekerja di tengah ' + (official ? 'menerima ' : 'diperkirakan menerima ') + m(lo) + ' sampai ' + m(hi) + ' ' + perLabel() + '.', 'For ' + jobName(o) + ' in ' + cName(c) + ', the middle half of workers ' + (official ? 'earn ' : 'are estimated to earn ') + m(lo) + ' to ' + m(hi) + ' ' + perLabel() + '.')));
      out.appendChild(h('div', { class: 'stand', 'aria-hidden': 'true' },
        h('i', { class: official ? null : 'dither', style: { left: at(lo), right: 100 - parseFloat(at(hi)) + '%' } }), me ? h('b', { style: { left: at(me) } }) : null,
        h('span', { style: { right: 'min(100% - ' + at(lo) + ', 100% - 5.5em)' }, text: m(lo) }), h('span', { style: { left: 'min(' + at(hi) + ', 100% - 5.5em)' }, text: m(hi) }),
        me ? h('em', { style: { left: 'clamp(2.3em, ' + at(me) + ', 100% - 2.3em)' }, text: L('Gajimu', 'Your pay') }) : null));
      var low = c.mwCur === c.cur && c.mwLcu ? minimum(c, 'LCU') : null;
      if (me) out.appendChild(h('dl', { class: 'kv' }, [[L('Terhadap rata-rata pekerjaan ini', 'Against the average for this job'), avg], [L('Terhadap rata-rata semua karyawan', 'Against the average of all employees'), c.avg * k],
        [L('Terhadap upah minimum ', 'Against the minimum wage ') + (c.mwNote ? 'DKI Jakarta ' : '') + (c.mwYear || ''), low]].map(function (x) {
        return x[1] ? h('div', null, h('dt', { text: x[0] }), h('dd', null, signed((me / x[1] - 1) * 100), h('div', { class: 'job-en', text: m(x[1]) }))) : null;
      })));
      if (me && (me < avg / 20 || me > avg * 20)) out.appendChild(h('p', { class: 'note', text: L('Angkanya jauh dari kisaran biasanya. Pastikan angkanya lengkap dan ditulis dalam ' + code + ' ' + perLabel() + '.', 'That is far from the usual amount. Check that it is complete, in ' + code + ' ' + perLabel() + '.') }));
    }
    var form = payField(c, avg, fill);
    fill();
    return card(L('Di mana posisi gajimu?', 'Where does your pay stand?'), null, h('div', { class: 'split' },
      h('div', null, h('div', { class: 'own' }, h('label', { for: 'own-job' }, L('Pekerjaanmu', 'Your job')), slot(jobSelect('own-job'))), form,
        h('p', { class: 'finding small muted', text: L('Angka yang kamu ketik tidak dikirim dan tidak disimpan. Pembandingnya adalah data tahun ' + e.year + ', sedangkan gaji biasanya naik tiap tahun. ', 'What you type is not sent or stored. The comparison uses ' + e.year + ' data, and pay usually rises every year. ') + (official ? '' : L('Rentangnya perkiraan, memakai pola gaji di Amerika Serikat dan Inggris.', 'The range is an estimate based on pay patterns in the United States and the United Kingdom.')) })),
      h('div', null, said, out)));
  }
  function viewNegaraku() {
    guessCountry();
    var root = h('div', { class: 'stack' });
    var c = state.iso ? byIso.get(state.iso) : null;
    var note = h('p', { class: 'detect-note' },
      autoPicked && c ? L('Dipilih otomatis dari zona waktu perangkatmu; tidak ada data yang dikirim ke mana pun.', 'Picked automatically from your device time zone; no data is sent anywhere.') : null,
      h('span', { class: 'loc-msg', 'aria-live': 'polite', text: locMsg }));
    root.appendChild(h('section', { class: 'country-head' },
      h('div', null,
        h('h2', { text: c ? cName(c) : L('Pilih negaramu', 'Pick your country') }),
        h('p', { class: 'context', text: c ? [contName(c.cont), regName(c), c.cur ? L('mata uang ', 'currency ') + c.cur : ''].filter(Boolean).join(', ') : L('Ringkasan gaji, risiko AI 2029, dan pandangan publik untuk satu negara.', 'A summary of pay, the AI exposure and the 2029 outlook and public opinion for one country.') }), note),
      countryPicker()));
    if (!c) return root;

    var vals = new Map(occ.map(function (o) { var e = estUSD(c, o); return [o.id, e && conv(e.v,c) != null ? { v: conv(e.v, c), lo: conv(e.lo, c), hi: conv(e.hi, c), kind: e.kind } : null]; }));
    // angka utama
    var kp = h('div', { class: 'kpis' });
    if (c.g) {
      var ranked = salC.filter(function (x) { return x.year >= AGG_MIN_YEAR && x.avg && x.ppp; }).sort(function (a, b) { return b.avg * b.ppp - a.avg * a.ppp; });
      var rank = ranked.indexOf(c) + 1;
      kp.appendChild(tile(L('Rata-rata gaji karyawan', 'Average pay of employees'), money(countryAvg(c)), state.cur !== 'LCU' && c.fx ? money(conv(c.avg, c, 'LCU'), { code: c.cur }) + ' ' + perLabel() : perLabel(), true));
      kp.appendChild(tile(L('Peringkat daya beli', 'Purchasing-power rank'), rank ? '#' + rank : '–', rank ? L('dari ' + ranked.length + ' negara (PPP$)', 'of ' + ranked.length + ' countries (PPP$)') : L('tidak masuk peringkat', 'not ranked')));
      kp.appendChild(tile(L('Selisih gaji pria dan wanita', 'Gender pay gap'), c.gap != null ? NF1.format(c.gap) + '%' : '–', L('belum disesuaikan dengan jabatan', 'not adjusted for job')));
    }
    kp.appendChild(tile(L('Upah minimum', 'Minimum wage'), c.mw ? money(minimum(c), { compact: true }) : '–', c.mw ? L('tahun ', 'year ') + c.mwYear + (c.mwNote ? L(', UMP DKI Jakarta (tertinggi di Indonesia)', ', DKI Jakarta UMP (the highest in Indonesia)') : '') + (c.avg && c.mwYear===c.year && !c.mwNote ? L(', ' + NF0.format(c.mw / c.avg * 100) + '% dari rata-rata nasional', ', ' + NF0.format(c.mw / c.avg * 100) + '% of the national average') : '') : L('tidak tersedia', 'not available')));
    kp.appendChild(tile(L('Tahun data', 'Data year'), String(c.year || c.mwYear || '–'), c.method === 'estimated' ? L('struktur jabatan diestimasi', 'occupation structure estimated') : c.g ? 'ILOSTAT' : c.mw ? L('hanya upah minimum', 'minimum wage only') : L('tanpa data gaji', 'no pay data')));
    root.appendChild(kp);
    root.appendChild(evidenceNote(c));
    if (c.g) { root.appendChild(payStandCard(c)); root.appendChild(payPowerCard(c)); }

    // 2029
    var P = occ.map(function (o) { return { o: o, p: pc(o, c) }; }).filter(function (x) { return x.p != null; }).sort(function (a, b) { return b.p - a.p; });
    var joint = P.filter(function(x){return WSM.pressure(c,x.o);});
    var listRows = function (arr) {
      return arr.map(function (x) {
        var v = vals.get(x.o.id);
        return { label: jobName(x.o), sub: v ? money(v.v, { compact: true }) : secName(x.o.sector), value: x.p, text: pp(x.p), risk: x.p >= 0.5, onClick: function () { selectJob(x.o.id); } };
      });
    };
    var left = h('div', { class: 'stack-s' },
      h('div', { class: 'hl2029' },
        h('div',{class:'big29',text:c.emp ? pp(c.emp.p) : '–'}),
        h('p',{text:L('Skor paparan GenAI tertimbang tenaga kerja. Komposisi profesi di dalam kelompok mengikuti AS.', 'Employment-weighted GenAI exposure. The mix within groups uses US weights.')}),
        h('p',{class:'small muted',text:(c.emp ? 'ILO '+c.emp.y+' · '+L('cakupan ','coverage ')+NF1.format(c.emp.cov)+'%. ' : '')+(c.employment ? joint.length+L(' profesi dengan dua sinyal.', ' occupations with both signals.') : L('Prospek memakai acuan kawasan.', 'The outlook uses a regional reference.'))})),
      h('h4',{class:'mini-h',text:joint.length ? L('Dua sinyal','Both signals') : L('Paparan tugas tertinggi','Highest task exposure')}),barChart(listRows((joint.length ? joint : P).slice(0,6)),{max:1,compact:true}),
      h('h4', { class: 'mini-h', text: L('Paparan tugas terendah', 'Lowest task exposure') }), barChart(listRows(P.slice(-6).reverse()), { max: 1, compact: true }));
    var right = h('div', { class: 'stack-s' });
    if (c.emp) {
      var top = Object.keys(c.emp.g).map(function (k) { return [k, c.emp.g[k]]; }).sort(function (a, b) { return b[1] - a[1]; }).slice(0, 7);
      var mx = top.length ? top[0][1] : 1;
      right.appendChild(h('h4', { class: 'mini-h', text: L('Kelompok jabatan terbesar (' + c.emp.y + ')', 'Largest occupation groups (' + c.emp.y + ')') }));
      right.appendChild(h('ul', { class: 'share-list' }, top.map(function (kv) {
        return h('li', null, h('span', { text: isoGroupName(kv[0]) }), h('span', { class: 'sl-val', text: NF1.format(kv[1]) + '%' }), h('span', { class: 'sl-bar', 'aria-hidden': 'true' }, h('i', { style: { width: (kv[1] / mx * 100) + '%' } })));
      })));
      if (c.emp.ch) {
        var ch = Object.keys(c.emp.ch).map(function (k) { return [k, c.emp.ch[k]]; }).filter(function (kv) { return kv[0] !== 'TOTAL'; }).sort(function (a, b) { return a[1] - b[1]; });
        var fmtPP = function (v) { return (v > 0 ? '+' : '') + NF1.format(v) + L(' poin', ' pts'); };
        right.appendChild(h('h4', { class: 'mini-h', text: L('Porsi yang berubah paling banyak, ' + c.emp.y0 + ' ke ' + c.emp.y, 'Biggest share changes, ' + c.emp.y0 + ' to ' + c.emp.y) }));
        right.appendChild(h('dl', { class: 'kv' },
          ch.slice(0, 3).map(function (kv) { return h('div', null, h('dt', { text: isoGroupName(kv[0]) }), h('dd', { class: 'trend-down', text: fmtPP(kv[1]) })); }),
          ch.slice(-3).reverse().map(function (kv) { return h('div', null, h('dt', { text: isoGroupName(kv[0]) }), h('dd', { class: 'trend-up', text: fmtPP(kv[1]) })); })));
      }
    } else right.appendChild(h('p',{class:'note',text:L('Bobot tenaga kerja lokal belum tersedia.', 'Local employment weights unavailable.')}));
    var card29 = card(L('2029 di ', '2029 in ') + cName(c),L('Dua sinyal berarti paparan ≥ 50/100 dan peluang jumlah pekerja kelompok turun ≥ 50%. Klik profesi untuk melihat rinciannya.', 'Both signals means exposure ≥ 50/100 and a group decline chance ≥ 50%. Open an occupation for details.'),
      h('div', { class: 'split' }, left, right), [h('button', { class: 'btn', type: 'button', onclick: function () { go('ai'); } }, L('Buka AI 2029', 'Open AI 2029'))]);
    card29.classList.add('is29');
    root.appendChild(card29);

    // gaji
    if (c.g) {
      var est = occ.map(function (o) { return { o: o, v: vals.get(o.id) }; }).filter(function (x) { return x.v; }).sort(function (a, b) { return b.v.v - a.v.v; });
      var rowsOf = function (arr) { return arr.map(function (x) { return jobRow(x.o, x.v); }); };
      var maxv = est.length ? est[0].v.v : 1;
      root.appendChild(h('div', { class: 'grid two' },
        chartCard(L('Gaji tertinggi', 'Highest pay'), curLabel() + ' ' + perLabel(), rowsOf(est.slice(0, 8)), {}, [L('Pekerjaan', 'Occupation'), L('Gaji', 'Pay')]),
        chartCard(L('Gaji terendah', 'Lowest pay'), curLabel() + ' ' + perLabel(), rowsOf(est.slice(-8).reverse()), { max: maxv }, [L('Pekerjaan', 'Occupation'), L('Gaji', 'Pay')], L('Skala sama dengan grafik gaji tertinggi.', 'Same scale as the highest-pay chart.'))));
      var grpRows = [];
      for (var gi = 1; gi <= 9; gi++) { var gv = conv(c.g[gi - 1], c); if (gv != null) grpRows.push({ label: grp(gi), sub: 'ISCO ' + gi, value: gv, text: money(gv, { compact: true }), est: c.groupImputed.includes(gi) || c.year!==c.baseYear }); }
      root.appendChild(h('div', { class: 'stack' },
        chartCard(L('Gaji per kelompok jabatan', 'Pay by occupation group'), (c.cls || 'ISCO')+', ' + curLabel() + ' ' + perLabel(), grpRows, { twoCol: true }, [L('Kelompok', 'Group'), L('Rata-rata', 'Average')]),
        chartCard(L('Gaji per sektor ekonomi', 'Pay by economic sector'), c.secYear ? L('ISIC Rev.4, data ', 'ISIC Rev.4, data ') + c.secYear : L('Data sektor tidak tersedia', 'No sector data'), sectorRowsFor([c]), { twoCol: true }, [L('Sektor', 'Sector'), L('Rata-rata', 'Average')])));
      root.appendChild(keyLegend());
    }

    // pandangan publik
    var ip = A.ipsos.filter(function (x) { return x.iso3 === c.iso3; })[0], ipAll = A.ipsos.filter(function (x) { return x.iso3 === 'ALL'; })[0];
    root.appendChild(card(L('Apa kata pekerja di ', 'What workers in ') + cName(c) + L('?', ' say'), 'Ipsos AI Monitor 2026',
      ip ? barChart([
        { label: L('Mengira AI akan mengganti pekerjaannya', 'Expect AI to replace their job'), sub: L('dalam 5 tahun', 'within 5 years'), value: ip.replace, text: ip.replace + '%', hl: true },
        { label: L('Rata-rata 32 negara', '32-country average'), value: ipAll.replace, text: ipAll.replace + '%' },
        { label: L('Mengira AI akan mengubah pekerjaannya', 'Expect AI to change their job'), sub: L('dalam 5 tahun', 'within 5 years'), value: ip.change, text: ip.change + '%', hl: true },
        { label: L('Rata-rata 32 negara', '32-country average'), value: ipAll.change, text: ipAll.change + '%' }], { max: 100, emph: true, compact: true })
        : h('p', { class: 'muted', text: L('Survei Ipsos 2026 belum mencakup negara ini. Rata-rata 32 negara: ' + ipAll.replace + '% pekerja mengira AI akan mengganti pekerjaannya dalam 5 tahun.', 'The 2026 Ipsos survey does not cover this country. 32-country average: ' + ipAll.replace + '% of workers expect AI to replace their job within 5 years.') })));

    if (c.iso3 === 'IDN') root.appendChild(indonesiaExtras());
    root.appendChild(h('div', { class: 'card-tools' },
      h('button', { class: 'btn primary', type: 'button', onclick: function () { go('pekerjaan', { cur: c.fx ? 'LCU' : state.cur }); } }, L('Semua pekerjaan dalam ', 'Every occupation in ') + (c.fx ? (c.cur || L('mata uang lokal', 'local currency')) : 'US$')),
      c.g ? h('button', { class: 'btn', type: 'button', onclick: function () { go('negara'); afterPaint(function () { var d = $('.duel-card'); if (d) { d.scrollIntoView({ block: 'center' }); refocus('.duel-card select'); } }); } }, L('Bandingkan dengan negara lain', 'Compare with another country')) : null,
      h('button', { class: 'btn', type: 'button', onclick: function () { go('negara'); } }, L('Profil lengkap negara', 'Full country profile'))));
    return root;
  }

  // ------------------------------------------------------------------ VIEW: Cari karier
  // Huruf RIASEC (Holland). Uraiannya kami tulis sendiri, bukan butir O*NET Interest Profiler.
  function interestList() {
    return [
      ['R', L('Praktis', 'Hands-on'), L('Memakai alat dan mesin, atau merawat tanaman dan hewan', 'Using tools and machines, or tending plants and animals')],
      ['I', L('Analitis', 'Analytical'), L('Mencari sebab, mengolah data, memecahkan soal sulit', 'Finding causes, working with data, solving hard problems')],
      ['A', L('Kreatif', 'Creative'), L('Menulis, menggambar, merancang, atau tampil', 'Writing, drawing, designing or performing')],
      ['S', L('Membantu', 'Helping'), L('Mengajar, merawat, dan mendampingi orang', 'Teaching, caring for and supporting people')],
      ['E', L('Memimpin', 'Leading'), L('Meyakinkan orang, menjual, dan mengambil keputusan', 'Persuading, selling and making decisions')],
      ['C', L('Teratur', 'Organised'), L('Merapikan catatan, angka, dan prosedur', 'Keeping records, numbers and procedures in order')]
    ];
  }
  /** Bobot dibaca dari model.js supaya penjelasan selalu sama dengan perhitungannya. */
  function weightText() {
    var names = { bal: L('Seimbang', 'Balanced'), pay: L('Gaji', 'Pay'), out: L('Prospek', 'Outlook'), ai: L('Tahan AI', 'AI resilience') };
    return Object.keys(names).map(function (k) { return names[k] + ' ' + WSM.PRIORITY[k].join('/'); }).join(', ');
  }
  function majorName(m) { return LANG === 'en' ? m.en : m.name; }
  function careerSwitch() {
    var seg = h('div', { class: 'seg career-switch', role: 'radiogroup', 'aria-label': L('Yang dicari', 'What to look for') });
    [['', L('Pekerjaan apa?', 'Which job?')], ['mana', L('Di negara mana?', 'Which country?')], ['pindah', L('Pindah ke mana?', 'Where to next?')]].forEach(function (m) {
      seg.appendChild(h('button', { type: 'button', role: 'radio', 'aria-checked': String(state.cari === m[0]), text: m[1], onclick: function () { state.cari = m[0]; render(); $('.career-switch [aria-checked="true"]').focus(); } }));
    });
    return seg;
  }
  function compareBtn(o) {
    return h('button', { type: 'button', class: 'linkish cmp', 'aria-label': L('Bandingkan negara untuk ', 'Compare countries for ') + jobName(o), text: L('Bandingkan negara', 'Compare countries'), onclick: function () { closeDrawer(); go('karier', { cari: 'mana', mapJob: o.id }); } });
  }

  function jobSelect(id) {
    var se = h('select', { id: id || null, onchange: function () { state.mapJob = se.value; render(); } }, sectors.map(function (sx) {
      return h('optgroup', { label: secName(sx.key) }, occ.filter(function (x) { return x.sector === sx.key; }).map(function (x) { return h('option', { value: x.id, text: jobName(x) }); }));
    }));
    se.value = state.mapJob;
    return se;
  }
  /** Isian gaji pengunjung. Mata uang dan periodenya mengikuti negara dan filter; isian lama yang tidak cocok lagi dibuang. */
  function payField(c, usual, changed) {
    if (ownPay && (ownPay.iso !== state.iso || ownPay.per !== state.per)) ownPay = null;
    var inp = h('input', { type: 'number', inputmode: 'decimal', min: '0', step: 'any', id: 'own-pay', autocomplete: 'off', placeholder: NF0.format(usual), oninput: function () { var v = parseFloat(inp.value); ownPay = v > 0 ? { v: v, iso: state.iso, per: state.per } : null; changed(); } });
    if (ownPay) inp.value = ownPay.v;
    return h('div', { class: 'own' }, h('label', { for: 'own-pay' }, L('Gajimu sekarang, ', 'Your current pay, ') + (c.cur || 'USD') + ' ' + perLabel()), slot(inp));
  }

  // ---- "Di negara mana?": satu pekerjaan, banyak negara, diurutkan menurut daya beli
  var ownPay = null;   // gaji yang diketik pengunjung; tidak masuk tautan dan tidak disimpan
  function onWorkMap() { return state.tab === 'karier' && state.cari === 'mana'; }
  function picks() { return state.pilih ? state.pilih.split(',') : []; }
  function togglePick(iso) {
    var c = byIso.get(iso), a = picks(), i = a.indexOf(iso);
    if (iso === state.iso) return;
    if (i >= 0) a.splice(i, 1);
    else if (!c || !c.g || !c.ppp) { toast((c ? cName(c) + ': ' : '') + L('belum ada data gaji atau daya beli.', 'no pay or purchasing power data yet.')); return; }
    else if (a.length === 4) { toast(L('Paling banyak 4 negara. Hapus satu pilihan lebih dulu.', 'Up to 4 chosen countries. Remove one first.')); return; }
    else a.push(iso);
    state.pilih = a.join(','); render();
  }
  function workTip(it, e) {
    var c = byIso.get(it.key), r = c && c !== byIso.get(state.iso) && WSM.whereToWork(D, byIso.get(state.iso), byId.get(state.mapJob), { n: 0, picks: [it.key] }).list[0];
    var self = c && it.key === state.iso, est = self && estUSD(c, byId.get(state.mapJob));
    showTip(e, function (el) {
      if (!r) { tipLines(el, est && c.ppp ? money(conv(est.v, c, 'PPP'), { code: 'PPP' }) : L('Tidak ada data', 'No data'), c ? cName(c) + (self ? L(' · negara asalmu', ' · your starting country') : '') : it.name); return; }
      tipLines(el, money(conv(r.usd, c, 'PPP'), { code: 'PPP' }), cName(c), [r.times ? [L('Dibandingkan dengan ', 'Compared with ') + cName(byIso.get(state.iso)), times(r.times)] : null, [L('Tahun data', 'Data year'), String(r.year)]]);
    });
  }
  function times(x) { return NF1.format(x) + '×'; }
  /** Kembalikan "Di negara mana?" ke keadaan awal: pekerjaan bawaan, negara dari zona waktu, tanpa pilihan lain. */
  function resetMana() {
    state.mapJob = DEFAULTS.mapJob; state.area = ''; state.pilih = ''; ownPay = null;
    state.iso = ''; state.cont = 'ALL'; if (state.cur === 'LCU') state.cur = 'USD';
    guessCountry(); if (globe) globe.forget(); globeKey = '';
    render(); toast(L('Perbandingan diatur ulang', 'Comparison reset'));
    var b = $('.career-switch [aria-checked="true"]'); if (b) b.focus();
  }
  function viewMana() {
    guessCountry();
    if (state.area && !D.continents[state.area]) state.area = '';
    state.pilih = picks().filter(function (k, i, a) { return byIso.has(k) && k !== state.iso && a.indexOf(k) === i; }).slice(0, 4).join(',');
    var o = byId.get(state.mapJob), c = byIso.get(state.iso), root = h('div', { class: 'stack' });
    var opt = function (v, t) { return h('option', { value: v, text: t }); };
    var field = function (label, el) { return h('label', { class: 'field' }, h('span', { text: label }), slot(el)); };
    var byName = countries.slice().sort(function (a, b) { return cName(a).localeCompare(cName(b), LANG); });

    var from = h('select', { onchange: function () { autoPicked = false; selectCountry(from.value); } }, opt('', L('Pilih negara…', 'Pick a country…')), byName.map(function (x) { return opt(x.iso3, cName(x)); }));
    from.value = state.iso;
    var area = h('select', { onchange: function () { state.area = area.value; render(); } }, opt('', L('Seluruh dunia', 'The whole world')), CONT_ORDER.map(function (k) { return opt(k, contName(k)); }));
    area.value = state.area;
    var add = h('select', { onchange: function () { togglePick(add.value); } }, opt('', picks().length ? L('Tambah lagi…', 'Add another…') : L('Pilih sampai 4…', 'Pick up to 4…')),
      byName.filter(function (x) { return x.g && x.ppp && x.iso3 !== state.iso && picks().indexOf(x.iso3) < 0; }).map(function (x) { return opt(x.iso3, cName(x)); }));
    root.appendChild(card(L('Cari karier', 'Find a career'), L('Bandingkan satu pekerjaan di banyak negara setelah disesuaikan dengan harga setempat.', 'Compare one job across countries after adjusting for local prices.'),
      h('div', { class: 'toolbar career-form' }, field(L('Pekerjaan', 'Occupation'), jobSelect()), field(L('Dari negara', 'Starting from'), from), field(L('Cari di', 'Look in'), area), field(L('Negara yang kamu incar', 'Countries you have in mind'), add)),
      [h('button', { type: 'button', class: 'btn ghost', title: L('Kosongkan semua pilihan di halaman ini', 'Clear every choice on this page'), onclick: resetMana }, icon('reset'), h('span', { text: L('Atur ulang', 'Reset') })), careerSwitch()]));
    if (!c) { root.appendChild(h('p', { class: 'empty', text: L('Pilih negara asalmu untuk melihat perbandingan.', 'Pick your starting country to see the comparison.') })); return root; }

    var R = WSM.whereToWork(D, c, o, { area: state.area, picks: picks() }), max = R.list.concat(R.home || []).reduce(function (m, r) { return Math.max(m, r.ppp); }, 0);
    var per = state.per === 'y' ? 12 : 1, ppp = function (v) { return money(v * per, { code: 'PPP' }); };
    var top = R.list[0];
    if (!R.home) root.appendChild(h('p', { class: 'note', text: (c.g ? L('Faktor daya beli untuk negara ini tidak tersedia.', 'No purchasing power factor is available for this country.') : WSM.payGapText(c, LANG)) + L(' Negara lain tetap ditampilkan, tanpa perbandingan dengan negaramu.', ' Other countries are still shown, without a comparison with yours.') }));

    var mapHost = h('div', { class: 'map-wrap work-map' });
    var rowEl = function (r, me) {
      return h('li', { class: me ? 'me' : null },
        h('span', { class: 'wk-n', text: r.rank || '–', title: r.rank ? L('Peringkat dunia', 'World rank') : L('Data lama, tidak diberi peringkat', 'Old data, not ranked') }),
        h('div', { class: 'wk-c' }, h('strong', { text: cName(r.c) }), h('span', { class: 'small muted', text: me ? L('negara asalmu', 'your starting country') : r.times ? times(r.times) + L(' daya beli ', ' the purchasing power of ') + cName(c) : '' })),
        h('span', { class: 'wk-v', text: ppp(r.ppp) }),
        r.pick ? h('button', { type: 'button', class: 'btn ghost icon-only', 'aria-label': L('Hapus ', 'Remove ') + cName(r.c), onclick: function () { togglePick(r.c.iso3); } }, icon('close')) : h('span'),
        h('span', { class: 'cf-bar', 'aria-hidden': 'true' }, h('i', { class: me ? 'me' : null, style: { width: r.ppp / max * 100 + '%' } })));
    };
    var list = h('ol', { class: 'work' }, R.list.map(function (r) { return rowEl(r); }), R.home ? rowEl(R.home, true) : null);
    root.appendChild(card(jobName(o) + (state.area ? L(' di ', ' in ') + contName(state.area) : ''),
      (R.home && top ? L('Setelah disesuaikan dengan harga setempat, daya beli tertinggi ada di ' + cName(top.c) + ', ' + NF1.format(top.times) + ' kali daya beli di ' + cName(c) + '. ', 'After local prices, purchasing power is highest in ' + cName(top.c) + ', ' + NF1.format(top.times) + ' times that in ' + cName(c) + '. ') : '') +
      L('PPP$ ', 'PPP$ ') + perLabel() + L(', nomor menunjukkan peringkat dari ', ', numbers show the rank among ') + R.n + L(' negara.', ' countries.'),
      h('div', { class: 'work-split' }, mapHost, h('div', null, list, h('p', { class: 'small muted', text: L('Klik negara di globe untuk menambah atau menghapusnya.', 'Click a country on the globe to add or remove it.') }))), [h('button', { type: 'button', class: 'btn', onclick: function () { selectJob(o.id); } }, L('Profil pekerjaan', 'Job profile'))]));
    requestAnimationFrame(function () {
      if (!mapHost.isConnected) return;
      var leg = renderMap(mapHost, { title: jobName(o), focus: c.pt ? WSMGlobe.frameFor(c.pt, R.list.map(function (r) { return r.c.pt; }).filter(Boolean), 58) : [60, 20],
        val: function (x) { var e = estUSD(x, o); return e && conv(e.v, x, 'PPP'); }, links: R.list.map(function (r) { return r.c.iso3; }),
        tags: [{ key: c.iso3, text: cName(c) }].concat(R.list.map(function (r) { return { key: r.c.iso3, text: cName(r.c) + (r.times ? ' ' + times(r.times) : '') }; })) });
      mapHost.parentNode.parentNode.appendChild(leg);
    });

    // ---- meja banding: gaji yang setara dan kondisi tiap negara
    var tb = h('tbody'), body = h('div', { class: 'stack-s' }), canType = R.home && c.fx;
    var base = function () { return ownPay ? ownPay.v : R.home ? R.home.usd * c.fx * per : null; };
    function fill() {
      tb.textContent = '';
      (R.home ? [R.home] : []).concat(R.list).forEach(function (r) {
        var x = r.c, me = r === R.home, f = WSM.outlook(x, o), need = canType ? WSM.samePower(c, x, base()) : null, est = r.usd * x.fx * per;
        var lcu = function (v) { return money(v, { code: x.cur || 'USD', compact: true }); };
        tb.appendChild(h('tr', { class: me ? 'me' : null }, h('td', null, h('div', { class: 'job-name', text: cName(x) }), h('div', { class: 'job-en', text: me ? L('negara asalmu', 'your starting country') : contName(x.cont) })),
          h('td', { class: 'num', text: x.fx ? lcu(est) : '–' }),
          h('td', { class: 'num' }, need == null ? '–' : lcu(need)),
          h('td', { class: 'num', text: need == null || !x.fx ? '–' : times(est / need) }),
          h('td', { class: 'num', text: f ? signed(f.growth) + (f.regional ? '*' : '') : '–' }),
          h('td', { class: 'num', text: x.gap != null ? NF1.format(x.gap) + '%' : '–' }),
          h('td', { class: 'num' }, r.old ? yearBadge({ year: r.year }) : String(r.year))));
      });
    }
    if (canType) {
      var own = payField(c, R.home.usd * c.fx * per, fill);
      body.appendChild(own);
      own.appendChild(h('p', { class: 'small muted', text: L('Boleh dikosongkan: kami pakai perkiraan rata-rata pekerjaan ini di ', 'You can leave it empty: we then use the estimated average for this job in ') + cName(c) + L('. Angka yang kamu ketik tidak dikirim dan tidak disimpan.', '. What you type is not sent or stored.') }));
    }
    fill();
    var th = function (t, num, title) { return h('th', { class: num ? 'num' : null, scope: 'col', title: title || null, text: t }); };
    body.appendChild(h('div', { class: 'table-wrap' }, h('table', { class: 'data work-table' }, h('thead', null, h('tr', null, th(L('Negara', 'Country')), th(L('Perkiraan gaji di sana', 'Estimated pay there'), 1), th(L('Gaji yang setara gajimu', 'Pay that matches yours'), 1), th(L('Perkiraan ÷ setara', 'Estimate ÷ match'), 1), th(L('Prospek 2029', '2029 outlook'), 1), th(L('Kesenjangan gender', 'Gender gap'), 1), th(L('Tahun gaji', 'Pay year'), 1))), tb)));
    var regional = (R.home ? [R.home] : []).concat(R.list).some(function (r) { return r.c.regional; });
    root.appendChild(card(L('Berapa gaji yang setara di sana?', 'What would match your pay there?'), L('Gaji setara adalah jumlah yang membeli barang dan jasa sebanyak gajimu sekarang.', 'Matching pay is the amount that buys as much as your pay does now.'), body, null,
      (regional ? L('* Prospek acuan kawasan. ', '* Regional reference outlook. ') : '') + L('Kesenjangan gender mencakup semua pekerjaan di negara itu. Tahun gaji berbeda antarnegara, jadi selisih kecil tidak berarti banyak.', 'The gender gap covers all jobs in that country. Pay years differ between countries, so small gaps mean little.')));
    root.appendChild(h('p', { class: 'note', text: L('Angka ini perkiraan rata-rata seluruh karyawan, termasuk yang sudah lama bekerja, dan belum memperhitungkan pajak, sewa rumah di kota besar, atau visa. Pendatang bisa menerima gaji yang berbeda. Data sebelum 2018 tidak ikut peringkat.', 'These are estimated averages for all employees, including long-serving ones, and leave out taxes, big-city rents and visas. People who move there may be paid differently. Data from before 2018 are not ranked.') }));
    return root;
  }

  // ---- "Pindah ke mana?": pekerjaan yang dekat dengan pekerjaan sekarang
  function moveBtn(o) {
    return h('button', { type: 'button', class: 'linkish cmp', text: L('Cari pekerjaan serupa untuk pindah karier', 'Move to a similar job'), onclick: function () { closeDrawer(); go('karier', { cari: 'pindah', mapJob: o.id }); } });
  }
  function viewPindah() {
    guessCountry();
    var GOALS = [['pay', L('Gaji lebih tinggi', 'Higher pay'), L('yang gajinya minimal 10% lebih tinggi', 'with pay at least 10% higher')], ['ai', L('Paparan AI lebih rendah', 'Lower AI exposure'), L('yang paparan AI-nya minimal 5 poin lebih rendah', 'with AI exposure at least 5 points lower')], ['both', L('Keduanya', 'Both'), L('yang gajinya minimal 10% lebih tinggi dan paparan AI-nya minimal 5 poin lebih rendah', 'with pay at least 10% higher and AI exposure at least 5 points lower')]];
    var goal = GOALS.filter(function (g) { return g[0] === state.mau; })[0] || GOALS[0], o = byId.get(state.mapJob), c = byIso.get(state.iso), root = h('div', { class: 'stack' });
    state.mau = goal[0]; if (state.naik !== '1') state.naik = '';
    var field = function (label, el) { return h('label', { class: 'field' }, h('span', { text: label }), slot(el)); };
    var all = c ? WSM.careerMoves(D, c, o, goal[0]) : [], list = all.filter(function (m) { return state.naik || !m.up; }), more = all.length - list.length;
    var from = h('select', { onchange: function () { autoPicked = false; selectCountry(from.value); } }, h('option', { value: '', text: L('Pilih negara…', 'Pick a country…') }), countries.slice().sort(function (a, b) { return cName(a).localeCompare(cName(b), LANG); }).map(function (x) { return h('option', { value: x.iso3, text: cName(x) }); }));
    from.value = state.iso;
    var edu = h('select', { onchange: function () { state.naik = edu.value; render(); } }, h('option', { value: '', text: L('Setara pekerjaan ini', 'Same as now') }), h('option', { value: '1', text: L('Boleh lebih tinggi', 'Higher is fine too') }));
    edu.value = state.naik;
    var seg = h('div', { class: 'seg', role: 'radiogroup', 'aria-label': L('Yang dicari', 'What you want') }, GOALS.map(function (g) {
      return h('button', { type: 'button', role: 'radio', 'aria-checked': String(g === goal), text: g[1], onclick: function () { state.mau = g[0]; render(); $('.career-form .seg [aria-checked="true"]').focus(); } });
    }));
    root.appendChild(card(L('Cari karier', 'Find a career'), L('Mulai dari pekerjaanmu sekarang, lalu lihat pekerjaan yang keterampilannya mirip.', 'Start from your current job and see jobs that use similar skills.'),
      h('div', { class: 'toolbar career-form' }, field(L('Pekerjaanmu sekarang', 'Your current job'), jobSelect()), field(L('Negara', 'Country'), from), field(L('Pendidikan yang diminta', 'Education it asks for'), edu),
        h('div', { class: 'field wide' }, h('span', { text: L('Yang kamu cari', 'What you want') }), seg)), [careerSwitch()]));
    if (!c) { root.appendChild(h('p', { class: 'empty', text: L('Pilih negara untuk melihat pekerjaannya.', 'Pick a country to see the jobs.') })); return root; }
    if (!c.g && goal[0] !== 'ai') { root.appendChild(h('p', { class: 'empty', text: WSM.payGapText(c, LANG) + L(' Pilih "Paparan AI lebih rendah" untuk tetap melihat pekerjaan yang mirip.', ' Choose "Lower AI exposure" to see similar jobs anyway.') })); return root; }

    var skills = function (a) { return a.map(skillName).join(', '); };
    var row = function (m) {
      var x = m.o, f = WSM.outlook(c, x), points = Math.abs(m.ai) + L(' poin ', ' points ') + (m.ai < 0 ? L('lebih rendah', 'lower') : L('lebih tinggi', 'higher'));
      return h('li', { class: 'career' },
        h('div', null, h('button', { type: 'button', class: 'career-name', text: jobName(x), onclick: function () { selectJob(x.id); } }),
          h('p', { class: 'small muted', text: secName(x.sector) + (x.ep && x.ep.edu ? ' · ' + eduName(x.ep.edu) : '') }),
          h('p', { class: 'small', text: L('Keterampilan yang sudah dipakai: ', 'You already use: ') + skills(m.shared) + '.' }),
          m.learn.length ? h('p', { class: 'small', text: L('Keterampilan yang perlu ditambah: ', 'To add: ') + skills(m.learn) + '.' }) : null),
        h('dl', { class: 'kv' },
          m.pay == null ? null : h('div', null, h('dt', { text: L('Gaji', 'Pay') }), h('dd', null, signed(m.pay * 100), h('div', { class: 'job-en', text: money(conv(m.usd, c), { compact: true }) }))),
          h('div', null, h('dt', { text: L('Paparan AI', 'AI exposure') }), h('dd', null, Math.round(x.genAI.score * 100) + '/100', h('div', { class: 'job-en', text: m.ai ? points : L('sama', 'the same') }))),
          f ? h('div', null, h('dt', { text: L('Jumlah pekerja 2029', 'Workers by 2029') }), h('dd', null, signed(f.growth), h('div', { class: 'job-en', text: f.regional ? L('acuan kawasan', 'regional reference') : L('kelompok pekerjaannya', 'its job group') }))) : null));
    };
    var ol = h('ol', { class: 'careers' }), btn = list.length > 10 ? h('button', { type: 'button', class: 'linkish', text: L('Tampilkan semua ' + list.length, 'Show all ' + list.length), onclick: function () { list.slice(10).forEach(function (m) { ol.appendChild(row(m)); }); btn.remove(); $$('.career-name', ol)[10].focus(); } }) : null;
    list.slice(0, 10).forEach(function (m) { ol.appendChild(row(m)); });
    var hint = more ? L(more + ' pekerjaan lain umumnya butuh pendidikan lebih tinggi. ', more + (more === 1 ? ' more job usually needs' : ' more jobs usually need') + ' a higher education. ') : '';
    root.appendChild(card(L('Dari ', 'From ') + jobName(o) + L(' di ', ' in ') + cName(c), list.length ? L(list.length + ' pekerjaan serupa ', list.length + (list.length === 1 ? ' similar job ' : ' similar jobs ')) + goal[2] + (list.length > 1 ? L(', diurutkan dari yang paling mirip. ', ', closest first. ') : '. ') + hint : null,
      list.length ? h('div', null, ol, btn) : h('p', { class: 'empty', text: L('Katalog ini belum memuat pekerjaan serupa ', 'The catalogue has no similar jobs ') + goal[2] + '. ' + hint + L('Coba ubah pilihan di atas.', 'Try other choices above.') })));
    root.appendChild(h('p', { class: 'note', text: L('Kemiripan dihitung dari keterampilan utama di katalog ini dan profil minat O*NET dari Amerika Serikat, bukan dari catatan orang yang benar-benar pindah kerja. Gaji adalah perkiraan rata-rata, dan orang yang baru masuk biasanya digaji lebih rendah. Sebagian pekerjaan butuh izin atau sertifikat.', 'Similarity comes from the main skills in this catalogue and O*NET interest profiles from the United States, not from records of people who changed jobs. Pay is an estimated average, and newcomers usually earn less. Some jobs need a licence or certificate.') }));
    return root;
  }

  function viewKarier() {
    if (state.cari === 'mana') return viewMana();
    if (state.cari === 'pindah') return viewPindah();
    state.cari = '';
    guessCountry();
    state.minat = state.minat.replace(/[^RIASEC]/g, '').split('').filter(function (k, i, a) { return a.indexOf(k) === i; }).slice(0, 3).join('');
    if (!D.majors.some(function (m) { return m.id === state.jur; })) state.jur = '';
    var MG = [['tech', L('Komputer', 'Computing')], ['sci', L('Sains', 'Science')], ['eng', L('Teknik dan arsitektur', 'Engineering and architecture')], ['health', L('Kesehatan', 'Health')], ['biz', L('Bisnis dan ekonomi', 'Business and economics')], ['soc', L('Sosial dan hukum', 'Society and law')], ['edu', L('Pendidikan', 'Education')], ['art', L('Seni, desain, dan bahasa', 'Arts, design and languages')], ['agri', L('Pertanian dan kelautan', 'Farming and marine')], ['voc', L('SMK dan kejuruan', 'Vocational school')]];
    var root = h('div', { class: 'stack' }), out = h('div', { class: 'stack' });
    var said = h('p', { class: 'sr-only', 'aria-live': 'polite' }), sayLater = null;
    var redraw = function () { writeHash(); paint(); paintMix(); slide(drawResults); };

    var hint = h('p', { class: 'small muted', id: 'int-hint' });
    var picks = h('div', { class: 'int-grid', role: 'group', 'aria-describedby': 'int-hint', 'aria-label': L('Minat', 'Interests') }, interestList().map(function (x) {
      return h('button', { type: 'button', class: 'int-btn', 'data-k': x[0], onclick: function () {
        state.minat = state.minat.indexOf(x[0]) >= 0 ? state.minat.replace(x[0], '') : (state.minat + x[0]).slice(0, 3);
        redraw();
      } }, h('span', { class: 'int-n', 'aria-hidden': 'true' }), h('strong', { text: x[1] }), h('span', { class: 'int-d', text: x[2] }));
    }));
    function paint() {
      $$('.int-btn', picks).forEach(function (b) {
        var i = state.minat.indexOf(b.dataset.k);
        b.setAttribute('aria-pressed', String(i >= 0));
        $('.int-n', b).textContent = i >= 0 ? i + 1 : '';
        b.disabled = i < 0 && state.minat.length === 3;
      });
      hint.textContent = state.minat.length === 3 ? L('Kamu sudah memilih tiga. Klik salah satu untuk membatalkannya.', 'That is three. Click one to remove it.') : L('Pilih sampai tiga, mulai dari yang paling kamu suka.', 'Pick up to three, starting with the one you like most.');
    }
    function select(label, key, fill) {
      var se = h('select', { onchange: function () { state[key] = se.value; redraw(); } });
      fill(se); se.value = state[key];
      return h('label', { class: 'field' }, h('span', { text: label }), slot(se));
    }
    var opt = function (v, t) { return h('option', { value: v, text: t }); };
    var country = h('select', { onchange: function () { autoPicked = false; selectCountry(country.value); } }, opt('', L('Pilih negara…', 'Pick a country…')),
      countries.slice().sort(function (a, b) { return cName(a).localeCompare(cName(b), LANG); }).map(function (c) { return opt(c.iso3, cName(c)); }));
    country.value = state.iso;
    var seg = h('div', { class: 'seg', role: 'radiogroup', 'aria-label': L('Yang paling penting', 'What matters most') });
    [['bal', L('Seimbang', 'Balanced')], ['pay', L('Gaji', 'Pay')], ['out', L('Prospek 2029', '2029 outlook')], ['ai', L('Tahan AI', 'AI resilience')]].forEach(function (m) {
      seg.appendChild(h('button', { type: 'button', role: 'radio', 'data-p': m[0], text: m[1], onclick: function () { state.pri = m[0]; redraw(); } }));
    });
    // Penggeser: pilihan di atas mengisi bobot awal, lalu pengunjung bebas mengubahnya.
    var mix = h('div', { class: 'mix', role: 'group', 'aria-label': L('Bobot tiap faktor', 'Weight of each factor') }, [L('Minat', 'Interests'), L('Gaji', 'Pay'), L('Prospek 2029', '2029 outlook'), L('Tahan AI', 'AI resilience')].map(function (name, i) {
      var pct = h('span', { class: 'mix-v' });
      return h('label', null, h('span', { text: name }), pct, h('input', { type: 'range', min: 0, max: 100, step: 5, oninput: function () {
        state.pri = $$('input', mix).map(function (x) { return x.value; }).join('-');
        cancelAnimationFrame(mix.raf); mix.raf = requestAnimationFrame(redraw);
      } }));
    }));
    function paintMix() {
      var w = WSM.weights(state.pri), sum = w.reduce(function (a, b) { return a + b; }, 0);
      $$('button', seg).forEach(function (b) { b.setAttribute('aria-checked', String(b.dataset.p === state.pri)); });
      $$('label', mix).forEach(function (l, i) {
        var x = $('input', l), share = NF0.format(w[i] / sum * 100) + '%';
        if (document.activeElement !== x) x.value = w[i];
        $('.mix-v', l).textContent = share; x.setAttribute('aria-valuetext', share); x.style.setProperty('--at', x.value + '%');
      });
    }
    root.appendChild(card(L('Cari karier', 'Find a career'), L('Pilih minat, jurusan, dan negara. Hasilnya diurutkan dari kecocokan minat, gaji, prospek 2029, dan paparan AI.', 'Choose your interests, major and country. Results are ranked by interest match, pay, the 2029 outlook and AI exposure.'),
      h('div', { class: 'stack-s' }, h('h4', { class: 'mini-h', text: L('Apa yang kamu suka lakukan?', 'What do you like doing?') }), picks, hint,
        h('div', { class: 'toolbar career-form' },
          select(L('Jurusan', 'Major'), 'jur', function (se) {
            se.appendChild(opt('', L('Belum tahu atau semua jurusan', 'Not sure, or any major')));
            MG.forEach(function (g) {
              se.appendChild(h('optgroup', { label: g[1] }, D.majors.filter(function (m) { return m.group === g[0]; }).map(function (m) { return opt(m.id, majorName(m)); })));
            });
          }),
          h('label', { class: 'field' }, h('span', { text: L('Negara tempat bekerja', 'Country to work in') }), slot(country)),
          select(L('Pendidikan paling tinggi', 'Highest education'), 'pend', function (se) {
            [['', L('Tidak dibatasi', 'No limit')], ['H', L('SMA atau SMK', 'High school')], ['A', L('D3 atau pelatihan', 'Associate degree or training')], ['B', L('S1 atau D4', 'Bachelor\'s degree')], ['M', L('S2', 'Master\'s degree')]].forEach(function (x) { se.appendChild(opt(x[0], x[1])); });
          }),
          h('div', { class: 'field wide' }, h('span', { text: L('Yang paling penting', 'What matters most') }), seg,
            h('details', { class: 'how mix-wrap', open: state.pri.indexOf('-') >= 0 },
              h('summary', { text: L('Atur bobot prioritas secara manual', 'Customize factor weights') }),
              mix)))), [careerSwitch()]));
    root.appendChild(said); root.appendChild(out);

    /** Batas 70% dan 40% pilihan redaksi, kira-kira kuartil atas dan bawah dari 10 besar. */
    function stability(x) {
      return x >= 0.7 ? ['ok', L('Stabil', 'Stable')] : x >= 0.4 ? ['', L('Cukup stabil', 'Fairly stable')] : ['old', L('Bergantung bobot', 'Depends on weights')];
    }
    function row(r, i, c, used, within, before) {
      var moved = before && before.indexOf(r.o.id) >= 0 ? before.indexOf(r.o.id) - i : null;
      var o = r.o, e = estUSD(c, o), f = c && WSM.outlook(c, o);
      var facts = [[L('Minat', 'Interests'), 0, null], [L('Gaji', 'Pay'), 1, e && money(conv(e.v, c), { compact: true })], [L('Prospek 2029', '2029 outlook'), 2, f && signed(f.growth)], [L('Tahan AI', 'AI resilience'), 3, L('paparan ', 'exposure ') + pp(pc(o))]];
      var paths = D.majors.filter(function (m) { return m.jobs.indexOf(o.id) >= 0; });
      return h('li', { class: 'career', 'data-id': o.id },
        h('div', { class: 'career-main' },
          h('span', { class: 'career-n', 'aria-hidden': 'true', text: i + 1 }),
          h('div', null,
            h('button', { type: 'button', class: 'career-name', text: jobName(o), onclick: function () { selectJob(o.id); } }),
            h('p', { class: 'small muted', text: secName(o.sector) + (o.ep && o.ep.edu ? ' · ' + eduName(o.ep.edu) : '') }),
            moved == null || !moved ? null : h('p', { class: 'small muted', text: (moved > 0 ? '▲ ' + L('naik ', 'up ') : '▼ ' + L('turun ', 'down ')) + Math.abs(moved) + L(' dari urutan Seimbang', ' from the Balanced order') }),
            r.stable == null ? null : h('p', { class: 'small stable' }, h('span', { class: 'badge ' + stability(r.stable)[0], text: stability(r.stable)[1] }), ' ',
              L('masuk ' + within + ' besar di ' + NF0.format(r.stable * 100) + '% susunan bobot', 'in the top ' + within + ' under ' + NF0.format(r.stable * 100) + '% of weightings')),
            r.inMajor && state.jur || !paths.length ? null : h('p', { class: 'small', text: L('Jurusan terkait: ', 'Related majors: ') + paths.slice(0, 3).map(majorName).join(', ') + (paths.length > 3 ? L(', dan lainnya', ' and others') : '') + '.' }),
            r.alike && r.alike.length ? h('p', { class: 'small', text: L('Serupa: ', 'Similar: ') + r.alike.slice(0, 3).map(jobName).join(', ') + '.' }) : null,
            compareBtn(o))),
        h('dl', { class: 'career-f' }, facts.map(function (x) {
          if (!used[x[1]]) return null;
          var v = r.f[x[1]];
          return h('div', null, h('dt', { text: x[0] }), h('dd', null, h('span', { class: 'cf-bar', 'aria-hidden': 'true' }, h('i', { style: { width: (v == null ? 0 : v * 100) + '%' } })),
            h('span', { class: 'cf-v', text: v == null ? L('tanpa data', 'no data') : NF0.format(v * 100) }), x[2] && v != null ? h('span', { class: 'cf-s', text: x[2] }) : null));
        })));
    }
    function section(title, sub, list, c, used, n, tries, before) {
      var ol = h('ol', { class: 'careers' }), more = null, all = false;
      function fill() {
        ol.textContent = '';
        list.slice(0, all ? 40 : n).forEach(function (r, i) { ol.appendChild(row(r, i, c, used, list.within, before)); });
        if (more) more.textContent = all ? L('Tampilkan lebih sedikit', 'Show fewer') : L('Tampilkan lebih banyak', 'Show more');
      }
      if (list.length > n) more = h('button', { type: 'button', class: 'linkish', onclick: function () { all = !all; fill(); } });
      fill();
      return card(title, sub, h('div', null, ol, more), null, list.length && list[0].stable != null ? L('Kestabilan dihitung dengan mengurutkan ulang daftar ini memakai ' + NF0.format(tries) + ' susunan bobot, dari yang hanya melihat satu faktor sampai yang membagi rata.', 'Stability comes from re-ranking this list under ' + NF0.format(tries) + ' weightings, from ones that look at a single factor to ones that split evenly.') : null);
    }
    function drawResults() {
      out.textContent = '';
      var c = byIso.get(state.iso);
      if (!c || (!state.minat && !state.jur)) {
        out.appendChild(h('p', { class: 'empty', text: !c ? L('Pilih negara untuk melihat rekomendasi.', 'Pick a country to see recommendations.') : L('Pilih minimal satu minat atau satu jurusan untuk melihat rekomendasi.', 'Pick at least one interest or a major to see recommendations.') }));
        return;
      }
      var ask = { interests: state.minat, major: state.jur, edu: state.pend, priority: state.pri }, R = WSM.recommend(D, c, ask);
      var ids = function (list) { return list.map(function (r) { return r.o.id; }); };
      var B = String(WSM.weights(state.pri)) === String(WSM.PRIORITY.bal) ? null : WSM.recommend(D, c, Object.assign({}, ask, { priority: 'bal' }));
      var miss = [];
      if (!R.used[0]) miss.push(L('Minat belum dipilih, jadi urutan memakai gaji, prospek, dan paparan AI saja.', 'No interest is selected, so the ranking uses pay, outlook and AI exposure only.'));
      if (!R.used[1]) miss.push(WSM.payGapText(c, LANG) + L(' Gaji tidak ikut dihitung.', ' Pay is left out of the ranking.'));
      if (!c.employment) miss.push(L('Prospek 2029 memakai acuan kawasan karena negara ini tidak punya riwayat survei yang cukup.', 'The 2029 outlook uses a regional reference because this country has no usable survey history.'));
      if (miss.length) out.appendChild(h('p', { class: 'note', text: miss.join(' ') }));
      var scale = L('Angka 0 sampai 100 adalah peringkat di antara 322 pekerjaan: 90 berarti lebih baik daripada 90% lainnya. Prospek berlaku untuk kelompok pekerjaannya.', 'Scores from 0 to 100 are ranks among 322 occupations: 90 means better than 90% of them. The outlook describes the job\'s wider group.');
      if (!R.main.length) out.appendChild(h('p', { class: 'empty', text: L('Tidak ada pekerjaan yang cocok dengan batas pendidikan ini. Pilih jenjang yang lebih tinggi.', 'No occupation fits this education limit. Try a higher level.') }));
      else out.appendChild(section((R.major ? majorName(R.major) + L(' di ', ' in ') : L('Cocok dengan minatmu di ', 'Matches for you in ')) + cName(c),
        (R.major ? L('Pekerjaan yang isinya berhubungan dengan jurusan ini. ', 'Occupations whose content relates to this major. ') : '') + scale, R.main, c, R.used, 10, R.tries, B && ids(B.main)));
      if (R.other.length) out.appendChild(section(L('Di luar jurusanmu', 'Outside your major'), R.other.near ? L('Cocok dengan minatmu dan berasal dari jurusan yang berdekatan. Sebagian butuh kursus, sertifikat, atau kuliah tambahan.', 'These fit your interests and come from neighbouring majors. Some call for a course, a certificate or further study.') : L('Cocok dengan minatmu dan umumnya tidak menuntut gelar. Sebagian butuh pelatihan atau sertifikat.', 'These fit your interests and usually need no degree. Some call for training or a certificate.'), R.other, c, R.used, 5, R.tries, B && ids(B.other)));
      out.appendChild(h('p', { class: 'note', text: L('Ini titik awal untuk mencari tahu, bukan tes kepribadian atau peluang diterima kerja. Profil minat, padanan jurusan, dan pendidikan berasal dari data Amerika Serikat. Profesi seperti dokter, guru, dan pengacara butuh izin atau sertifikat sesuai aturan negara tujuan.', 'This is a starting point for exploring, not a personality test or a chance of being hired. Interest profiles, major links and education levels come from United States data. Professions such as doctor, teacher and lawyer need a local licence or certificate.') }, ' ',
        h('button', { type: 'button', class: 'linkish', onclick: function () { go('metodologi'); } }, L('Cara peringkat dihitung', 'How the ranking works'))));
    }
    /** Jalankan `change`, lalu geser tiap baris dari posisi lamanya supaya perubahan peringkat terlihat. */
    function slide(change) {
      var was = {}, still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      $$('.career', out).forEach(function (x) { was[x.dataset.id] = x.getBoundingClientRect().top; });
      change();
      if (!still) $$('.career', out).forEach(function (x) {
        var d = was[x.dataset.id] - x.getBoundingClientRect().top;
        if (d && x.animate) x.animate([{ transform: 'translateY(' + d + 'px)' }, { transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2,.7,.2,1)' });
        else if (isNaN(d) && x.animate) x.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 380 });
      });
      clearTimeout(sayLater); sayLater = setTimeout(function () {
        var a = $$('.career-name', out).slice(0, 3).map(function (x) { return x.textContent; });
        said.textContent = a.length ? L('Tiga teratas: ', 'Top three: ') + a.join(', ') + '.' : '';
      }, 600);
    }
    paint(); paintMix(); drawResults();
    return root;
  }

  // ------------------------------------------------------------------ VIEW: Metodologi & Sumber
  var METHOD_OPEN = { metode: true };
  function viewMetodologi() {
    var root = h('article', { class: 'card prose method' });
    // tiap bagian bisa dibuka-tutup; status buka diingat selama sesi (juga saat ganti bahasa)
    var sec = function (id, title) {
      var body = h('div', { class: 'msec-body' });
      var el = h('details', { class: 'msec', id: 'm-' + id, open: !!METHOD_OPEN[id] },
        h('summary', null, h('h2', { id: 'mh-' + id, text: title }), h('span', { class: 'msec-chev', 'aria-hidden': 'true' }, icon('chev'))), body);
      el.addEventListener('toggle', function () { METHOD_OPEN[id] = el.open; });
      root.appendChild(el); return body;
    };
    var toc = h('nav', { class: 'toc', 'aria-label': L('Isi halaman', 'On this page') });
    var TOC = [['metode', L('Metode', 'Method')], ['model', L('Kinerja model', 'Model performance')], ['batasan', L('Keterbatasan', 'Limitations')], ['sumber', L('Sumber data', 'Data sources')], ['rujukan', L('Daftar rujukan', 'References')], ['glosarium', L('Glosarium', 'Glossary')], ['unduh', L('Unduh data & lisensi', 'Downloads & licence')]];
    toc.appendChild(h('ul', null, TOC.map(function (t) { return h('li', null, h('a', { href: '#m-' + t[0], onclick: function (e) { e.preventDefault(); var el = document.getElementById('m-' + t[0]); if (el) { el.open = true; METHOD_OPEN[t[0]] = true; } if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); } }, t[1])); })));
    var allBtn = h('button', { type: 'button', class: 'btn small msec-all' });
    var setAllLabel = function () { var anyClosed = $$('.msec', root).some(function (d) { return !d.open; }); allBtn.textContent = anyClosed ? L('Buka semua', 'Expand all') : L('Tutup semua', 'Collapse all'); };
    allBtn.addEventListener('click', function () { var open = $$('.msec', root).some(function (d) { return !d.open; }); $$('.msec', root).forEach(function (d) { d.open = open; METHOD_OPEN[d.id.slice(2)] = open; }); setAllLabel(); });
    toc.appendChild(allBtn);
    root.appendChild(toc);
    root.addEventListener('toggle', setAllLabel, true);
    setTimeout(setAllLabel, 0);

    var m = sec('metode', L('Metode', 'Method'));
    m.appendChild(h('p',{text:L('Data diolah dengan Python. Model dilatih terpisah dengan scikit-learn. Hasil dan data uji bisa diunduh di bawah.', 'Python prepares the data. Models are fitted separately with scikit-learn. Outputs and validation data are available below.')}));
    var cover = function (k) {
      return countries.filter(function (c) { return k === 'g' ? c.g : k === 'local' ? c.employment : k === 'minimum' ? !c.g && c.mw : !c.g && !c.mw; }).length;
    };
    var steps = [
      [L('Data gaji resmi.', 'Official pay data.'), L(' ILOSTAT memberi rata-rata gaji bulanan karyawan untuk 9 kelompok jabatan ISCO-08, per sektor ISIC, per jenis kelamin, dan upah minimum, dalam mata uang lokal, US$, dan PPP$.', ' ILOSTAT provides average monthly pay of employees for the 9 ISCO-08 groups, by ISIC sector and sex, and minimum wages, in local currency, US$ and PPP$.')],
      [L('Estimasi per pekerjaan.', 'Occupation estimates.'), L(' Gaji = rata-rata kelompok ISCO di negara itu × posisi pekerjaan di dalam kelompoknya (rata-rata geometrik rasio di AS dari BLS dan di Inggris dari ONS) × premi sektor yang diredam (pangkat ' + NF1.format(SE) + ', dibatasi ' + NF2.format(SC[0]) + ' sampai ' + NF2.format(SC[1]) + '). Jika tersedia, BLS dan ONS dipakai langsung. Lima rata-rata Inggris memakai imputasi.', ' Pay = the country\'s ISCO group average × the job\'s position within its group (geometric mean of the US ratio from BLS and the UK ratio from ONS) × a damped sector premium (power ' + NF1.format(SE) + ', capped ' + NF2.format(SC[0]) + ' to ' + NF2.format(SC[1]) + '). BLS and ONS figures take priority when available. Five UK means are imputed.')],
      [L('Penyesuaian tahun.', 'Year update.'), L(' Bila rincian jabatan lebih lama dari rata-rata nasional terbaru, nilai disesuaikan ke tahun terbaru hanya jika pertumbuhan tahunannya antara -20% dan +30%. Ridge mengisi kelompok yang hilang dengan rasio berdasarkan wilayah dan upah nasional.', ' When the occupation breakdown is older than the latest national average, values are scaled to the latest year only if annual growth is between -20% and +30%. Ridge fills missing groups from region and national pay.')],
      [L('Daya beli gaji.', 'Purchasing power of pay.'), L(' Gaji rata-rata tiap tahun dibagi indeks harga konsumen, lalu dinyatakan dalam harga tahun terakhir. Hanya satu survei dipakai untuk tiap negara, dengan sedikitnya lima tahun data dan jeda paling lama dua tahun. Deret diputus bila daya beli berubah lebih dari 25% dalam setahun saat inflasi di bawah 20%, karena lompatan seperti itu biasanya berasal dari perubahan survei. Batas ini pilihan redaksi. ', ' Average pay in each year is divided by the consumer price index and stated in the prices of the last year. Each country uses a single survey with at least five years of data and gaps of two years at most. A series is split where purchasing power changes by more than 25% in a year while inflation is below 20%, because such a jump usually comes from a change in the survey. These cutoffs are an editorial choice. ') + countries.filter(function (c) { return c.payHist; }).length + L(' negara memenuhi syarat.', ' countries qualify.')],
      [L('Agregasi wilayah.', 'Area aggregation.'), L(' Angka benua dan dunia adalah median antarnegara dengan data tahun ' + AGG_MIN_YEAR + ' ke atas.', ' Continent and world figures are medians across countries with data from ' + AGG_MIN_YEAR + ' onward.')],
      [L('Risiko otomatisasi.', 'Automation risk.'), L(' Setiap pekerjaan dipadankan ke daftar 702 pekerjaan Frey & Osborne (2017); kode SOC 2018 yang berubah dipadankan manual dan nilainya dirata-ratakan bila memakai beberapa kode. Peluang > 0,70 = risiko tinggi, sesuai ambang makalah aslinya. Bukti terkini yang dicatat: proyeksi BLS 2025–35 turun, tag WEF 2025 menurun, dan AI exposure tinggi (beta LLM ≥ 0,50 atau kategori BLS tinggi).', ' Each occupation is matched to Frey & Osborne\'s (2017) list of 702 occupations; changed SOC 2018 codes are matched by hand and averaged when several codes apply. A probability > 0.70 = high risk, the threshold of the original paper. Recent signals recorded: a falling BLS 2025–35 projection, a WEF 2025 declining tag, and high AI exposure (LLM beta ≥ 0.50 or a high BLS category).')],
      [L('Ketahanan AI.', 'AI resilience.'), L(' AI-resilient bila lolos empat uji: peluang < 0,30, LLM exposure (Eloundou dkk. 2024, penilai manusia) < 0,30, kategori AI BLS rendah atau sedang, dan proyeksi lapangan kerja AS tidak turun.', ' AI-resilient when four tests pass: probability < 0.30, LLM exposure (Eloundou et al. 2024, human raters) < 0.30, BLS AI category low or moderate, and no projected US job decline.')],
      [L('Uji klaim dan sentimen publik.', 'Claim check and public sentiment.'), L(' Per sektor dihitung tiga sinyal dari median pekerjaannya: generative AI (LLM exposure), otomatisasi (peluang Frey & Osborne), dan permintaan (proyeksi BLS dan tag WEF). Sentimen publik diambil dari survei Pew 2025 dan Ipsos 2026, serta 25 judul media Indonesia yang dikodekan manual dan dicek dengan aturan kata kunci.', ' For each sector three signals are computed from its occupations\' medians: generative AI (LLM exposure), automation (Frey & Osborne probability) and demand (BLS projection and WEF tags). Public sentiment comes from the Pew 2025 and Ipsos 2026 surveys and 25 Indonesian media headlines coded by hand and checked with keyword rules.')],
      [L('Paparan tugas.', 'Task exposure.'),L(' ILO–NASK memberi skor rata-rata tugas per kode ISCO-08 empat digit. Angka dikalikan 100. Profesi berkode sama memiliki skor yang sama.', ' ILO–NASK supplies a mean task score per four-digit ISCO-08 code. We multiply by 100. Jobs sharing a code share a score.')],
      [L('Proyeksi 2029.', '2029 outlook.'),L(' Riwayat ILOSTAT 2009–2025 dipisah menurut negara dan sumber. Ridge memperkirakan perubahan jumlah pekerja dan logistic regression memperkirakan peluang turunnya. Keduanya dirata-ratakan menjadi satu sebaran, sehingga perubahan dan peluang selalu searah. Pangsa dihitung dengan cara yang sama. Kelompok dua digit didahulukan, lalu satu digit. Upah riil memakai CPI.', ' ILOSTAT series from 2009–2025 are separated by country and source. Ridge estimates the change in employment and logistic regression the chance of a decline. The two are averaged into one distribution, so the change and the chance always point the same way. Shares follow the same steps. Two-digit groups take priority over one-digit groups. CPI deflates wages.')],
      [L('Cari Karier.', 'Find a Career.'), L(' Pilihan minat diberi bobot 3, 2, dan 1 menurut urutannya, lalu dikorelasikan dengan profil minat RIASEC tiap pekerjaan di O*NET 30.2. Jurusan dihubungkan ke pekerjaan lewat padanan CIP 2020 ke SOC 2018 dari NCES dan BLS. Minat, gaji di negara pilihan, peluang jumlah pekerja turun, dan paparan GenAI masing-masing diubah menjadi peringkat 0 sampai 100 di antara seluruh pekerjaan, kemudian dirata-ratakan dengan bobot ' + weightText() + '. Bobot ini pilihan redaksi, bukan hasil model, dan bisa diubah sendiri dengan penggeser. Kestabilan menunjukkan seberapa besar pengaruh pilihan itu: daftar diurutkan ulang dengan semua susunan bobot kelipatan 5% (1.771 susunan untuk empat faktor), lalu dihitung seberapa sering tiap pekerjaan masuk 3 besar, atau 10 besar bila pilihannya lebih dari 20.', ' The chosen interests get weights of 3, 2 and 1 in order and are correlated with each job\'s RIASEC interest profile in O*NET 30.2. Majors are linked to jobs through the CIP 2020 to SOC 2018 crosswalk from NCES and BLS. Interest match, pay in the chosen country, the chance of fewer workers and GenAI exposure each become a rank from 0 to 100 among all jobs, then are averaged with weights of ' + weightText() + '. These weights are an editorial choice, not a model result, and visitors can set their own with the sliders. Stability shows how much that choice matters: the list is re-ranked under every weighting in steps of 5% (1,771 of them for four factors), counting how often each job lands in the top 3, or the top 10 when there are more than 20 jobs.')],
      [L('Perbandingan negara.', 'Country comparison.'), L(' Perkiraan gaji satu pekerjaan diubah ke PPP$ dengan faktor daya beli ILOSTAT, lalu negara diurutkan. Gaji dengan data sebelum 2018 tidak ikut peringkat. Gaji setara = gaji asal dalam PPP$ dikembalikan ke mata uang tujuan.', ' The pay estimate for one job is converted to PPP$ with ILOSTAT purchasing power factors, then countries are ranked. Pay from before 2018 is not ranked. Matching pay = your pay in PPP$ converted back to the destination currency.')],
      [L('Pindah karier.', 'Moving to another job.'), L(' Pekerjaan dianggap mirip bila berbagi minimal satu dari tiga atau empat keterampilan utama di katalog dan profil minat O*NET-nya berkorelasi 0,8 ke atas. Selisih gaji baru dihitung mulai 10%, karena galat perkiraan gaji per profesi kira-kira sebesar itu. Batas ini pilihan redaksi.', ' Jobs count as similar when they share at least one of the three or four main skills in the catalogue and their O*NET interest profiles correlate at 0.8 or more. A pay difference counts from 10%, because the occupation estimates carry an error of that size. These cutoffs are an editorial choice.')],
      [L('Cakupan negara.', 'Country coverage.'),L(' Katalog memuat semua 193 anggota PBB dan delapan wilayah lain: '+cover('g')+' punya data gaji, '+cover('minimum')+' hanya upah minimum, dan '+cover('none')+' tanpa keduanya. '+cover('local')+' negara punya riwayat sendiri untuk proyeksi 2029. Sisanya memakai acuan kawasan yang dihitung dari kawasan, pendapatan, pengangguran, dan kelompok pekerjaan. Gaji yang tidak masuk akal terhadap PDB per kapita dikeluarkan.', ' The catalogue lists all 193 UN members and eight other areas: '+cover('g')+' have pay data, '+cover('minimum')+' only a minimum wage and '+cover('none')+' neither. '+cover('local')+' countries have their own history for the 2029 outlook. The others use a regional reference built from region, income, unemployment and occupation group. Pay that is implausible next to GDP per capita is left out.')]
    ];
    m.appendChild(h('ol', { class: 'steps' }, steps.map(function (st) { return h('li', null, h('strong', { text: st[0] }), st[1]); })));

    var md = sec('model', L('Kinerja model ramalan', 'Forecast model performance'));
    diagnostics(md);


    var b = sec('batasan', L('Keterbatasan', 'Limitations'));
    b.appendChild(h('ul', null, D.limitations.map(function (x) { return h('li', { text: LANG === 'en' ? x.en : x.id }); })));

    var sr = sec('sumber', L('Sumber data', 'Data sources'));
    var GROUPS_SRC = [['pay', L('Gaji dan upah', 'Pay and wages')], ['ai', L('AI dan masa depan pekerjaan', 'AI and the future of work')], ['career', L('Minat dan jurusan', 'Interests and majors')], ['public', L('Persepsi publik', 'Public perception')], ['map', L('Peta dan nama negara', 'Map and country names')]];
    var t = h('table', { class: 'data' });
    t.appendChild(h('thead', null, h('tr', null, h('th', { scope: 'col', text: L('Sumber', 'Source') }), h('th', { scope: 'col', text: L('Dipakai untuk', 'Used for') }), h('th', { scope: 'col', text: L('Lisensi', 'Licence') }))));
    var tb = h('tbody');
    GROUPS_SRC.forEach(function (g) {
      tb.appendChild(h('tr', { class: 'grp-row' }, h('td', { colspan: 3, text: g[1] })));
      D.sources.filter(function (x) { return x.group === g[0]; }).forEach(function (x) {
        var nm = LANG === 'en' ? x.nameEn : x.name;
        tb.appendChild(h('tr', null, h('td', null, /^https?:/.test(x.url) ? h('a', { href: x.url, target: '_blank', rel: 'noopener', text: nm }) : h('a', { href: x.url, text: nm }), h('div', { class: 'job-en', text: LANG === 'en' ? x.orgEn : x.org })), h('td', { text: LANG === 'en' ? x.useEn : x.use }), h('td', { class: 'small', text: LANG === 'en' ? x.licenseEn : x.license })));
      });
    });
    t.appendChild(tb);
    sr.appendChild(h('div', { class: 'table-wrap' }, t));

    var r = sec('rujukan', L('Daftar rujukan', 'References'));
    r.appendChild(h('p', { text: L('Artikel jurnal berindeks internasional yang menjadi dasar analisis, beserta alasan pemakaiannya:', 'Internationally indexed journal articles behind the analysis, and why each is used:') }));
    r.appendChild(h('ol', { class: 'refs' }, D.references.map(function (x) {
      return h('li', null, h('span', { text: x.cite + ' ' }), h('a', { href: 'https://doi.org/' + x.doi, target: '_blank', rel: 'noopener', text: 'https://doi.org/' + x.doi }), h('div', { class: 'ref-why', text: LANG === 'en' ? x.whyEn : x.why }));
    })));

    var gl = sec('glosarium', L('Glosarium', 'Glossary'));
    gl.appendChild(h('dl', { class: 'glossary' }, D.glossary.map(function (x) { return h('div', null, h('dt', { text: LANG === 'en' ? x.en : x.id }), h('dd', { text: LANG === 'en' ? x.defEn : x.defId })); })));

    var u = sec('unduh', L('Unduh data & lisensi', 'Downloads & licence'));
    var files = [
      ['occupation_evidence.csv',L('Paparan tugas dan riwayat AS','Task exposure and US history')],
      ['outlook_2029.csv',L('Proyeksi kelompok 2029','2029 group outlook')],
      ['country_exposure.csv',L('Paparan tertimbang','Weighted exposure')],
      ['monthly_pay_usd.csv',L('Gaji dan sumber rentang','Pay and range sources')],
      ['pay_history.csv',L('Gaji per tahun dan daya belinya','Pay by year and its purchasing power')],
      ['data_quality.csv',L('Tahun, klasifikasi dan imputasi','Years, classifications and imputation')],
      ['countries.csv',L('Negara','Countries')],['occupations.csv',L('Profesi','Occupations')],
      ['country_sectors.csv',L('Upah per sektor','Sector pay')],['automation_risk.csv',L('Otomatisasi','Automation')],
      ['sector_evidence.csv',L('Bukti sektor','Sector evidence')],['media_claims.csv',L('Klaim media','Media claims')],
      ['imputation_errors.csv',L('Galat imputasi per kelompok','Group imputation errors')],
      ['rolling_validation.csv',L('Periode latih dan uji','Training and test periods')],
      ['calibration.csv',L('Kalibrasi','Calibration')],['validation.json',L('Evaluasi','Evaluation')],
      ['sources.json',L('Sumber','Sources')],['dataset.json',L('Kumpulan data lengkap','Complete dataset')]
    ];
    u.appendChild(h('ul', null, files.map(function (f) { return h('li', null, h('a', { href: '../data/export/' + f[0], download:f[0], text: f[0] }), ': ' + f[1]); })));
    u.appendChild(h('details',{class:'how'},h('summary',{text:L('Panel historis dan sumber mentah','Historical panels and source extracts')}),
      h('ul',null,['employment_panel.csv','major_employment_panel.csv','monthly_pay_panel.csv','macro.csv','eurostat_monthly_2022.csv','minimum_wage_notes.csv','evidence_sources.json'].map(function(file){
        return h('li',null,h('a',{href:'../data/raw/'+file,download:file,text:file}));
      }))));
    u.appendChild(h('p',null,h('a',{href:'../docs/data-credits.md',text:L('Atribusi dan lisensi data','Data credits and licences')}),' · ',h('a',{href:'../data/raw/genai_tasks.csv',text:'genai_tasks.csv'}),' · ',h('a',{href:'../data/raw/canada_ai.csv',text:'canada_ai.csv'})));
    u.appendChild(h('p', { text: L('Kode berlisensi MIT. Data mengikuti lisensi sumbernya (ILOSTAT CC BY 4.0, BLS domain publik, ONS Open Government Licence v3.0, data Eloundou dkk. MIT). Saat mengutip angka estimasi, tulis "World Salary Map, estimasi model berbasis ILOSTAT, BLS OEWS, ONS ASHE, Frey & Osborne (2017), dan Eloundou dkk. (2024)". Dataset dibangun ' + D.meta.built + '.',
      'Code is MIT licensed. Data keep their source licences (ILOSTAT CC BY 4.0, BLS public domain, ONS Open Government Licence v3.0, Eloundou et al. data MIT). When citing an estimate, write "World Salary Map, model estimate based on ILOSTAT, BLS OEWS, ONS ASHE, Frey & Osborne (2017) and Eloundou et al. (2024)". Dataset built ' + D.meta.built + '.') }));
    return h('div', { class: 'stack' }, root);
  }

  // ------------------------------------------------------------------ DRAWER
  var drawer = $('#drawer'), dbody = $('#drawer-body'), backdrop = $('#drawer-backdrop'), lastFocus = null;
  function closeDrawer() {
    drawer.hidden = true; backdrop.hidden = true; state.job = state.vsJob = ''; writeHash();
    document.body.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  backdrop.addEventListener('click', closeDrawer);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !drawer.hidden) closeDrawer(); });
  function rangeStrip(p10, p25, p50, p75, p90, mean, fmt) {
    var W = 600, Hh = 64, pad = 8;
    var lo = p10 || p25, hi = p90 || p75;
    var x = d3.scaleLinear().domain([lo * 0.9, hi * 1.05]).range([pad, W - pad]);
    var sv = s('svg', { viewBox: '0 0 ' + W + ' ' + Hh, preserveAspectRatio: 'none', role: 'img', 'aria-label': 'P10 ' + fmt(p10) + ', median ' + fmt(p50) + ', P90 ' + fmt(p90) });
    sv.appendChild(s('rect', { class: 'rs-track', x: pad, y: 20, width: W - 2 * pad, height: 10, rx: 5 }));
    if (p10 && p90) sv.appendChild(s('rect', { class: 'rs-outer', x: x(p10), y: 20, width: Math.max(2, x(p90) - x(p10)), height: 10, rx: 5 }));
    if (p25 && p75) sv.appendChild(s('rect', { class: 'rs-inner', x: x(p25), y: 20, width: Math.max(2, x(p75) - x(p25)), height: 10, rx: 5 }));
    if (p50) sv.appendChild(s('line', { class: 'rs-tick', x1: x(p50), x2: x(p50), y1: 14, y2: 36 }));
    if (mean) sv.appendChild(s('circle', { class: 'rs-mean', cx: x(mean), cy: 25, r: 5 }));
    [[p10, 'P10'], [p50, 'Median'], [p90, 'P90']].forEach(function (t, i) {
      if (!t[0]) return;
      sv.appendChild(s('text', { x: x(t[0]), y: 54, 'text-anchor': i === 0 ? 'start' : i === 2 ? 'end' : 'middle', text: t[1] + ' ' + fmt(t[0]) }));
    });
    return h('div', { class: 'range-strip' }, sv);
  }
  function evList(title, items) {
    return h('div', { class: 'ev' }, h('h4', { text: title }), h('ul', null, items.map(function (it) { return h('li', { class: it[0] ? 'yes' : 'no' }, icon(it[0] ? 'check' : 'cross'), h('span', { text: it[1] })); })));
  }
  function openDrawer() {
    needHistory();
    var o = byId.get(state.job);
    if (!o) return;
    if (drawer.hidden) lastFocus = document.activeElement;
    dbody.textContent = '';
    var v = jobValues().get(o.id);
    var closeBtn = h('button', { class: 'btn ghost icon-only', type: 'button', 'aria-label': L('Tutup rincian', 'Close details') }, icon('close'));
    closeBtn.addEventListener('click', closeDrawer);
    dbody.appendChild(h('div', { class: 'd-head' }, h('div', null, h('h2', { id: 'drawer-title', text: jobName(o) }), h('div', { class: 'd-en', text: jobAlt(o) })), h('div', { class: 'card-tools' }, v && state.iso ? shareBtn(function () { return WSM.jobCard(D, LANG, byIso.get(state.iso), o); }) : null, closeBtn)));
    dbody.appendChild(h('div', { class: 'd-meta' }, h('span', { class: 'chip', text: secName(o.sector) }), h('span', { class: 'chip', text: 'ISCO-08 ' + o.isco + ' · ' + grp(o.g) }), h('span', { class: 'chip', text: L('Tingkat keterampilan ILO ', 'ILO skill level ') + D.skillLevel[o.g] }), h('span', { class: 'chip', text: 'SOC ' + o.soc + (o.uk ? ' · SOC2020 ' + o.uk.soc : '') })));
    dbody.appendChild(h('p', { class: 'd-desc', text: jobDesc(o) }));

    var sec1 = h('section', null, h('h3', { text: L('Gaji di ', 'Pay in ') + regionName() }));
    if (v) {
      sec1.appendChild(h('div', { class: 'd-big', text: money(v.v) }));
      sec1.appendChild(h('p', { class: 'd-sub' }, h('span', { text: curLabel() + ' ' + perLabel() + L('. Separuh pekerja di tengah: ', '. Middle half of workers: ') + money(v.lo, { compact: true }) + L(' sampai ', ' to ') + money(v.hi, { compact: true }) + L(' (P25 sampai P75).', ' (P25 to P75).') }), badgeFor(v.kind)));
      if (state.iso) {
        var c = byIso.get(state.iso);
        var source=estUSD(c,o);
        if (source.year < 2018 || c.baseYear < 2018 && !o.direct?.[c.iso3]) sec1.appendChild(yearBadge({year:c.baseYear}));
        sec1.appendChild(h('p',{class:'small muted',text:L('Tahun gaji ','Pay year ')+source.year+
          (source.year===2026 ? L(' · ONS sementara, penuh waktu, kurs 2025',' · provisional ONS, full time, 2025 FX') : '')+
          (source.kind==='ons_imputed' ? L(' · rata-rata diimputasi',' · imputed mean'):'')+
          (source.kind==='imputed_group' ? L(' · kelompok diimputasi',' · imputed group'):'')+
          (source.kind==='model'||source.kind==='imputed_group' ? ' · '+(c.cls || 'Ridge')+(c.year!==c.baseYear ? L(' · basis ',' · base ')+c.baseYear:''):'')+
          (source.bounds==='bls'||source.bounds==='ons' ? L(' · persentil sumber',' · source percentiles') : L(' · rentang memakai rasio pembanding',' · range uses proxy ratios'))}));
        if (v.kind === 'model' || v.kind === 'imputed_group') {
          var base = conv(c.g[o.g - 1], c), adj = sectorAdj(c, o);
          sec1.appendChild(h('details', { class: 'how' }, h('summary', { text: L('Cara angka ini dihitung', 'How this number is computed') }),
            h('p', { class: 'note' }, L('Rata-rata kelompok "', 'Average of the "'), grp(o.g), L('" di ', '" group in '), cName(c), ' ', money(base, { compact: true }), L(' × posisi pekerjaan ini di dalam kelompoknya ', ' × this job\'s position within its group ') + NF1.format(o.f * 100) + '%', L(' (acuan ', ' (based on ') + o.fBasis.replace('US', L('AS', 'US')) + ')', adj !== 1 ? L(' × penyesuaian sektor ', ' × sector adjustment ') + NF1.format(adj * 100) + '%' : '', ' = ', money(v.v, { compact: true }), L('. Data tahun ', '. Data year ') + c.year + '.')));
        }
      } else sec1.appendChild(h('p', { class: 'small muted', style: { marginTop: '8px' }, text: L('Median dari ' + v.n + ' negara dengan data tahun ' + AGG_MIN_YEAR + ' ke atas. Pilih satu negara di kotak filter untuk angka negara tertentu.', 'Median of ' + v.n + ' countries with data from ' + AGG_MIN_YEAR + ' onward. Pick one country in the filter box for its own figure.') }));
    } else sec1.appendChild(h('p', { class: 'muted', text: L('Tidak ada data untuk wilayah ini.', 'No data for this area.') }));
    dbody.appendChild(sec1);

    // AI & masa depan
    var cF = fcCountry();
    var sAI=h('section',null,h('h3',null,h('span',{class:'y29'},'2029'),' ',L('Risiko penggantian oleh AI','AI replacement risk')),aiEvidence(cF,o));
    var verdict;
    if (o.fo == null) verdict = L('Pekerjaan ini tidak punya padanan di daftar Frey & Osborne, sehingga nilai probability of computerisation-nya tidak tersedia.', 'This occupation has no match in the Frey & Osborne list, so no probability of computerisation is available.');
    else if (o.aiClass === 'high') verdict = L('Risiko teknis tinggi: probability of computerisation ' + pct100(o.fo) + '. Bukti terkini yang mendukung: ' + o.aiEvDown.reduce(function (a, b) { return a + b; }, 0) + ' dari 3.', 'High technical risk: probability of computerisation ' + pct100(o.fo) + '. Recent signals in support: ' + o.aiEvDown.reduce(function (a, b) { return a + b; }, 0) + ' of 3.');
    else if (o.aiClass === 'resilient') verdict = L('AI-resilient menurut empat indikator AS.', 'AI-resilient on four US indicators.');
    else verdict = L('Probability of computerisation ' + pct100(o.fo, o.fo < 0.1) + '; lolos ' + o.aiEvUp.reduce(function (a, b) { return a + b; }, 0) + ' dari 4 uji ketahanan.', 'Probability of computerisation ' + pct100(o.fo, o.fo < 0.1) + '; passes ' + o.aiEvUp.reduce(function (a, b) { return a + b; }, 0) + ' of 4 resilience tests.');
    sAI.appendChild(h('p', { class: 'd-verdict', style: { marginTop: '16px' } }, riskTag(o), h('span', { text: verdict })));
    if (o.fo != null) {
      sAI.appendChild(barChart([
        { label: L('Probability of computerisation', 'Probability of computerisation'), sub: 'Frey & Osborne 2017', value: o.fo, text: pct100(o.fo, o.fo < 0.1), est: true },
        { label: L('LLM exposure', 'LLM exposure'), sub: 'Eloundou et al. 2024', value: o.llm, text: pct100(o.llm), est: true }], { max: 1, compact: true }));
    }
    sAI.appendChild(h('div', { class: 'ev-grid' },
      evList(L('Tanda menurun', 'Signs of decline'), [[o.aiEvDown[0], L('Proyeksi AS 2025–35 turun', 'US 2025–35 projection falls')], [o.aiEvDown[1], L('WEF 2025: menurun', 'WEF 2025: declining')], [o.aiEvDown[2], L('AI exposure/LLM tinggi', 'High AI/LLM exposure')]]),
      evList(L('Tanda bertahan', 'Signs of resilience'), [[o.aiEvUp[0], L('Probability of computerisation < 30%', 'Probability < 30%')], [o.aiEvUp[1], L('LLM exposure < 30%', 'LLM exposure < 30%')], [o.aiEvUp[2], L('AI exposure BLS rendah/sedang', 'BLS AI exposure low/moderate')], [o.aiEvUp[3], L('Proyeksi AS tidak turun', 'US projection not falling')]])));
    sAI.appendChild(h('dl', { class: 'kv' },
      h('div', null, h('dt', { text: L('AI exposure (BLS)', 'AI exposure (BLS)') }), h('dd', null, o.ai ? aiDots(o.ai) : '–')),
      h('div', null, h('dt', { text: 'WEF Future of Jobs 2025' }), h('dd', { text: o.wef.length ? o.wef.map(wefName).join(', ') : L('Tidak disebut', 'Not mentioned') }))));
    if (o.foTitle) sAI.appendChild(h('p', { class: 'small muted', text: L('Padanan di Frey & Osborne: ', 'Frey & Osborne match: ') + o.foTitle + ' (' + o.foSoc.join(', ') + ').' }));
    dbody.appendChild(sAI);

    // perbandingan antarnegara
    var cur = state.cur === 'LCU' ? 'USD' : state.cur;
    var focus = state.iso ? byIso.get(state.iso).cont : state.cont;
    var pool = salC.filter(function (c) { return focus === 'ALL' || c.cont === focus; });
    var cvals = pool.map(function (c) { var e = estUSD(c, o); return e ? { c: c, v: conv(e.v, c, cur), kind: e.kind } : null; }).filter(function (x) { return x && x.v != null; }).sort(function (a, b) { return b.v - a.v; });
    var sec2 = h('section', null, h('h3', { text: L('Perbandingan antarnegara · ', 'Country comparison · ') + (focus === 'ALL' ? L('dunia', 'world') : contName(focus)) }));
    var showAll = false, host = h('div');
    function drawCmp() {
      var arr = cvals;
      if (!showAll && arr.length > 16) {
        var sel = arr.filter(function (x) { return x.c.iso3 === state.iso; });
        arr = arr.slice(0, 15);
        if (sel.length && arr.indexOf(sel[0]) < 0) arr = arr.concat(sel);
      }
      var rows = arr.map(function (x) { return { label: cName(x.c), sub: L('data ', 'data ') + (x.kind && x.kind.startsWith('ons') ? 2026 : x.c.year) + (x.kind === 'bls' ? L(' · resmi BLS', ' · official BLS') : x.kind === 'ons' ? L(' · resmi ONS', ' · official ONS') : ''), value: x.v, text: money(x.v, { code: cur, compact: true }), est: isEst(x.kind), hl: x.c.iso3 === state.iso, onClick: function () { selectCountry(x.c.iso3); } }; });
      host.textContent = '';
      host.appendChild(barChart(rows, { emph: !!state.iso, compact: true, max: cvals.length ? cvals[0].v : null }));
      if (cvals.length > 16) host.appendChild(h('button', { class: 'linkish', type: 'button', onclick: function () { showAll = !showAll; drawCmp(); } }, showAll ? L('Tampilkan 15 teratas', 'Show top 15') : L('Tampilkan semua ' + cvals.length + ' negara', 'Show all ' + cvals.length + ' countries')));
    }
    drawCmp();
    sec2.appendChild(host);
    sec2.appendChild(h('p', { class: 'small muted', text: (cur === 'PPP' ? 'PPP$' : 'US$') + ' ' + perLabel() + (state.cur === 'LCU' ? L(' (perbandingan memakai US$)', ' (comparison uses US$)') : '') + L('. Klik negara untuk memilihnya.', '. Click a country to select it.') }));
    sec2.appendChild(compareBtn(o));
    dbody.appendChild(sec2);
    dbody.appendChild(jobDuel(o));

    var sec3 = h('section', null, h('h3', { text: L('Data resmi rujukan', 'Official reference data') }));
    if (o.us) {
      var usd = function (x) { return money(x == null ? null : (state.per === 'y' ? x : x / 12), { code: 'USD', compact: true }); };
      sec3.appendChild(h('p', null, h('strong', { text: L('Amerika Serikat: BLS OEWS Mei 2025', 'United States: BLS OEWS, May 2025') }), h('span', { class: 'muted', text: ' · ' + o.us.title })));
      sec3.appendChild(rangeStrip(o.us.p10, o.us.p25, o.us.p50, o.us.p75, o.us.p90, o.us.mean, usd));
      sec3.appendChild(h('dl', { class: 'kv' }, h('div', null, h('dt', { text: L('Rata-rata', 'Mean') }), h('dd', { text: usd(o.us.mean) })), h('div', null, h('dt', { text: 'Median' }), h('dd', { text: usd(o.us.p50) })), h('div', null, h('dt', { text: L('Jumlah pekerja (AS)', 'Employment (US)') }), h('dd', { text: NF0.format(o.us.emp) }))));
    }
    if (o.uk) {
      var gbp = function (x) { return x == null ? '–' : money(state.per === 'y' ? x : x / 12, { code: 'GBP', compact: true }); };
      sec3.appendChild(h('p', { style: { marginTop: '16px' } }, h('strong', { text: L('Inggris: ONS ASHE 2026 (sementara), pekerja penuh waktu', 'United Kingdom: ONS ASHE 2026 (provisional), full-time employees') }), h('span', { class: 'muted', text: ' · SOC2020 ' + o.uk.soc + ' ' + o.uk.title })));
      sec3.appendChild(h('dl', { class: 'kv' }, h('div', null, h('dt', { text: L('Rata-rata', 'Mean') + (o.uk.meanImputed ? L(' (diimputasi)', ' (imputed)') : '') }), h('dd', { text: gbp(o.uk.mean) })), h('div', null, h('dt', { text: 'Median' }), h('dd', { text: gbp(o.uk.median) })), h('div', null, h('dt', { text: 'P25 – P75' }), h('dd', { text: o.uk.p25 && o.uk.p75 ? gbp(o.uk.p25) + ' – ' + gbp(o.uk.p75) : '–' })), h('div', null, h('dt', { text: L('Jumlah pekerja', 'Jobs') }), h('dd', { text: o.uk.jobsK ? NF0.format(o.uk.jobsK * 1000) : 'n/a' }))));
    }
    if (!o.us && !o.uk) sec3.appendChild(h('p', { class: 'muted', text: L('Tidak ada data rinci resmi; estimasi memakai rata-rata kelompok.', 'No detailed official data; the estimate uses the group average.') }));
    dbody.appendChild(sec3);
    if (o.ep) {
      var e = o.ep;
      dbody.appendChild(h('section', null, h('h3', { text: L('Prospek & persyaratan (AS · BLS 2025–35)', 'Outlook & requirements (US · BLS 2025–35)') }),
        h('dl', { class: 'kv' },
          h('div', null, h('dt', { text: L('Proyeksi lapangan kerja 2025–35', 'Employment outlook 2025–35') }), h('dd', null, growth(e.pct))),
          h('div', null, h('dt', { text: L('Lowongan per tahun (AS)', 'Openings per year (US)') }), h('dd', { text: e.open != null ? NF0.format(e.open * 1000) : '–' })),
          h('div', null, h('dt', { text: L('Pendidikan yang umum', 'Typical education') }), h('dd', { text: e.edu ? eduName(e.edu) : '–' })),
          h('div', null, h('dt', { text: L('Pengalaman terkait', 'Related experience') }), h('dd', { text: e.exp ? experName(e.exp) : '–' })),
          h('div', null, h('dt', { text: L('Pelatihan di tempat kerja', 'On-the-job training') }), h('dd', { text: e.train ? trainName(e.train) : '–' })))));
    }
    dbody.appendChild(h('section', null, h('h3', { text: L('Keterampilan', 'Skills') }), h('div', { class: 'chips' }, (o.skills || []).map(function (k) { return h('span', { class: 'chip', text: skillName(k) }); })), moveBtn(o)));
    drawer.hidden = false; backdrop.hidden = false;
    document.body.style.overflow = 'hidden';
    dbody.scrollTop = 0;
    closeBtn.focus();
    if (!reducedMotion()) {
      var dbars = $$('.bars-wrap', drawer);
      dbars.forEach(function (el) { el.classList.add('will-draw'); });
      requestAnimationFrame(function () { requestAnimationFrame(function () { dbars.forEach(function (el) { el.classList.add('is-drawn'); }); }); });
    }
  }
  drawer.addEventListener('keydown', function (e) {
    if (e.key !== 'Tab') return;
    var f = $$('button, a[href], select, input, summary, [tabindex="0"]', drawer).filter(function (x) { return !x.disabled && x.offsetParent !== null; });
    if (!f.length) return;
    if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
  });

  // ------------------------------------------------------------------ motion & data reveal
  var motionIO = null;
  function reducedMotion() { return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches; }
  function animateFigure(el) {
    if (!el || reducedMotion()) return;
    var node = el.firstChild;
    if (!node || node.nodeType !== 3) return;
    var raw = node.textContent, m = raw.match(/^(.*?)(\d[\d.,]*)(.*)$/);
    if (!m) return;
    var pre = m[1], numStr = m[2], suf = m[3];
    var sepDec = LANG === 'en' ? '.' : ',';
    var sepGrp = LANG === 'en' ? ',' : '.';
    var decPos = numStr.lastIndexOf(sepDec);
    var decimals = decPos >= 0 ? numStr.length - decPos - 1 : 0;
    var clean = numStr.split(sepGrp).join('').replace(sepDec, '.');
    var target = parseFloat(clean);
    if (!isFinite(target) || target === 0) return;
    var fmt = new Intl.NumberFormat(LANG === 'en' ? 'en-US' : 'id-ID', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
    var start = performance.now(), dur = 360, from = target * 0.45;
    function tick(now) {
      if (!el.isConnected) return;
      var t = Math.min(1, (now - start) / dur);
      var eased = 1 - Math.pow(1 - t, 3);
      node.textContent = t >= 1 ? raw : pre + fmt.format(from + (target - from) * eased) + suf;
      if (t < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
  function triggerViewMotion() {
    if (motionIO) { motionIO.disconnect(); motionIO = null; }
    var reduce = reducedMotion();
    if (reduce) return;
    var main = $('#main');
    var oldPulse = $('.view-pulse', main);
    if (oldPulse) oldPulse.remove();
    var pulse = h('div', { class: 'view-pulse', 'aria-hidden': 'true' });
    main.insertBefore(pulse, main.firstChild);
    setTimeout(function () { if (pulse.parentNode) pulse.remove(); }, 260);

    var blocks = $$('#view > .stack > *');
    var vh = window.innerHeight || 900;
    var toObserve = [];
    blocks.forEach(function (el, idx) {
      var rect = el.getBoundingClientRect();
      if (idx < 3 || rect.top < vh * 0.92) {
        el.classList.add('reveal-in');
      } else {
        el.classList.add('scroll-reveal');
        toObserve.push(el);
      }
    });
    var bars = $$('.bars-wrap, .career', view);
    bars.forEach(function (el) { el.classList.add('will-draw'); });
    $$('.hero-figure, .tile.hero .t-value', view).forEach(animateFigure);
    if ('IntersectionObserver' in window) {
      motionIO = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          if (en.target.classList.contains('scroll-reveal')) en.target.classList.add('is-shown');
          if (en.target.classList.contains('will-draw')) en.target.classList.add('is-drawn');
          motionIO.unobserve(en.target);
        });
      }, { rootMargin: '0px 0px -24px 0px', threshold: 0.05 });
      toObserve.forEach(function (el) { motionIO.observe(el); });
      bars.forEach(function (el) { motionIO.observe(el); });
    } else {
      toObserve.forEach(function (el) { el.classList.add('is-shown'); });
      bars.forEach(function (el) { el.classList.add('is-drawn'); });
    }
  }

  // ------------------------------------------------------------------ render
  var VIEWS = { ringkasan: viewRingkasan, pekerjaan: viewPekerjaan, ai: viewAI, negara: viewNegara, sektor: viewSektor, negaraku: viewNegaraku, karier: viewKarier, metodologi: viewMetodologi };
  var lastAnimatedTab = null;
  function render() {
    if (!VIEWS[state.tab]) state.tab = 'ringkasan';
    var tabChanged = state.tab !== lastAnimatedTab;
    lastAnimatedTab = state.tab;
    hideTip();
    syncFilters();
    var focusQ = view.contains(document.activeElement) && document.activeElement.type === 'search';   // bukan cari cepat di navigasi
    globeFocus = globe && document.activeElement === globe.el;
    view.textContent = '';
    try { view.appendChild(VIEWS[state.tab]()); }
    catch (err) { view.appendChild(h('p', { class: 'empty', text: L('Terjadi kesalahan saat menampilkan bagian ini. Muat ulang halaman.', 'Something went wrong while showing this section. Reload the page.') })); if (window.console) console.error(err); }
    if (focusQ) { var qi = $('input[type="search"]', view); if (qi) { qi.focus(); qi.setSelectionRange(qi.value.length, qi.value.length); } }
    writeHash(); followRegion();
    if (state.job) openDrawer();
    if (tabChanged) requestAnimationFrame(triggerViewMotion);
  }
  window.addEventListener('hashchange', function () {
    var before = JSON.stringify(state); readHash();
    if (state.lang && state.lang !== LANG) { setLang(state.lang, false); return; }
    if (JSON.stringify(state) !== before) render();
  });

  readHash();
  LANG = pickLang();
  setLocale();
  applyStatic();
  buildFilters();
  render();
  (window.requestIdleCallback || setTimeout)(startBackdrop);
})();
