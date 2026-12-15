#!/usr/bin/env python3
"""Periksa checksum baris pada file data mentah (kolom `cs`).

Setiap baris memiliki kolom `cs` = jumlah kolom nilai di baris itu (dibulatkan 1 desimal).
Baris komentar `#TOTAL,...` (jika ada) memuat jumlah seluruh `cs` untuk cek total.
Checksum dipakai untuk memastikan data tersalin dari sumber tanpa salah ketik.

Pemakaian:
    python3 scripts/verify_checksums.py                         # periksa semua file bawaan
    python3 scripts/verify_checksums.py data/raw/FILE.csv kolom1,kolom2
    (argumen kedua = kolom yang TIDAK ikut dijumlahkan, dipisah koma)
"""
import csv
import os
import sys

RAW = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "data", "raw")
DEFAULT_SKIP = {
    "ilo_occ_mean.csv": "iso3,year,cls,src,ng,fx,ppp,ly,lfx,lppp",
    "ilo_occ_median.csv": "iso3,year",
    "ilo_total.csv": "iso3,ly,fx,ppp,by",
    "ilo_sector.csv": "iso3,year",
    "ilo_minwage.csv": "iso3,year",
    "bls_oews_2025.csv": "soc,title",
    "bls_ep_2025_35.csv": "code,type,edu,exp,train",
    "ons_ashe_2026p_ft.csv": "code,desc",
}


def check(path, skip):
    with open(path, newline="", encoding="utf-8") as f:
        lines = f.read().splitlines()
    rows = [r for r in csv.reader(lines) if r and not r[0].startswith("#")]
    hdr, body = rows[0], rows[1:]
    if "cs" not in hdr:
        print("lewati (tanpa kolom cs):", path)
        return 0
    ics = hdr.index("cs")
    bad, grand = 0, 0.0
    for r in body:
        nums = []
        for h, v in zip(hdr, r):
            if h in skip or h == "cs" or v == "":
                continue
            try:
                nums.append(float(v))
            except ValueError:
                pass
        if abs(round(sum(nums), 1) - float(r[ics])) > 0.05:
            bad += 1
            print("  TIDAK COCOK:", r[0], round(sum(nums), 1), "vs", r[ics])
        grand += float(r[ics])
    tot = [l for l in lines if l.startswith("#TOTAL")]
    note = ""
    if tot:
        expected = [x for x in tot[0].split(",")[1:] if x and "=" not in x]
        if expected and abs(float(expected[0]) - grand) > 0.5:
            bad += 1
            note = " | TOTAL TIDAK COCOK (diharapkan %s)" % expected[0]
        elif expected:
            note = " | total cocok dengan #TOTAL"
    print("%s: %d baris, %d tidak cocok, total cs %.1f%s" % (os.path.basename(path), len(body), bad, grand, note))
    return bad


def main():
    if len(sys.argv) > 1:
        skip = set(sys.argv[2].split(",")) if len(sys.argv) > 2 else set()
        sys.exit(1 if check(sys.argv[1], skip) else 0)
    total_bad = 0
    for name, sk in DEFAULT_SKIP.items():
        path = os.path.join(RAW, name)
        if os.path.exists(path):
            total_bad += check(path, set(sk.split(",")))
    print("SEMUA COCOK" if total_bad == 0 else "ADA %d MASALAH" % total_bad)
    sys.exit(1 if total_bad else 0)


if __name__ == "__main__":
    main()
