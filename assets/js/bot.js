/*
  Hybrid data assistant for World Salary Map.
  - When WORKER_URL is configured, sends the question plus a compact dynamic context
    built from window.DASHBOARD_DATA and window.WSM to the Cloudflare Worker proxy
    (Gemini primary, Groq failover).
  - When WORKER_URL is empty, offline, or the proxy is unavailable/rate-limited, falls back
    automatically to a local bilingual rule engine with zero external requests.
  Used by both the landing page (/) and the dashboard (/dashboard/).
*/
// Paste your deployed Cloudflare Worker URL here (e.g. "https://world-salary-bot.yourname.workers.dev").
// Leave empty ("") to stay 100% local.
const WORKER_URL = "https://world-salary-bot.febrianggicaesarimmanuel.workers.dev/";

(function () {
  "use strict";
  const D = window.DASHBOARD_DATA;
  const W = window.WSM;
  if (!D || !W || document.getElementById("wsm-bot-root")) return;

  const HAS_RAIL = !!document.getElementById("tabs");

  const ICON_SVG =
    '<svg class="wsm-bot-ico" viewBox="0 0 32 32" aria-hidden="true">' +
    '<circle cx="16" cy="16" r="15" fill="#0B1026"/>' +
    '<circle cx="16" cy="16" r="10" fill="none" stroke="#22D3EE" stroke-width="1.8"/>' +
    '<path d="M6 16h20M16 6c2.8 2.8 4.2 6.2 4.2 10S18.8 23.2 16 26M16 6c-2.8 2.8-4.2 6.2-4.2 10s1.4 7.2 4.2 10" fill="none" stroke="#22D3EE" stroke-width="1.4"/>' +
    '<circle cx="24" cy="8.5" r="3.6" fill="#A3E635" stroke="#0B1026" stroke-width="1.3"/>' +
    "</svg>";

  const UI = {
    id: {
      launch: "Tanya Asisten",
      title: "Asisten Gaji",
      close: "Tutup",
      nudge: "Halo, saya Asisten Gaji World Salary Map. Tanya gaji profesi di suatu negara, paparan GenAI, UMP Indonesia, atau proyeksi 2029.",
      nudgeClose: "Tutup notifikasi",
      intro: `Tanyakan gaji ${D.meta.nOccupations} profesi di ${D.meta.nCountries} negara, paparan tugas GenAI, perbandingan negara, UMP 2027 Indonesia, atau proyeksi tenaga kerja 2029.`,
      label: "Pertanyaan Anda",
      placeholder: "Contoh: Gaji kasir di Indonesia? atau pekerjaan paling terpapar AI",
      send: "Kirim",
      you: "Anda",
      bot: "Asisten Gaji",
      thinking: "Menyusun jawaban...",
      suggestions: [
        "Gaji kasir di Indonesia?",
        "Pekerjaan paling terpapar GenAI?",
        "Bandingkan Indonesia dan Jepang",
        "UMP 2027 tertinggi dan terendah?",
        "Profesi yang AI-resilient?"
      ],
      footReady: "Pertanyaan dikirim ke layanan AI (Gemini atau Groq). Jangan tulis data pribadi.",
      footLocal: "Mode lokal: Tidak ada AI yang terlibat.",
      footAi: (prov) => `Dijawab AI (${prov === "groq" ? "Groq" : "Gemini"}) berdasarkan data World Salary Map.`,
      help: "Coba sebut profesi dan negara (misalnya \"gaji dokter di Indonesia\", \"software developer di Jepang\"), bandingkan dua negara, tanya \"UMP 2027\", \"paling terpapar GenAI\", \"AI-resilient\", atau \"metode 2029\"."
    },
    en: {
      launch: "Ask Assistant",
      title: "Salary Assistant",
      close: "Close",
      nudge: "Hi, I'm the World Salary Map assistant. Ask about occupation pay by country, GenAI task exposure, Indonesia UMP 2027, or 2029 outlooks.",
      nudgeClose: "Dismiss notification",
      intro: `Ask about pay for ${D.meta.nOccupations} occupations across ${D.meta.nCountries} countries, GenAI task exposure, country comparisons, Indonesia 2027 UMP, or 2029 employment outlooks.`,
      label: "Your question",
      placeholder: "Example: Cashier pay in Indonesia? or jobs most exposed to GenAI",
      send: "Send",
      you: "You",
      bot: "Salary Assistant",
      thinking: "Writing answer...",
      suggestions: [
        "Cashier pay in Indonesia?",
        "Jobs most exposed to GenAI?",
        "Compare Indonesia and Japan",
        "Highest and lowest Indonesia UMP?",
        "Which jobs are AI-resilient?"
      ],
      footReady: "Questions are sent to an AI service (Gemini or Groq). Do not include personal data.",
      footLocal: "Local mode: No AI involved.",
      footAi: (prov) => `Answered by AI (${prov === "groq" ? "Groq" : "Gemini"}) from World Salary Map data.`,
      help: "Try naming an occupation and country (e.g. \"cashier in Indonesia\", \"software developer in Japan\"), comparing two countries, or asking about \"most exposed to GenAI\", \"AI-resilient\", \"Indonesia UMP\", or \"2029 forecast method\"."
    }
  };

  const COUNTRY_ALIASES = {
    indo: "IDN", indonesia: "IDN", ri: "IDN",
    amerika: "USA", "amerika serikat": "USA", amrik: "USA", us: "USA", usa: "USA", "united states": "USA",
    inggris: "GBR", uk: "GBR", britain: "GBR", "united kingdom": "GBR",
    jepang: "JPN", japan: "JPN",
    jerman: "DEU", germany: "DEU",
    singapura: "SGP", singapore: "SGP", sg: "SGP",
    malaysia: "MYS", malay: "MYS",
    vietnam: "VNM", "viet nam": "VNM",
    thailand: "THA", filipina: "PHL", philippines: "PHL",
    india: "IND", china: "CHN", tiongkok: "CHN", cina: "CHN",
    korea: "KOR", "korea selatan": "KOR", korsel: "KOR", "south korea": "KOR",
    australia: "AUS", aussie: "AUS", kanada: "CAN", canada: "CAN",
    prancis: "FRA", perancis: "FRA", france: "FRA",
    belanda: "NLD", netherlands: "NLD", swiss: "CHE", switzerland: "CHE",
    brasil: "BRA", brazil: "BRA", nigeria: "NGA", norwegia: "NOR", norway: "NOR"
  };

  const css = `
.wsm-bot-launch {
  position: fixed; z-index: 45; right: ${HAS_RAIL ? "104px" : "18px"}; bottom: 18px;
  display: inline-flex; align-items: center; gap: 8px; min-height: 46px; padding: 7px 15px;
  border-radius: 999px; border: 1px solid rgba(34, 211, 238, 0.45);
  background: rgba(11, 16, 38, 0.92); color: #F0FDFF; backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);
  font: 600 14px/1 "Space Grotesk", "Open Sans", system-ui, sans-serif; cursor: pointer;
  box-shadow: 0 10px 26px rgba(11, 16, 38, 0.34); touch-action: manipulation;
  transition: transform 200ms ease, border-color 200ms ease;
}
.wsm-bot-launch:hover { border-color: #A3E635; transform: translateY(-1px); }
.wsm-bot-launch[aria-expanded="true"] { display: none; }
/* the job drawer is modal: keep the assistant from covering it */
.drawer:not([hidden]) ~ #wsm-bot-root { display: none; }
.wsm-bot-launch .wsm-bot-ico { width: 26px; height: 26px; margin-left: -4px; flex: 0 0 auto; }
.wsm-bot-dot {
  position: absolute; top: 2px; right: 4px; width: 9px; height: 9px; border-radius: 999px;
  background: #A3E635; border: 2px solid #0B1026; pointer-events: none;
}
.wsm-bot-launch:not(.has-nudge) .wsm-bot-dot { display: none; }
.wsm-nudge {
  position: fixed; z-index: 45; right: ${HAS_RAIL ? "104px" : "18px"}; bottom: 74px;
  width: min(312px, calc(100vw - 32px)); display: flex; align-items: flex-start; gap: 6px;
  padding: 10px 8px 10px 12px; border-radius: 14px;
  background: rgba(255, 255, 255, 0.92); color: #0B1026; border: 1px solid rgba(14, 116, 144, 0.25);
  backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px);
  box-shadow: 0 12px 30px rgba(11, 16, 38, 0.18); font: 500 13.5px/1.45 "Open Sans", system-ui, sans-serif;
  opacity: 0; transform: translateY(8px); transition: opacity 220ms ease, transform 220ms ease;
}
[data-theme="dark"] .wsm-nudge {
  background: rgba(20, 26, 58, 0.92); color: #F0FDFF; border-color: rgba(34, 211, 238, 0.3);
}
.wsm-nudge.is-open { opacity: 1; transform: translateY(0); }
.wsm-nudge[hidden] { display: none !important; }
.wsm-nudge-open {
  flex: 1 1 auto; min-width: 0; border: 0; padding: 0; background: transparent; color: inherit;
  font: inherit; text-align: left; cursor: pointer; display: flex; align-items: flex-start; gap: 10px;
}
.wsm-nudge-open .wsm-bot-ico { width: 28px; height: 28px; flex: 0 0 auto; margin-top: 2px; }
.wsm-nudge-x {
  flex: 0 0 auto; min-width: 32px; min-height: 32px; border: 0; border-radius: 8px;
  background: transparent; color: inherit; opacity: 0.72; font: 700 18px/1 system-ui, sans-serif; cursor: pointer;
}
.wsm-nudge-x:hover { opacity: 1; background: rgba(14, 116, 144, 0.12); }
.wsm-panel {
  position: fixed; z-index: 60; right: ${HAS_RAIL ? "104px" : "18px"}; bottom: 18px;
  width: min(415px, calc(100vw - 24px)); height: min(565px, calc(100vh - 36px));
  display: flex; flex-direction: column; overflow: hidden; border-radius: 16px;
  background: rgba(248, 251, 255, 0.95); color: #0B1026; border: 1px solid rgba(14, 116, 144, 0.28);
  backdrop-filter: blur(18px); -webkit-backdrop-filter: blur(18px);
  box-shadow: 0 20px 48px rgba(11, 16, 38, 0.28); font: 400 14px/1.5 "Open Sans", system-ui, sans-serif;
}
[data-theme="dark"] .wsm-panel {
  background: rgba(16, 22, 49, 0.96); color: #F0FDFF; border-color: rgba(34, 211, 238, 0.32);
}
.wsm-panel[hidden] { display: none !important; }
.wsm-head {
  display: flex; align-items: center; justify-content: space-between; gap: 10px;
  padding: 12px 14px; background: #0B1026; color: #F0FDFF; border-bottom: 1px solid rgba(34, 211, 238, 0.25);
}
.wsm-head-left { display: flex; align-items: center; gap: 9px; min-width: 0; }
.wsm-head-left .wsm-bot-ico { width: 26px; height: 26px; flex: 0 0 auto; }
.wsm-head h2 { margin: 0; font: 600 15px/1.2 "Space Grotesk", system-ui, sans-serif; color: #F0FDFF; }
.wsm-close {
  min-width: 34px; min-height: 34px; border: 1px solid rgba(34, 211, 238, 0.3); border-radius: 8px;
  background: transparent; color: #F0FDFF; font: 600 18px/1 system-ui, sans-serif; cursor: pointer;
}
.wsm-close:hover { background: rgba(34, 211, 238, 0.14); }
.wsm-log {
  flex: 1 1 auto; overflow-y: auto; padding: 12px 14px; display: flex; flex-direction: column; gap: 10px;
}
.wsm-msg { max-width: 92%; padding: 9px 12px; border-radius: 12px; white-space: pre-wrap; word-break: break-word; }
.wsm-msg.bot {
  align-self: flex-start; background: rgba(255, 255, 255, 0.88); color: #0B1026;
  border: 1px solid rgba(14, 116, 144, 0.2);
}
[data-theme="dark"] .wsm-msg.bot {
  background: rgba(27, 35, 74, 0.88); color: #F0FDFF; border-color: rgba(34, 211, 238, 0.24);
}
.wsm-msg.user { align-self: flex-end; background: #0E7490; color: #FFFFFF; }
[data-theme="dark"] .wsm-msg.user { background: #155E75; color: #F0FDFF; }
.wsm-msg-who { display: block; font-size: 11px; font-weight: 700; opacity: 0.72; margin-bottom: 3px; text-transform: uppercase; letter-spacing: 0.03em; }
.wsm-chips { display: flex; flex-wrap: wrap; gap: 6px; padding: 8px 14px; border-top: 1px solid rgba(14, 116, 144, 0.16); }
.wsm-chip {
  padding: 5px 10px; border-radius: 999px; border: 1px solid rgba(14, 116, 144, 0.3);
  background: rgba(14, 116, 144, 0.08); color: inherit; font: 500 12px/1.25 "Open Sans", system-ui, sans-serif; cursor: pointer;
}
.wsm-chip:hover { border-color: #0E7490; background: rgba(14, 116, 144, 0.18); }
[data-theme="dark"] .wsm-chip { border-color: rgba(34, 211, 238, 0.32); background: rgba(34, 211, 238, 0.1); }
.wsm-form { display: flex; gap: 6px; padding: 10px 12px; border-top: 1px solid rgba(14, 116, 144, 0.18); }
.wsm-input {
  flex: 1 1 auto; min-width: 0; min-height: 40px; padding: 8px 10px; border-radius: 10px;
  border: 1px solid rgba(14, 116, 144, 0.3); background: rgba(255, 255, 255, 0.9); color: #0B1026;
  font: 400 13.5px/1.3 "Open Sans", system-ui, sans-serif;
}
[data-theme="dark"] .wsm-input { background: rgba(11, 16, 38, 0.85); color: #F0FDFF; border-color: rgba(34, 211, 238, 0.35); }
.wsm-input:focus { outline: 2px solid #22D3EE; outline-offset: 1px; }
.wsm-send {
  min-height: 40px; padding: 0 14px; border: 0; border-radius: 10px; background: #0E7490; color: #FFFFFF;
  font: 600 13.5px/1 "Space Grotesk", system-ui, sans-serif; cursor: pointer;
}
.wsm-send:hover { background: #155E75; }
.wsm-send:disabled { opacity: 0.55; cursor: default; }
.wsm-foot { padding: 6px 14px 8px; font-size: 11.5px; opacity: 0.78; border-top: 1px solid rgba(14, 116, 144, 0.14); }
@media (max-width: 900px) {
  .wsm-bot-launch { right: 12px; bottom: ${HAS_RAIL ? "76px" : "14px"}; }
  .wsm-nudge { right: 12px; bottom: ${HAS_RAIL ? "132px" : "70px"}; }
  .wsm-panel { right: 8px; bottom: ${HAS_RAIL ? "74px" : "10px"}; width: calc(100vw - 16px); height: min(70vh, 510px); }
}
@media (prefers-reduced-motion: reduce) {
  .wsm-bot-launch, .wsm-nudge { transition: none; }
}
`;

  function getLang() {
    const htmlLang = document.documentElement.lang || "";
    if (htmlLang.toLowerCase().startsWith("en")) return "en";
    if (htmlLang.toLowerCase().startsWith("id")) return "id";
    return W.savedLang();
  }

  function norm(s) {
    return W.norm(s).replace(/[^a-z0-9\s-]/g, " ").replace(/\s+/g, " ").trim();
  }

  function nf(v, d, lang) {
    return Number(v).toLocaleString(lang === "en" ? "en-US" : "id-ID", { minimumFractionDigits: d, maximumFractionDigits: d });
  }

  function fmtUSD(v, lang) {
    return v == null ? "–" : "US$ " + nf(v, 0, lang);
  }

  function cName(c, lang) { return W.NAMES.country(D, lang, c); }
  function jName(o, lang) { return W.NAMES.job(D, lang, o); }
  // Readable names for the pay basis codes used in the data.
  const BASIS = {
    id: { bls: "data resmi BLS", ons: "data resmi ONS", ons_imputed: "imputasi ONS", model: "estimasi model", imputed_group: "estimasi dengan kelompok diimputasi" },
    en: { bls: "official BLS data", ons: "official ONS data", ons_imputed: "imputed ONS mean", model: "model estimate", imputed_group: "estimate with an imputed group" }
  };

  const byIso = new Map(D.countries.map((c) => [c.iso3, c]));
  const history = [];

  function findCountries(q) {
    const low = " " + norm(q) + " ";
    const hits = [];
    const seen = new Set();
    const add = (c) => { if (c && !seen.has(c.iso3)) { seen.add(c.iso3); hits.push(c); } };

    for (const [alias, iso] of Object.entries(COUNTRY_ALIASES)) {
      if (low.includes(" " + alias + " ")) add(byIso.get(iso));
    }
    for (const c of D.countries) {
      const nId = norm(c.name);
      const nEn = norm(c.nameEn || "");
      if ((nId.length >= 4 && low.includes(" " + nId + " ")) || (nEn.length >= 4 && low.includes(" " + nEn + " "))) {
        add(c);
      }
    }
    // ISO codes count only in capitals: "and", "are" and "per" are also Andorra, the UAE and Peru.
    for (const code of String(q).match(/\b[A-Z]{3}\b/g) || []) add(byIso.get(code));
    return hits;
  }

  function findOccupations(q) {
    const low = norm(q);
    const words = low.split(" ").filter((w) => w.length >= 3);
    const scored = [];
    for (const o of D.occupations) {
      const nId = norm(o.name);
      const nEn = norm(o.en);
      let score = 0;
      if (low.includes(nId) && nId.length >= 4) score += 10 + nId.length;
      if (low.includes(nEn) && nEn.length >= 4) score += 10 + nEn.length;
      if (!score) {
        const jWords = new Set([...nId.split(" "), ...nEn.split(" ")].filter((w) => w.length >= 4));
        let overlap = 0;
        for (const w of words) if (jWords.has(w)) overlap++;
        if (overlap >= 2) score = overlap * 4;
        else if (overlap === 1 && words.some((w) => jWords.has(w) && w.length >= 6)) score = 3;
      }
      if (score > 0) scored.push({ o, score });
    }
    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, 5).map((x) => x.o);
  }

  function getSelectedState() {
    const selC = document.getElementById("sel-country") || document.getElementById("f-country");
    const selJ = document.getElementById("sel-job");
    const c = selC && selC.value && byIso.has(selC.value) ? byIso.get(selC.value) : null;
    const j = selJ && selJ.value ? D.occupations.find((o) => o.id === selJ.value) : null;
    return { country: c, job: j };
  }

  function buildContext(question) {
    const sel = getSelectedState();
    const cs = findCountries(question);
    const js = findOccupations(question);
    if (sel.country && !cs.some((x) => x.iso3 === sel.country.iso3)) cs.push(sel.country);
    if (sel.job && !js.some((x) => x.id === sel.job.id)) js.push(sel.job);
    if (!cs.length) cs.push(byIso.get("IDN") || D.countries[0], byIso.get("USA"));

    const topGenAI = [...D.occupations].sort((a, b) => b.genAI.score - a.genAI.score).slice(0, 8);
    const resilient = D.occupations.filter((o) => o.aiClass === "resilient").slice(0, 10);
    const ump = D.indonesia && D.indonesia.ump ? D.indonesia.ump : [];
    const umpSorted = [...ump].sort((a, b) => b.ump - a.ump);

    const lines = [
      `Dataset: World Salary Map (${D.meta.nCountries} countries with pay data, ${D.meta.nOccupations} occupations; ${D.occupations.filter((o) => o.genAI.score >= 0.5).length} jobs have GenAI task exposure >= 50/100).`,
      `Top GenAI exposure (0-100): ` + topGenAI.map((o) => `${o.en}/${o.name} ${Math.round(o.genAI.score * 100)}`).join("; "),
      `AI-resilient examples: ` + resilient.map((o) => `${o.en}/${o.name}`).join(", "),
      umpSorted.length ? `Indonesia UMP ${D.indonesia.umpYear}: highest ${umpSorted[0].prov} Rp ${Number(umpSorted[0].ump).toLocaleString("en-US")}, lowest ${umpSorted[umpSorted.length - 1].prov} Rp ${Number(umpSorted[umpSorted.length - 1].ump).toLocaleString("en-US")}.` : "",
      "Matched/Selected Countries:"
    ];

    for (const c of cs.slice(0, 4)) {
      if (!c) continue;
      lines.push(`- ${c.nameEn || c.name} (${c.iso3}): avg_monthly_usd=${c.avg ?? "N/A"}, gap_pct=${c.gap ?? "N/A"}, min_wage_usd=${c.mw ?? "N/A"}, cur=${c.cur || "USD"}, year=${c.year || "N/A"}`);
    }

    if (js.length) {
      lines.push("Matched/Selected Occupations (pay estimates & 2029 group outlook in matched countries):");
      for (const o of js.slice(0, 4)) {
        const payParts = cs.slice(0, 3).map((c) => {
          if (!c) return "";
          const e = W.estUSD(D, c, o);
          const ol = W.outlook(c, o);
          return `${c.iso3}: ${e ? "US$" + Math.round(e.v) + "/mo (" + e.kind + ")" : "N/A"}${ol ? `, 2029_decline_prob=${Math.round(ol.decline * 100)}%${ol.regional ? " (regional reference, no local history)" : ""}` : ""}`;
        }).filter(Boolean).join(" | ");
        lines.push(`- ${o.en} / ${o.name} (ISCO ${o.isco}): GenAI=${Math.round(o.genAI.score * 100)}/100, FO=${o.fo != null ? Math.round(o.fo * 100) + "%" : "N/A"}, LLM=${o.llm != null ? Math.round(o.llm * 100) + "%" : "N/A"}, class=${o.aiClass || "other"} | ${payParts}`);
      }
    }

    return lines.filter(Boolean).join("\n");
  }

  function answerLocal(question, lang) {
    const t = UI[lang];
    const low = norm(question);
    const sel = getSelectedState();
    const cs = findCountries(question);
    const js = findOccupations(question);

    // 1. Occupation + Country (or selected country)
    if (js.length >= 1 && (cs.length >= 1 || /gaji|salary|pay|upah|berap|how much|di sini|negara ini|this country/.test(low))) {
      const o = js[0];
      const c = cs[0] || sel.country || byIso.get("IDN") || D.countries[0];
      const e = W.estUSD(D, c, o);
      const ol = W.outlook(c, o);
      const gen = Math.round(o.genAI.score * 100);
      const payStr = e ? fmtUSD(e.v, lang) : "–";
      const localStr = e && c.fx && c.cur && c.cur !== "USD" ? ` (~${c.cur} ${nf(e.v * c.fx, 0, lang)})` : "";
      const olStr = ol
        ? (lang === "id"
          ? ` Peluang kelompok pekerjaan (ISCO ${ol.code}) menyusut hingga 2029: ${nf(ol.decline * 100, 1, lang)}%${ol.regional ? " (acuan kawasan)" : ""}.`
          : ` 2029 contraction probability for occupation group ISCO ${ol.code}: ${nf(ol.decline * 100, 1, lang)}%${ol.regional ? " (regional reference)" : ""}.`)
        : "";
      return lang === "id"
        ? `Perkiraan gaji ${jName(o, lang)} di ${cName(c, lang)} (${c.iso3}): ${payStr}/bulan${localStr} (${e ? BASIS.id[e.kind] : "tidak tersedia"}). Skor paparan tugas GenAI: ${gen}/100.${olStr}`
        : `Estimated monthly pay for ${jName(o, lang)} in ${cName(c, lang)} (${c.iso3}): ${payStr}/month${localStr} (${e ? BASIS.en[e.kind] : "unavailable"}). GenAI task exposure score: ${gen}/100.${olStr}`;
    }

    // 2. Indonesia UMP 2027
    if (/\bump\b|\bumr\b|upah minimum/.test(low) && D.indonesia && D.indonesia.ump) {
      const sorted = [...D.indonesia.ump].sort((a, b) => b.ump - a.ump);
      const hi = sorted[0], lo = sorted[sorted.length - 1];
      return lang === "id"
        ? `UMP ${D.indonesia.umpYear} Indonesia (38 provinsi): tertinggi ${hi.prov} Rp ${nf(hi.ump, 0, lang)}/bulan dan terendah ${lo.prov} Rp ${nf(lo.ump, 0, lang)}/bulan. Rata-rata upah nasional BPS (Agustus 2026): Rp 3.420.000/bulan.`
        : `Indonesia ${D.indonesia.umpYear} provincial minimum wages (38 provinces): highest is ${hi.prov} at IDR ${nf(hi.ump, 0, lang)}/month and lowest is ${lo.prov} at IDR ${nf(lo.ump, 0, lang)}/month.`;
    }

    // 3. Compare two countries
    if (cs.length >= 2) {
      const list = cs.slice(0, 3);
      const head = lang === "id" ? "Perbandingan rata-rata gaji bulanan (USD):\n" : "Monthly average pay comparison (USD):\n";
      return head + list.map((c) =>
        `${cName(c, lang)} (${c.iso3}): ${fmtUSD(c.avg, lang)}${lang === "id" ? "/bulan" : "/month"}${c.gap != null ? `, gender pay gap ${nf(c.gap, 1, lang)}%` : ""}${c.mw != null ? `, ${lang === "id" ? "upah minimum" : "minimum wage"} ${fmtUSD(c.mw, lang)}` : ""}`
      ).join("\n");
    }

    // 4. Top GenAI exposure
    if (/terpapar|exposed|exposure|risiko tinggi|high risk|tertinggi/.test(low) && /ai|genai|otomatis|autom/.test(low)) {
      const top = [...D.occupations].sort((a, b) => b.genAI.score - a.genAI.score).slice(0, 5);
      return (lang === "id" ? "5 profesi dengan skor paparan tugas GenAI tertinggi (0-100): " : "Top 5 occupations by GenAI task exposure score (0-100): ") +
        top.map((o, i) => `${i + 1}. ${jName(o, lang)} (${Math.round(o.genAI.score * 100)}/100)`).join(", ") + ".";
    }

    // 5. AI-resilient jobs
    if (/resilient|aman|safe|tahan/.test(low)) {
      const res = D.occupations.filter((o) => o.aiClass === "resilient").slice(0, 8);
      return (lang === "id" ? `Ada ${D.occupations.filter((o) => o.aiClass === "resilient").length} profesi berstatus AI-resilient, antara lain: ` : `There are ${D.occupations.filter((o) => o.aiClass === "resilient").length} AI-resilient occupations, including: `) +
        res.map((o) => jName(o, lang)).join(", ") + ".";
    }

    // 6. Single country summary
    if (cs.length === 1) {
      const c = cs[0];
      return lang === "id"
        ? `${cName(c, lang)} (${c.iso3}): rata-rata gaji bulanan ${fmtUSD(c.avg, lang)}${c.gap != null ? `, gender pay gap ${nf(c.gap, 1, lang)}%` : ""}${c.mw != null ? `, upah minimum ${fmtUSD(c.mw, lang)}/bulan` : ""}. Coba sebutkan juga nama profesi (misalnya "gaji kasir di ${cName(c, lang)}") untuk estimasi per pekerjaan.`
        : `${cName(c, lang)} (${c.iso3}): average monthly pay ${fmtUSD(c.avg, lang)}${c.gap != null ? `, gender pay gap ${nf(c.gap, 1, lang)}%` : ""}${c.mw != null ? `, minimum wage ${fmtUSD(c.mw, lang)}/month` : ""}. Name an occupation too (e.g. "cashier in ${cName(c, lang)}") for job-specific pay.`;
    }

    // 7. Single occupation summary
    if (js.length === 1) {
      const o = js[0];
      const gen = Math.round(o.genAI.score * 100);
      const us = o.direct && o.direct.USA, usMo = us ? us.v : null;
      return lang === "id"
        ? `${jName(o, lang)} (ISCO ${o.isco}): skor paparan tugas GenAI ${gen}/100${o.fo != null ? `, probabilitas komputerisasi Frey & Osborne ${Math.round(o.fo * 100)}%` : ""}${usMo != null ? `, rata-rata AS ${fmtUSD(usMo, lang)}/bulan` : ""}. Sebutkan negara untuk melihat estimasi gajinya di negara tersebut.`
        : `${jName(o, lang)} (ISCO ${o.isco}): GenAI task exposure ${gen}/100${o.fo != null ? `, Frey & Osborne computerisation probability ${Math.round(o.fo * 100)}%` : ""}${usMo != null ? `, US mean ${fmtUSD(usMo, lang)}/month` : ""}. Add a country name to see its local pay estimate.`;
    }

    // 8. Method / 2029 forecast
    if (/metode|method|2029|ramal|forecast|proyeksi|sumber|source/.test(low)) {
      return lang === "id"
        ? "World Salary Map memisahkan skor paparan tugas GenAI (ILO-NASK 2025, 3.265 tugas) dari proyeksi tenaga kerja kelompok pekerjaan hingga 2029 (panel ILOSTAT + validasi bergulir). Estimasi gaji menggabungkan rata-rata kelompok ISCO negara (ILO) dengan rasio relatif AS/Inggris dan premi sektor yang diredam."
        : "World Salary Map separates global GenAI task exposure (ILO-NASK 2025, 3,265 tasks) from 2029 local occupation-group employment forecasts (ILOSTAT panels with rolling validation). Pay estimates combine national ISCO group means with US/UK relative ratios and a damped sector premium.";
    }

    return t.help;
  }

  async function ask(question) {
    const lang = getLang();
    if (WORKER_URL) {
      try {
        const sel = getSelectedState();
        const selTxt = [
          sel.job ? `Job: ${sel.job.en} (${sel.job.name})` : "",
          sel.country ? `Country: ${sel.country.nameEn || sel.country.name} (${sel.country.iso3})` : ""
        ].filter(Boolean).join("; ");
        const res = await fetch(WORKER_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            question,
            lang,
            context: buildContext(question),
            selected: selTxt,
            history: history.slice(-4)
          }),
          signal: AbortSignal.timeout(15000)
        });
        if (res.ok) {
          const body = await res.json();
          if (body && body.reply) {
            return { text: body.reply, mode: "ai", provider: body.provider || "gemini" };
          }
        }
      } catch (_) {
        // Fallback to local engine
      }
    }
    return { text: answerLocal(question, lang), mode: "local" };
  }

  const style = document.createElement("style");
  style.textContent = css;
  document.head.appendChild(style);

  const root = document.createElement("div");
  root.id = "wsm-bot-root";
  root.innerHTML =
    `<button type="button" class="wsm-bot-launch has-nudge" id="wsm-bot-launch" aria-expanded="false" aria-controls="wsm-bot-panel">${ICON_SVG}<span id="wsm-bot-launch-lbl"></span><span class="wsm-bot-dot" aria-hidden="true"></span></button>` +
    `<div class="wsm-nudge" id="wsm-bot-nudge" hidden>` +
      `<button type="button" class="wsm-nudge-open" id="wsm-nudge-open">${ICON_SVG}<span id="wsm-nudge-txt"></span></button>` +
      `<button type="button" class="wsm-nudge-x" id="wsm-nudge-x" aria-label="Close">×</button>` +
    `</div>` +
    `<section class="wsm-panel" id="wsm-bot-panel" role="dialog" aria-labelledby="wsm-bot-title" hidden>` +
      `<div class="wsm-head"><div class="wsm-head-left">${ICON_SVG}<h2 id="wsm-bot-title"></h2></div><button type="button" class="wsm-close" id="wsm-bot-close" aria-label="Close">×</button></div>` +
      `<div class="wsm-log" id="wsm-bot-log" aria-live="polite"></div>` +
      `<div class="wsm-chips" id="wsm-bot-chips"></div>` +
      `<form class="wsm-form" id="wsm-bot-form">` +
        `<input class="wsm-input" id="wsm-bot-input" type="text" autocomplete="off" maxlength="400">` +
        `<button type="submit" class="wsm-send" id="wsm-bot-send"></button>` +
      `</form>` +
      `<div class="wsm-foot" id="wsm-bot-foot"></div>` +
    `</section>`;
  document.body.appendChild(root);

  const launch = document.getElementById("wsm-bot-launch");
  const launchLbl = document.getElementById("wsm-bot-launch-lbl");
  const nudge = document.getElementById("wsm-bot-nudge");
  const nudgeOpen = document.getElementById("wsm-nudge-open");
  const nudgeTxt = document.getElementById("wsm-nudge-txt");
  const nudgeX = document.getElementById("wsm-nudge-x");
  const panel = document.getElementById("wsm-bot-panel");
  const titleEl = document.getElementById("wsm-bot-title");
  const closeBtn = document.getElementById("wsm-bot-close");
  const log = document.getElementById("wsm-bot-log");
  const chips = document.getElementById("wsm-bot-chips");
  const form = document.getElementById("wsm-bot-form");
  const input = document.getElementById("wsm-bot-input");
  const sendBtn = document.getElementById("wsm-bot-send");
  const foot = document.getElementById("wsm-bot-foot");

  let introAdded = false;
  let lastFootMode = { mode: WORKER_URL ? "ready" : "local" };
  const footText = (t) => lastFootMode.mode === "ai" ? t.footAi(lastFootMode.provider) : lastFootMode.mode === "ready" ? t.footReady : t.footLocal;

  function renderStrings() {
    const t = UI[getLang()];
    launchLbl.textContent = t.launch;
    titleEl.textContent = t.title;
    closeBtn.setAttribute("aria-label", t.close);
    nudgeTxt.textContent = t.nudge;
    nudgeX.setAttribute("aria-label", t.nudgeClose);
    input.setAttribute("aria-label", t.label);
    input.placeholder = t.placeholder;
    sendBtn.textContent = t.send;
    foot.textContent = footText(t);
    chips.innerHTML = "";
    t.suggestions.forEach((q) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "wsm-chip";
      b.textContent = q;
      b.addEventListener("click", () => submitQuestion(q));
      chips.appendChild(b);
    });
  }

  function addMsg(role, text) {
    const t = UI[getLang()];
    const div = document.createElement("div");
    div.className = "wsm-msg " + (role === "user" ? "user" : "bot");
    const who = document.createElement("span");
    who.className = "wsm-msg-who";
    who.textContent = role === "user" ? t.you : t.bot;
    const body = document.createElement("span");
    body.textContent = text;
    div.appendChild(who);
    div.appendChild(body);
    log.appendChild(div);
    log.scrollTop = log.scrollHeight;
    return body;
  }

  function dismissNudge() {
    nudge.classList.remove("is-open");
    nudge.hidden = true;
    launch.classList.remove("has-nudge");
    try { sessionStorage.setItem("wsm-bot-nudge", "1"); } catch (_) {}
  }

  function openPanel() {
    dismissNudge();
    panel.hidden = false;
    launch.setAttribute("aria-expanded", "true");
    if (!introAdded) {
      introAdded = true;
      addMsg("bot", UI[getLang()].intro);
    }
    input.focus();
  }

  function closePanel() {
    panel.hidden = true;
    launch.setAttribute("aria-expanded", "false");
    launch.focus();
  }

  async function submitQuestion(raw) {
    const q = String(raw || "").trim();
    if (!q || sendBtn.disabled) return;
    if (panel.hidden) openPanel();
    input.value = "";
    addMsg("user", q);
    const t = UI[getLang()];
    const replyEl = addMsg("bot", t.thinking);
    sendBtn.disabled = true;
    try {
      const res = await ask(q);
      replyEl.textContent = res.text;
      lastFootMode = res;
      foot.textContent = footText(UI[getLang()]);
      history.push({ role: "user", text: q }, { role: "assistant", text: res.text });
    } finally {
      sendBtn.disabled = false;
      log.scrollTop = log.scrollHeight;
      input.focus();
    }
  }

  launch.addEventListener("click", openPanel);
  nudgeOpen.addEventListener("click", openPanel);
  nudgeX.addEventListener("click", dismissNudge);
  closeBtn.addEventListener("click", closePanel);
  form.addEventListener("submit", (e) => { e.preventDefault(); submitQuestion(input.value); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !panel.hidden) closePanel(); });

  renderStrings();
  new MutationObserver(renderStrings).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });

  try {
    if (!sessionStorage.getItem("wsm-bot-nudge")) {
      // Muncul setelah pengunjung mulai menggulir, bukan menutupi jawaban pertama.
      window.addEventListener("scroll", () => setTimeout(() => {
        if (panel.hidden && !sessionStorage.getItem("wsm-bot-nudge")) {
          nudge.hidden = false;
          requestAnimationFrame(() => nudge.classList.add("is-open"));
        }
      }, 900), { once: true, passive: true });
    } else {
      launch.classList.remove("has-nudge");
    }
  } catch (_) {}
})();
