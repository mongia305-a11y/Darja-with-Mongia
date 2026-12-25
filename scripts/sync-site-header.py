"""Install the shared header, footer and bootstrap in the website's static entry pages."""
from pathlib import Path
import re

root = Path(__file__).resolve().parents[1]
header = (root / "scripts/partials/site-header.html").read_text().strip()
pages = (
    "index.html", "free-lessons.html", "live-lessons/index.html",
    "meet-your-teacher/index.html", "placement-test.html", "podcast.html",
    "shop/index.html", "shop.html", "newsletter.html", "survival-guide-audio.html",
    "colors.html", "conversation-01-meeting-someone.html",
    "conversation-03-restaurant.html", "conversation-lesson-02.html",
    "culture-lesson-01-traditional-clothing.html", "farm-animals.html",
    "furniture-of-the-house.html", "grammar-lesson-01-subject-pronouns.html",
    "rooms-of-the-house.html", "privacy-policy.html",
    "thank-you-in-tunisian-arabic.html", "message-sent.html",
)
shared_assets = (
    '<link rel="stylesheet" href="/site-navigation.css?v=nav8">\n'
    '  <script defer src="/site-navigation.js?v=nav8"></script>\n'
)
footer = (root / "scripts/partials/site-footer.html").read_text().strip()
# Pages without the cookie script get a plain link where its button would be.
privacy_link = (
    '  <div class="cookie-privacy-bar"><a class="cookie-settings-button" '
    'href="/privacy-policy.html">Privacy &amp; cookies</a></div>\n</footer>'
)
for name in pages:
    path = root / name
    text = path.read_text()
    page_footer = footer if re.search(r"cookie-consent[^\"]*\.js", text) else footer.replace("</footer>", privacy_link)
    path.write_text(re.sub(
        r"(<!-- shared-footer:start -->\n).*?(\n<!-- shared-footer:end -->)",
        lambda m: m[1] + page_footer + m[2], text, count=1, flags=re.S))
for name in pages:
    path = root / name
    html = path.read_text()
    html = re.sub(r'(/site-navigation\.(?:css|js)\?v=)[\w.-]+', r'\g<1>nav8', html)
    if "<!-- shared-header:start -->" in html and '/theme.js?v=phase2' in html and '/site-navigation.js?v=nav8' in html:
        updated = re.sub(r'<!-- shared-header:start -->.*?<!-- shared-header:end -->', lambda _: header, html, count=1, flags=re.S)
        path.write_text(updated)
        continue
    html = re.sub(r'<script\b[^>]*>\s*try\s*\{\s*document\.documentElement\.dataset\.theme\s*=\s*localStorage\.getItem\(["\']darja-color-theme["\']\)\s*===\s*["\']dark["\']\s*\?\s*["\']dark["\']\s*:\s*["\']light["\']\s*;?\s*\}\s*catch\s*(?:\([^)]*\))?\s*\{\s*document\.documentElement\.dataset\.theme\s*=\s*["\']light["\']\s*;?\s*\}\s*</script>', '', html)
    html = re.sub(r'<script\b[^>]*src=["\']/?(?:theme|site-navigation)\.js(?:\?[^"\']*)?["\'][^>]*>\s*</script>', '', html)
    html = re.sub(r'<link\b[^>]*href=["\']/?site-navigation\.css(?:\?[^"\']*)?["\'][^>]*>', '', html)
    html = re.sub(r'(<head\b[^>]*>)\s*', r'\1\n  <script src="/theme.js?v=phase2"></script>\n  ', html, count=1)
    html = re.sub(r'\s*</head>', lambda _: '\n  ' + shared_assets + '</head>', html, count=1)
    if "<!-- shared-header:start -->" in html:
        html = re.sub(r'<!-- shared-header:start -->.*?<!-- shared-header:end -->', lambda _: header, html, count=1, flags=re.S)
    else:
        html, count = re.subn(r'<header\b(?=[^>]*class="[^"]*darja-(?:site-header|standalone-header))[^>]*>.*?</header>', lambda _: header, html, count=1, flags=re.S)
        if not count:
            html = re.sub(r'(<body\b[^>]*>)', lambda m: m[0] + "\n" + header, html, count=1)
    path.write_text(html)
