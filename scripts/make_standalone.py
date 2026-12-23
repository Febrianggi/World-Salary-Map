#!/usr/bin/env python3
"""Gabungkan dashboard menjadi SATU file HTML (CSS, JS, peta, dan data di-inline).

Berguna untuk dibagikan lewat email/chat atau dibuka tanpa server.
Sumbernya dashboard/index.html (halaman depan tidak ikut). Unduhan data disertakan dalam berkas HTML.

Pemakaian:
    python3 scripts/make_standalone.py               # -> dist/world-salary-map.html
    python3 scripts/make_standalone.py keluaran.html
"""
import base64
import json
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
    out = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / "dist" / "world-salary-map.html"
    html = read("dashboard/index.html")
    # tautan logo ke halaman depan tidak ada di versi satu file: arahkan ke repo
    html = html.replace('href="../" id="brand-link"', 'href="https://github.com/gregopradana-ship-it/World-Salary-Map" id="brand-link"')

    icon = base64.b64encode((ROOT / "assets/img/favicon.png").read_bytes()).decode("ascii")
    html = html.replace('href="../assets/img/favicon.png"', 'href="data:image/png;base64,' + icon + '"')
    html = re.sub(r'  <link rel="apple-touch-icon"[^>]*>\n', "", html)

    css = read("assets/css/style.css")
    # font lokal ikut di-inline (base64) agar tampilan sama walau dibuka tanpa folder assets/
    def font_uri(m):
        data = (ROOT / "assets" / "fonts" / m.group(1)).read_bytes()
        return 'url("data:font/woff2;base64,' + base64.b64encode(data).decode("ascii") + '")'
    css = re.sub(r'url\("\.\./fonts/([^"]+)"\)', font_uri, css)
    html, n_css = re.subn(r'<link rel="stylesheet" href="\.\./assets/css/style\.css">',
                          lambda m: "<style>\n" + css + "\n</style>", html)
    if n_css != 1:
        sys.exit("Tag stylesheet tidak ditemukan di dashboard/index.html")

    def inline(m):
        src = m.group(1).replace("../", "", 1)
        code = read(src)
        if src.endswith("bot.js"):   # maskot SaMi ikut di-inline
            img = "assets/img/sami-160.webp"
            if code.count('"' + img + '"') != 1:
                sys.exit("Alamat gambar SaMi tidak ditemukan di " + src)
            code = code.replace(img, "data:image/webp;base64," + base64.b64encode((ROOT / img).read_bytes()).decode("ascii"))
        return "<script>/* " + src + " */\n" + safe_js(code) + "\n</script>"

    html, n_js = re.subn(r'<script src="([^"]+)"[^>]*></script>', inline, html)
    if n_js != 10:
        sys.exit("Diharapkan 10 tag <script src>, ditemukan %d" % n_js)

    # history.js biasanya diunduh saat panel pekerjaan dibuka; di versi satu berkas isinya langsung disertakan.
    html = html.replace('</body>', "<script>" + safe_js(read("data/history.js")) + "</script></body>")

    # Preserve downloads when the dashboard travels without its sibling directories.
    files = list((ROOT/'data/export').glob('*.*'))
    files += [ROOT/'data/raw'/name for name in ('employment_panel.csv','major_employment_panel.csv',
              'monthly_pay_panel.csv','macro.csv','eurostat_monthly_2022.csv','minimum_wage_notes.csv',
              'evidence_sources.json','genai_tasks.csv','canada_ai.csv')]
    files.append(ROOT/'docs/data-credits.md')
    encoded = {'../'+p.relative_to(ROOT).as_posix():base64.b64encode(p.read_bytes()).decode() for p in files}
    hook = """<script>
    (function (files) {
      document.addEventListener('click', function(e) {
        var a=e.target.closest('a[href]');
        var path=a && a.getAttribute('href');
        if (!files[path]) return;
        e.preventDefault();
        var link=document.createElement('a');
        link.download=path.split('/').pop();
        link.href=URL.createObjectURL(new Blob([Uint8Array.from(atob(files[path]), function(c){return c.charCodeAt(0);})]));
        link.click();
        setTimeout(function(){URL.revokeObjectURL(link.href);},3000);
      });
    })(""" + json.dumps(encoded) + """);
    </script>"""
    html = html.replace('</body>',hook+'</body>')
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(html, encoding="utf-8")
    print("Tersimpan: %s (%.0f KB)" % (out, out.stat().st_size / 1024))


if __name__ == "__main__":
    main()
