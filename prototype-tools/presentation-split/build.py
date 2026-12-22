"""Builds presentation-split.html: template.html with the printed PDF pages embedded as JPEG data URIs.
Usage: python3 build.py DIR OUT   (DIR holds the page JPEGs from pages.sh)"""
import base64, json, sys
d, out = sys.argv[1], sys.argv[2]
names = {"q1": "quote-p-1", "q2": "quote-p-2", "p1": "presentation-p-1", "p2": "presentation-p-2", "t2": "today-p-2", "t3": "today-p-3"}
imgs = {k: "data:image/jpeg;base64," + base64.b64encode(open(f"{d}/{v}.jpg", "rb").read()).decode() for k, v in names.items()}
html = open("template.html").read().replace("__IMAGES__", json.dumps(imgs))
open(out, "w").write(html)
print(len(html))
