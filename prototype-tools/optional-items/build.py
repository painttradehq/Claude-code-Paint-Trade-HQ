import base64, json, sys
sys.path.insert(0, '.')
from sample import R
img = lambda n: "data:image/jpeg;base64," + base64.b64encode(open(n, "rb").read()).decode()
rows = [{k: r[k] for k in ("id", "area_id", "area_name", "area_dims", "area_order", "name", "sub", "qty", "unit_label", "rate", "total", "optional")} for r in R]
products = [
  {"name": "Dulux Wash&Wear Low Sheen", "colour": "Lexicon Quarter", "where": "Living room, Master bedroom, Hallway and entry"},
  {"name": "Dulux Ceiling White Flat", "colour": "White", "where": "Living room, Master bedroom"},
  {"name": "Dulux Aquanamel Semi Gloss", "colour": "Lexicon Quarter", "where": "Living room, Master bedroom, Hallway and entry"},
  {"name": "Dulux Wash&Wear Low Sheen", "colour": "Deep Ocean", "where": "Living room"},
]
html = open("template.html").read().replace("__TODAY__", img("today-full.jpg")).replace("__PROPOSED__", img("proposed-full.jpg")).replace("__ROWS__", json.dumps(rows)).replace("__PRODUCTS__", json.dumps(products))
open(sys.argv[1], "w").write(html)
print(len(html))
