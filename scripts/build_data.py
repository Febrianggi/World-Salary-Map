#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
World Salary Map: membangun dataset dashboard dari data mentah.

Input  : data/raw/*            (data resmi ILOSTAT, BLS, ONS, BPS/Pemprov + metadata negara)
         scripts/catalog_*.py  (katalog 322 pekerjaan: nama, sektor, kode ISCO/SOC, deskripsi)
Output : data/data.js          (window.DASHBOARD_DATA, dipakai kedua halaman)
         data/detail.js        (rincian yang hanya dimuat dashboard)
         data/history.js       (riwayat dan contoh tugas, dimuat saat panel pekerjaan dibuka)
         data/export/*.csv|json (salinan rapi untuk diunduh / dianalisis ulang)

Hanya memakai library standar Python 3.8+.
Jalankan dari folder repo:  python3 scripts/build_data.py

Kolom data mentah (untuk memperbarui data; kolom `cs` = checksum baris, opsional):
  ilo_occ_mean.csv    iso3, year, cls (versi ISCO), src (kode sumber ILO, label di ilo_sources.csv),
                      ng (jumlah kelompok berdata), fx (mata uang lokal per US$), ppp (rasio PPP$ terhadap US$),
                      T, M, F (rata-rata total/pria/wanita, US$ per bulan), G1..G9, G0 (per kelompok ISCO, US$),
                      ly, lT, lfx, lppp (tahun & nilai rata-rata total terbaru, untuk pembaruan ke tahun terkini)
  ilo_occ_median.csv  iso3, year, T, G1..G9 (median, US$ per bulan)
  ilo_total.csv       iso3, ly, T, M, F, fx, ppp, by, bT (rata-rata total terbaru, dan nilainya pada tahun rincian jabatan)
  ilo_sector.csv      iso3, year, TOT, SA..SU (rata-rata per seksi ISIC Rev.4, US$ per bulan)
  ilo_minwage.csv     iso3, year, usd, lcu, ppp (upah minimum bulanan)
  bls_oews_2025.csv   soc, title, employ, amw (rata-rata tahunan US$), p10, p25, p50, p75, p90
  bls_ep_2025_35.csv  code, type, emp25, emp35, pct, open, wage, edu, exp, train
  ons_ashe_2026p_ft.csv  code (SOC 2020), desc, jobs (ribu), median, mean, p10, p25, p75, p90 (GBP per tahun)
  indonesia_ump_2027.csv provinsi, ump_2027
Jika nama file berganti tahun, sesuaikan nama file di skrip ini.
"""
import csv
import json
import math
import os
import statistics
import sys
from collections import defaultdict

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
RAW = os.path.join(ROOT, "data", "raw")
OUT = os.path.join(ROOT, "data")
EXP = os.path.join(OUT, "export")
sys.path.insert(0, HERE)
import catalog_rows  # noqa: E402
import catalog_text  # noqa: E402
import catalog_text_en  # noqa: E402
import ai_analysis  # noqa: E402
import method_content  # noqa: E402
import careers  # noqa: E402
import forecast_model  # noqa: E402

BUILD_DATE = "2026-12-25"

# --------------------------------------------------------------------------------------
# Label & klasifikasi
# --------------------------------------------------------------------------------------
GROUPS = {  # ISCO-08 kelompok besar (nama mengikuti KBJI 2014)
    1: "Manajer",
    2: "Profesional",
    3: "Teknisi & Asisten Profesional",
    4: "Tenaga Tata Usaha",
    5: "Tenaga Usaha Jasa & Penjualan",
    6: "Pekerja Terampil Pertanian, Kehutanan & Perikanan",
    7: "Pekerja Pengolahan, Kerajinan & Konstruksi",
    8: "Operator & Perakit Mesin",
    9: "Pekerja Kasar (Elementer)",
}
SKILL_LEVEL = {1: "3–4", 2: "4", 3: "3", 4: "2", 5: "2", 6: "2", 7: "2", 8: "2", 9: "1"}

ISIC = {
    "A": "Pertanian, Kehutanan & Perikanan", "B": "Pertambangan & Penggalian", "C": "Industri Pengolahan",
    "D": "Listrik & Gas", "E": "Air, Limbah & Daur Ulang", "F": "Konstruksi",
    "G": "Perdagangan & Reparasi Kendaraan", "H": "Transportasi & Pergudangan", "I": "Akomodasi & Makan Minum",
    "J": "Informasi & Komunikasi", "K": "Jasa Keuangan & Asuransi", "L": "Real Estat",
    "M": "Jasa Profesional, Ilmiah & Teknis", "N": "Jasa Persewaan & Penunjang Usaha",
    "O": "Administrasi Pemerintahan & Pertahanan", "P": "Jasa Pendidikan", "Q": "Kesehatan & Kegiatan Sosial",
    "R": "Kesenian, Hiburan & Rekreasi", "S": "Kegiatan Jasa Lainnya", "T": "Rumah Tangga Pemberi Kerja",
    "U": "Badan Internasional",
}

SECTORS = [  # kunci, nama, kode ISIC Rev.4 terkait (untuk rata-rata gaji sektor per negara)
    ("it", "Teknologi Informasi & Digital", ["J"]),
    ("kesehatan", "Kesehatan & Medis", ["Q"]),
    ("pendidikan", "Pendidikan", ["P"]),
    ("keuangan", "Keuangan, Perbankan & Asuransi", ["K"]),
    ("bisnis", "Bisnis, Manajemen & Administrasi", ["M", "N"]),
    ("pemasaran", "Pemasaran, Penjualan & Ritel", ["G"]),
    ("teknik", "Teknik & Rekayasa", ["M"]),
    ("konstruksi", "Konstruksi & Properti", ["F", "L"]),
    ("manufaktur", "Manufaktur & Industri", ["C"]),
    ("pertanian", "Pertanian, Kehutanan & Perikanan", ["A"]),
    ("energi", "Energi, Pertambangan & Utilitas", ["B", "D", "E"]),
    ("transportasi", "Transportasi & Logistik", ["H"]),
    ("pariwisata", "Pariwisata, Perhotelan & Kuliner", ["I"]),
    ("hukum", "Hukum, Pemerintahan & Keamanan", ["O"]),
    ("kreatif", "Media, Seni & Industri Kreatif", ["J", "R"]),
    ("sains", "Sains & Riset", ["M"]),
    ("sosial", "Layanan Sosial & Keagamaan", ["Q", "S"]),
    ("jasa", "Jasa Perorangan & Kebersihan", ["S", "N"]),
    ("perbaikan", "Teknisi, Perawatan & Perbaikan", ["G", "S"]),
]

EDU = {
    "D": "Doktor / pendidikan profesi (mis. dokter, S3)", "M": "Magister (S2)", "B": "Sarjana (S1)",
    "A": "Diploma (D3/associate)", "P": "Sertifikat/D1–D2 pasca-SMA", "S": "Sebagian kuliah (tanpa gelar)",
    "H": "SMA/SMK sederajat", "N": "Tanpa ijazah formal",
}
EXPER = {"5": "5 tahun atau lebih", "L": "Kurang dari 5 tahun", "0": "Tidak perlu"}
TRAIN = {"I": "Magang/residensi", "A": "Apprenticeship (magang kejuruan)", "LT": "Pelatihan kerja jangka panjang",
         "MT": "Pelatihan kerja jangka menengah", "ST": "Pelatihan kerja singkat", "0": "Tidak ada"}
AI = {"L": "Rendah", "M": "Sedang", "H": "Tinggi", "V": "Sangat tinggi"}
WEF_LABEL = {
    "fast_grow": "Tumbuh tercepat (%)", "fast_decline": "Menurun tercepat (%)",
    "big_grow": "Pertambahan terbesar (jumlah)", "big_decline": "Penurunan terbesar (jumlah)",
}

CONT = {"AF": "Afrika", "AS": "Asia", "EU": "Eropa", "NA": "Amerika Utara & Tengah", "SA": "Amerika Selatan", "OC": "Oseania"}
REGION_ID = {
    "Eastern Africa": "Afrika Timur", "Middle Africa": "Afrika Tengah", "Northern Africa": "Afrika Utara",
    "Southern Africa": "Afrika Bagian Selatan", "Western Africa": "Afrika Barat", "Caribbean": "Karibia",
    "Central America": "Amerika Tengah", "South America": "Amerika Selatan", "Northern America": "Amerika Bagian Utara",
    "Central Asia": "Asia Tengah", "Eastern Asia": "Asia Timur", "South-eastern Asia": "Asia Tenggara",
    "Southern Asia": "Asia Selatan", "Western Asia": "Asia Barat", "Eastern Europe": "Eropa Timur",
    "Northern Europe": "Eropa Utara", "Southern Europe": "Eropa Selatan", "Western Europe": "Eropa Barat",
    "Australia and New Zealand": "Australia & Selandia Baru", "Melanesia": "Melanesia", "Micronesia": "Mikronesia",
    "Polynesia": "Polinesia",
}

# Wilayah non-negara tanpa data kelompok jabatan: tidak ditampilkan (data terlalu tipis)
SKIP_TERRITORIES = {"GUM", "IMN", "NCL", "CUW", "REU", "GIB"}
# Gaji setahun dibagi PDB per kapita (PPP) biasanya 0,2 sampai 5. Di luar rentang ini satuan mata uangnya hampir pasti keliru
# (Madagaskar 0,1 dolar per bulan; Liberia 23 kali PDB per kapita), jadi gajinya tidak dipakai.
PAY_TO_GDP = (0.1, 10)
# Negara berdaulat tanpa data gaji yang bisa dipakai: tetap masuk katalog agar cakupan terlihat apa adanya.
NO_PAY = ["CUB", "ERI", "FSM", "IRN", "LBR", "NRU", "PRK", "SOM", "SSD", "STP", "SYR", "TKM", "TUV", "VEN"]
MINWAGE_EXCLUDE = {"IRN"}  # dikonversi dengan kurs resmi yang jauh dari kurs pasar
# Indonesia: ILO memakai UMP DKI Jakarta (provinsi tertinggi), wajar di atas rata-rata upah nasional.
MINWAGE_RATIO_EXEMPT = {"IDN"}


def num(v):
    if v is None:
        return None
    v = str(v).strip()
    if v == "" or v.lower() in ("x", "na", "nan"):
        return None
    try:
        return float(v)
    except ValueError:
        return None


def read_csv(name, delim=","):
    path = os.path.join(RAW, name)
    with open(path, newline="", encoding="utf-8") as f:
        # baris komentar (#...) dan baris checksum (#TOTAL) dilewati
        rd = csv.DictReader((line for line in f if not line.startswith("#")), delimiter=delim)
        return list(rd)


def r1(x, nd=1):
    return None if x is None else round(x, nd)


def gmean(xs):
    xs = [x for x in xs if x and x > 0]
    return math.exp(sum(math.log(x) for x in xs) / len(xs)) if xs else None


# --------------------------------------------------------------------------------------
# 1) Metadata negara
# --------------------------------------------------------------------------------------
meta = json.load(open(os.path.join(RAW, "countries_meta.json"), encoding="utf-8"))
regions = {r["iso3"]: r for r in read_csv("country_regions.csv")}
meta["KOS"] = {"a2": "XK", "num": None, "id": "Kosovo", "idShort": "Kosovo", "en": "Kosovo", "cur": "EUR",
               "c": [20.9, 42.6], "in110": False}
NAME_FIX = {"GBR": "Inggris (Britania Raya)", "USA": "Amerika Serikat", "KOR": "Korea Selatan", "PRK": "Korea Utara",
            "HKG": "Hong Kong", "MAC": "Makau", "COD": "Kongo (Rep. Demokratik)", "COG": "Kongo",
            "CIV": "Pantai Gading", "LAO": "Laos", "RUS": "Rusia", "VNM": "Vietnam", "MDA": "Moldova",
            "TZA": "Tanzania", "BOL": "Bolivia", "IRN": "Iran", "SYR": "Suriah", "VEN": "Venezuela",
            "CZE": "Ceko", "MKD": "Makedonia Utara", "PSE": "Palestina", "TLS": "Timor Leste", "SWZ": "Eswatini",
            "BRN": "Brunei Darussalam", "FSM": "Mikronesia", "CPV": "Tanjung Verde", "KGZ": "Kirgizstan",
            "NLD": "Belanda", "BHS": "Bahama", "PRI": "Puerto Riko", "ABW": "Aruba", "BMU": "Bermuda"}


NAME_FIX_EN = {"TWN": "Taiwan", "PSE": "Palestine", "IRN": "Iran", "SYR": "Syria", "FSM": "Micronesia"}


def country_base(iso3):
    m = meta.get(iso3) or {}
    reg = regions.get("XKX" if iso3 == "KOS" else iso3) or {}
    cont, unreg = reg.get("continent"), reg.get("unregion")
    if cont == "America":
        ck = "SA" if unreg == "South America" else "NA"
    else:
        ck = {"Africa": "AF", "Asia": "AS", "Europe": "EU", "Oceania": "OC"}.get(cont)
    return {
        "iso3": iso3, "iso2": m.get("a2"), "num": m.get("num"),
        "name": NAME_FIX.get(iso3) or m.get("idShort") or m.get("id") or reg.get("name_en") or iso3,
        "nameEn": NAME_FIX_EN.get(iso3) or m.get("en") or reg.get("name_en") or iso3,
        "cont": ck, "reg": REGION_ID.get(unreg, unreg), "regEn": unreg, "cur": m.get("cur"),
        "pt": m.get("c"), "in110": bool(m.get("in110")),
    }


# --------------------------------------------------------------------------------------
# 2) Data ILOSTAT
# --------------------------------------------------------------------------------------
src_label = {r["code"]: r["label"] for r in read_csv("ilo_sources.csv", delim="|")}
occ_mean = {r["iso3"]: r for r in read_csv("ilo_occ_mean.csv")}
occ_med = {r["iso3"]: r for r in read_csv("ilo_occ_median.csv")}
totals = {r["iso3"]: r for r in read_csv("ilo_total.csv")}
sectors_raw = {r["iso3"]: r for r in read_csv("ilo_sector.csv")}
minwage = {r["iso3"]: r for r in read_csv("ilo_minwage.csv")}
macro = read_csv("macro.csv")
gdp = {(r["iso3"], r["year"]): num(r["gdp_ppp_constant_per_capita"]) for r in macro}

# Gaji resmi untuk negara yang tidak ada di ekstrak upah ILOSTAT utama (lihat catatan di berkasnya)
pay_panel = {(r["iso3"], r["year"]): r for r in read_csv("monthly_pay_panel.csv")}
for a in read_csv("pay_additions.csv"):
    iso, scale = a["iso3"], num(a["divisor"]) * num(a["fx"])
    row = {"year": a["year"], "ly": a["year"], "fx": a["fx"], "ppp": a["ppp"], "src": a["source"], "cls": "08", "currency": a["currency"]}
    if a["groups"] == "panel":
        p = pay_panel[iso, a["year"]]
        old = totals.pop(iso, {})
        same = old.get("ly") == a["year"]
        row.update({"T": num(p["TOTAL"]) / scale, "M": old.get("M") if same else None, "F": old.get("F") if same else None},
                   **{"G%d" % g: num(p[str(g)]) / scale if num(p[str(g)]) else None for g in range(1, 10)})
        occ_mean[iso] = row
    else:
        row.update({"T": num(a["mean_lcu"]) / scale, "M": None, "F": None})
        totals[iso] = row


def plausible(iso, year, T, ppp):
    g = gdp.get(("XKX" if iso == "KOS" else iso, str(year)))
    return not (g and ppp) or PAY_TO_GDP[0] <= T * ppp * 12 / g <= PAY_TO_GDP[1]


# Kurs EUR per USD per tahun (dideteksi dari negara zona euro) → untuk mengenali data EU-SILC yang dicatat dalam EUR
EURO_CORE = {"DEU", "FRA", "ITA", "ESP", "AUT", "BEL", "NLD", "FIN", "IRL", "PRT", "GRC", "LUX", "LVA", "LTU",
             "EST", "SVK", "SVN", "CYP", "MLT", "HRV"}
eur_rate = {}
for iso, r in list(occ_mean.items()) + list(totals.items()):
    if iso in EURO_CORE:
        y = int(r.get("year") or r.get("ly"))
        fx = num(r.get("fx"))
        if fx:
            eur_rate[y] = fx


def is_eur(year, fx):
    er = eur_rate.get(year)
    return bool(er and fx and abs(er - fx) < 0.0006)


G_KEYS = ["G%d" % i for i in range(1, 10)]

# Predict only missing group ratios. Model evaluated by holding out entire countries.
with open(os.path.join(EXP, "group_model.json"), encoding="utf-8") as f:
    ratios = json.load(f)


def ref_ratios(iso3, T):
    reg = regions.get("XKX" if iso3=="KOS" else iso3, {})
    area = "South America" if reg.get("unregion")=="South America" else reg.get("continent")
    x = [1,math.log(T),math.log(T)**2]+[int(area==k) for k in ratios["regions"]]
    return {g: math.exp(sum(a*b for a,b in zip(beta,x))) for g,beta in zip(G_KEYS,ratios["beta"])}

countries = {}
for iso in sorted(set(occ_mean) | set(totals)):
    if iso in SKIP_TERRITORIES:
        continue
    om, tt = occ_mean.get(iso), totals.get(iso)
    flags = []
    if om:
        base_year = int(om["year"])
        T = num(om["T"])
        fx, ppp = num(om["fx"]), num(om["ppp"])
        g = {k: num(om[k]) for k in G_KEYS}
        M, F = num(om["M"]), num(om["F"])
        method = "official"
        cls = "ISCO-08" if om["cls"] == "08" else "ISCO-88"
        src = src_label.get(om["src"], om["src"])
        if not plausible(iso, base_year, T, ppp):
            continue
        ref_year = base_year
        scale = 1.0
        # nowcast dengan seri rata-rata total ILO (jika tahunnya lebih baru & pertumbuhannya wajar)
        if tt and tt.get("by") and num(tt.get("bT")) and int(tt["ly"]) > base_year:
            ly, lT, bT = int(tt["ly"]), num(tt["T"]), num(tt["bT"])
            gr = (lT / bT) ** (1.0 / (ly - base_year)) - 1
            if -0.20 <= gr <= 0.30:
                scale = lT / bT
                ref_year = ly
                fx = num(tt["fx"]) or fx
                ppp = num(tt["ppp"]) or ppp
                flags.append("nowcast")
        missing = [k for k in G_KEYS if not g[k]]
        if missing:
            rr = ref_ratios(iso, T)
            for k in missing:
                g[k] = T * rr[k]
            flags.append("imputed:" + ",".join(k[1] for k in missing))
        g = {k: v * scale for k, v in g.items()}
        T, M, F = T * scale, (M * scale if M else None), (F * scale if F else None)
        med = occ_med.get(iso)
        gmed = None
        if med and int(med["year"]) == base_year:
            gmed = [r1(num(med[k]) * scale if num(med[k]) else None) for k in ["T"] + G_KEYS]
    else:
        if not tt:
            continue
        ly = int(tt["ly"])
        if ly < 2014:
            continue
        T = num(tt["T"])
        if not T:
            continue
        fx, ppp = num(tt["fx"]), num(tt["ppp"])
        rr = ref_ratios(iso, T)
        g = {k: T * rr[k] for k in G_KEYS}
        M, F = num(tt["M"]), num(tt["F"])
        method = "estimated"
        cls = ""
        src = tt.get("src") or "ILOSTAT (national mean)"
        base_year = ref_year = ly
        gmed = None
        flags.append("group_structure")
    cb = country_base(iso)
    cur = cb["cur"]
    cur_note = None
    if fx and abs(fx - 1.0) < 1e-9 and cur not in ("USD",):
        if cur in ("BSD", "BMD", "PAB"):
            pass
        else:
            cur = "USD"
    if is_eur(ref_year, fx) and cur != "EUR":
        cur_note = "Nilai mata uang lokal dilaporkan ILO dalam EUR (sumber EU-SILC/Eurostat)."
        cur = "EUR"
    rec = dict(cb)
    rec.update({
        "method": method, "cls": cls, "src": src, "year": ref_year, "baseYear": base_year,
        "fx": fx, "ppp": ppp, "cur": cur, "curNote": cur_note,
        "avg": r1(T), "avgM": r1(M), "avgF": r1(F),
        "gap": r1((M - F) / M * 100) if (M and F) else None,
        "g": [r1(g[k]) for k in G_KEYS], "gMed": gmed, "flags": flags,
    })
    # sektor
    s = sectors_raw.get(iso)
    if s:
        sec = {}
        for L in ISIC:
            v = num(s.get("S" + L))
            if v:
                sec[L] = r1(v)
        sy = int(s["year"])
        # selaraskan tahun sektor dengan tahun referensi (skala rata-rata total)
        st = num(s["TOT"])
        if st and rec["avg"] and abs(sy - ref_year) > 0:
            k = rec["avg"] / st
            if 0.5 <= k <= 2.5:
                sec = {L: r1(v * k) for L, v in sec.items()}
                rec["secScaled"] = True
        rec["sec"] = sec
        rec["secYear"] = sy
        if st:
            rec["secR"] = {L: round(num(s.get("S" + L)) / st, 4) for L in ISIC if num(s.get("S" + L))}
    # upah minimum
    mw = minwage.get(iso)
    if mw and iso not in MINWAGE_EXCLUDE:
        mu = num(mw["usd"])
        ok = mu is not None and mu >= 20
        if ok and rec["avg"] and iso not in MINWAGE_RATIO_EXEMPT:
            ratio = mu / rec["avg"]
            ok = 0.08 <= ratio <= 1.5
        if ok:
            rec["mw"] = r1(mu)
            rec["mwYear"] = int(mw["year"])
            rec["mwLcu"] = num(mw["lcu"])
            rec["mwPpp"] = num(mw["ppp"])
            if iso == "IDN":
                rec["mwNote"] = "Nilai acuan ILO = UMP DKI Jakarta 2024. Lihat tab Negara Anda (Indonesia) untuk UMP 2027 semua provinsi."
    countries[iso] = rec

def pay_gap(iso):
    """Mengapa negara ini tidak punya angka gaji di katalog."""
    old = totals.get(iso)
    return {"payGap": "failed_check" if iso in occ_mean else "too_old" if old else "none", "payGapYear": int(old["ly"]) if old else None}


# negara yang hanya punya upah minimum (tanpa data gaji) → tetap dicatat agar peta upah minimum lengkap
for iso, mw in minwage.items():
    if iso in countries or iso in MINWAGE_EXCLUDE or iso in SKIP_TERRITORIES:
        continue
    mu = num(mw["usd"])
    if mu is None or mu < 20:
        continue
    cb = country_base(iso)
    if not cb["cont"]:
        continue
    rec = dict(cb)
    rec.update({"method": "minimum_only", "mw": r1(mu), "mwYear": int(mw["year"]), "mwLcu": num(mw["lcu"]),
                "mwPpp": num(mw["ppp"]), "fx": (num(mw["lcu"]) / mu) if mu else None,
                "ppp": (num(mw["ppp"]) / mu) if (mu and num(mw["ppp"])) else None, **pay_gap(iso)})
    countries[iso] = rec

for iso in NO_PAY:
    if iso not in countries:
        rec = country_base(iso)
        rec.update({"method": "no_pay", **pay_gap(iso)})
        countries[iso] = rec

# --------------------------------------------------------------------------------------
# 3) Data detail pekerjaan: BLS (AS) & ONS (Inggris)
# --------------------------------------------------------------------------------------
oews = {r["soc"]: r for r in read_csv("bls_oews_2025.csv")}
ep = {r["code"]: r for r in read_csv("bls_ep_2025_35.csv")}
ai = {}
for line in open(os.path.join(RAW, "bls_ai_exposure_2025_35.txt"), encoding="utf-8"):
    if line.startswith("#"):
        continue
    for tok in line.split():
        k, v = tok.split(":")
        ai[k] = v
ashe = {r["code"]: r for r in read_csv("ons_ashe_2026p_ft.csv")}
uk_map = catalog_text.parse_uk()
texts = catalog_text.parse_text()
rows = catalog_rows.rows()

# rasio mean/median per kelompok besar SOC Inggris → imputasi mean yang disensor ONS
uk_major_k = {}
for k in "123456789":
    rr = ashe.get(k)
    if rr and num(rr["mean"]) and num(rr["median"]):
        uk_major_k[k] = num(rr["mean"]) / num(rr["median"])


def uk_mean(code):
    rr = ashe.get(code)
    if not rr:
        return None
    m = num(rr["mean"])
    if m:
        return m
    md = num(rr["median"])
    return md * uk_major_k.get(code[0], 1.1) if md else None


# rata-rata kelompok (tertimbang jumlah pekerja) dari pekerjaan dalam katalog → dasar faktor relatif
us_sum, us_w = defaultdict(float), defaultdict(float)
uk_sum, uk_w = defaultdict(float), defaultdict(float)
seen_uk = set()
for r in rows:
    g = int(r["isco"][0])
    o = oews.get(r["soc"])
    if o and num(o["amw"]) and num(o["employ"]):
        us_sum[g] += num(o["amw"]) * num(o["employ"])
        us_w[g] += num(o["employ"])
    u = uk_map.get(r["id"])
    if u and (g, u) not in seen_uk:
        m = uk_mean(u)
        if m:
            jobs = num(ashe[u]["jobs"]) or 3.0
            uk_sum[g] += m * jobs
            uk_w[g] += jobs
            seen_uk.add((g, u))
us_gmean = {g: us_sum[g] / us_w[g] for g in us_sum}
uk_gmean = {g: uk_sum[g] / uk_w[g] for g in uk_sum}

anchor_secR = {k: (countries.get(k) or {}).get("secR") for k in ("USA", "GBR")}
SECTOR_CLAMP = (0.75, 1.35)
SECTOR_ELASTICITY = 0.5  # penyesuaian parsial: kelompok jabatan & sektor saling berkorelasi


def sector_adj(c, o):
    """Penyesuaian premi sektor: (gaji sektor/rata-rata di negara c) ÷ (rasio yang sama di negara acuan)."""
    if not o.get("isic") or not o.get("sp"):
        return 1.0
    r = (c.get("secR") or {}).get(o["isic"])
    if not r:
        return 1.0
    return min(max((r / o["sp"]) ** SECTOR_ELASTICITY, SECTOR_CLAMP[0]), SECTOR_CLAMP[1])


occupations = []
diag = []
for r in rows:
    oid = r["id"]
    g = int(r["isco"][0])
    desc, skills = texts[oid]
    o = oews.get(r["soc"])
    e = ep.get(r["soc"])
    rec = {"id": oid, "name": r["name"], "en": r["en"], "sector": r["sector"], "isco": r["isco"], "g": g,
           "soc": r["soc"], "desc": desc, "skills": skills}
    f_parts, lo_parts, hi_parts = [], [], []
    if o and num(o["amw"]):
        amw = num(o["amw"])
        rec["us"] = {"mean": amw, "emp": num(o["employ"]),
                     "p10": num(o["p10"]), "p25": num(o["p25"]), "p50": num(o["p50"]),
                     "p75": num(o["p75"]), "p90": num(o["p90"]), "title": o["title"]}
        fu = amw / us_gmean[g]
        rec["fUS"] = round(fu, 4)
        f_parts.append(fu)
        if num(o["p25"]) and num(o["p75"]):
            lo_parts.append(num(o["p25"]) / amw)
            hi_parts.append(num(o["p75"]) / amw)
    u = uk_map.get(oid)
    if u:
        m = uk_mean(u)
        a = ashe[u]
        if m:
            rec["uk"] = {"soc": u, "title": a["desc"], "mean": round(m), "meanImputed": num(a["mean"]) is None,
                         "median": num(a["median"]), "p25": num(a["p25"]), "p75": num(a["p75"]),
                         "p10": num(a["p10"]), "p90": num(a["p90"]), "jobsK": num(a["jobs"])}
            fk = m / uk_gmean[g]
            rec["fUK"] = round(fk, 4)
            f_parts.append(fk)
            if num(a["p25"]) and num(a["p75"]):
                lo_parts.append(num(a["p25"]) / m)
                hi_parts.append(num(a["p75"]) / m)
    f = gmean(f_parts) or 1.0
    f = min(max(f, 0.3), 5.0)
    isic = catalog_text.isic_of(oid, r["sector"])
    if isic:
        prem = []
        if "fUS" in rec and (anchor_secR.get("USA") or {}).get(isic):
            prem.append(anchor_secR["USA"][isic])
        if "fUK" in rec and (anchor_secR.get("GBR") or {}).get(isic):
            prem.append(anchor_secR["GBR"][isic])
        if prem:
            rec["isic"] = isic
            rec["sp"] = round(gmean(prem), 4)
    rec["f"] = round(f, 4)
    rec["fBasis"] = "+".join(k for k, ok in (("US", "fUS" in rec), ("UK", "fUK" in rec)) if ok) or "default"
    rec["lo"] = round(gmean(lo_parts), 4) if lo_parts else None
    rec["hi"] = round(gmean(hi_parts), 4) if hi_parts else None
    if e:
        rec["ep"] = {"emp25": num(e["emp25"]), "emp35": num(e["emp35"]), "pct": num(e["pct"]),
                     "open": num(e["open"]), "edu": e["edu"] or ("D" if r["soc"] == "25-1000" else None),
                     "exp": e["exp"] or None, "train": e["train"] or None}
    if ai.get(r["soc"]):
        rec["ai"] = ai[r["soc"]]
    rec["wef"] = [k for k, ids in catalog_text.WEF.items() if oid in ids]
    occupations.append(rec)
    diag.append((oid, g, rec["fBasis"], rec.get("fUS"), rec.get("fUK"), rec["f"]))

# Seberapa baik posisi gaji di satu negara menebak posisi di negara lain? Hanya bisa diuji untuk AS dan Inggris.
both = [(o["fUS"], o["fUK"]) for o in occupations if "fUS" in o and "fUK" in o]


def transfer(pairs):
    e = sorted(abs(a / b - 1) * 100 for a, b in pairs)
    return {"median": round(statistics.median(e), 1), "p90": round(statistics.quantiles(e, n=10, method="inclusive")[8], 1)}


PAY_CHECK = {"n": len(both), "usToUk": transfer(both), "ukToUs": transfer([(b, a) for a, b in both]),
             "groupOnly": transfer([(1, b) for _, b in both] + [(1, a) for a, _ in both])}

# rentang default per kelompok (median) bila tidak ada persentil
for g in range(1, 10):
    los = [o["lo"] for o in occupations if o["g"] == g and o["lo"]]
    his = [o["hi"] for o in occupations if o["g"] == g and o["hi"]]
    dlo = statistics.median(los) if los else 0.75
    dhi = statistics.median(his) if his else 1.25
    for o in occupations:
        if o["g"] == g and not o["lo"]:
            o["lo"], o["hi"], o["rangeDefault"] = round(dlo, 4), round(dhi, 4), True

# risiko AI, ketahanan, dan uji klaim publik (lihat scripts/ai_analysis.py)
AI_STUDY = ai_analysis.enrich(occupations, [k for k, _, _ in SECTORS])
for o in occupations:
    o["descEn"] = catalog_text_en.DESC_EN[o["id"]]

# --------------------------------------------------------------------------------------
# 4) Indonesia
# --------------------------------------------------------------------------------------
ump = [{"prov": r["provinsi"], "ump": int(r["ump_2027"])} for r in read_csv("indonesia_ump_2027.csv")]
indonesia = {
    "ump": ump, "umpYear": 2027,
    "umpSource": "Keputusan Gubernur masing-masing provinsi (dihimpun Katadata, 9 Des 2026); berlaku 1 Januari 2027",
    "bps": [
        {"label": "Rata-rata upah buruh, Agustus 2025", "value": 3330000},
        {"label": "Rata-rata upah buruh, Mei 2026", "value": 3390000},
        {"label": "Rata-rata upah buruh, Agustus 2026", "value": 3420000},
    ],
    "bpsSource": "BPS, Survei Angkatan Kerja Nasional (Sakernas), Berita Resmi Statistik 5 Nov 2025, 5 Agu 2026 & rilis Agustus 2026",
}

# --------------------------------------------------------------------------------------
# 5) Sumber data
# --------------------------------------------------------------------------------------
SOURCES = [
    {"id": "ilo-occ", "name": "ILOSTAT: Average monthly earnings of employees by sex, occupation and currency (EAR_EMTA_SEX_OCU_CUR_NB_A)",
     "org": "International Labour Organization (ILO)", "url": "https://ilostat.ilo.org/data/", "license": "CC BY 4.0",
     "use": "Rata-rata gaji bulanan per kelompok jabatan ISCO-08, per jenis kelamin, kurs USD/PPP/lokal (data tahun terbaru per negara)"},
    {"id": "ilo-med", "name": "ILOSTAT: Median monthly earnings by sex, occupation and currency (EAR_EMTM_SEX_OCU_CUR_NB_A)",
     "org": "ILO", "url": "https://ilostat.ilo.org/data/", "license": "CC BY 4.0", "use": "Median gaji per kelompok jabatan"},
    {"id": "ilo-tot", "name": "ILOSTAT: Average monthly earnings by sex and currency (EAR_EMTA_SEX_CUR_NB_A)",
     "org": "ILO", "url": "https://ilostat.ilo.org/data/", "license": "CC BY 4.0",
     "use": "Rata-rata total terbaru (pembaruan ke tahun terkini & negara tanpa rincian jabatan)"},
    {"id": "ilo-eco", "name": "ILOSTAT: Average monthly earnings by sex, economic activity and currency (EAR_EMTA_SEX_ECO_CUR_NB_A)",
     "org": "ILO", "url": "https://ilostat.ilo.org/data/", "license": "CC BY 4.0", "use": "Rata-rata gaji per sektor ISIC Rev.4"},
    {"id": "ilo-mw", "name": "ILOSTAT: Monthly minimum wage by currency (EAR_INEE_CUR_NB_A)",
     "org": "ILO", "url": "https://ilostat.ilo.org/data/", "license": "CC BY 4.0", "use": "Upah minimum bulanan"},
    {"id": "bls-oews", "name": "BLS Occupational Employment and Wage Statistics (OEWS), May 2025 (rilis 15 Mei 2026)",
     "org": "U.S. Bureau of Labor Statistics", "url": "https://www.bls.gov/oes/", "license": "Domain publik (Pemerintah AS)",
     "use": "Gaji rata-rata, median, persentil & jumlah pekerja per pekerjaan di AS; dasar faktor relatif"},
    {"id": "bls-ep", "name": "BLS Employment Projections 2025–35, Table 1.2 (rilis 27 Agu 2026)",
     "org": "U.S. Bureau of Labor Statistics", "url": "https://www.bls.gov/emp/tables/occupational-projections-and-characteristics.htm",
     "license": "Domain publik", "use": "Proyeksi pertumbuhan, lowongan per tahun, pendidikan & pelatihan yang umum (AS)"},
    {"id": "bls-ai", "name": "BLS: AI ('SI') exposure categories, suplemen proyeksi 2025–35",
     "org": "U.S. Bureau of Labor Statistics", "url": "https://www.bls.gov/emp/publications/ai-exposure-categories.htm",
     "license": "Domain publik", "use": "Kategori paparan relatif terhadap AI (Rendah–Sangat tinggi)"},
    {"id": "ons-ashe", "name": "ONS Annual Survey of Hours and Earnings (ASHE) 2026 provisional, Table 14.7a (pekerja penuh waktu)",
     "org": "Office for National Statistics (Inggris)", "url": "https://www.ons.gov.uk/employmentandlabourmarket/peopleinwork/earningsandworkinghours/datasets/occupation4digitsoc2010ashetable14",
     "license": "Open Government Licence v3.0", "use": "Gaji tahunan per pekerjaan (SOC 2020) di Inggris; faktor relatif kedua"},
    {"id": "wef", "name": "World Economic Forum: Future of Jobs Report 2025",
     "org": "World Economic Forum", "url": "https://www.weforum.org/publications/the-future-of-jobs-report-2025/",
     "license": "Dikutip sebagai referensi", "use": "Tag tren pekerjaan global 2025–2030"},
    {"id": "bps", "name": "BPS, Sakernas: rata-rata upah buruh",
     "org": "Badan Pusat Statistik", "url": "https://www.bps.go.id/", "license": "Dikutip sebagai referensi", "use": "Sorotan Indonesia"},
    {"id": "ump", "name": "UMP 2027: SK Gubernur 38 provinsi (dihimpun Katadata, 9 Des 2026)",
     "org": "Pemerintah provinsi", "url": "https://katadata.co.id/berita/industri/6b18ec5e7995c/dki-jakarta-pimpin-ump-2027-ini-daftar-upah-minimum-di-38-provinsi",
     "license": "Dikutip sebagai referensi", "use": "Upah minimum provinsi Indonesia"},
    {"id": "geo", "name": "Natural Earth via world-atlas (TopoJSON 1:110m), d3.js, i18n-iso-countries, country_converter",
     "org": "Natural Earth / open-source", "url": "https://github.com/topojson/world-atlas", "license": "Domain publik / ISC / MIT / GPL-3 (alat build)",
     "use": "Peta, nama negara (Bahasa Indonesia), pengelompokan benua (UN M49)"},
]

USE_EN = {
    "ilo-occ": "Average monthly pay by ISCO-08 occupation group and sex, in USD, PPP$ and local currency (latest year per country)",
    "ilo-med": "Median pay by occupation group", "ilo-tot": "Latest national averages (update to the latest year, countries without an occupation breakdown)",
    "ilo-eco": "Average pay by ISIC Rev.4 economic activity", "ilo-mw": "Monthly minimum wage",
    "bls-oews": "US mean, median, percentiles and employment per occupation; basis of the relative factor",
    "bls-ep": "US projected growth, annual openings, typical education and training",
    "bls-ai": "Relative AI exposure category (Low to Very high)",
    "ons-ashe": "UK annual pay per occupation (SOC 2020); second relative factor",
    "wef": "Global job trend tags 2025-2030", "bps": "Indonesia spotlight", "ump": "Indonesian provincial minimum wages",
    "geo": "Map, country names, continent grouping (UN M49)",
}
GROUP = {"ilo-occ": "pay", "ilo-med": "pay", "ilo-tot": "pay", "ilo-eco": "pay", "ilo-mw": "pay", "bls-oews": "pay", "ons-ashe": "pay",
         "bps": "pay", "ump": "pay", "bls-ep": "ai", "bls-ai": "ai", "wef": "ai", "geo": "map"}
for s_ in SOURCES:
    s_["useEn"] = USE_EN[s_["id"]]
    s_["group"] = GROUP[s_["id"]]
SOURCES += [
    {"id": "fo", "group": "ai", "name": "Frey & Osborne (2017), The future of employment, Technological Forecasting and Social Change 114",
     "org": "University of Oxford", "url": "https://doi.org/10.1016/j.techfore.2016.08.019", "license": "Dikutip (data lampiran makalah)",
     "use": "Probability of computerisation 702 pekerjaan; ambang risiko tinggi > 0,70", "useEn": "Probability of computerisation for 702 occupations; high-risk threshold > 0.70"},
    {"id": "eloundou", "group": "ai", "name": "Eloundou dkk. (2024), GPTs are GPTs, Science 384(6702)",
     "org": "OpenAI, University of Pennsylvania", "url": "https://github.com/openai/GPTs-are-GPTs", "license": "MIT (data)",
     "use": "LLM exposure per pekerjaan (beta, penilai manusia)", "useEn": "LLM exposure per occupation (beta, human raters)"},
    {"id": "pew", "group": "public", "name": "Pew Research Center (2025), How the U.S. Public and AI Experts View Artificial Intelligence",
     "org": "Pew Research Center", "url": "https://www.pewresearch.org/internet/2025/04/03/public-and-expert-predictions-for-ais-next-20-years/",
     "license": "Dikutip", "use": "Persepsi publik AS dan pakar AI tentang pekerjaan yang akan berkurang", "useEn": "US public and AI expert views on which jobs will shrink"},
    {"id": "ipsos", "group": "public", "name": "Ipsos AI Monitor 2026 (32 negara)",
     "org": "Ipsos", "url": "https://www.ipsos.com/en/ipsos-ai-monitor", "license": "Dikutip",
     "use": "Persepsi pekerja: AI akan mengganti atau mengubah pekerjaan dalam 5 tahun", "useEn": "Workers' views: AI will replace or change their job within 5 years"},
    {"id": "media", "group": "public", "name": "Korpus klaim media daring Indonesia (25 judul, dikumpulkan 15 Des 2026)",
     "org": "Media daring Indonesia", "url": "data/raw/public_claims_media_id.csv", "license": "Judul dan tautan saja",
     "use": "Klaim publik bahwa sektor tertentu tidak tergantikan AI", "useEn": "Public claims that certain sectors cannot be replaced by AI"},
    {"id": "oews21", "group": "ai", "name": "BLS OEWS Mei 2021 (nasional), via data repositori GPTs-are-GPTs",
     "org": "U.S. Bureau of Labor Statistics", "url": "https://github.com/openai/GPTs-are-GPTs", "license": "Domain publik (BLS); salinan MIT",
     "use": "Perbandingan historis AS 2021–2025", "useEn": "US historical comparison, 2021–2025"},
    {"id": "ilo-emp", "group": "ai", "name": "ILOSTAT: Employment by sex and occupation (EMP_TEMP_SEX_OC2_NB_A, EMP_TEMP_SEX_OCU_NB_A)",
     "org": "ILO", "url": "https://ilostat.ilo.org/data/", "license": "CC BY 4.0",
     "use": "Panel historis ISCO-08 dan proyeksi kelompok", "useEn": "ISCO-08 panel and occupation group projections"},
    {"id": "onet", "group": "career", "name": "O*NET 30.2 Database, Interests",
     "org": "U.S. Department of Labor, Employment and Training Administration (USDOL/ETA)", "url": "https://www.onetcenter.org/database.html", "license": "CC BY 4.0",
     "use": "Profil minat RIASEC per pekerjaan di Cari Karier. Kami merata-ratakan kode rinci dan mengubahnya menjadi peringkat; USDOL/ETA tidak menyetujui atau menguji perubahan ini",
     "useEn": "RIASEC interest profile per job in Find a Career. We averaged detailed codes and turned them into ranks; USDOL/ETA has not approved, endorsed or tested these modifications"},
    {"id": "cipsoc", "group": "career", "name": "CIP 2020 to SOC 2018 Crosswalk",
     "org": "National Center for Education Statistics (NCES), Bureau of Labor Statistics (BLS)", "url": "https://nces.ed.gov/ipeds/cipcode/post3.aspx?y=56", "license": "Domain publik (Pemerintah AS)",
     "use": "Menghubungkan jurusan dengan pekerjaan. Disusun dari kecocokan isi, bukan dari data lulusan", "useEn": "Links majors to jobs. Built from matching content, not from graduate outcomes"},
    {"id": "tz", "group": "map", "name": "IANA tz database (zone.tab)",
     "org": "IANA", "url": "https://www.iana.org/time-zones", "license": "Domain publik",
     "use": "Menebak negara pengunjung dari zona waktu browser (tanpa mengirim data ke mana pun)",
     "useEn": "Guessing the visitor's country from the browser time zone (no data is sent anywhere)"},
]
# Label bahasa Inggris untuk teks sumber yang berbahasa Indonesia.
NAME_EN = {
    "bls-oews": "BLS Occupational Employment and Wage Statistics (OEWS), May 2025 (released 15 May 2026)",
    "bls-ep": "BLS Employment Projections 2025–35, Table 1.2 (released 27 Aug 2026)",
    "bls-ai": "BLS: AI ('SI') exposure categories, 2025–35 projections supplement",
    "ons-ashe": "ONS Annual Survey of Hours and Earnings (ASHE) 2026 provisional, Table 14.7a (full-time employees)",
    "bps": "BPS (Statistics Indonesia), Sakernas: average wage of employees",
    "ump": "UMP 2027: governor decrees of 38 provinces (compiled by Katadata, 9 Dec 2026)",
    "eloundou": "Eloundou et al. (2024), GPTs are GPTs, Science 384(6702)",
    "ipsos": "Ipsos AI Monitor 2026 (32 countries)",
    "media": "Corpus of Indonesian online media claims (25 headlines, collected 15 Dec 2026)",
    "oews21": "BLS OEWS May 2021 (national), via the GPTs-are-GPTs repository data",
}
ORG_EN = {"ons-ashe": "Office for National Statistics (UK)", "bps": "Statistics Indonesia (BPS)", "ump": "Provincial governments",
          "media": "Indonesian online media"}
LIC_EN = {"Domain publik (Pemerintah AS)": "Public domain (US Government)", "Domain publik": "Public domain",
          "Domain publik (BLS); salinan MIT": "Public domain (BLS); MIT copy",
          "Dikutip sebagai referensi": "Cited as reference", "Dikutip (data lampiran makalah)": "Cited (paper appendix data)",
          "Dikutip": "Cited", "Judul dan tautan saja": "Headlines and links only",
          "Domain publik / ISC / MIT / GPL-3 (alat build)": "Public domain / ISC / MIT / GPL-3 (build tools)"}
for key, title, org, url, license_id, desc, desc_en in [
    ('genai','Gmyrek et al. (2025), ILO Working Paper 140 · ISCO-08','ILO–NASK',
     'https://github.com/pgmyrek/2025_GenAI_scores_ISCO08','CC BY 4.0',
     'Skor 3.265 tugas di 427 kelompok. Skala diubah menjadi 0–100.',
     '3,265 tasks across 427 groups. Scores rescaled to 0–100.'),
    ('ca','Canadian Survey on Business Conditions · Q2 2025','Statistics Canada',
     'https://doi.org/10.25318/3310100601-eng','Statistics Canada Open Licence',
     'Dampak AI menurut perusahaan pengguna AI','Employment effects reported by businesses using AI'),
    ('ca24','Canadian Survey on Business Conditions · Q2 2024','Statistics Canada',
     'https://doi.org/10.25318/3310082601-eng','Statistics Canada Open Licence',
     'Pembanding survei 2024','2024 comparison'),
    ('ses','Structure of Earnings Survey 2022 · earn_ses22_21','Eurostat',
     'https://ec.europa.eu/eurostat/databrowser/view/earn_ses22_21/default/table','Eurostat reuse policy',
     'Rata-rata bruto dalam EUR, 10+ pekerja','Gross means in EUR, 10+ employees'),
    ('dgbas','DGBAS total monthly earnings 2025 (Central Bank Annual Report 2025)','DGBAS, Taiwan',
     'https://www.cbc.gov.tw/dl-225835-da0bec44ff0f495693da7a6a72a3849e.html','Cited',
     'Rata-rata gaji nasional Taiwan','National average pay in Taiwan'),
    ('belstat','Belstat annual labour report 2025','National Statistical Committee of Belarus',
     'https://www.belstat.gov.by/upload/iblock/2d2/iotagk0izrm0ml29ar75z7rf8seyrgv1.pdf','Cited',
     'Rata-rata gaji nasional Belarus','National average pay in Belarus'),
    ('wdi','World Development Indicators · CPI, GDP per capita PPP, unemployment, exchange rates','World Bank',
     'https://databank.worldbank.org/source/world-development-indicators','CC BY 4.0',
     'Deflator, kurs, dan kondisi ekonomi tahun sebelumnya','Deflator, exchange rates and lagged macroeconomic controls')]:
    SOURCES.append(dict(id=key,name=title,org=org,url=url,license=license_id,use=desc,useEn=desc_en,
                        group='pay' if key in ('ses','wdi','dgbas','belstat') else 'ai'))
for s_ in SOURCES:
    s_["nameEn"] = NAME_EN.get(s_["id"], s_["name"])
    s_["orgEn"] = ORG_EN.get(s_["id"], s_["org"])
    s_["licenseEn"] = LIC_EN.get(s_["license"], s_["license"])

# --------------------------------------------------------------------------------------
# 6) Tulis keluaran
# --------------------------------------------------------------------------------------
clist = sorted(countries.values(), key=lambda c: c["name"])

# --------------------------------------------------------------------------------------
# Daya beli: gaji rata-rata dari tahun ke tahun, dibandingkan dengan harga konsumen
# --------------------------------------------------------------------------------------
PAY_YEARS = 5           # pengamatan paling sedikit
PAY_GAP = 2             # jarak terjauh (tahun) antara dua pengamatan yang boleh disambung
PAY_JUMP = 1.25         # perubahan daya beli per tahun yang dianggap ganti cara survei, bukan perubahan gaji ...
CALM_PRICES = 1.20      # ... kecuali harga naik lebih cepat dari ini, karena saat itu daya beli memang bisa anjlok
cpi, pay_series = defaultdict(dict), defaultdict(lambda: defaultdict(list))
for r in macro:
    if num(r["cpi_2010"]):
        cpi["KOS" if r["iso3"] == "XKX" else r["iso3"]][int(r["year"])] = num(r["cpi_2010"])
for r in read_csv("monthly_pay_panel.csv"):
    pay_series[r["iso3"]][r["source"]].append((int(r["year"]), num(r["TOTAL"])))


def pay_history(c):
    """Deret terbaru dari satu survei: tahun, gaji (mata uang lokal), dan tingkat harga (tahun terakhir = 1)."""
    if c["curNote"] and c["iso3"] != "DNK":
        return None     # gaji dilaporkan dalam EUR, jadi harga setempat bukan pembaginya; krone Denmark dipatok ke EUR
    price, runs = cpi[c["iso3"]], []
    for source, obs in pay_series[c["iso3"]].items():
        run = []
        for y, v in sorted(o for o in obs if o[0] in price):
            if run:
                n = y - run[-1][0]
                inflation = (price[y] / price[run[-1][0]]) ** (1 / n)
                real = (v / run[-1][1]) ** (1 / n) / inflation
                if n > PAY_GAP or (inflation < CALM_PRICES and not 1 / PAY_JUMP <= real <= PAY_JUMP):
                    runs.append((run[-1][0], len(run), source, run, True))
                    run = []
            run.append((y, v))
        if run:
            runs.append((run[-1][0], len(run), source, run, False))
    runs = [r for r in runs if r[1] >= PAY_YEARS and r[0] >= 2018]
    if not runs:
        return None
    last, _, source, run, cut = max(runs)
    return {"source": source, "cut": cut, "y": [y for y, _ in run], "n": [float("%.6g" % v) for _, v in run],
            "p": [round(price[y] / price[last], 5) for y, _ in run]}


for c in clist:
    if c.get("g") and (h := pay_history(c)):
        c["payHist"] = h
for c in clist:
    c['mwCur'] = country_base(c['iso3'])['cur']
    c['groupImputed'] = list(range(1,10)) if c['method']=='estimated' else [
        int(g) for flag in c.get('flags',[]) if flag.startswith('imputed:') for g in flag[8:].split(',')]
    c['status'] = ('no_pay' if c['method']=='no_pay' else 'minimum_only' if not c.get('g') else 'modelled_groups' if c['method']=='estimated'
                   else 'scaled' if 'nowcast' in c['flags'] else 'partial' if c['groupImputed'] else 'reported')
    c['coverage'] = 'survey_specific' if c.get('avg') else None
    c['payBasis'] = 'not_harmonised'
FORECAST = forecast_model.run(occupations, clist)
PROFILES = careers.interests(occupations)
for o in occupations:
    o["ri"] = PROFILES[o["id"]]
TZ = {r["zone"]: r["iso2"] for r in read_csv("tz_zone_country.csv")}
ukfx = countries.get("GBR", {}).get("fx")
data = {
    "meta": {
        "title": "World Salary Map", "built": BUILD_DATE, "nCountries": sum(1 for c in clist if c.get("avg")),
        "nOccupations": len(occupations), "ukFx": ukfx, "usYear": 2025, "ukYear": 2026,
        "model": "estimasi = rata-rata gaji kelompok jabatan ILO di negara tsb × faktor relatif pekerjaan (rata-rata geometrik faktor AS & Inggris) × penyesuaian premi sektor",
        "sectorClamp": list(SECTOR_CLAMP), "sectorElasticity": SECTOR_ELASTICITY,
    },
    "groups": GROUPS, "skillLevel": SKILL_LEVEL, "isic": ISIC,
    "sectors": [{"key": k, "name": n, "isic": s} for k, n, s in SECTORS],
    "skills": catalog_text.SKILLS, "edu": EDU, "exper": EXPER, "train": TRAIN, "ai": AI, "wef": WEF_LABEL,
    "continents": CONT, "countries": clist, "occupations": occupations, "indonesia": indonesia, "sources": SOURCES,
    "en": {"groups": catalog_text_en.GROUPS_EN, "isic": catalog_text_en.ISIC_EN, "sectors": catalog_text_en.SECTORS_EN,
           "skills": catalog_text_en.SKILLS_EN, "edu": catalog_text_en.EDU_EN, "exper": catalog_text_en.EXPER_EN,
           "train": catalog_text_en.TRAIN_EN, "ai": catalog_text_en.AI_EN, "wef": catalog_text_en.WEF_EN,
           "continents": catalog_text_en.CONT_EN, "regions": catalog_text_en.REGION_EN},
    "aiStudy": AI_STUDY,
    "forecast": FORECAST, "payCheck": PAY_CHECK, "majors": careers.majors(occupations),
    "isco2": {k: [a, b] for k, a, b in method_content.ISCO2},
    "tz": TZ,
    "references": method_content.REFERENCES,
    "glossary": [{"id": a, "en": b, "defId": c, "defEn": d} for a, b, c, d in method_content.GLOSSARY],
    "limitations": [{"id": a, "en": b} for a, b in method_content.LIMITATIONS],
}
os.makedirs(EXP, exist_ok=True)
EN = data["en"]


def write_csv(name, header, rows_):
    path = os.path.join(EXP, name)
    with open(path, "w", newline="", encoding="utf-8-sig") as f:
        w = csv.writer(f, lineterminator="\n")
        w.writerow(header)
        w.writerows(rows_)


# Kolom dan isi ekspor berbahasa Inggris; nama Indonesia ada di kolom *_id.
write_csv("occupations.csv",
          "id name_en name_id sector isco08 isco_group soc2018_us soc2020_uk relative_factor anchors us_mean_annual_usd us_median_annual_usd "
          "uk_mean_annual_gbp uk_mean_imputed us_growth_2025_35_pct us_typical_education bls_ai_exposure wef_tags description_en".split(),
          [[o["id"], o["en"], o["name"], EN["sectors"][o["sector"]], o["isco"], EN["groups"][o["g"]], o["soc"], (o.get("uk") or {}).get("soc", ""),
            o["f"], o["fBasis"], (o.get("us") or {}).get("mean", ""), (o.get("us") or {}).get("p50", ""),
            (o.get("uk") or {}).get("mean", ""), (o.get("uk") or {}).get("meanImputed"), (o.get("ep") or {}).get("pct", ""),
            EN["edu"].get((o.get("ep") or {}).get("edu") or "", ""), EN["ai"].get(o.get("ai") or "", ""),
            ";".join(o["wef"]), o["descEn"]] for o in occupations])

write_csv("countries.csv",
          "iso3 name_en name_id continent subregion method status reference_year base_year source currency lcu_per_usd ppp_per_usd "
          "mean_monthly_usd men_monthly_usd women_monthly_usd gender_gap_pct".split()
          + ["isco%d_monthly_usd" % i for i in range(1, 10)]
          + "minimum_monthly_usd minimum_year imputed_groups classification".split(),
          [[c["iso3"], c["nameEn"], c["name"], EN["continents"].get(c["cont"], ""), c.get("regEn", ""), c["method"], c["status"],
            c.get("year", ""), c.get("baseYear", ""), c.get("src", ""), c.get("cur", ""), r1(c.get("fx"), 6) if c.get("fx") else "",
            r1(c.get("ppp"), 5) if c.get("ppp") else "", c.get("avg", ""), c.get("avgM", ""), c.get("avgF", ""), c.get("gap", "")]
           + (c.get("g") or [""] * 9)
           + [c.get("mw", ""), c.get("mwYear", ""), "|".join(map(str, c["groupImputed"])), c.get("cls")] for c in clist])

write_csv("country_sectors.csv", "iso3 country survey_year isic_section sector mean_monthly_usd value_year scaled".split(),
          [[c["iso3"], c["nameEn"], c.get("secYear"), L, EN["isic"][L], v, c["year"] if c.get("secScaled") else c["secYear"], bool(c.get("secScaled"))]
           for c in clist for L, v in (c.get("sec") or {}).items()])

est_rows = []
for c in clist:
    if not c.get("g"):
        continue
    for o in occupations:
        base = c["g"][o["g"] - 1]
        if not base:
            continue
        v = base * o["f"] * sector_adj(c, o)
        method, year = "model", c["year"]
        group_imputed = c["method"] == "estimated" or o["g"] in c["groupImputed"]
        bounds = "group_proxy" if o.get("rangeDefault") else "anchor_proxy"
        lo, hi = v*o["lo"], v*o["hi"]
        if c["iso3"] == "USA" and o.get("us"):
            v, lo, hi = (o["us"][k]/12 for k in ("mean","p25","p75"))
            method, year, bounds = "bls", 2025, "bls"
        elif c["iso3"] == "GBR" and o.get("uk") and ukfx:
            u = o["uk"]
            v = u["mean"]/ukfx/12
            method, year = ("ons_imputed" if u["meanImputed"] else "ons"), 2026
            lo = u["p25"]/ukfx/12 if u["p25"] else v*o["lo"]
            hi = u["p75"]/ukfx/12 if u["p75"] else v*o["hi"]
            bounds = "ons" if u["p25"] and u["p75"] else "mixed_or_proxy"
        if method != "model":
            o.setdefault("direct", {})[c["iso3"]] = dict(v=v,lo=lo,hi=hi,kind=method,year=year,bounds=bounds)
        elif group_imputed:
            method = "imputed_group"
        direct = c["iso3"] in o.get("direct",{})
        est_rows.append([c["iso3"], c["nameEn"], o["id"], o["en"], round(v,1),round(lo,1),round(hi,1),
                         year,method,bounds,year if direct else c["baseYear"],
                         2025 if c["iso3"]=="GBR" and direct else year,
                         "SOC 2020" if direct and year==2026 else "SOC 2018" if direct else c["cls"],
                         "" if direct else "|".join(c["flags"]), "" if direct else o["fBasis"],
                         "" if direct or not (c.get("secR") or {}).get(o.get("isic")) else c.get("secYear"),
                         "full_time" if direct and year==2026 else "survey_specific"])
write_csv("monthly_pay_usd.csv",
          "iso3 country id occupation mean_usd p25_usd p75_usd year method range_source base_year fx_year classification country_flags anchors sector_year population".split(), est_rows)

write_csv("automation_risk.csv",
          "id name_en name_id sector soc2018 frey_osborne_codes probability_computerisation_fo2017 llm_exposure_beta_eloundou2024 bls_ai_exposure "
          "us_growth_2025_35_pct wef_tags class decline_signals_bls_wef_exposure resilience_tests_fo_llm_bls_growth".split(),
          [[o["id"], o["en"], o["name"], EN["sectors"][o["sector"]], o["soc"], ";".join(o["foSoc"]), o["fo"] if o["fo"] is not None else "",
            o["llm"] if o["llm"] is not None else "", EN["ai"].get(o.get("ai") or "", ""), (o.get("ep") or {}).get("pct", ""),
            ";".join(o["wef"]), o["aiClass"], "".join(map(str, o["aiEvDown"])), "".join(map(str, o["aiEvUp"]))]
           for o in occupations])
write_csv("sector_evidence.csv",
          "sector occupations median_fo share_fo_above_0_70 median_llm_exposure us_growth_2025_35_pct wef_growing wef_declining ai_resilient "
          "high_risk media_safe_claims verdict".split(),
          [[EN["sectors"][x["key"]], x["n"], x["medFo"], x["shareHigh"], x["medLlm"], x["growth"], x["wefGrow"], x["wefDecline"], x["nResilient"],
            x["nHigh"], x["claims"], x["verdict"]] for x in AI_STUDY["sectors"]])
write_csv("occupation_evidence.csv",
          "id occupation isco08 isco_title task_count genai_0_100 gradient us_growth_2021_25_pct us_share_declined".split(),
          [[o["id"],o["en"],o["isco"],o["genAI"]["title"],o["genAI"]["n"],round(o["genAI"]["score"]*100),
            o["genAI"]["gradient"],o.get("usChange"),o.get("usShareDown")] for o in occupations])
write_csv("country_exposure.csv",
          "iso3 country employment_year isco_digits genai_0_100 covered_employment_pct".split(),
          [[c["iso3"],c["nameEn"],c["emp"]["y"],c["emp"]["lvl"],
            round(c["emp"]["p"]*100,2) if c["emp"]["p"] is not None else "",c["emp"]["cov"]] for c in clist if c.get("emp")])
write_csv("pay_history.csv", "iso3 country source year currency mean_monthly price_level mean_monthly_at_last_year_prices later_years_not_joined".split(),
          [[c["iso3"], c["nameEn"], c["payHist"]["source"], y, c["cur"], v, p, float("%.6g" % (v / p)), c["payHist"]["cut"]]
           for c in clist if c.get("payHist") for y, v, p in zip(*(c["payHist"][k] for k in "ynp"))])
write_csv("data_quality.csv",
          "iso3 country pay_year base_year sector_year minimum_year minimum_currency minimum_lcu minimum_ppp classification status imputed_groups flags source pay_basis population pay_gap outlook_basis missing".split(),
          [[c["iso3"],c["nameEn"],c.get("year"),c.get("baseYear"),c.get("secYear"),c.get("mwYear"),c["mwCur"],
            c.get("mwLcu"),c.get("mwPpp"),c.get("cls"),c["status"],"|".join(map(str,c["groupImputed"])),
            "|".join(c.get("flags",[])),c.get("src"),c["payBasis"],c["coverage"],
            c.get("payGap"),"local" if c.get("employment") else "regional",
            "|".join(k for k in ["avg","gap","gMed","mw","sec","ppp","employment","realPay"] if not c.get(k))] for c in clist])
# Halaman depan hanya memuat inti; yang tidak dipakainya dipisah ke detail.js (lebih dari sepertiga ukuran unduhan).
DETAIL = {
    "top": ("sources", "references", "glossary", "limitations", "majors", "payCheck", "isco2"),
    "occupations": ("soc", "desc", "descEn", "us", "uk", "ep", "skills", "wef", "ai", "foSoc", "foTitle", "ri", "aiEvUp", "aiEvDown", "usChange", "usShareDown"),
    "countries": ("emp", "sec", "gMed", "ses", "realPay", "payHist"),
}
OUTLOOKS = ("employment", "regional")
core = {k: v for k, v in data.items() if k not in DETAIL["top"]}
core["occupations"] = [dict({k: v for k, v in o.items() if k not in DETAIL["occupations"]},
                            genAI={k: v for k, v in o["genAI"].items() if k != "examples"}) for o in occupations]
core["countries"] = [{k: v for k, v in c.items() if k not in DETAIL["countries"] + OUTLOOKS} for c in clist]
# Tabel proyeksi disusun per kolom (semua tahun, lalu semua pertumbuhan, dst.) karena jauh lebih kecil setelah dikompresi.
# Skrip pendek di akhir data.js mengembalikannya ke tiap negara, jadi isi DASHBOARD_DATA tidak berubah.
packed = {}
for f in OUTLOOKS:
    rows = [(i, code, e) for i, c in enumerate(clist) for code, e in (c.get(f) or {}).items()]
    names = list(rows[0][2])
    assert all(list(e) == names for _, _, e in rows)
    codes = [",".join(c[f]) if c.get(f) else 0 for c in clist]
    packed[f] = {"names": names, "codes": codes, "cols": [[e[k] for _, _, e in rows] for k in names]}
detail = {
    "top": {k: data[k] for k in DETAIL["top"]},
    "occupations": [{k: o[k] for k in DETAIL["occupations"] if k in o} for o in occupations],
    "countries": [{k: c[k] for k in DETAIL["countries"] if k in c} for c in clist],
}
with open(os.path.join(OUT, "data.js"), "w", encoding="utf-8") as f:
    f.write("/* Dibangun otomatis oleh scripts/build_data.py pada %s, jangan diedit manual. */\n" % BUILD_DATE)
    f.write("window.DASHBOARD_DATA=")
    json.dump(core, f, ensure_ascii=False, separators=(",", ":"))
    f.write(";\n(function(d,x){Object.keys(x).forEach(function(f){var t=x[f],n=0;t.codes.forEach(function(s,i){if(!s)return;var o=d.countries[i][f]={};"
            "s.split(',').forEach(function(k){var e=o[k]={};t.names.forEach(function(name,j){e[name]=t.cols[j][n];});n++;});});});})(window.DASHBOARD_DATA,")
    json.dump(packed, f, ensure_ascii=False, separators=(",", ":"))
    f.write(");\n")
# Sisanya digabungkan kembali ke DASHBOARD_DATA begitu berkas ini dimuat oleh dashboard.
with open(os.path.join(OUT, "detail.js"), "w", encoding="utf-8") as f:
    f.write("/* Dibangun otomatis oleh scripts/build_data.py, jangan diedit manual. Rincian yang hanya dipakai dashboard. */\n")
    f.write("(function(d,x){Object.assign(d,x.top);x.occupations.forEach(function(o,i){"
            "Object.assign(d.occupations[i],o);});x.countries.forEach(function(c,i){Object.assign(d.countries[i],c);});})(window.DASHBOARD_DATA,")
    json.dump(detail, f, ensure_ascii=False, separators=(",", ":"))
    f.write(");\n")
# Riwayat dan contoh tugas hanya dipakai panel pekerjaan di dashboard, jadi diunduh saat panel itu pertama kali dibuka.
with open(os.path.join(OUT, "history.js"), "w", encoding="utf-8") as f:
    f.write("/* Dibangun otomatis oleh scripts/build_data.py dari data/raw/*employment_panel.csv, jangan diedit manual. Satuan: ribu pekerja. */\n")
    f.write("window.EMPLOYMENT_HISTORY=")
    json.dump(forecast_model.history(), f, separators=(",", ":"))
    f.write(";\n(function(d,x){x.forEach(function(e,i){d.occupations[i].genAI.examples=e;});})(window.DASHBOARD_DATA,")
    json.dump([o["genAI"]["examples"] for o in occupations], f, ensure_ascii=False, separators=(",", ":"))
    f.write(");\n")
with open(os.path.join(EXP, "dataset.json"), "w", encoding="utf-8") as f:
    json.dump(data, f, ensure_ascii=False, indent=1)
STANCE_EN = {"aman": "safe", "berubah": "changing", "campuran": "mixed", "terancam": "at_risk"}
write_csv("media_claims.csv", "date outlet headline url sectors stance_manual stance_keyword_rule".split(),
          [[m["date"], m["outlet"], m["title"], m["url"], ";".join(EN["sectors"].get(k, k) for k in m["sectors"]), STANCE_EN.get(m["stance"], m["stance"]), STANCE_EN.get(m["auto"], m["auto"])] for m in AI_STUDY["media"]["items"]])

with open(os.path.join(EXP, "sources.json"), "w", encoding="utf-8") as f:
    json.dump(SOURCES, f, ensure_ascii=False, indent=2)

# --------------------------------------------------------------------------------------
# Ringkasan
# --------------------------------------------------------------------------------------
n_off = sum(1 for c in clist if c.get("method") == "official")
n_est = sum(1 for c in clist if c.get("method") == "estimated")
n_mw = sum(1 for c in clist if c.get("mw"))
print("Negara: %d resmi + %d struktur-estimasi (+%d hanya upah minimum, +%d tanpa data gaji) | upah minimum: %d" % (
    n_off, n_est, sum(1 for c in clist if c.get("method") == "minimum_only"), sum(1 for c in clist if c.get("method") == "no_pay"), n_mw))
print("Pekerjaan: %d | basis faktor: %s" % (len(occupations), dict(
    (b, sum(1 for o in occupations if o["fBasis"] == b)) for b in ("US+UK", "US", "UK", "default"))))
print("Rata-rata kelompok AS (OEWS, katalog):", {g: round(v) for g, v in sorted(us_gmean.items())})
usa = countries.get("USA")
if usa:
    print("Rata-rata kelompok AS (ILO×12):        ", {i + 1: round(v * 12) for i, v in enumerate(usa["g"])})
print("Baris estimasi:", len(est_rows))
if "--diag" in sys.argv:
    for d in sorted(diag, key=lambda x: -x[5]):
        print(d)
