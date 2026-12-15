#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
World Salary Map: analisis risiko AI per pekerjaan dan uji klaim "future proof".

Dipanggil oleh build_data.py (fungsi enrich). Bisa juga dijalankan sendiri untuk ringkasan:
    python scripts/ai_analysis.py

Sumber (data/raw):
  frey_osborne_2017.csv          probability of computerisation 702 pekerjaan (Frey & Osborne 2017, TFSC)
  eloundou_2024_llm_exposure.csv LLM exposure per pekerjaan (Eloundou dkk. 2024, Science)
  pew_2025_ai_jobs.csv           persepsi publik & pakar AS (Pew Research Center 2025)
  ipsos_2026_ai_monitor.csv      persepsi pekerja 32 negara (Ipsos AI Monitor 2026)
  public_claims_media_id.csv     korpus kecil klaim "tidak tergantikan AI" di media daring Indonesia
Ditambah data per pekerjaan yang sudah ada: proyeksi BLS 2025-35, kategori AI exposure BLS, tag WEF 2025.

Aturan (ambang ditulis di sini agar bisa diperiksa):
  uji klaim sektor : tiga sinyal per sektor (median pekerjaan di sektor itu)
                     generative AI  rendah < 0,30 <= sedang < 0,45 <= tinggi (LLM exposure)
                     otomatisasi   rendah < 0,30 <= sedang; tinggi bila median >= 0,70 atau >= 50% pekerjaan > 0,70
                     permintaan    naik bila proyeksi AS >= +2%; melemah bila < -2% dan WEF tidak tumbuh;
                                   campuran bila < -2% tetapi WEF tumbuh; di antara -2% dan +2% ditentukan oleh
                                   tag WEF (tumbuh > menurun = naik, menurun > tumbuh = melemah, sama = stabil)
                     didukung = >= 2 sinyal baik dan 0 sinyal buruk; tidak didukung = >= 2 sinyal buruk; selain itu sebagian
  risiko tinggi : peluang Frey & Osborne > 0,70 (ambang "high risk" di makalah aslinya)
  AI-resilient      : peluang FO < 0,30 DAN LLM exposure (beta manusia) < 0,30 DAN kategori AI BLS Rendah/Sedang
                  DAN proyeksi lapangan kerja AS 2025-35 tidak turun
Cakrawala: Frey & Osborne menyebut "satu atau dua dekade" sejak 2013 (2023-2033); tahun 2029 ada di dalamnya.
Bukti terkini yang dipakai untuk memeriksa: proyeksi BLS 2025-35 dan WEF Future of Jobs 2025 (2025-2030).
"""
import csv
import os
import statistics

HERE = os.path.dirname(os.path.abspath(__file__))
RAW = os.path.join(os.path.dirname(HERE), "data", "raw")

FO_HIGH, FO_LOW = 0.70, 0.30
LLM_LOW, LLM_HIGH = 0.30, 0.50

# Padanan kode SOC 2018 (katalog) ke kode yang dipakai Frey & Osborne (campuran SOC 2010 & agregat).
# Beberapa kode digabung (nilai = rata-rata). None = tidak ada padanan di daftar 702 pekerjaan.
PHYS = ["29-1060"]
FO_XWALK = {
    "15-1252": ["15-1132", "15-1133"], "15-1254": ["15-1179"], "15-1255": ["15-1179"], "15-2051": ["15-2041"],
    "15-1243": ["15-1141"], "15-1211": ["15-1121"], "15-1242": ["15-1141"], "15-1244": ["15-1142"], "15-1241": ["15-1179"],
    "15-1212": ["15-1179"], "15-1253": ["15-1799"], "15-1251": ["15-1131"], "15-1232": ["15-1150"], "15-1231": ["15-1150"],
    "15-1221": ["15-1111"], "15-1299": ["15-1799"],
    "29-1215": PHYS, "29-1216": PHYS, "29-1221": PHYS, "29-1249": PHYS, "29-1211": PHYS, "29-1223": PHYS,
    "29-1218": PHYS, "29-1224": PHYS, "29-1213": PHYS, "29-1212": PHYS,
    "29-1141": ["29-1111"], "29-1171": ["29-1111"], "29-1161": ["29-1111"], "19-3033": ["19-3031"],
    "29-2010": ["29-2011", "29-2012"], "29-2034": ["29-2037"], "29-2043": ["29-2041"], "29-1292": ["29-2021"],
    "29-2072": ["29-2071"], "31-1120": ["31-1011", "39-9021"], "31-1131": None,
    "25-2052": ["25-2053", "25-2054"], "25-1194": ["25-1000"], "25-3041": ["25-3999"], "25-9045": ["25-9041"],
    "25-4022": ["25-4021"], "13-2020": ["13-2021"], "11-3012": ["11-3011"], "11-3013": ["11-3011"],
    "13-1082": ["13-1199"], "13-1071": ["13-1078"], "13-1020": ["13-1021", "13-1022", "13-1023"], "11-2032": ["11-2031"],
    "51-9161": ["51-4011"], "51-2028": ["51-2022"], "51-2090": ["51-2092"], "19-4012": ["19-4011"], "45-3031": ["45-3011"],
    "45-2091": ["45-2090"], "45-2092": ["45-2090"], "45-2093": ["45-2090"], "47-2231": None, "49-9081": None,
    "53-3052": ["53-3021"], "53-3054": ["53-3041"], "53-7065": ["43-5081"], "39-7010": ["39-7011", "39-7012"],
    "35-3023": ["35-3021", "35-3022"], "19-5011": ["29-9011"], "27-3023": ["27-3021", "27-3022"],
    "21-1018": ["21-1011", "21-1014"], "21-1094": ["21-1091"],
}
# Padanan untuk data Eloundou (O*NET-SOC 2019): awalan kode yang dirata-ratakan.
EL_XWALK = {"29-1249": ["29-124"], "29-2010": ["29-201"], "31-1120": ["31-112"], "25-2052": ["25-205"], "25-1000": ["25-1"],
            "25-9045": ["25-904"], "13-2020": ["13-202"], "13-1020": ["13-102"], "51-2028": ["51-202"], "51-2090": ["51-209"],
            "39-7010": ["39-701"], "21-1018": ["21-1011", "21-1014"]}

SAFE_WORDS = ["tak bisa gantikan", "tidak bisa digantikan", "tak bisa digantikan", "tidak akan tergantikan", "tak akan gantikan",
              "tak dapat gantikan", "tidak dapat tergantikan", "aman dari", "mustahil digantikan", "susah digantikan"]
MIXED_WORDS = ["bisa dan tidak bisa"]
THREAT_WORDS = ["terancam", "rentan", "akan hilang", "digantikan ai"]


def read_raw(name):
    with open(os.path.join(RAW, name), newline="", encoding="utf-8") as f:
        lines = [ln for ln in f if not ln.startswith("#")]
    return list(csv.DictReader(lines))


def mean(xs):
    xs = [x for x in xs if x is not None]
    return sum(xs) / len(xs) if xs else None


def med(xs):
    xs = [x for x in xs if x is not None]
    return statistics.median(xs) if xs else None


def r(x, nd=3):
    return None if x is None else round(x, nd)


def title_stance(title):
    """Klasifikasi leksikon sederhana atas judul (untuk dibandingkan dengan kode manual)."""
    t = title.lower()
    if any(w in t for w in MIXED_WORDS):
        return "campuran"
    if any(w in t for w in SAFE_WORDS):
        return "aman"
    if any(w in t for w in THREAT_WORDS):
        return "terancam"
    return "berubah"


def enrich(occupations, sector_keys):
    """Tambahkan kolom AI ke setiap pekerjaan dan kembalikan ringkasan studi."""
    fo = {x["soc"]: (float(x["probability"]), x["occupation"]) for x in read_raw("frey_osborne_2017.csv")}
    el_rows = read_raw("eloundou_2024_llm_exposure.csv")

    def fo_lookup(soc):
        if soc in fo:
            return [soc]
        return FO_XWALK.get(soc)

    def el_lookup(soc):
        exact = [float(x["beta_human"]) for x in el_rows if x["onet_soc"][:7] == soc]
        if exact:
            return mean(exact), "exact"
        pre = EL_XWALK.get(soc)
        if not pre:
            return None, None
        vals = [float(x["beta_human"]) for x in el_rows if any(x["onet_soc"].startswith(p) for p in pre)]
        return mean(vals), "group"

    for o in occupations:
        codes = fo_lookup(o["soc"])
        if codes:
            ps = [fo[c][0] for c in codes if c in fo]
            o["fo"] = r(mean(ps), 4) if ps else None
            o["foSoc"] = [c for c in codes if c in fo]
            o["foTitle"] = "; ".join(fo[c][1] for c in codes if c in fo)
        else:
            o["fo"], o["foSoc"], o["foTitle"] = None, [], ""
        llm, how = el_lookup(o["soc"])
        o["llm"] = r(llm, 3)
        pct = (o.get("ep") or {}).get("pct")
        down = [pct is not None and pct < 0,
                any(w in ("fast_decline", "big_decline") for w in o["wef"]),
                (o["llm"] is not None and o["llm"] >= LLM_HIGH) or o.get("ai") in ("H", "V")]
        up = [o["fo"] is not None and o["fo"] < FO_LOW,
              o["llm"] is not None and o["llm"] < LLM_LOW,
              o.get("ai") in ("L", "M"),
              pct is not None and pct >= 0]
        o["aiEvDown"] = [int(x) for x in down]
        o["aiEvUp"] = [int(x) for x in up]
        if o["fo"] is None:
            o["aiClass"] = "na"
        elif o["fo"] > FO_HIGH:
            o["aiClass"] = "high"
        elif all(up):
            o["aiClass"] = "resilient"
        elif o["fo"] < FO_LOW:
            o["aiClass"] = "low"
        else:
            o["aiClass"] = "mid"

    # ---------------- ringkasan per sektor (uji klaim) ----------------
    media = read_raw("public_claims_media_id.csv")
    claims = {k: 0 for k in sector_keys}
    for m in media:
        if m["stance_manual"] in ("aman", "campuran"):
            for s in filter(None, m["sectors"].split(";")):
                claims[s] = claims.get(s, 0) + 1
    sectors = []
    for k in sector_keys:
        jobs = [o for o in occupations if o["sector"] == k]
        fos = [o["fo"] for o in jobs if o["fo"] is not None]
        llms = [o["llm"] for o in jobs if o["llm"] is not None]
        e25 = sum((o.get("ep") or {}).get("emp25") or 0 for o in jobs)
        e35 = sum((o.get("ep") or {}).get("emp35") or 0 for o in jobs)
        growth = (e35 / e25 - 1) * 100 if e25 else None
        share_high = sum(1 for x in fos if x > FO_HIGH) / len(fos) if fos else None
        mfo, mllm = med(fos), med(llms)
        wg = sum(1 for o in jobs if any(w in ("fast_grow", "big_grow") for w in o["wef"]))
        wd = sum(1 for o in jobs if any(w in ("fast_decline", "big_decline") for w in o["wef"]))
        # tiga sinyal terpisah: generative AI, otomatisasi (mesin & perangkat lunak), dan permintaan tenaga kerja
        gen = "low" if mllm is not None and mllm < LLM_LOW else ("high" if mllm is not None and mllm >= 0.45 else "mid")
        auto = "low" if mfo is not None and mfo < FO_LOW else ("high" if (mfo is not None and mfo >= FO_HIGH) or (share_high or 0) >= 0.5 else "mid")
        if growth is not None and growth >= 2:
            demand = "up"
        elif growth is not None and growth < -2 and wg <= wd:
            demand = "down"
        elif growth is not None and growth < -2:
            demand = "mixed"
        elif wg > wd:
            demand = "up"
        elif wd > wg:
            demand = "down"
        else:
            demand = "flat"
        pro = (gen == "low") + (auto == "low") + (demand == "up")
        con = (gen == "high") + (auto == "high") + (demand == "down")
        verdict = "supported" if pro >= 2 and con == 0 else ("not_supported" if con >= 2 else "partly")
        sectors.append({
            "key": k, "n": len(jobs), "nFo": len(fos), "medFo": r(mfo), "shareHigh": r(share_high), "medLlm": r(mllm),
            "shareLlmHigh": r(sum(1 for x in llms if x >= LLM_HIGH) / len(llms) if llms else None),
            "growth": r(growth, 1), "wefGrow": wg, "wefDecline": wd, "gen": gen, "auto": auto, "demand": demand,
            "nResilient": sum(1 for o in jobs if o["aiClass"] == "resilient"),
            "nHigh": sum(1 for o in jobs if o["aiClass"] == "high"),
            "claims": claims.get(k, 0), "verdict": verdict,
        })

    # ---------------- persepsi publik ----------------
    byid = {o["id"]: o for o in occupations}
    pew = []
    for p in read_raw("pew_2025_ai_jobs.csv"):
        ids = [i for i in p["catalog_ids"].split(";") if i in byid]
        pew.append({"en": p["occupation_en"], "id": p["occupation_id"], "public": int(p["public_pct"]), "experts": int(p["experts_pct"]),
                    "ids": ids, "fo": r(mean([byid[i]["fo"] for i in ids]), 3), "llm": r(mean([byid[i]["llm"] for i in ids]), 3)})
    ipsos = [{"iso3": x["iso3"], "country": x["country"], "replace": int(x["replace_job_5y_pct"]), "change": int(x["change_job_5y_pct"])}
             for x in read_raw("ipsos_2026_ai_monitor.csv")]
    items, agree = [], 0
    for m in media:
        auto = title_stance(m["title"])
        agree += auto == m["stance_manual"]
        items.append({"date": m["date"], "outlet": m["outlet"], "title": m["title"], "url": m["url"],
                      "sectors": [s for s in m["sectors"].split(";") if s], "stance": m["stance_manual"], "auto": auto})
    stance_count = {}
    for it in items:
        stance_count[it["stance"]] = stance_count.get(it["stance"], 0) + 1

    n_fo = sum(1 for o in occupations if o["fo"] is not None)
    high = [o for o in occupations if o["aiClass"] == "high"]
    emp_all = sum((o.get("us") or {}).get("emp") or 0 for o in occupations if o["fo"] is not None)
    emp_high = sum((o.get("us") or {}).get("emp") or 0 for o in high)
    return {
        "thresholds": {"foHigh": FO_HIGH, "foLow": FO_LOW, "llmLow": LLM_LOW, "llmHigh": LLM_HIGH},
        "counts": {"withFo": n_fo, "high": len(high), "resilient": sum(1 for o in occupations if o["aiClass"] == "resilient"),
                   "low": sum(1 for o in occupations if o["aiClass"] in ("low", "resilient")),
                   "highCorroborated": sum(1 for o in high if sum(o["aiEvDown"]) >= 2),
                   "withLlm": sum(1 for o in occupations if o["llm"] is not None),
                   "usEmpShareHigh": r(emp_high / emp_all, 3) if emp_all else None},
        "sectors": sectors, "pew": pew, "ipsos": ipsos,
        "media": {"items": items, "stances": stance_count, "agreement": r(agree / len(items), 3) if items else None},
    }


if __name__ == "__main__":
    import sys
    sys.path.insert(0, HERE)
    print("Jalankan build_data.py untuk membangun dataset lengkap; skrip ini dipanggil dari sana.")
