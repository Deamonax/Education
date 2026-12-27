"""Bundles public/ into one HTML file that opens without internet or server (no sync). Run: python3 tools/build-standalone.py"""
from pathlib import Path
ROOT=Path(__file__).resolve().parent.parent
r=lambda f:(ROOT/'public'/f).read_text(encoding='utf8')
js=['core.js','art.js']+['mod/%s.js'%m for m in('numbers','fractions','quads','area','fracops','decimals')]+['key.js','app.js']
G='''<!--
  איך מוסיפים מודול: מוסיפים בלוק <script> חדש ליד המודולים הקיימים (לפני key.js), שקורא ל-Kita.add({...}).
  ההסבר המלא ודוגמה להעתקה נמצאים בקובץ MODULES.md
-->'''
h='''<!DOCTYPE html>
<html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>הכיתה של איתן</title>
<meta name="claude:search" content="Hebrew right-to-left math learning game for fifth grade (kita he). A robot battles monsters by solving exercises: natural numbers, simple fractions, quadrilaterals, perimeter and area, adding fractions, decimals. Short lessons, hints, step-by-step solutions, a graded practice exam, a robot shop and a parents page. Bright cartoon look.">
<meta name="theme-color" content="#ffd447"><meta name="apple-mobile-web-app-capable" content="yes">
<link href="https://fonts.googleapis.com/css2?family=Rubik:wght@500;600;700;800;900&display=swap" rel="stylesheet">
<style>
'''+r('style.css')+'</style></head>\n<body><main id="app"></main>\n'+G+'\n'+'\n'.join('<script>\n'+r(f)+'</script>' for f in js)+'\n</body></html>\n'
(ROOT/'kita-hey-math.html').write_text(h,encoding='utf8');print(len(h.encode()))
