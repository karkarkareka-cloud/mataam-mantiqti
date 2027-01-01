#!/usr/bin/env bash
# ينقل شغل البريفيو للروت الرسمي (ستايل + تعديلين JS + لينكات).
# من غير --apply بيطبع اللي هيعمله بس.
set -euo pipefail
cd "$(dirname "$0")"
APPLY=0
[ "${1:-}" = "--apply" ] && APPLY=1

echo "== نسخ الملفات:"
for pair in "preview/tokens.css:tokens.css" "preview/preview-overrides.css:theme.css" "preview/app.js:app.js" "preview/ui2.js:ui2.js"; do
  src="${pair%%:*}"; dst="${pair##*:}"
  echo "  $src -> $dst"
  [ $APPLY -eq 1 ] && cp "$src" "$dst"
done

echo "== تعديل صفحات الرسمي:"
python3 - "$APPLY" <<'PY'
import sys, re, glob
apply_ = sys.argv[1] == "1"
APP_V, UI2_V = "111", "19"
links = ('<link rel="stylesheet" href="tokens.css?v=1">'
         '<link rel="stylesheet" href="theme.css?v=1">')
for f in sorted(glob.glob("*.html")):
    s = open(f, encoding="utf-8").read()
    orig = s
    if 'tokens.css' not in s and '</head>' in s:
        s = s.replace('</head>', links + '</head>', 1)
    s = re.sub(r'app\.js\?v=\d+', f'app.js?v={APP_V}', s)
    s = re.sub(r'ui2\.js\?v=\d+', f'ui2.js?v={UI2_V}', s)
    if s != orig:
        print("  updated", f)
        if apply_:
            open(f, "w", encoding="utf-8").write(s)
    else:
        print("  unchanged", f)
PY

echo
if [ $APPLY -eq 1 ]; then
  echo "تم. اعمل commit وارفع، وبعدها افتح الرسمي على 390 واتأكد من الهيدر والكروت."
else
  echo "دي تجربة بس — مفيش أي ملف اتغيّر. للنقل الفعلي: ./publish-preview.sh --apply"
fi
