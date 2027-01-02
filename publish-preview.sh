#!/usr/bin/env bash
# ينقل شغل العميل من البريفيو للرسمي: ستايل + app.js + ui2–ui5 + تصليح وصف الصفحة.
# ملفات لوحات المطعم/المندوب/الأدمن مش بتتنقل هنا (مش متختبرة).
# من غير --apply بيطبع اللي هيعمله بس.
set -euo pipefail
cd "$(dirname "$0")"
APPLY=0
[ "${1:-}" = "--apply" ] && APPLY=1

echo "== نسخ الملفات:"
for pair in "preview/tokens.css:tokens.css" "preview/preview-overrides.css:theme.css" \
            "preview/app.js:app.js" "preview/ui2.js:ui2.js" "preview/ui3.js:ui3.js" \
            "preview/ui4.js:ui4.js" "preview/ui5.js:ui5.js"; do
  src="${pair%%:*}"; dst="${pair##*:}"
  echo "  $src -> $dst"
  [ $APPLY -eq 1 ] && cp "$src" "$dst"
done

echo "== تعديل صفحات الرسمي:"
python3 - "$APPLY" <<'PY'
import sys, re, glob
apply_ = sys.argv[1] == "1"
VERS = {"app.js": "113", "ui2.js": "24", "ui3.js": "20", "ui4.js": "20", "ui5.js": "21"}
links = ('<link rel="stylesheet" href="tokens.css?v=1">'
         '<link rel="stylesheet" href="theme.css?v=1">')
NEW_DESC = ('منيو مطاعم منطقتك والماركت في عزبة النخل. اطلب من موبايلك من غير ما تنزّل '
            'تطبيق. الدفع كاش عند الاستلام.')
for f in sorted(glob.glob("*.html")):
    s = open(f, encoding="utf-8").read()
    orig = s
    if 'tokens.css' not in s and '</head>' in s:
        s = s.replace('</head>', links + '</head>', 1)
    for js, v in VERS.items():
        s = re.sub(re.escape(js) + r'\?v=\d+', f'{js}?v={v}', s)
    # وصف الصفحة: شيل سعر التوصيل وعدد المطاعم (الصفحة الرئيسية بس)
    if f == "index.html":
        s = re.sub(r'<meta name="description" content="[^"]*">',
                   f'<meta name="description" content="{NEW_DESC}">', s)
        s = re.sub(r'<meta property="og:description" content="[^"]*">',
                   f'<meta property="og:description" content="{NEW_DESC}">', s)
    if s != orig:
        print("  updated", f)
        if apply_:
            open(f, "w", encoding="utf-8").write(s)
    else:
        print("  unchanged", f)
PY

echo
if [ $APPLY -eq 1 ]; then
  echo "تم. اعمل commit وارفع، وبعدها افتح الرسمي على 390 واتأكد من الهيدر والكروت وسعر التوصيل."
else
  echo "دي تجربة بس — مفيش أي ملف اتغيّر. للنقل الفعلي: ./publish-preview.sh --apply"
fi
