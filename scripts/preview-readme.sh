#!/usr/bin/env bash
# Renders README.md with GitHub's Markdown API into preview.html (dark page, GitHub's README width) and screenshots it.
# Usage: scripts/preview-readme.sh <out.png> [page-width]
cd "$(dirname "$0")/.."
WIDTH="${2:-1012}"
BODY=$(gh api markdown -f mode=gfm -f text="$(cat README.md)")
cat > preview.html <<HTML
<!doctype html><meta charset="utf-8"><style>
body{margin:0;background:#0d1117;color:#e6edf3;font:16px/1.5 -apple-system,Segoe UI,Helvetica,Arial,sans-serif}
article{max-width:896px;margin:24px auto;padding:0 16px}img{max-width:100%}a{color:#4493f8}
table{border-collapse:collapse}td,th{border:1px solid #3d444d;padding:6px 13px}tr:nth-child(2n){background:#151b23}
</style><article>$BODY</article>
HTML
google-chrome --headless=new --disable-gpu --hide-scrollbars --window-size="$WIDTH,6000" --virtual-time-budget=4000 --screenshot="$1" "file://$PWD/preview.html" 2>/dev/null
