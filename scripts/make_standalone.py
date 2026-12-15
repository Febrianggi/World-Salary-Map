#!/usr/bin/env python3
"""Gabungkan dashboard menjadi SATU file HTML (CSS, JS, peta, dan data di-inline).

Berguna untuk dibagikan lewat email/chat atau dibuka tanpa server.
Tautan "Unduh data" (data/export/...) hanya berfungsi pada versi repo/GitHub Pages.

Pemakaian:
    python3 scripts/make_standalone.py               # -> dist/peta-gaji-dunia.html
    python3 scripts/make_standalone.py keluaran.html
"""
import base64
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent


def read(rel):
    return (ROOT / rel).read_text(encoding="utf-8")


def safe_js(code):
    # cegah penutupan tag <script> lebih awal bila teks "</script" muncul di dalam kode
    return re.sub(r"</(script)", r"<\\/\1", code, flags=re.I)


def main():
    out = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / "dist" / "peta-gaji-dunia.html"
    html = read("index.html")

    css = read("assets/css/style.css")
    # font lokal ikut di-inline (base64) agar tampilan sama walau dibuka tanpa folder assets/
    def font_uri(m):
        data = (ROOT / "assets" / "fonts" / m.group(1)).read_bytes()
        return 'url("data:font/woff2;base64,' + base64.b64encode(data).decode("ascii") + '")'
    css = re.sub(r'url\("\.\./fonts/([^"]+)"\)', font_uri, css)
    html, n_css = re.subn(r'<link rel="stylesheet" href="assets/css/style\.css">',
                          lambda m: "<style>\n" + css + "\n</style>", html)
    if n_css != 1:
        sys.exit("Tag stylesheet tidak ditemukan di index.html")

    def inline(m):
        src = m.group(1)
        return "<script>/* " + src + " */\n" + safe_js(read(src)) + "\n</script>"

    html, n_js = re.subn(r'<script src="([^"]+)"></script>', inline, html)
    if n_js != 5:
        sys.exit("Diharapkan 5 tag <script src>, ditemukan %d" % n_js)

    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(html, encoding="utf-8")
    print("Tersimpan: %s (%.0f KB)" % (out, out.stat().st_size / 1024))


if __name__ == "__main__":
    main()
