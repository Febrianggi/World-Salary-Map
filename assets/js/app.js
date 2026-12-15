/* ==========================================================================
   Peta Gaji Dunia: app.js
   Vanilla JS + d3 (hanya untuk proyeksi peta). Semua teks data dimasukkan lewat
   textContent (aman dari HTML injection).
   ========================================================================== */
(function () {
  'use strict';
  var D = window.DASHBOARD_DATA;
  if (!D) { document.getElementById('view').textContent = 'Data tidak ditemukan: pastikan file data/data.js ada.'; return; }

  // ------------------------------------------------------------------ helpers
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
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
  function append(e, k) {
    if (k == null || k === false) return;
    if (Array.isArray(k)) { k.forEach(function (x) { append(e, x); }); return; }
    e.appendChild(k.nodeType ? k : document.createTextNode(String(k)));
  }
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
  function icon(name) {
    var paths = {
      check: 'M5 12l5 5L20 7', approx: 'M4 9c3-3 5 3 8 0s5-3 8 0M4 15c3-3 5 3 8 0s5-3 8 0',
      clock: 'M12 7v5l3 2M12 21a9 9 0 1 1 0-18 9 9 0 0 1 0 18z', up: 'M12 19V5M5 12l7-7 7 7', down: 'M12 5v14M5 12l7 7 7-7',
      close: 'M6 6l12 12M18 6L6 18', download: 'M12 4v11M7 10l5 5 5-5M5 20h14', table: 'M4 5h16v14H4zM4 10h16M10 5v14',
      chart: 'M5 20V10M12 20V4M19 20v-7', arrow: 'M5 12h14M13 6l6 6-6 6', info: 'M12 8h.01M11 12h1v5h1M12 21a9 9 0 1 1 0-18 9 9 0 0 1 0 18z'
    };
    var sv = s('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true', width: 14, height: 14, fill: 'none', stroke: 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
    sv.appendChild(s('path', { d: paths[name] }));
    return sv;
  }
  function median(a) {
    var x = a.filter(function (v) { return v != null && isFinite(v); }).sort(function (p, q) { return p - q; });
    if (!x.length) return null;
    var m = Math.floor(x.length / 2);
    return x.length % 2 ? x[m] : (x[m - 1] + x[m]) / 2;
  }
  function clamp(x, a, b) { return Math.min(Math.max(x, a), b); }
  function debounce(fn, ms) { var t; return function () { var a = arguments, me = this; clearTimeout(t); t = setTimeout(function () { fn.apply(me, a); }, ms); }; }
  function norm(t) { return String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }

  var NF0 = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 });
  var NF1 = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 1 });
  var NF2 = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 2 });
  var NFC = new Intl.NumberFormat('id-ID', { notation: 'compact', maximumFractionDigits: 1 });
  var PCT = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 1, signDisplay: 'exceptZero' });

  // ------------------------------------------------------------------ data
  var countries = D.countries;
  var byIso = new Map(countries.map(function (c) { return [c.iso3, c]; }));
  var salC = countries.filter(function (c) { return Array.isArray(c.g); });
  var occ = D.occupations;
  var byId = new Map(occ.map(function (o) { return [o.id, o]; }));
  var sectors = D.sectors;
  var sectorBy = new Map(sectors.map(function (x) { return [x.key, x]; }));
  var numToIso = new Map(countries.filter(function (c) { return c.num; }).map(function (c) { return [String(c.num), c.iso3]; }));
  var CONT = D.continents;
  var CONT_ORDER = ['AS', 'EU', 'AF', 'NA', 'SA', 'OC'];
  var AGG_MIN_YEAR = 2015;
  var SC = D.meta.sectorClamp || [0.75, 1.35], SE = D.meta.sectorElasticity || 0.5;
  var UKFX = D.meta.ukFx;
  var GROUPS = D.groups;
  var AI_LEVEL = { L: 1, M: 2, H: 3, V: 4 };

  // ------------------------------------------------------------------ state + URL
  var state = {
    tab: 'ringkasan', cont: 'ALL', iso: '', per: 'm', cur: 'USD',
    metric: 'avg', mapJob: 'software-developer',
    q: '', sec: '', grp: '', edu: '', tag: '', sort: 'pay', dir: 'desc',
    csort: 'avg', cdir: 'desc', sector: '', job: ''
  };
  var HASH_KEYS = { tab: 't', cont: 'b', iso: 'n', per: 'p', cur: 'm', metric: 'peta', mapJob: 'pj', q: 'q', sec: 's', grp: 'g', edu: 'e', tag: 'tag', sort: 'urut', dir: 'arah', sector: 'sektor', job: 'kerja' };
  function readHash() {
    var p = new URLSearchParams(location.hash.replace(/^#/, ''));
    Object.keys(HASH_KEYS).forEach(function (k) { var v = p.get(HASH_KEYS[k]); if (v != null) state[k] = v; });
    if (state.iso && !byIso.has(state.iso)) state.iso = '';
    if (state.iso) state.cont = byIso.get(state.iso).cont || state.cont;
    if (!CONT[state.cont]) state.cont = 'ALL';
    if (state.cur === 'LCU' && !state.iso) state.cur = 'USD';
    if (state.job && !byId.has(state.job)) state.job = '';
    if (!byId.has(state.mapJob)) state.mapJob = 'software-developer';
  }
  var DEFAULTS = JSON.parse(JSON.stringify(state));
  function writeHash() {
    var p = new URLSearchParams();
    Object.keys(HASH_KEYS).forEach(function (k) { if (state[k] && state[k] !== DEFAULTS[k]) p.set(HASH_KEYS[k], state[k]); });
    var str = p.toString();
    try { history.replaceState(null, '', str ? '#' + str : location.pathname + location.search); } catch (e) { /* file:// di beberapa browser */ }
  }

  // ------------------------------------------------------------------ model
  function sectorAdj(c, o) {
    if (!o.isic || !o.sp || !c.secR) return 1;
    var r = c.secR[o.isic];
    if (!r) return 1;
    return clamp(Math.pow(r / o.sp, SE), SC[0], SC[1]);
  }
  /** Estimasi gaji bulanan (USD) untuk pekerjaan o di negara c. */
  function estUSD(c, o) {
    if (!c) return null;
    if (c.iso3 === 'USA' && o.us) return { v: o.us.mean / 12, lo: o.us.p25 / 12, hi: o.us.p75 / 12, kind: 'bls' };
    if (c.iso3 === 'GBR' && o.uk && UKFX) {
      var m = o.uk.mean / UKFX / 12;
      return { v: m, lo: o.uk.p25 ? o.uk.p25 / UKFX / 12 : m * o.lo, hi: o.uk.p75 ? o.uk.p75 / UKFX / 12 : m * o.hi, kind: 'ons' };
    }
    if (!c.g) return null;
    var base = c.g[o.g - 1];
    if (!base) return null;
    var v = base * o.f * sectorAdj(c, o);
    return { v: v, lo: v * o.lo, hi: v * o.hi, kind: c.method === 'estimasi' ? 'struktur' : 'model' };
  }
  function curCode() {
    if (state.cur === 'PPP') return 'PPP';
    if (state.cur === 'LCU' && state.iso) return byIso.get(state.iso).cur || 'USD';
    return 'USD';
  }
  /** konversi nilai USD bulanan → mata uang & periode aktif */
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
      return new Intl.NumberFormat('id-ID', { style: 'currency', currency: code, notation: compact ? 'compact' : 'standard', maximumFractionDigits: compact ? 1 : (Math.abs(v) < 100 ? 1 : 0) }).format(v);
    } catch (e) { return code + ' ' + fmt.format(v); }
  }
  function perLabel() { return state.per === 'y' ? 'per tahun' : 'per bulan'; }
  function curLabel() {
    var c = curCode();
    if (c === 'PPP') return 'PPP$ (dolar internasional 2021)';
    if (c === 'USD') return 'US$';
    return c;
  }

  function regionCountries(agg) {
    if (state.iso) { var c = byIso.get(state.iso); return c && c.g ? [c] : []; }
    return salC.filter(function (c) { return (state.cont === 'ALL' || c.cont === state.cont) && (!agg || c.year >= AGG_MIN_YEAR); });
  }
  function regionName() {
    if (state.iso) return byIso.get(state.iso).name;
    return state.cont === 'ALL' ? 'Dunia' : CONT[state.cont];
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
        cache.set(o.id, e ? { v: conv(e.v, c), lo: conv(e.lo, c), hi: conv(e.hi, c), n: 1, kind: e.kind } : null);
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

  // ------------------------------------------------------------------ tooltip
  var tipEl = $('#tooltip');
  function showTip(evt, build) {
    tipEl.textContent = '';
    build(tipEl);
    tipEl.hidden = false;
    var x, y;
    if (evt && evt.clientX != null && evt.type.indexOf('mouse') === 0 || evt && evt.type === 'pointermove') { x = evt.clientX; y = evt.clientY; }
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
    (rows || []).forEach(function (r) { el.appendChild(h('div', { class: 'tt-row' }, h('span', { class: 'tt-l', text: r[0] }), h('span', { text: r[1] }))); });
  }
  function toast(msg) {
    var t = $('#toast'); t.textContent = msg; t.hidden = false;
    clearTimeout(toast._t); toast._t = setTimeout(function () { t.hidden = true; }, 2200);
  }

  // ------------------------------------------------------------------ UI parts
  function isEst(kind) { return kind !== 'bls' && kind !== 'ons'; }
  function swatch(est) { return h('span', { class: 'sw ' + (est ? 'dither' : 'solid'), 'aria-hidden': 'true' }); }
  function badgeFor(kind) {
    var b = function (est, text, title) { return h('span', { class: 'badge ' + (est ? 'est' : 'ok'), title: title }, swatch(est), text); };
    if (kind === 'bls') return b(false, 'Resmi BLS', 'Data resmi BLS OEWS Mei 2025');
    if (kind === 'ons') return b(false, 'Resmi ONS', 'Data resmi ONS ASHE 2026 (sementara), pekerja penuh waktu');
    if (kind === 'median') return b(true, 'Median estimasi', 'Median dari estimasi model di negara-negara wilayah ini');
    if (kind === 'struktur') return b(true, 'Estimasi (struktur)', 'Negara tanpa rincian jabatan dari ILO: struktur kelompok diestimasi dari negara pembanding');
    return b(true, 'Estimasi', 'Estimasi model dari data resmi ILO');
  }
  function keyLegend() {
    return h('p', { class: 'key' },
      h('span', null, 'Pada grafik batang dan tabel:'),
      h('span', null, swatch(false), 'isian penuh = data resmi'),
      h('span', null, swatch(true), 'isian titik = estimasi model'),
      h('button', { class: 'linkish', type: 'button', onclick: function () { state.tab = 'metodologi'; render(); window.scrollTo({ top: 0 }); } }, 'Cara estimasi dihitung'));
  }
  function yearBadge(c) {
    if (!c || !c.year) return null;
    if (c.year < 2018) return h('span', { class: 'badge old', title: 'Data lama: angka bisa jauh di bawah kondisi sekarang' }, icon('clock'), 'Data ' + c.year);
    return h('span', { class: 'badge', title: 'Tahun referensi data' }, 'Data ' + c.year);
  }
  function tile(label, value, sub, hero) {
    return h('div', { class: 'tile' + (hero ? ' hero' : '') }, h('div', { class: 't-label', text: label }), h('div', { class: 't-value', text: value }), sub ? h('div', { class: 't-sub' }, sub) : null);
  }
  function card(title, sub, body, tools, foot) {
    return h('section', { class: 'card' },
      h('div', { class: 'card-head' }, h('div', null, h('h3', { text: title }), sub ? h('div', { class: 'sub', text: sub }) : null), tools ? h('div', { class: 'card-tools' }, tools) : null),
      body, foot ? h('div', { class: 'card-foot' }, foot) : null);
  }
  function aiDots(code) {
    var n = AI_LEVEL[code] || 0;
    var w = h('span', { class: 'dots', 'aria-hidden': 'true' });
    for (var i = 1; i <= 4; i++) w.appendChild(h('i', { class: i <= n ? 'on' + n : '' }));
    return h('span', { class: 'ai-cell', title: 'Paparan AI relatif (BLS): ' + (D.ai[code] || 'n/a') }, w, D.ai[code] || '–');
  }
  function growth(p) {
    if (p == null) return h('span', { class: 'muted', text: '–' });
    var up = p > 0, down = p < 0;
    return h('span', { class: up ? 'trend-up' : down ? 'trend-down' : 'muted', title: 'Proyeksi perubahan lapangan kerja di AS 2025–35 (BLS)' }, up ? icon('up') : down ? icon('down') : null, ' ' + PCT.format(p) + '%');
  }

  /**
   * Bar horizontal berperingkat (HTML). rows: {label, sub, value, text, hl, onClick, tip}
   * opts: {emph, ref:{value,label}, max, compact, tableHeaders}
   */
  function barChart(rows, opts) {
    opts = opts || {};
    var wrap = h('div', { class: 'bars-wrap' + (opts.ref ? ' has-ref' : '') });
    if (!rows.length) { wrap.appendChild(h('p', { class: 'empty', text: opts.empty || 'Tidak ada data untuk pilihan ini.' })); return wrap; }
    var max = opts.max || Math.max.apply(null, rows.map(function (r) { return r.value || 0; }).concat(opts.ref ? [opts.ref.value] : []));
    var grid = h('div', { class: 'bars' + (opts.emph ? ' emph' : '') + (opts.compact ? ' compact' : '') });
    // ruang untuk label nilai di ujung batang, disesuaikan dengan label terpanjang
    var reserve = Math.round(Math.max.apply(null, rows.map(function (r) { return String(r.text || '').length; })) * 7.9 + 14);
    grid.style.setProperty('--reserve', reserve + 'px');
    rows.forEach(function (r) {
      var pct = max > 0 ? clamp((r.value || 0) / max * 100, 0, 100) : 0;
      var row = h('div', { class: 'bar-row', role: r.onClick ? 'button' : null, tabindex: r.onClick ? '0' : null, 'aria-label': r.label + ': ' + r.text });
      var lab = h('div', { class: 'bar-label' }, h('span', { class: 'bl-main', text: r.label }), r.sub ? h('span', { class: 'bl-sub', text: r.sub }) : null);
      var track = h('div', { class: 'bar-track' }, h('div', { class: 'bar' + (r.hl ? ' hl' : '') + (r.est ? ' est dither' : ''), style: { width: 'calc((100% - var(--reserve)) * ' + (pct / 100).toFixed(4) + ')' } }), h('span', { class: 'bar-val', text: r.text }));
      row.appendChild(lab); row.appendChild(track);
      var show = function (e) { showTip(e, function (el) { tipLines(el, r.text, r.label + (r.sub ? ' · ' + r.sub : ''), r.tip); }); };
      track.addEventListener('pointermove', show);
      track.addEventListener('pointerleave', hideTip);
      lab.addEventListener('pointermove', show);
      lab.addEventListener('pointerleave', hideTip);
      row.addEventListener('focus', show);
      row.addEventListener('blur', hideTip);
      if (r.onClick) {
        row.addEventListener('click', function () { hideTip(); r.onClick(); });
        row.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); hideTip(); r.onClick(); } });
      }
      grid.appendChild(row);
    });
    wrap.appendChild(grid);
    if (opts.ref && max > 0) {
      // garis referensi (putus-putus) di atas area batang
      requestAnimationFrame(function () {
        var firstTrack = grid.querySelector('.bar-track');
        if (!firstTrack) return;
        var gr = grid.getBoundingClientRect(), tr = firstTrack.getBoundingClientRect();
        var w = tr.width - reserve; if (w <= 0) return;
        var x = tr.left - gr.left + w * (opts.ref.value / max);
        wrap.appendChild(h('div', { class: 'ref-line', style: { left: x + 'px', top: '20px' } }));
        wrap.appendChild(h('div', { class: 'ref-label', style: { left: x + 'px', top: '0px' }, text: opts.ref.label }));
      });
    }
    return wrap;
  }
  /** pembungkus grafik + tombol "Tabel" (padanan aksesibel setiap grafik) */
  function withTable(chartEl, headers, rows) {
    var tableEl = h('div', { class: 'table-wrap', hidden: true });
    var t = h('table', { class: 'data' });
    var thr = h('tr'); headers.forEach(function (x, i) { thr.appendChild(h('th', { class: i ? 'num' : null, text: x })); });
    t.appendChild(h('thead', null, thr));
    var tb = h('tbody');
    rows.forEach(function (r) { var tr = h('tr'); r.forEach(function (x, i) { tr.appendChild(h('td', { class: i ? 'num' : null, text: x })); }); tb.appendChild(tr); });
    t.appendChild(tb); tableEl.appendChild(t);
    var btn = h('button', { class: 'btn ghost', type: 'button', 'aria-pressed': 'false' }, icon('table'), h('span', { text: 'Tabel' }));
    btn.addEventListener('click', function () {
      var on = btn.getAttribute('aria-pressed') !== 'true';
      btn.setAttribute('aria-pressed', String(on));
      tableEl.hidden = !on; chartEl.hidden = on;
      btn.lastChild.textContent = on ? 'Grafik' : 'Tabel';
    });
    return { body: h('div', null, chartEl, tableEl), tool: btn };
  }
  function chartCard(title, sub, rows, opts, headers, foot) {
    var chart = barChart(rows, opts);
    var wt = withTable(chart, headers || ['Nama', 'Nilai'], rows.map(function (r) { return [r.label + (r.sub ? ' (' + r.sub + ')' : ''), r.text]; }));
    return card(title, sub, wt.body, [opts && opts.tools, wt.tool], foot);
  }

  function selectJob(id) { state.job = id; openDrawer(); writeHash(); }
  function selectCountry(iso) {
    state.iso = iso || '';
    if (iso) state.cont = byIso.get(iso).cont || state.cont;
    if (!iso && state.cur === 'LCU') state.cur = 'USD';
    render();
  }

  // ------------------------------------------------------------------ filters
  function buildFilters() {
    var fc = $('#f-cont');
    fc.textContent = '';
    fc.appendChild(h('option', { value: 'ALL', text: 'Seluruh dunia' }));
    CONT_ORDER.forEach(function (k) { fc.appendChild(h('option', { value: k, text: CONT[k] })); });
    fc.addEventListener('change', function () { state.cont = fc.value; state.iso = ''; if (state.cur === 'LCU') state.cur = 'USD'; render(); });
    $('#f-country').addEventListener('change', function (e) { selectCountry(e.target.value); });
    $$('#f-per button').forEach(function (b) { b.addEventListener('click', function () { state.per = b.dataset.v; render(); }); });
    $$('#f-cur button').forEach(function (b) { b.addEventListener('click', function () { if (b.disabled) return; state.cur = b.dataset.v; render(); }); });
    $$('.tabs button').forEach(function (b) {
      b.addEventListener('click', function () { state.tab = b.dataset.tab; render(); window.scrollTo({ top: 0 }); });
    });
    $('#btn-theme').addEventListener('click', function () {
      var cur = document.documentElement.getAttribute('data-theme');
      var dark = cur ? cur === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
      var next = dark ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      try { localStorage.setItem('pgd-theme', next); } catch (e) { /* abaikan */ }
      render();
    });
    $('#btn-share').addEventListener('click', function () {
      writeHash();
      var url = location.href;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(function () { toast('Tautan disalin'); }, function () { toast(url); });
      } else toast(url);
    });
  }
  function syncFilters() {
    $('#f-cont').value = state.cont;
    var fk = $('#f-country'); fk.textContent = '';
    fk.appendChild(h('option', { value: '', text: state.cont === 'ALL' ? 'Semua negara' : 'Semua negara di ' + CONT[state.cont] }));
    var groups = state.cont === 'ALL' ? CONT_ORDER : [state.cont];
    groups.forEach(function (k) {
      var og = h('optgroup', { label: CONT[k] });
      countries.filter(function (c) { return c.cont === k && (c.g || c.mw); })
        .sort(function (a, b) { return a.name.localeCompare(b.name, 'id'); })
        .forEach(function (c) { og.appendChild(h('option', { value: c.iso3, text: c.name + (c.g ? '' : ' (hanya upah minimum)') })); });
      fk.appendChild(og);
    });
    fk.value = state.iso;
    $$('#f-per button').forEach(function (b) { b.setAttribute('aria-checked', String(b.dataset.v === state.per)); });
    $$('#f-cur button').forEach(function (b) {
      b.setAttribute('aria-checked', String(b.dataset.v === state.cur));
      if (b.dataset.v === 'LCU') { b.disabled = !state.iso; b.title = state.iso ? 'Mata uang lokal: ' + (byIso.get(state.iso).cur || '') : 'Pilih satu negara untuk melihat mata uang lokal'; }
    });
    $$('.tabs button').forEach(function (b) {
      var on = b.dataset.tab === state.tab;
      if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
      if (on && b.parentNode.scrollWidth > b.parentNode.clientWidth) {
        var pr = b.parentNode.getBoundingClientRect(), br = b.getBoundingClientRect();
        if (br.left < pr.left || br.right > pr.right) b.parentNode.scrollLeft += br.left - pr.left - 16;
      }
    });
    var note = '';
    if (state.iso) {
      var c = byIso.get(state.iso);
      if (c.curNote && state.cur === 'LCU') note = c.curNote;
      else if (!c.g) note = 'Negara ini hanya memiliki data upah minimum.';
      else note = 'Tahun data ' + c.year + (c.method === 'estimasi' ? ' · struktur jabatan diestimasi' : '') + '.';
    } else note = 'Angka wilayah: median antarnegara, data ' + AGG_MIN_YEAR + ' ke atas.';
    $('#filter-note').textContent = note;
    $('#tagline').textContent = 'Gaji ' + D.meta.nOccupations + ' jenis pekerjaan di ' + D.meta.nCountries + ' negara, dari data resmi ILO, BLS, ONS & BPS.';
  }

  // ------------------------------------------------------------------ MAP
  var world = topojson.feature(window.WORLD_110M, window.WORLD_110M.objects.countries);
  var CONT_BOX = {
    AF: [[-20, -36], [55, 38]], AS: [[26, -12], [150, 56]], EU: [[-25, 34], [45, 71]],
    NA: [[-170, 6], [-52, 74]], SA: [[-85, -56], [-33, 13]], OC: [[110, -48], [180, 2]]
  };
  function boxFeature(b) {
    var pts = [];
    for (var i = 0; i <= 4; i++) for (var j = 0; j <= 4; j++) pts.push([b[0][0] + (b[1][0] - b[0][0]) * i / 4, b[0][1] + (b[1][1] - b[0][1]) * j / 4]);
    return { type: 'MultiPoint', coordinates: pts };
  }
  // dither terurut Bayer 4x4, sel 2px: tingkat = jumlah titik dari 16 (16 = penuh)
  var BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  var LEVELS = [2, 5, 8, 10, 12, 14, 16];
  function ditherDefs(defs) {
    LEVELS.forEach(function (L) {
      if (L >= 16) return;
      var pat = s('pattern', { id: 'dz-' + L, width: 8, height: 8, patternUnits: 'userSpaceOnUse' });
      pat.appendChild(s('rect', { class: 'paper', width: 8, height: 8 }));
      var d = '';
      for (var y = 0; y < 4; y++) for (var x = 0; x < 4; x++) if (BAYER[y][x] < L) d += 'M' + x * 2 + ' ' + y * 2 + 'h2v2h-2z';
      pat.appendChild(s('path', { class: 'px', d: d, 'shape-rendering': 'crispEdges' }));
      defs.appendChild(pat);
    });
  }
  function levelFill(node, i) {
    var L = LEVELS[i];
    if (L >= 16) node.setAttribute('style', 'fill: var(--data)');
    else node.setAttribute('fill', 'url(#dz-' + L + ')');
  }
  function mapValue(c, cur) {
    if (!c) return null;
    if (state.metric === 'mw') return c.mw ? conv(c.mw, c, cur) : null;
    if (state.metric === 'job') { var e = estUSD(c, byId.get(state.mapJob)); return e ? conv(e.v, c, cur) : null; }
    return c.avg ? conv(c.avg, c, cur) : null;
  }
  function renderMap(host) {
    var W = Math.max(320, host.clientWidth || 900), H = Math.round(W * (state.cont === 'ALL' && !state.iso ? 0.48 : 0.56));
    var cur = state.cur === 'PPP' ? 'PPP' : 'USD';
    var proj = d3.geoEqualEarth();
    var focusCont = state.iso ? (byIso.get(state.iso).cont) : state.cont;
    if (focusCont && focusCont !== 'ALL' && CONT_BOX[focusCont]) proj.fitExtent([[10, 10], [W - 10, H - 10]], boxFeature(CONT_BOX[focusCont]));
    else proj.fitExtent([[6, 6], [W - 6, H - 6]], { type: 'Sphere' });
    var path = d3.geoPath(proj);
    var inView = function (c) { return focusCont === 'ALL' || !focusCont || c.cont === focusCont; };
    var vals = [];
    countries.forEach(function (c) { if (!inView(c)) return; var v = mapValue(c, cur); if (v != null) vals.push(v); });
    var idx = [0, 1, 2, 3, 4, 5, 6];
    var scale = vals.length >= 7 ? d3.scaleQuantile().domain(vals).range(idx) : d3.scaleQuantize().domain([d3.min(vals) || 0, d3.max(vals) || 1]).range(idx);
    var svg = s('svg', { class: 'map', viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': 'Peta ' + mapTitle() + '. Gunakan tab Negara untuk tabel lengkap.' });
    var clip = s('clipPath', { id: 'map-clip' }, s('rect', { x: 0, y: 0, width: W, height: H, rx: 8 }));
    var defs = s('defs', null, clip);
    ditherDefs(defs);
    svg.appendChild(defs);
    var g = s('g', { 'clip-path': 'url(#map-clip)' });
    g.appendChild(s('path', { class: 'sphere', d: path({ type: 'Sphere' }) }));
    world.features.forEach(function (f) {
      var iso = numToIso.get(String(f.id));
      var c = iso && byIso.get(iso);
      var v = c ? mapValue(c, cur) : null;
      var d = path(f); if (!d) return;
      var cls = 'land' + (v == null ? ' nodata' : '') + (c && !inView(c) ? ' outside' : '') + (iso && iso === state.iso ? ' sel' : '');
      var p = s('path', { class: cls, d: d });
      if (v != null) levelFill(p, scale(v));
      if (c) attachMapHover(p, c, v, cur);
      g.appendChild(p);
    });
    // negara kecil yang tidak ada poligonnya di peta 1:110m → titik
    countries.forEach(function (c) {
      if (c.in110 || !c.pt || !inView(c)) return;
      var v = mapValue(c, cur); if (v == null) return;
      var xy = proj(c.pt); if (!xy || xy[0] < 0 || xy[0] > W || xy[1] < 0 || xy[1] > H) return;
      var dot = s('circle', { class: 'dot' + (c.iso3 === state.iso ? ' sel' : ''), cx: xy[0], cy: xy[1], r: 5 });
      levelFill(dot, scale(v));
      attachMapHover(dot, c, v, cur);
      g.appendChild(dot);
    });
    svg.appendChild(g);
    host.textContent = '';
    host.appendChild(svg);
    // legenda: tujuh tingkat kepadatan titik, label min & maks di bawahnya
    var leg = h('div', { class: 'legend' });
    var th = scale.quantiles ? scale.quantiles() : scale.thresholds();
    var lo = d3.min(vals), hi = d3.max(vals);
    var edges = [lo].concat(th).concat([hi]);
    var ramp = h('div', { class: 'ramp', role: 'img', 'aria-label': 'Skala dari ' + money(lo, { code: cur, compact: true }) + ' sampai ' + money(hi, { code: cur, compact: true }) });
    LEVELS.forEach(function (L, i) {
      ramp.appendChild(h('i', { class: 'sw ' + (L >= 16 ? 'solid' : 'dither no-edge dz' + L), title: money(edges[i], { code: cur, compact: true }) + ' sampai ' + money(edges[i + 1], { code: cur, compact: true }) }));
    });
    leg.appendChild(h('div', { class: 'ramp-wrap' }, ramp, h('div', { class: 'ramp-labels' }, h('span', { text: money(lo, { code: cur, compact: true }) }), h('span', { text: money(hi, { code: cur, compact: true }) }))));
    leg.appendChild(h('span', null, h('i', { class: 'sw nodata', 'aria-hidden': 'true' }), 'Tidak ada data'));
    leg.appendChild(h('span', { class: 'legend-note', text: 'Makin rapat titiknya, makin tinggi nilainya (7 kelompok berjumlah sama di area yang ditampilkan). ' + (cur === 'PPP' ? 'PPP$' : 'US$') + ' ' + perLabel() + (state.cur === 'LCU' ? '; peta memakai US$ agar antarnegara sebanding.' : '.') }));
    return leg;
  }
  function attachMapHover(node, c, v, cur) {
    var show = function (e) {
      showTip(e, function (el) {
        var rows = [['Tahun data', String(c.year || c.mwYear || '–')]];
        if (state.metric === 'avg' && c.avgM && c.avgF) rows.push(['Pria / Wanita', money(conv(c.avgM, c, cur), { code: cur, compact: true }) + ' / ' + money(conv(c.avgF, c, cur), { code: cur, compact: true })]);
        if (c.method === 'estimasi' && state.metric !== 'mw') rows.push(['Metode', 'struktur jabatan diestimasi']);
        if (state.metric === 'mw' && c.mwNote) rows.push(['Catatan', 'UMP DKI Jakarta (provinsi tertinggi)']);
        tipLines(el, v != null ? money(v, { code: cur }) : 'Tidak ada data', c.name + ' · ' + mapTitle(true), rows);
      });
    };
    node.addEventListener('pointermove', show);
    node.addEventListener('pointerleave', hideTip);
    node.addEventListener('click', function () { hideTip(); if (c.g || c.mw) selectCountry(c.iso3); });
  }
  function mapTitle(short) {
    if (state.metric === 'mw') return short ? 'upah minimum' : 'Upah minimum bulanan';
    if (state.metric === 'job') { var o = byId.get(state.mapJob); return short ? o.name : 'Estimasi gaji: ' + o.name; }
    return short ? 'rata-rata gaji' : 'Rata-rata gaji karyawan';
  }

  // ------------------------------------------------------------------ VIEWS
  var view = $('#view');

  function leadSentence(list, c1, vals) {
    var fm = function (v) { return money(v, { compact: true }); };
    if (c1) {
      if (!c1.g) return 'ILO belum mempunyai data rata-rata gaji untuk negara ini; yang tersedia hanya upah minimum.';
      var ranked = occ.map(function (o) { return { o: o, v: vals.get(o.id) }; }).filter(function (x) { return x.v; }).sort(function (a, b) { return b.v.v - a.v.v; });
      var t = 'Data tahun ' + c1.year + '. Rata-rata pria ' + fm(conv(c1.avgM, c1)) + ', wanita ' + fm(conv(c1.avgF, c1)) + '.';
      if (ranked.length) t += ' Estimasi tertinggi: ' + ranked[0].o.name + ' (' + fm(ranked[0].v.v) + '); terendah: ' + ranked[ranked.length - 1].o.name + ' (' + fm(ranked[ranked.length - 1].v.v) + ').';
      return t;
    }
    var base = 'Median dari ' + list.length + ' negara dengan data tahun ' + AGG_MIN_YEAR + ' ke atas.';
    if (state.cont === 'ALL') {
      var conts = CONT_ORDER.map(function (k) {
        return { k: k, v: median(salC.filter(function (c) { return c.cont === k && c.year >= AGG_MIN_YEAR; }).map(function (c) { return countryAvg(c); })) };
      }).filter(function (x) { return x.v != null; }).sort(function (a, b) { return b.v - a.v; });
      return base + ' Benua tertinggi: ' + CONT[conts[0].k] + ' (' + fm(conts[0].v) + '); terendah: ' + CONT[conts[conts.length - 1].k] + ' (' + fm(conts[conts.length - 1].v) + ').';
    }
    var cs = list.map(function (c) { return { c: c, v: countryAvg(c) }; }).filter(function (x) { return x.v != null; }).sort(function (a, b) { return b.v - a.v; });
    return cs.length ? base + ' Tertinggi: ' + cs[0].c.name + ' (' + fm(cs[0].v) + '); terendah: ' + cs[cs.length - 1].c.name + ' (' + fm(cs[cs.length - 1].v) + ').' : base;
  }
  function leadBlock(avg, mw, gap, list, c1, vals) {
    var left = h('div', null,
      h('p', { class: 'context', text: 'Wilayah: ' + regionName() + ' · ' + curLabel() + ' · ' + perLabel() }),
      h('h2', { text: 'Rata-rata gaji karyawan di ' + regionName() }),
      h('p', { class: 'hero-figure' }, money(avg, { compact: true }), h('span', { class: 'unit', text: perLabel() })),
      h('p', { class: 'lead-text', text: leadSentence(list, c1, vals) }));
    var facts = h('dl', { class: 'facts' });
    var fact = function (label, value, small) { facts.appendChild(h('div', null, h('dt', { text: label }), h('dd', null, value, small ? h('small', { text: small }) : null))); };
    fact(state.iso ? 'Upah minimum' : 'Upah minimum (median)', money(mw, { compact: true }), c1 && c1.mwYear ? 'tahun ' + c1.mwYear + (c1.mwNote ? ', UMP DKI Jakarta' : '') : 'data ILO');
    fact('Selisih gaji pria dan wanita', gap == null ? '–' : NF1.format(gap) + '%', 'belum disesuaikan dengan jabatan');
    fact('Jenis pekerjaan', NF0.format(D.meta.nOccupations), sectors.length + ' sektor');
    if (c1) fact('Sumber data', c1.method === 'resmi' ? 'ILO' : c1.method === 'estimasi' ? 'ILO + estimasi' : 'ILO', c1.method === 'estimasi' ? 'struktur jabatan diestimasi' : c1.year ? 'survei tahun ' + c1.year : 'hanya upah minimum');
    else fact('Negara berdata gaji', NF0.format(regionCountries(false).length), 'dari ' + countries.length + ' negara/wilayah');
    var right = h('div', null, facts);
    return h('section', { class: 'lead-block', 'aria-label': 'Ringkasan ' + regionName() }, left, right);
  }
  function viewRingkasan() {
    var root = h('div', { class: 'stack' });
    var list = regionCountries(true);
    var vals = jobValues();
    // pembuka: angka utama dan kalimat ringkas
    var avg = regionAvg();
    var c1 = state.iso ? byIso.get(state.iso) : null;
    var mw = state.iso ? (c1 && c1.mw ? conv(c1.mw, c1) : null) : median(countries.filter(function (c) { return c.mw && (state.cont === 'ALL' || c.cont === state.cont); }).map(function (c) { return conv(c.mw, c); }));
    var gap = state.iso ? (c1 && c1.gap) : median(list.map(function (c) { return c.gap; }));
    root.appendChild(leadBlock(avg, mw, gap, list, c1, vals));

    // MAP
    var seg = h('div', { class: 'seg', role: 'radiogroup', 'aria-label': 'Ukuran di peta' });
    [['avg', 'Rata-rata'], ['job', 'Per pekerjaan'], ['mw', 'Upah minimum']].forEach(function (m) {
      seg.appendChild(h('button', { type: 'button', role: 'radio', 'aria-checked': String(state.metric === m[0]), onclick: function () { state.metric = m[0]; render(); } }, m[1]));
    });
    var tools = [seg];
    if (state.metric === 'job') {
      var sel = h('select', { 'aria-label': 'Pekerjaan untuk peta' });
      sectors.forEach(function (sx) {
        var og = h('optgroup', { label: sx.name });
        occ.filter(function (o) { return o.sector === sx.key; }).forEach(function (o) { og.appendChild(h('option', { value: o.id, text: o.name })); });
        sel.appendChild(og);
      });
      sel.value = state.mapJob;
      sel.addEventListener('change', function () { state.mapJob = sel.value; render(); });
      tools.push(sel);
    }
    var mapHost = h('div', { class: 'map-wrap' });
    var mapCard = card(mapTitle(), 'Klik negara untuk melihat profilnya · ' + (state.cur === 'PPP' ? 'PPP$' : 'US$') + ' ' + perLabel(), mapHost, tools);
    root.appendChild(mapCard);
    requestAnimationFrame(function () { var leg = renderMap(mapHost); mapHost.parentNode.insertBefore(leg, mapHost.nextSibling); });

    // top & bottom jobs
    var ranked = occ.map(function (o) { return { o: o, v: vals.get(o.id) }; }).filter(function (x) { return x.v && x.v.v; }).sort(function (a, b) { return b.v.v - a.v.v; });
    function jobRows(arr) {
      return arr.map(function (x) {
        return { label: x.o.name, sub: sectorBy.get(x.o.sector).name, value: x.v.v, text: money(x.v.v, { compact: true }), est: isEst(x.v.kind), onClick: function () { selectJob(x.o.id); },
          tip: [['Rentang tipikal (P25–P75)', money(x.v.lo, { compact: true }) + ' – ' + money(x.v.hi, { compact: true })], state.iso ? ['Sumber', x.v.kind === 'bls' ? 'Resmi BLS' : x.v.kind === 'ons' ? 'Resmi ONS' : 'Estimasi model'] : ['Negara', NF0.format(x.v.n)]] };
      });
    }
    var top = ranked.slice(0, 12), bottom = ranked.slice(-12).reverse();
    root.appendChild(keyLegend());
    var maxv = top.length ? top[0].v.v : 1;
    root.appendChild(h('div', { class: 'grid two' },
      chartCard('Pekerjaan bergaji tertinggi', regionName() + ' · ' + curLabel() + ' ' + perLabel(), jobRows(top), {}, ['Pekerjaan', 'Gaji'], 'Klik untuk detail. ' + (state.iso ? '' : 'Nilai = median antarnegara.')),
      chartCard('Pekerjaan bergaji terendah', regionName() + ' · ' + curLabel() + ' ' + perLabel(), jobRows(bottom), { max: maxv }, ['Pekerjaan', 'Gaji'], 'Skala sama dengan grafik tertinggi agar bisa dibandingkan.')
    ));

    // kelompok jabatan & benua/negara/sektor
    var grpRows = [];
    for (var gi = 1; gi <= 9; gi++) {
      var gv = state.iso ? (c1 && c1.g ? conv(c1.g[gi - 1], c1) : null) : median(list.map(function (c) { return conv(c.g[gi - 1], c); }));
      if (gv != null) grpRows.push({ label: GROUPS[gi], sub: 'ISCO ' + gi, value: gv, text: money(gv, { compact: true }), est: !!(c1 && c1.method === 'estimasi') });
    }
    var second;
    if (!state.iso && state.cont === 'ALL') {
      var contRows = CONT_ORDER.map(function (k) {
        var cl = salC.filter(function (c) { return c.cont === k && c.year >= AGG_MIN_YEAR; });
        var v = median(cl.map(function (c) { return countryAvg(c); }));
        return v == null ? null : { label: CONT[k], sub: cl.length + ' negara', value: v, text: money(v, { compact: true }), onClick: function () { state.cont = k; render(); } };
      }).filter(Boolean).sort(function (a, b) { return b.value - a.value; });
      second = chartCard('Median rata-rata gaji per benua', 'Klik benua untuk memperbesar · ' + curLabel() + ' ' + perLabel(), contRows, {}, ['Benua', 'Median']);
    } else if (!state.iso) {
      var cRows = regionCountries(false).map(function (c) {
        var v = countryAvg(c);
        return v == null ? null : { label: c.name, sub: 'data ' + c.year, value: v, text: money(v, { compact: true }), onClick: function () { selectCountry(c.iso3); } };
      }).filter(Boolean).sort(function (a, b) { return b.value - a.value; });
      var bars2 = barChart(cRows, { compact: true });
      var box = h('div', { class: 'scroll-y' }, bars2);
      var wt = withTable(box, ['Negara', 'Rata-rata'], cRows.map(function (r) { return [r.label, r.text]; }));
      second = card('Rata-rata gaji per negara · ' + CONT[state.cont], 'Klik negara untuk profil · ' + curLabel() + ' ' + perLabel(), wt.body, [wt.tool]);
    } else {
      var secRows = sectorRowsFor([c1]);
      second = chartCard('Rata-rata gaji per sektor (ISIC)', c1.name + (c1.secYear ? ' · data ' + c1.secYear : ''), secRows, {}, ['Sektor', 'Rata-rata'], c1.secScaled ? 'Disesuaikan ke tahun referensi ' + c1.year + ' memakai rata-rata total ILO.' : null);
    }
    root.appendChild(h('div', { class: 'grid two' },
      chartCard('Gaji per kelompok jabatan (ISCO-08)', (state.iso ? regionName() : 'Median antarnegara · ' + regionName()) + ' · ' + curLabel() + ' ' + perLabel(), grpRows, {}, ['Kelompok', 'Rata-rata'], 'Sumber: ILOSTAT (rata-rata gaji bulanan karyawan per kelompok jabatan).'),
      second));
    return root;
  }

  function sectorRowsFor(list) {
    var codes = Object.keys(D.isic);
    return codes.map(function (L) {
      var v = list.length === 1 ? (list[0].sec && list[0].sec[L] ? conv(list[0].sec[L], list[0]) : null)
        : (function () { var arr = list.map(function (c) { return c.sec && c.sec[L] ? conv(c.sec[L], c) : null; }).filter(function (x) { return x != null; }); return arr.length >= 5 ? median(arr) : null; })();
      return v == null ? null : { label: D.isic[L], sub: 'ISIC ' + L, value: v, text: money(v, { compact: true }) };
    }).filter(Boolean).sort(function (a, b) { return b.value - a.value; });
  }

  // ---------------------------------------------------------------- PEKERJAAN
  function filteredJobs() {
    var vals = jobValues();
    var q = norm(state.q).trim();
    var terms = q ? q.split(/\s+/) : [];
    var rows = occ.filter(function (o) {
      if (state.sec && o.sector !== state.sec) return false;
      if (state.grp && String(o.g) !== state.grp) return false;
      if (state.edu && (!o.ep || o.ep.edu !== state.edu)) return false;
      if (state.tag) {
        if (state.tag.indexOf('ai-') === 0) { if (o.ai !== state.tag.slice(3)) return false; }
        else if (o.wef.indexOf(state.tag) < 0) return false;
      }
      if (terms.length) {
        var hay = norm([o.name, o.en, o.desc, sectorBy.get(o.sector).name, o.isco, o.soc, (o.skills || []).map(function (k) { return D.skills[k]; }).join(' ')].join(' '));
        for (var i = 0; i < terms.length; i++) if (hay.indexOf(terms[i]) < 0) return false;
      }
      return true;
    }).map(function (o) {
      // relevansi: semua kata cocok di nama (ID/EN) → tampil lebih dulu
      var nm = norm(o.name + ' ' + o.en);
      var tier = terms.length && !terms.every(function (t) { return nm.indexOf(t) >= 0; }) ? 1 : 0;
      return { o: o, v: vals.get(o.id), tier: tier };
    });
    var dir = state.dir === 'asc' ? 1 : -1;
    var key = state.sort;
    rows.sort(function (a, b) {
      if (a.tier !== b.tier) return a.tier - b.tier;
      var x, y;
      if (key === 'name') { return dir * a.o.name.localeCompare(b.o.name, 'id'); }
      if (key === 'growth') { x = a.o.ep ? a.o.ep.pct : null; y = b.o.ep ? b.o.ep.pct : null; }
      else if (key === 'ai') { x = AI_LEVEL[a.o.ai] || null; y = AI_LEVEL[b.o.ai] || null; }
      else if (key === 'group') { x = a.o.g; y = b.o.g; }
      else { x = a.v ? a.v.v : null; y = b.v ? b.v.v : null; }
      if (x == null && y == null) return 0; if (x == null) return 1; if (y == null) return -1;
      return dir * (x - y);
    });
    return rows;
  }
  function viewPekerjaan() {
    var root = h('div', { class: 'stack' });
    var intro = h('p', { class: 'lead' }, 'Gaji ', h('strong', { text: perLabel() }), ' di ', h('strong', { text: regionName() }), ' dalam ', h('strong', { text: curLabel() }), state.iso ? '. ' : ' (median antarnegara). ', 'Klik baris untuk melihat detail, perbandingan antarnegara, prospek, pendidikan, dan paparan AI.');
    root.appendChild(intro);
    root.appendChild(keyLegend());
    var tb = h('div', { class: 'toolbar' });
    var qi = h('input', { type: 'search', placeholder: 'mis. perawat, data, pilot…', 'aria-label': 'Cari pekerjaan', value: state.q });
    var tableHost = h('div');
    var count = h('span', { class: 'count' });
    var refresh = function () { writeHash(); renderJobsTable(tableHost, count); };
    qi.addEventListener('input', debounce(function () { state.q = qi.value; refresh(); }, 120));
    tb.appendChild(h('label', { class: 'field grow' }, h('span', { text: 'Cari' }), qi));
    function sel(label, key, options) {
      var se = h('select', { 'aria-label': label });
      options.forEach(function (op) { se.appendChild(h('option', { value: op[0], text: op[1] })); });
      se.value = state[key];
      se.addEventListener('change', function () { state[key] = se.value; refresh(); });
      tb.appendChild(h('label', { class: 'field' }, h('span', { text: label }), se));
    }
    sel('Sektor', 'sec', [['', 'Semua sektor']].concat(sectors.map(function (x) { return [x.key, x.name]; })));
    sel('Kelompok ISCO', 'grp', [['', 'Semua kelompok']].concat(Object.keys(GROUPS).map(function (k) { return [k, k + ' · ' + GROUPS[k]]; })));
    sel('Pendidikan (AS)', 'edu', [['', 'Semua jenjang']].concat(['D', 'M', 'B', 'A', 'P', 'S', 'H', 'N'].map(function (k) { return [k, D.edu[k]]; })));
    sel('Tren & AI', 'tag', [['', 'Semua'], ['fast_grow', 'WEF: tumbuh tercepat'], ['big_grow', 'WEF: pertambahan terbesar'], ['fast_decline', 'WEF: menurun tercepat'], ['big_decline', 'WEF: penurunan terbesar'], ['ai-V', 'Paparan AI sangat tinggi'], ['ai-H', 'Paparan AI tinggi'], ['ai-M', 'Paparan AI sedang'], ['ai-L', 'Paparan AI rendah']]);
    var dl = h('button', { class: 'btn', type: 'button', title: 'Unduh tabel yang sedang tampil (CSV)' }, icon('download'), h('span', { text: 'CSV' }));
    dl.addEventListener('click', downloadJobsCsv);
    tb.appendChild(h('div', { class: 'tb-end' }, count, dl));
    root.appendChild(tb);
    root.appendChild(tableHost);
    renderJobsTable(tableHost, count);
    root.appendChild(h('p', { class: 'card-foot' }, 'Pendidikan, proyeksi, dan paparan AI mengacu pada data AS (BLS 2025–35) sebagai gambaran umum profesi; syarat di negara lain bisa berbeda. Lihat tab Metodologi untuk cara estimasi.'));
    return root;
  }
  function renderJobsTable(host, countEl) {
    var rows = filteredJobs();
    countEl.textContent = NF0.format(rows.length) + ' pekerjaan';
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
    t.appendChild(h('thead', null, h('tr', null, th('Pekerjaan', 'name'), th('Kelompok', 'group'), th('Gaji', 'pay', true), th('Rentang P25–P75', null, true), th('Proyeksi AS', 'growth', true), th('Paparan AI', 'ai'))));
    var tbody = h('tbody');
    if (!rows.length) tbody.appendChild(h('tr', null, h('td', { colspan: 6, class: 'empty', text: 'Tidak ada pekerjaan yang cocok. Coba kata kunci lain atau hapus filter.' })));
    rows.forEach(function (r) {
      var o = r.o, v = r.v;
      var tr = h('tr', { tabindex: '0', 'aria-label': o.name + ', ' + (v ? money(v.v) : 'tanpa data') });
      tr.addEventListener('click', function () { selectJob(o.id); });
      tr.addEventListener('keydown', function (e) { if (e.key === 'Enter') selectJob(o.id); });
      var wef = o.wef.map(function (w) { return h('span', { class: 'badge', title: 'WEF Future of Jobs 2025: ' + D.wef[w] }, icon(w.indexOf('grow') >= 0 ? 'up' : 'down'), 'WEF'); });
      tr.appendChild(h('td', null, h('div', { class: 'job-name' }, o.name, ' ', wef), h('div', { class: 'job-en', text: o.en + ' · ' + sectorBy.get(o.sector).name })));
      tr.appendChild(h('td', { class: 'muted small', text: o.g + ' · ' + GROUPS[o.g] }));
      var mini = h('span', { class: 'mini', 'aria-hidden': 'true' }, h('i', { class: v && isEst(v.kind) ? 'dither no-edge' : null, style: { width: (v ? v.v / maxv * 100 : 0) + '%' } }));
      tr.appendChild(h('td', { class: 'num' }, v ? money(v.v) : '–', mini));
      tr.appendChild(h('td', { class: 'num muted small', text: v ? money(v.lo, { compact: true }) + ' – ' + money(v.hi, { compact: true }) : '–' }));
      tr.appendChild(h('td', { class: 'num' }, growth(o.ep ? o.ep.pct : null)));
      tr.appendChild(h('td', { class: 'small' }, o.ai ? aiDots(o.ai) : '–'));
      tbody.appendChild(tr);
    });
    t.appendChild(tbody);
    host.textContent = '';
    host.appendChild(h('div', { class: 'table-wrap' }, t));
  }
  function csvCell(x) { var s2 = String(x == null ? '' : x); return /[",\n]/.test(s2) ? '"' + s2.replace(/"/g, '""') + '"' : s2; }
  function downloadJobsCsv() {
    var rows = filteredJobs();
    var head = ['id', 'pekerjaan', 'nama_en', 'sektor', 'isco08', 'kelompok', 'wilayah', 'mata_uang', 'periode', 'estimasi', 'p25', 'p75', 'proyeksi_as_2025_35_pct', 'paparan_ai', 'pendidikan_as'];
    var lines = [head.join(',')];
    rows.forEach(function (r) {
      var o = r.o, v = r.v;
      lines.push([o.id, o.name, o.en, sectorBy.get(o.sector).name, o.isco, GROUPS[o.g], regionName(), curCode(), perLabel(), v ? Math.round(v.v) : '', v ? Math.round(v.lo) : '', v ? Math.round(v.hi) : '', o.ep ? o.ep.pct : '', D.ai[o.ai] || '', o.ep && o.ep.edu ? D.edu[o.ep.edu] : ''].map(csvCell).join(','));
    });
    var blob = new Blob(['﻿' + lines.join('\n')], { type: 'text/csv;charset=utf-8' });
    var a = h('a', { href: URL.createObjectURL(blob), download: 'gaji-pekerjaan-' + norm(regionName()).replace(/[^a-z0-9]+/g, '-') + '.csv' });
    document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }

  // ---------------------------------------------------------------- NEGARA
  function viewNegara() {
    if (state.iso) return countryProfile(byIso.get(state.iso));
    var root = h('div', { class: 'stack' });
    root.appendChild(h('p', { class: 'lead', text: 'Daftar negara di ' + regionName() + '. Klik baris untuk membuka profil negara (gaji per kelompok jabatan, per sektor, upah minimum, kesenjangan gender, dan estimasi tiap pekerjaan).' }));
    var list = countries.filter(function (c) { return (state.cont === 'ALL' || c.cont === state.cont) && (c.g || c.mw); });
    var key = state.csort, dir = state.cdir === 'asc' ? 1 : -1;
    var get = {
      name: function (c) { return c.name; }, year: function (c) { return c.year || c.mwYear; }, avg: function (c) { return countryAvg(c); },
      mw: function (c) { return c.mw ? conv(c.mw, c) : null; }, gap: function (c) { return c.gap; }, ratio: function (c) { return c.mw && c.avg ? c.mw / c.avg * 100 : null; }
    };
    list.sort(function (a, b) {
      var x = get[key](a), y = get[key](b);
      if (key === 'name') return dir * String(x).localeCompare(String(y), 'id');
      if (x == null && y == null) return 0; if (x == null) return 1; if (y == null) return -1; return dir * (x - y);
    });
    var t = h('table', { class: 'data' });
    function th(label, k, num) {
      var cell = h('th', { class: num ? 'num' : null, scope: 'col' });
      if (key === k) cell.setAttribute('aria-sort', dir > 0 ? 'ascending' : 'descending');
      var b = h('button', { type: 'button' }, label, key === k ? (dir > 0 ? ' ▲' : ' ▼') : '');
      b.addEventListener('click', function () { if (state.csort === k) state.cdir = state.cdir === 'asc' ? 'desc' : 'asc'; else { state.csort = k; state.cdir = k === 'name' ? 'asc' : 'desc'; } render(); });
      cell.appendChild(b); return cell;
    }
    t.appendChild(h('thead', null, h('tr', null, th('Negara', 'name'), th('Tahun data', 'year', true), th('Rata-rata gaji', 'avg', true), th('Upah minimum', 'mw', true), th('UM ÷ rata-rata', 'ratio', true), th('Kesenjangan gender', 'gap', true), h('th', { text: 'Metode' }))));
    var tb = h('tbody');
    list.forEach(function (c) {
      var tr = h('tr', { tabindex: '0' });
      tr.addEventListener('click', function () { selectCountry(c.iso3); });
      tr.addEventListener('keydown', function (e) { if (e.key === 'Enter') selectCountry(c.iso3); });
      tr.appendChild(h('td', null, h('div', { class: 'job-name', text: c.name }), h('div', { class: 'job-en', text: (CONT[c.cont] || '') + (c.reg ? ' · ' + c.reg : '') })));
      tr.appendChild(h('td', { class: 'num' }, c.year && c.year < 2018 ? yearBadge(c) : String(c.year || c.mwYear || '–')));
      tr.appendChild(h('td', { class: 'num', text: money(countryAvg(c)) }));
      tr.appendChild(h('td', { class: 'num', text: c.mw ? money(conv(c.mw, c)) : '–' }));
      tr.appendChild(h('td', { class: 'num', text: get.ratio(c) ? NF0.format(get.ratio(c)) + '%' : '–' }));
      tr.appendChild(h('td', { class: 'num', text: c.gap != null ? NF1.format(c.gap) + '%' : '–' }));
      tr.appendChild(h('td', null, c.method === 'resmi' ? h('span', { class: 'badge ok', title: c.src }, swatch(false), 'Resmi ILO') : c.method === 'estimasi' ? h('span', { class: 'badge est', title: c.src }, swatch(true), 'Struktur estimasi') : h('span', { class: 'badge', text: 'Upah minimum saja' })));
      tb.appendChild(tr);
    });
    t.appendChild(tb);
    root.appendChild(card('Negara · ' + regionName(), list.length + ' negara/wilayah · ' + curLabel() + ' ' + perLabel(), h('div', { class: 'table-wrap' }, t), null, 'Kesenjangan gender = selisih rata-rata gaji bulanan pria vs wanita ÷ rata-rata pria (tanpa penyesuaian jam kerja/jabatan).'));
    return root;
  }

  function countryProfile(c) {
    var root = h('div', { class: 'stack' });
    var head = h('div', { class: 'card' },
      h('div', { class: 'card-head' },
        h('div', null, h('h3', { style: { fontSize: '22px' }, text: c.name }), h('div', { class: 'sub', text: (CONT[c.cont] || '') + (c.reg ? ' · ' + c.reg : '') + (c.cur ? ' · mata uang ' + c.cur : '') })),
        h('div', { class: 'card-tools' }, yearBadge(c), c.method === 'resmi' ? h('span', { class: 'badge ok' }, swatch(false), 'Rincian jabatan resmi ILO') : c.method === 'estimasi' ? h('span', { class: 'badge est' }, swatch(true), 'Struktur jabatan diestimasi') : null,
          h('button', { class: 'btn', type: 'button', onclick: function () { selectCountry(''); } }, icon('close'), h('span', { text: 'Semua negara' })))),
      c.src ? h('p', { class: 'small muted' }, 'Sumber survei: ', c.src, c.cls ? ' · klasifikasi ' + c.cls : '', c.baseYear && c.year !== c.baseYear ? ' · rincian jabatan tahun ' + c.baseYear + ', disesuaikan ke ' + c.year + ' dengan seri rata-rata total ILO' : '') : null,
      c.curNote ? h('p', { class: 'small muted', text: c.curNote }) : null);
    root.appendChild(head);
    if (!c.g) {
      root.appendChild(h('div', { class: 'kpis' }, tile('Upah minimum bulanan', money(conv(c.mw, c)), 'Tahun ' + c.mwYear + ' · ILO', true)));
      root.appendChild(h('p', { class: 'note', text: 'ILO belum memiliki data rata-rata gaji untuk negara ini, sehingga estimasi per pekerjaan tidak tersedia.' }));
      return root;
    }
    var kp = h('div', { class: 'kpis' });
    kp.appendChild(tile('Rata-rata gaji karyawan', money(countryAvg(c)), curLabel() + ' ' + perLabel(), true));
    kp.appendChild(tile('Pria', money(conv(c.avgM, c), { compact: true }), 'rata-rata'));
    kp.appendChild(tile('Wanita', money(conv(c.avgF, c), { compact: true }), c.gap != null ? 'kesenjangan ' + NF1.format(c.gap) + '%' : 'rata-rata'));
    kp.appendChild(tile('Upah minimum', c.mw ? money(conv(c.mw, c), { compact: true }) : '–', c.mw ? 'Tahun ' + c.mwYear + (c.mwNote ? ' · DKI Jakarta' : '') : 'tidak tersedia'));
    kp.appendChild(tile('Kurs (lokal per US$)', c.fx ? NF1.format(c.fx) + ' ' + (c.cur || '') : '–', c.ppp ? 'Faktor PPP: ' + NF1.format(c.ppp) + '× (daya beli)' : 'PPP tidak tersedia'));
    root.appendChild(kp);
    if (c.mwNote) root.appendChild(h('p', { class: 'note', text: c.mwNote }));

    var grpRows = [];
    for (var gi = 1; gi <= 9; gi++) {
      var v = conv(c.g[gi - 1], c);
      var md = c.gMed && c.gMed[gi] ? conv(c.gMed[gi], c) : null;
      var filled = (c.flags || []).some(function (f) { return f.indexOf('isi:') === 0 && f.indexOf(String(gi)) > 0; }) || c.method === 'estimasi';
      grpRows.push({ label: GROUPS[gi], sub: 'ISCO ' + gi + (filled ? ' · diestimasi' : ''), value: v, text: money(v, { compact: true }), est: filled, tip: md ? [['Median', money(md, { compact: true })]] : null });
    }
    var secRows = sectorRowsFor([c]);
    root.appendChild(h('div', { class: 'grid two' },
      chartCard('Rata-rata gaji per kelompok jabatan', 'ISCO-08 · ' + curLabel() + ' ' + perLabel(), grpRows, {}, ['Kelompok', 'Rata-rata'], c.gMed ? 'Arahkan kursor untuk melihat median.' : null),
      chartCard('Rata-rata gaji per sektor (ISIC Rev.4)', c.secYear ? 'Data sektor ' + c.secYear : 'Data sektor tidak tersedia', secRows, {}, ['Sektor', 'Rata-rata'])));

    // pekerjaan bergaji tertinggi & per sektor
    var vals = new Map(occ.map(function (o) { var e = estUSD(c, o); return [o.id, e ? { v: conv(e.v, c), lo: conv(e.lo, c), hi: conv(e.hi, c), kind: e.kind } : null]; }));
    var ranked = occ.filter(function (o) { return vals.get(o.id); }).sort(function (a, b) { return vals.get(b.id).v - vals.get(a.id).v; });
    var rows = ranked.slice(0, 15).map(function (o) { var v = vals.get(o.id); return { label: o.name, sub: sectorBy.get(o.sector).name, value: v.v, text: money(v.v, { compact: true }), est: isEst(v.kind), onClick: function () { selectJob(o.id); } }; });
    var mid = ranked.slice(Math.floor(ranked.length / 2) - 6, Math.floor(ranked.length / 2) + 6).map(function (o) { var v = vals.get(o.id); return { label: o.name, sub: sectorBy.get(o.sector).name, value: v.v, text: money(v.v, { compact: true }), est: isEst(v.kind), onClick: function () { selectJob(o.id); } }; });
    root.appendChild(h('div', { class: 'grid two' },
      chartCard('15 pekerjaan bergaji tertinggi', 'Estimasi di ' + c.name, rows, {}, ['Pekerjaan', 'Gaji']),
      chartCard('Pekerjaan di sekitar median', 'Gambaran gaji "menengah" di ' + c.name, mid, { max: rows.length ? rows[0].value : null }, ['Pekerjaan', 'Gaji'], h('span', null, 'Lihat semua di tab ', h('button', { class: 'linkish', type: 'button', onclick: function () { state.tab = 'pekerjaan'; render(); } }, 'Pekerjaan'), '.'))));
    return root;
  }

  // ---------------------------------------------------------------- SEKTOR
  function viewSektor() {
    var root = h('div', { class: 'stack' });
    var vals = jobValues();
    root.appendChild(h('p', { class: 'lead', text: 'Sembilan belas sektor yang mengelompokkan ' + occ.length + ' pekerjaan. Angka kartu = median estimasi gaji pekerjaan di sektor itu (' + regionName() + ', ' + curLabel() + ' ' + perLabel() + '). Klik kartu untuk melihat daftar pekerjaannya.' }));
    var grid = h('div', { class: 'sector-grid' });
    var official = state.iso === 'USA' || state.iso === 'GBR';
    var secMed = {};
    sectors.forEach(function (sx) { secMed[sx.key] = median(occ.filter(function (o) { return o.sector === sx.key; }).map(function (o) { var v = vals.get(o.id); return v ? v.v : null; })); });
    var secMax = Math.max.apply(null, Object.keys(secMed).map(function (k) { return secMed[k] || 0; }).concat([1]));
    sectors.forEach(function (sx) {
      var jobs = occ.filter(function (o) { return o.sector === sx.key; });
      var vs = jobs.map(function (o) { var v = vals.get(o.id); return v ? v.v : null; }).filter(function (x) { return x != null; });
      var top = jobs.filter(function (o) { return vals.get(o.id); }).sort(function (a, b) { return vals.get(b.id).v - vals.get(a.id).v; })[0];
      var b = h('button', { class: 'sector-card', type: 'button', 'aria-pressed': String(state.sector === sx.key) },
        h('span', { class: 'sc-name', text: sx.name }),
        h('span', { class: 'sc-val', text: money(median(vs), { compact: true }) }),
        h('span', { class: 'sc-bar' + (official ? ' solid-bar' : ' dither no-edge'), 'aria-hidden': 'true', style: { width: ((secMed[sx.key] || 0) / secMax * 100).toFixed(1) + '%', background: official ? 'var(--data)' : null } }),
        h('span', { class: 'sc-meta', text: jobs.length + ' pekerjaan' + (top ? ' · tertinggi: ' + top.name : '') }));
      b.addEventListener('click', function () { state.sector = state.sector === sx.key ? '' : sx.key; render(); });
      grid.appendChild(b);
    });
    root.appendChild(grid);
    if (state.sector) {
      var sx = sectorBy.get(state.sector);
      var rows = occ.filter(function (o) { return o.sector === sx.key && vals.get(o.id); })
        .sort(function (a, b) { return vals.get(b.id).v - vals.get(a.id).v; })
        .map(function (o) { var v = vals.get(o.id); return { label: o.name, sub: o.en, value: v.v, text: money(v.v, { compact: true }), est: isEst(v.kind), onClick: function () { selectJob(o.id); }, tip: [['Rentang (P25–P75)', money(v.lo, { compact: true }) + ' – ' + money(v.hi, { compact: true })]] }; });
      var list = regionCountries(true);
      var isicVals = sx.isic.map(function (L) {
        var arr = list.map(function (c) { return c.sec && c.sec[L] ? conv(c.sec[L], c) : null; }).filter(function (x) { return x != null; });
        return { L: L, v: state.iso ? arr[0] : (arr.length >= 3 ? median(arr) : null), n: arr.length };
      }).filter(function (x) { return x.v != null; });
      var avg = regionAvg();
      var foot = isicVals.length ? 'Rata-rata sektor ISIC terkait di ' + regionName() + ': ' + isicVals.map(function (x) { return D.isic[x.L] + ' ' + money(x.v, { compact: true }); }).join(' · ') + (avg ? ' (rata-rata gaji karyawan semua sektor ' + money(avg, { compact: true }) + ')' : '') + '.' : null;
      root.appendChild(chartCard('Pekerjaan di sektor ' + sx.name, regionName() + ' · ' + curLabel() + ' ' + perLabel(), rows, avg ? { ref: { value: avg, label: 'Rata-rata gaji karyawan ' + money(avg, { compact: true }) } } : {}, ['Pekerjaan', 'Gaji'], foot));
    }
    var list2 = regionCountries(true);
    root.appendChild(chartCard('Rata-rata gaji per sektor ekonomi (ISIC Rev.4)', (state.iso ? regionName() : 'Median antarnegara · ' + regionName()) + ' · data resmi ILOSTAT', sectorRowsFor(list2), {}, ['Sektor', 'Rata-rata'], 'Sektor dengan kurang dari 5 negara berdata tidak ditampilkan pada tampilan wilayah.'));
    return root;
  }

  // ---------------------------------------------------------------- INDONESIA
  function viewIndonesia() {
    var root = h('div', { class: 'stack' });
    var I = D.indonesia, idn = byIso.get('IDN');
    var rp = function (v, compact) { return money(v, { code: 'IDR', compact: compact }); };
    var ump = I.ump.slice().sort(function (a, b) { return b.ump - a.ump; });
    var bpsLast = I.bps[I.bps.length - 1];
    var kp = h('div', { class: 'kpis' });
    kp.appendChild(tile('Rata-rata upah buruh nasional', rp(bpsLast.value, true), bpsLast.label + ' · BPS', true));
    kp.appendChild(tile('UMP ' + I.umpYear + ' tertinggi', rp(ump[0].ump, true), ump[0].prov));
    kp.appendChild(tile('UMP ' + I.umpYear + ' terendah', rp(ump[ump.length - 1].ump, true), ump[ump.length - 1].prov));
    kp.appendChild(tile('Median UMP ' + I.umpYear, rp(median(ump.map(function (x) { return x.ump; })), true), ump.length + ' provinsi'));
    var growthBps = (bpsLast.value / I.bps[0].value - 1) * 100;
    kp.appendChild(tile('Kenaikan upah rata-rata', PCT.format(growthBps) + '%', I.bps[0].label.replace('Rata-rata upah buruh, ', '') + ' → ' + bpsLast.label.replace('Rata-rata upah buruh, ', '')));
    root.appendChild(kp);
    var umpRows = ump.map(function (x) { return { label: x.prov, value: x.ump, text: rp(x.ump), tip: [['vs rata-rata upah buruh nasional', PCT.format((x.ump / bpsLast.value - 1) * 100) + '%']] }; });
    var chart = barChart(umpRows, { compact: true, ref: { value: bpsLast.value, label: 'Rata-rata upah buruh ' + rp(bpsLast.value, true) } });
    var wt = withTable(chart, ['Provinsi', 'UMP ' + I.umpYear], umpRows.map(function (r) { return [r.label, r.text]; }));
    root.appendChild(card('Upah Minimum Provinsi (UMP) ' + I.umpYear, 'Rupiah per bulan · berlaku 1 Januari ' + I.umpYear + ' · garis putus-putus = rata-rata upah buruh nasional (BPS)', wt.body, [wt.tool], 'Sumber: ' + I.umpSource + '. UMK kabupaten/kota bisa lebih tinggi dari UMP.'));

    if (idn && idn.g) {
      var c = idn;
      var toIdr = function (usd) { return usd * c.fx * (state.per === 'y' ? 12 : 1); };
      var grpRows = [];
      for (var gi = 1; gi <= 9; gi++) grpRows.push({ label: GROUPS[gi], sub: 'ISCO ' + gi, value: toIdr(c.g[gi - 1]), text: rp(toIdr(c.g[gi - 1]), true) });
      var secRows = Object.keys(c.sec || {}).map(function (L) { return { label: D.isic[L], sub: 'ISIC ' + L, value: toIdr(c.sec[L]), text: rp(toIdr(c.sec[L]), true) }; }).sort(function (a, b) { return b.value - a.value; });
      root.appendChild(h('div', { class: 'grid two' },
        chartCard('Rata-rata gaji per kelompok jabatan (ILO, ' + c.year + ')', 'Rupiah ' + perLabel() + ' · Sakernas via ILOSTAT', grpRows, {}, ['Kelompok', 'Rata-rata']),
        chartCard('Rata-rata gaji per sektor (ILO, ' + (c.secYear || c.year) + ')', 'Rupiah ' + perLabel() + ' · ISIC Rev.4 (setara KBLI)', secRows, {}, ['Sektor', 'Rata-rata'])));
      var est = occ.map(function (o) { var e = estUSD(c, o); return e ? { o: o, v: toIdr(e.v), lo: toIdr(e.lo), hi: toIdr(e.hi) } : null; }).filter(Boolean).sort(function (a, b) { return b.v - a.v; });
      var jobRows = est.slice(0, 20).map(function (x) { return { label: x.o.name, sub: sectorBy.get(x.o.sector).name, value: x.v, text: rp(x.v, true), est: true, onClick: function () { selectJob(x.o.id); }, tip: [['Rentang (P25–P75)', rp(x.lo, true) + ' – ' + rp(x.hi, true)]] }; });
      var go = h('button', { class: 'btn primary', type: 'button', onclick: function () { state.iso = 'IDN'; state.cont = 'AS'; state.cur = 'LCU'; state.tab = 'pekerjaan'; render(); } }, h('span', { text: 'Lihat semua pekerjaan dalam Rupiah' }), icon('arrow'));
      root.appendChild(card('20 pekerjaan dengan estimasi gaji tertinggi di Indonesia', 'Rupiah ' + perLabel() + ' · estimasi model (data ILO ' + c.year + ')', barChart(jobRows), [go], 'Estimasi mewakili rata-rata nasional (semua ukuran usaha & wilayah). Gaji di kota besar dan perusahaan besar umumnya lebih tinggi.'));
    }
    root.appendChild(h('div', { class: 'note' }, h('strong', { text: 'Catatan definisi. ' }), 'BPS melaporkan "rata-rata upah buruh/karyawan/pegawai" (upah bersih). ILOSTAT mengolah ulang data Sakernas dengan definisi harmonis antarnegara, sehingga angkanya bisa sedikit berbeda dari rilis BPS. ', 'Sumber BPS: ', I.bpsSource, '.'));
    return root;
  }

  // ---------------------------------------------------------------- METODOLOGI
  function viewMetodologi() {
    var p = function (t) { return h('p', { text: t }); };
    var root = h('article', { class: 'card prose' });
    root.appendChild(h('h2', { text: 'Apa yang ditampilkan dashboard ini?' }));
    root.appendChild(p('Dashboard ini menyajikan gaji ' + occ.length + ' jenis pekerjaan yang dikelompokkan ke dalam ' + sectors.length + ' sektor, untuk ' + D.meta.nCountries + ' negara yang memiliki data gaji resmi di ILOSTAT, ditambah data upah minimum. Semua pekerjaan dipetakan ke Klasifikasi Baku Jenis Pekerjaan internasional ISCO-08 (setara KBJI 2014 di Indonesia).'));
    root.appendChild(p('Ada dua jenis angka: (1) data resmi, yaitu rata-rata gaji per kelompok jabatan & sektor dari ILO, serta gaji detail per pekerjaan dari BLS (Amerika Serikat) dan ONS (Inggris); (2) estimasi model untuk pekerjaan spesifik di negara selain AS dan Inggris. Setiap angka diberi label sumbernya.'));
    root.appendChild(h('h2', { text: 'Cara estimasi dihitung' }));
    root.appendChild(h('div', { class: 'formula', text: 'gaji(pekerjaan, negara) = rata-rata gaji kelompok ISCO di negara (ILO)\n                         × faktor relatif pekerjaan\n                         × penyesuaian premi sektor\n\nfaktor relatif  = rata-rata geometrik dari:\n   AS : gaji rata-rata pekerjaan (BLS OEWS 2025) ÷ rata-rata kelompok ISCO-nya di AS\n   UK : gaji rata-rata pekerjaan (ONS ASHE 2026) ÷ rata-rata kelompok ISCO-nya di Inggris\n\npenyesuaian sektor = [ (gaji sektor ÷ rata-rata, di negara itu) ÷ (rasio yang sama di AS/UK) ] ^ 0,5\n                     dibatasi ' + NF2.format(SC[0]) + ' sampai ' + NF2.format(SC[1]) }));
    root.appendChild(h('ol', null,
      h('li', { text: 'ILOSTAT menyediakan rata-rata gaji bulanan karyawan untuk 9 kelompok jabatan ISCO-08 (manajer, profesional, teknisi, tata usaha, jasa & penjualan, pertanian, pengolahan & konstruksi, operator mesin, pekerja kasar) per negara, dalam mata uang lokal, US$, dan PPP$.' }),
      h('li', { text: 'Posisi relatif sebuah pekerjaan di dalam kelompoknya diambil dari data resmi paling rinci di dunia: BLS OEWS (±830 pekerjaan, Mei 2025) dan ONS ASHE (±410 pekerjaan, 2026). Memakai dua negara acuan mengurangi bias struktur gaji khas AS (misalnya dokter yang sangat tinggi).' }),
      h('li', { text: 'Premi sektor menangkap perbedaan antarnegara, misalnya sektor transportasi atau kesehatan yang relatif lebih tinggi di suatu negara. Penyesuaian dibuat parsial (eksponen 0,5) karena kelompok jabatan dan sektor saling berkorelasi.' }),
      h('li', { text: 'Rentang P25–P75 berasal dari sebaran persentil di AS/Inggris untuk pekerjaan yang sama, diterapkan secara proporsional.' }),
      h('li', { text: 'Jika rincian jabatan suatu negara sudah lama tetapi ILO punya rata-rata total yang lebih baru, nilai disesuaikan ke tahun terbaru (hanya bila pertumbuhan tahunannya wajar: −20% s.d. +30%).' }),
      h('li', { text: 'Untuk negara tanpa rincian jabatan (mis. Jepang, China, Selandia Baru), struktur kelompok diambil dari median negara pembanding (benua sama, atau negara bergaji tinggi), lalu dikalikan rata-rata total resmi negara itu. Label: "struktur estimasi".' }),
      h('li', { text: 'Nilai benua/dunia = median antarnegara (hanya data tahun ' + AGG_MIN_YEAR + ' ke atas), bukan rata-rata tertimbang penduduk.' })));
    root.appendChild(h('h2', { text: 'Keterbatasan yang perlu diingat' }));
    root.appendChild(h('ul', null,
      h('li', { text: 'Estimasi menggambarkan rata-rata nasional semua karyawan (termasuk usaha kecil dan daerah), bukan tawaran kerja di kota besar. Portal lowongan biasanya menunjukkan angka lebih tinggi.' }),
      h('li', { text: 'Profesi dengan pasar global (pilot, dokter spesialis, insinyur migas, tenaga asing) cenderung ter-estimasi terlalu rendah di negara berpenghasilan rendah-menengah.' }),
      h('li', { text: 'Definisi gaji mengikuti survei sumber: sebagian negara melaporkan upah bersih (mis. Indonesia, Prancis), sebagian bruto (mis. EU-SILC). Sebagian survei mencakup pekerja paruh waktu.' }),
      h('li', { text: 'Tahun data berbeda antarnegara (lihat lencana "Data 20xx"). Data sebelum 2018 ditandai sebagai data lama.' }),
      h('li', { text: 'Klasifikasi tiap negara bisa menempatkan pekerjaan yang sama di kelompok berbeda (contoh: perawat di Jerman umumnya berlatar vokasi).' }),
      h('li', { text: 'US$ memakai kurs pasar tahun data; PPP$ (paritas daya beli 2021) lebih tepat untuk membandingkan daya beli antarnegara.' }),
      h('li', { text: 'Proyeksi pertumbuhan, pendidikan tipikal, dan paparan AI berasal dari BLS (AS) sebagai gambaran umum profesi.' })));
    root.appendChild(h('h2', { text: 'Sumber data' }));
    var ul = h('ul', { class: 'src-list' });
    D.sources.forEach(function (sr) {
      ul.appendChild(h('li', null, h('a', { href: sr.url, target: '_blank', rel: 'noopener', text: sr.name }), '. ', sr.org, '. ', h('span', { class: 'muted', text: sr.use + ' · Lisensi: ' + sr.license })));
    });
    root.appendChild(ul);
    root.appendChild(h('h2', { text: 'Unduh data' }));
    root.appendChild(h('ul', null,
      h('li', null, h('a', { href: 'data/export/pekerjaan.csv', text: 'pekerjaan.csv' }), ': katalog pekerjaan, faktor, data AS/UK, proyeksi'),
      h('li', null, h('a', { href: 'data/export/negara.csv', text: 'negara.csv' }), ': data per negara (rata-rata, per kelompok, gender, upah minimum)'),
      h('li', null, h('a', { href: 'data/export/sektor_negara.csv', text: 'sektor_negara.csv' }), ': rata-rata gaji per sektor ISIC'),
      h('li', null, h('a', { href: 'data/export/estimasi_gaji_bulanan_usd.csv', text: 'estimasi_gaji_bulanan_usd.csv' }), ': semua estimasi negara × pekerjaan'),
      h('li', null, h('a', { href: 'data/export/dataset.json', text: 'dataset.json' }), ': seluruh dataset dashboard')));
    root.appendChild(h('p', { class: 'muted small', text: 'Tautan unduhan berfungsi saat dashboard dibuka dari folder repo / GitHub Pages. Dataset dibangun ' + D.meta.built + ' dengan scripts/build_data.py.' }));
    root.appendChild(h('h2', { text: 'Lisensi & kutipan' }));
    root.appendChild(p('Kode: MIT. Data mengikuti lisensi masing-masing sumber (ILOSTAT CC BY 4.0, data BLS domain publik, ONS Open Government Licence v3.0). Saat memakai angka estimasi, sebutkan "Peta Gaji Dunia (estimasi model dari ILOSTAT, BLS, ONS)".'));
    return h('div', { class: 'stack' }, root);
  }

  // ---------------------------------------------------------------- DRAWER (detail pekerjaan)
  var drawer = $('#drawer'), backdrop = $('#drawer-backdrop'), lastFocus = null;
  function closeDrawer() {
    drawer.hidden = true; backdrop.hidden = true; state.job = ''; writeHash();
    document.body.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  backdrop.addEventListener('click', closeDrawer);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !drawer.hidden) closeDrawer(); });
  function rangeStrip(p10, p25, p50, p75, p90, mean, fmt) {
    var W = 600, H = 64, pad = 8;
    var lo = p10 || p25, hi = p90 || p75;
    var x = d3.scaleLinear().domain([lo * 0.9, hi * 1.05]).range([pad, W - pad]);
    var sv = s('svg', { viewBox: '0 0 ' + W + ' ' + H, preserveAspectRatio: 'none', role: 'img', 'aria-label': 'Sebaran gaji P10 ' + fmt(p10) + ', median ' + fmt(p50) + ', P90 ' + fmt(p90) });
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
  function openDrawer() {
    var o = byId.get(state.job);
    if (!o) return;
    if (drawer.hidden) lastFocus = document.activeElement;
    drawer.textContent = '';
    var v = jobValues().get(o.id);
    var sx = sectorBy.get(o.sector);
    var closeBtn = h('button', { class: 'btn ghost icon-only', type: 'button', 'aria-label': 'Tutup detail' }, icon('close'));
    closeBtn.addEventListener('click', closeDrawer);
    drawer.appendChild(h('div', { class: 'd-head' }, h('div', null, h('h2', { id: 'drawer-title', text: o.name }), h('div', { class: 'd-en', text: o.en })), closeBtn));
    var meta = h('div', { class: 'd-meta' }, h('span', { class: 'chip', text: sx.name }), h('span', { class: 'chip', text: 'ISCO-08 ' + o.isco + ' · ' + GROUPS[o.g] }), h('span', { class: 'chip', text: 'Tingkat keterampilan ILO ' + D.skillLevel[o.g] }), h('span', { class: 'chip', text: 'SOC ' + o.soc + (o.uk ? ' · SOC2020 ' + o.uk.soc : '') }));
    drawer.appendChild(meta);
    drawer.appendChild(h('p', { class: 'd-desc', text: o.desc }));

    // estimasi di wilayah aktif
    var sec1 = h('section', null, h('h3', { text: 'Gaji di ' + regionName() }));
    if (v) {
      sec1.appendChild(h('div', { class: 'd-big', text: money(v.v) }));
      sec1.appendChild(h('p', { class: 'd-sub' }, h('span', { text: curLabel() + ' ' + perLabel() + '. Separuh pekerja di tengah: ' + money(v.lo, { compact: true }) + ' sampai ' + money(v.hi, { compact: true }) + ' (P25 sampai P75).' }), badgeFor(v.kind)));
      if (state.iso) {
        var c = byIso.get(state.iso);
        if (v.kind === 'model' || v.kind === 'struktur') {
          var base = conv(c.g[o.g - 1], c), adj = sectorAdj(c, o);
          sec1.appendChild(h('details', { class: 'how' }, h('summary', { text: 'Cara angka ini dihitung' }),
            h('p', { class: 'note' }, 'Rata-rata kelompok "', GROUPS[o.g], '" di ', c.name, ' ', money(base, { compact: true }), ' × posisi pekerjaan ini di dalam kelompoknya ', NF1.format(o.f * 100) + '%', ' (acuan ', o.fBasis, ')', adj !== 1 ? ' × penyesuaian sektor ' + NF1.format(adj * 100) + '%' : '', ' = ', money(v.v, { compact: true }), '. Data tahun ', String(c.year), '.')));
        }
      } else {
        sec1.appendChild(h('p', { class: 'small muted', style: { marginTop: '8px' }, text: 'Median dari ' + v.n + ' negara dengan data tahun ' + AGG_MIN_YEAR + ' ke atas. Pilih satu negara di filter atas untuk angka negara tertentu.' }));
      }
    } else sec1.appendChild(h('p', { class: 'muted', text: 'Tidak ada data untuk wilayah ini.' }));
    drawer.appendChild(sec1);

    // perbandingan antarnegara
    var cur = state.cur === 'LCU' ? 'USD' : state.cur;
    var focus = state.iso ? byIso.get(state.iso).cont : state.cont;
    var pool = salC.filter(function (c) { return focus === 'ALL' || c.cont === focus; });
    var cvals = pool.map(function (c) { var e = estUSD(c, o); return e ? { c: c, v: conv(e.v, c, cur), kind: e.kind } : null; }).filter(function (x) { return x && x.v != null; }).sort(function (a, b) { return b.v - a.v; });
    var sec2 = h('section', null, h('h3', { text: 'Perbandingan antarnegara · ' + (focus === 'ALL' ? 'dunia' : CONT[focus]) }));
    var showAll = false;
    var host = h('div');
    function drawCmp() {
      var arr = cvals;
      if (!showAll && arr.length > 16) {
        var sel = arr.filter(function (x) { return x.c.iso3 === state.iso; });
        arr = arr.slice(0, 15);
        if (sel.length && arr.indexOf(sel[0]) < 0) arr = arr.concat(sel);
      }
      var rows = arr.map(function (x) { return { label: x.c.name, sub: 'data ' + x.c.year + (x.kind === 'bls' ? ' · resmi BLS' : x.kind === 'ons' ? ' · resmi ONS' : ''), value: x.v, text: money(x.v, { code: cur, compact: true }), est: isEst(x.kind), hl: x.c.iso3 === state.iso, onClick: function () { selectCountry(x.c.iso3); } }; });
      host.textContent = '';
      host.appendChild(barChart(rows, { emph: !!state.iso, compact: true, max: cvals.length ? cvals[0].v : null }));
      if (cvals.length > 16) host.appendChild(h('button', { class: 'linkish', type: 'button', onclick: function () { showAll = !showAll; drawCmp(); } }, showAll ? 'Tampilkan 15 teratas' : 'Tampilkan semua ' + cvals.length + ' negara'));
    }
    drawCmp();
    sec2.appendChild(host);
    sec2.appendChild(h('p', { class: 'small muted', text: (cur === 'PPP' ? 'PPP$' : 'US$') + ' ' + perLabel() + (state.cur === 'LCU' ? ' (perbandingan memakai US$)' : '') + '. Klik negara untuk memilihnya.' }));
    drawer.appendChild(sec2);

    // data resmi acuan
    var sec3 = h('section', null, h('h3', { text: 'Data resmi acuan' }));
    if (o.us) {
      var usd = function (x) { return money(x == null ? null : (state.per === 'y' ? x : x / 12), { code: 'USD', compact: true }); };
      sec3.appendChild(h('p', null, h('strong', { text: 'Amerika Serikat: BLS OEWS Mei 2025' }), h('span', { class: 'muted', text: ' · ' + o.us.title })));
      sec3.appendChild(rangeStrip(o.us.p10, o.us.p25, o.us.p50, o.us.p75, o.us.p90, o.us.mean, usd));
      sec3.appendChild(h('dl', { class: 'kv' },
        h('div', null, h('dt', { text: 'Rata-rata' }), h('dd', { text: usd(o.us.mean) })),
        h('div', null, h('dt', { text: 'Median' }), h('dd', { text: usd(o.us.p50) })),
        h('div', null, h('dt', { text: 'Jumlah pekerja (AS)' }), h('dd', { text: NF0.format(o.us.emp) }))));
    }
    if (o.uk) {
      var gbp = function (x) { return x == null ? '–' : money(state.per === 'y' ? x : x / 12, { code: 'GBP', compact: true }); };
      sec3.appendChild(h('p', { style: { marginTop: '14px' } }, h('strong', { text: 'Inggris: ONS ASHE 2026 (sementara), pekerja penuh waktu' }), h('span', { class: 'muted', text: ' · SOC2020 ' + o.uk.soc + ' ' + o.uk.title })));
      sec3.appendChild(h('dl', { class: 'kv' },
        h('div', null, h('dt', { text: 'Rata-rata' + (o.uk.meanImputed ? ' (diimputasi)' : '') }), h('dd', { text: gbp(o.uk.mean) })),
        h('div', null, h('dt', { text: 'Median' }), h('dd', { text: gbp(o.uk.median) })),
        h('div', null, h('dt', { text: 'P25 – P75' }), h('dd', { text: o.uk.p25 && o.uk.p75 ? gbp(o.uk.p25) + ' – ' + gbp(o.uk.p75) : '–' })),
        h('div', null, h('dt', { text: 'Jumlah pekerja' }), h('dd', { text: o.uk.jobsK ? NF0.format(o.uk.jobsK * 1000) : 'n/a' }))));
    }
    if (!o.us && !o.uk) sec3.appendChild(h('p', { class: 'muted', text: 'Tidak ada data rinci resmi; estimasi memakai rata-rata kelompok.' }));
    drawer.appendChild(sec3);

    // prospek & syarat
    if (o.ep) {
      var e = o.ep;
      drawer.appendChild(h('section', null, h('h3', { text: 'Prospek & persyaratan (AS · BLS 2025–35)' }),
        h('dl', { class: 'kv' },
          h('div', null, h('dt', { text: 'Proyeksi lapangan kerja 2025–35' }), h('dd', null, growth(e.pct))),
          h('div', null, h('dt', { text: 'Lowongan per tahun (AS)' }), h('dd', { text: e.open != null ? NF0.format(e.open * 1000) : '–' })),
          h('div', null, h('dt', { text: 'Pendidikan tipikal' }), h('dd', { text: e.edu ? D.edu[e.edu] : '–' })),
          h('div', null, h('dt', { text: 'Pengalaman terkait' }), h('dd', { text: e.exp ? D.exper[e.exp] : '–' })),
          h('div', null, h('dt', { text: 'Pelatihan di tempat kerja' }), h('dd', { text: e.train ? D.train[e.train] : '–' })))));
    }
    // AI & WEF & skills
    var sec5 = h('section', null, h('h3', { text: 'Tren & keterampilan' }));
    var dl2 = h('dl', { class: 'kv' });
    dl2.appendChild(h('div', null, h('dt', { text: 'Paparan relatif terhadap AI (BLS)' }), h('dd', null, o.ai ? aiDots(o.ai) : '–')));
    dl2.appendChild(h('div', null, h('dt', { text: 'WEF Future of Jobs 2025' }), h('dd', { text: o.wef.length ? o.wef.map(function (w) { return D.wef[w]; }).join(', ') : 'Tidak disebut' })));
    sec5.appendChild(dl2);
    sec5.appendChild(h('p', { class: 'small muted', style: { margin: '8px 0' }, text: 'Paparan AI menunjukkan seberapa banyak tugas pekerjaan ini bisa dibantu atau dikerjakan AI dibanding pekerjaan lain, bukan ramalan hilangnya pekerjaan.' }));
    sec5.appendChild(h('div', { class: 'chips' }, (o.skills || []).map(function (k) { return h('span', { class: 'chip', text: D.skills[k] || k }); })));
    drawer.appendChild(sec5);

    drawer.hidden = false; backdrop.hidden = false;
    document.body.style.overflow = 'hidden';
    drawer.scrollTop = 0;
    closeBtn.focus();
  }
  // perangkap fokus sederhana di drawer
  drawer.addEventListener('keydown', function (e) {
    if (e.key !== 'Tab') return;
    var f = $$('button, a[href], select, input, [tabindex="0"]', drawer).filter(function (x) { return !x.disabled && x.offsetParent !== null; });
    if (!f.length) return;
    if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
  });

  // ---------------------------------------------------------------- render
  var VIEWS = { ringkasan: viewRingkasan, pekerjaan: viewPekerjaan, negara: viewNegara, sektor: viewSektor, indonesia: viewIndonesia, metodologi: viewMetodologi };
  function render() {
    if (!VIEWS[state.tab]) state.tab = 'ringkasan';
    hideTip();
    syncFilters();
    var focusQ = document.activeElement && document.activeElement.type === 'search';
    view.textContent = '';
    view.appendChild(VIEWS[state.tab]());
    if (focusQ) { var qi = $('input[type="search"]', view); if (qi) { qi.focus(); qi.setSelectionRange(qi.value.length, qi.value.length); } }
    writeHash();
    if (state.job && drawer.hidden) openDrawer();
    else if (state.job && !drawer.hidden) openDrawer();
  }
  window.addEventListener('resize', debounce(function () { if (state.tab === 'ringkasan') render(); }, 250));
  window.addEventListener('hashchange', function () { var before = JSON.stringify(state); readHash(); if (JSON.stringify(state) !== before) render(); });

  var fs = $('#foot-sources');
  fs.textContent = 'Sumber: ILOSTAT (ILO, CC BY 4.0) · U.S. BLS OEWS 2025 & Proyeksi 2025–35 · ONS ASHE 2026 · WEF Future of Jobs 2025 · BPS & SK Gubernur (UMP 2027). Estimasi per pekerjaan adalah hasil model; lihat Metodologi.';
  $('#foot-build').textContent = 'Dataset dibangun ' + D.meta.built + ' · ' + D.meta.nOccupations + ' pekerjaan · ' + D.meta.nCountries + ' negara · Kode MIT.';

  readHash();
  buildFilters();
  render();
})();
