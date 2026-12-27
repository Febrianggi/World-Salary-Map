"""Open the home page and every dashboard tab in Chrome and stop on script errors, missing files or sideways scrolling.

Needs Google Chrome and `pip install playwright`.
"""
import re
import sys
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def check():
    tabs = re.findall(r'<button type="button" data-tab="(\w+)"', (ROOT/'dashboard/index.html').read_text(encoding='utf-8'))
    assert tabs, 'no dashboard tabs found'
    server = ThreadingHTTPServer(('127.0.0.1', 0), partial(Quiet, directory=ROOT))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    base = 'http://127.0.0.1:%d/' % server.server_port
    problems, opened = [], 0
    with sync_playwright() as p:
        browser = p.chromium.launch(channel='chrome')
        for lang in ('id', 'en'):
            for width in (1280, 390):
                for path in ['', *('dashboard/#t=%s&l=%s' % (t, lang) for t in tabs)]:
                    # A new context each time: no saved language, theme or cache from the page before.
                    context = browser.new_context(viewport={'width': width, 'height': 800}, reduced_motion='reduce')
                    context.add_init_script("localStorage.setItem('pgd-lang', '%s')" % lang)
                    page, found = context.new_page(), []
                    page.on('pageerror', lambda e: found.append('script error: %s' % e))
                    page.on('console', lambda m: found.append('console: ' + m.text) if m.type == 'error' else None)
                    page.on('response', lambda r: found.append('%d %s' % (r.status, r.url)) if r.status >= 400 and r.url.startswith(base) else None)
                    page.goto(base + path, wait_until='load')
                    page.wait_for_timeout(700)
                    shown = page.evaluate("[document.documentElement.lang, document.body.innerText.length, document.documentElement.scrollWidth - innerWidth]")
                    if shown[0] != lang:
                        found.append('language is %s' % shown[0])
                    if shown[1] < 300:
                        found.append('page is almost empty')
                    if shown[2] > 1:
                        found.append('scrolls sideways by %d px' % shown[2])
                    problems += ['/%s (%s, %d px): %s' % (path, lang, width, f) for f in found]
                    opened += 1
                    context.close()
        browser.close()
    server.shutdown()
    print('\n'.join(problems) or 'OK: %d page views without errors' % opened)
    return bool(problems)


if __name__ == '__main__':
    sys.exit(check())
