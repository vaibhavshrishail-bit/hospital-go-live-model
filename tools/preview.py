# Draws preview.png, the picture that shows when the link is pasted into an email or message.
import base64
from playwright.sync_api import sync_playwright
FEES, BARS, RANGE, LIKELY = (4, 5, 8, 11, 14), ((0, 95, '#8a5cc2'), (1, 133, '#e0912f'), (4, 95, '#8a5cc2'), (7, 95, '#8a5cc2'), (10, 95, '#8a5cc2')), (9, 16), 12
X = lambda m: 250 + (m + .5) / 24 * 880
font = lambda n: 'data:font/woff2;base64,' + base64.b64encode(open(f'fonts/libre-franklin-latin-{n}-normal.woff2', 'rb').read()).decode()
s = ''.join(f'<line x1="{X(m)}" x2="{X(m)}" y1="0" y2="262" stroke="#dfe2e4" stroke-width="2"/><text x="{X(m)}" y="300" text-anchor="middle" class="a">{l}</text>' for m, l in ((0, 'Jan 2027'), (6, 'July'), (12, 'Jan 2028'), (18, 'July')))
s += ''.join(f'<text x="64" y="{y + 11}" class="b">{l}</text>' for y, l in ((36, 'Cash'), (131, 'People'), (226, 'Proof')))
s += '<line x1="250" x2="1136" y1="36" y2="36" stroke="#c9cdd0" stroke-width="2"/>' + ''.join(f'<circle cx="{X(m)}" cy="36" r="14" fill="#2a63c9"/>' for m in FEES)
s += ''.join(f'<rect x="{250 + a / 24 * 880 + 2}" y="{y}" width="106" height="32" fill="{c}"/>' for a, y, c in BARS)
s += f'<line x1="250" x2="1136" y1="226" y2="226" stroke="#c9cdd0" stroke-width="2"/><rect x="{X(RANGE[0])}" y="208" width="{X(RANGE[1]) - X(RANGE[0])}" height="36" fill="#b9cbea"/><circle cx="{X(LIKELY)}" cy="226" r="14" fill="#2a63c9"/>'
html = f'<style>@font-face{{font-family:L;src:url({font(400)});font-weight:400}}@font-face{{font-family:L;src:url({font(600)});font-weight:600}}body{{margin:0;background:#fff;font-family:L;color:#1a1c1e}}h1{{font-size:58px;line-height:1.14;letter-spacing:-.02em;font-weight:600;margin:54px 64px 0;max-width:900px}}.a{{font:24px L;fill:#5b6065}}.b{{font:600 30px L;fill:#1a1c1e}}</style><h1>What changes at Sonder each time a hospital signs</h1><svg width="1200" height="330" style="position:absolute;left:0;top:250px">{s}</svg>'
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); g = b.new_context(viewport={'width': 1200, 'height': 630}).new_page()
    g.set_content(html); g.wait_for_timeout(300); g.screenshot(path='preview.png'); b.close()
