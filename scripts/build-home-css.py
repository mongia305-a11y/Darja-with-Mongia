"""Join Home's style files into one small file, home.css, so the page can show sooner.

Run after changing any file in PARTS, then raise the ?v= number of home.css in index.html:
    ESBUILD=path/to/esbuild python3 scripts/build-home-css.py
The order matters: later files win over earlier ones.
"""
from pathlib import Path
import os
import subprocess

ROOT = Path(__file__).resolve().parents[1]
PARTS = (
    "home-styles-c20111c76c95.css", "home-inline.css", "home-styles-4d566e4881a2.css",
    "home-inline-2.css", "learning-paths.css", "site-navigation.css", "motion.css",
    "homepage-video.css", "home-tunisian.css", "home-try.css", "flipbook-offer.css",
)
joined = "\n".join((ROOT / part).read_text() for part in PARTS)
small = subprocess.run(
    [os.environ.get("ESBUILD", "esbuild"), "--loader=css", "--minify", "--target=chrome100,safari15,firefox100"],
    input=joined, text=True, capture_output=True, check=True).stdout
(ROOT / "home.css").write_text(small)
print(f"home.css: {len(joined):,} -> {len(small):,} characters")
