import stubs, sys, json
import services.pdf as P
from sample import ESTIMATE, BUSINESS
P._render = lambda body, accent: f"<!doctype html><html><head><meta charset='utf-8'><style>{P._css(accent)}</style></head><body>{body}</body></html>"
P._blobs.inline_blob_urls_sync = lambda s: s
html = P.render_estimate_pdf(dict(ESTIMATE), dict(BUSINESS))
open(sys.argv[1], "w").write(html)
print(len(html))
