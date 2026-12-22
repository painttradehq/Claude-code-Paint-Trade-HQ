"""A sample quote for the presentation-split prototype: Sample Painting Co, Sam Client, EST-0057. Placeholder data only."""
import base64

def ph(c1, c2, label=""):
    """A plain two-tone placeholder 'photo' as an SVG data URI (no real photos)."""
    svg = (f"<svg xmlns='http://www.w3.org/2000/svg' width='800' height='500' viewBox='0 0 800 500'>"
           f"<defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='{c1}'/><stop offset='1' stop-color='{c2}'/></linearGradient></defs>"
           f"<rect width='800' height='500' fill='url(#g)'/><rect x='70' y='120' width='260' height='300' fill='rgba(255,255,255,.18)'/>"
           f"<rect x='380' y='170' width='340' height='250' fill='rgba(0,0,0,.08)'/></svg>")
    return "data:image/svg+xml;base64," + base64.b64encode(svg.encode()).decode()

PHOTOS = [ph("#B9C4C9", "#7E8F98"), ph("#D9CBB8", "#A8927A"), ph("#C9D3C2", "#8FA084"), ph("#E2D8CC", "#B7A792"),
          ph("#BFC8D6", "#8492A8"), ph("#D6C3C0", "#A4847F"), ph("#CDD5D9", "#97A6AD"), ph("#D8D2C4", "#ABA18A")]

AREAS = [("a1", "Living room", "4.2 × 5.1 × 2.7 m"), ("a2", "Main bedroom", "3.8 × 4.0 × 2.7 m"), ("a3", "Hallway and entry", "1.2 × 7.5 × 2.7 m")]
LINES = [
    ("a1", "l1", "Walls", "2 coats · minor patching", 50.2, "m²", 14.50),
    ("a1", "l2", "Ceiling", "2 coats", 21.4, "m²", 12.00),
    ("a1", "l3", "Skirting and architraves", "Sand, 2 coats", 26.0, "lm", 9.50),
    ("a2", "l4", "Walls", "2 coats", 42.1, "m²", 14.50),
    ("a2", "l5", "Ceiling", "2 coats", 15.2, "m²", 12.00),
    ("a3", "l6", "Walls", "2 coats", 46.4, "m²", 14.50),
    ("a3", "l7", "Doors and frames", "Both sides · 2 coats", 5.0, "door", 120.00),
]

def rows():
    order = {a[0]: i for i, a in enumerate(AREAS)}; names = {a[0]: a[1] for a in AREAS}; dims = {a[0]: a[2] for a in AREAS}
    out = []
    for aid, lid, name, sub, qty, unit, rate in LINES:
        total = round(qty * rate, 2)
        out.append({"id": lid, "area_id": aid, "area_name": names[aid], "area_dims": dims[aid], "area_order": order[aid], "area_note": None,
                    "name": name, "sub": sub, "prep_text": "", "qty": qty, "unit_label": unit, "rate": rate, "total": total, "kind": "labour",
                    "optional": False, "chosen": False, "photo_url": None, "product": None, "hazard": None,
                    "line_total": total, "is_option": False, "unit": unit, "unit_price": rate, "quantity": qty, "notes": sub, "category": "labour", "area": names[aid]})
    return out

R = rows()
SUBTOTAL = round(sum(r["total"] for r in R), 2)
GST = round(SUBTOTAL * 0.10, 2)
TOTAL = round(SUBTOTAL + GST, 2)

PRESENTATION = {"blocks": [
    {"id": "b1", "type": "hero", "heading": "Our work", "photo": PHOTOS[0], "caption": "Kew · full interior repaint"},
    {"id": "b2", "type": "grid", "layout": "2x2", "heading": "", "photos": PHOTOS[1:5], "captions": ["Before", "After", "Hallway", "Feature wall"]},
    {"id": "b3", "type": "break"},
    {"id": "b4", "type": "about", "heading": "A bit about us", "text": "We are a small local team. We prepare properly, protect your home, keep the site tidy and finish when we say we will."},
    {"id": "b5", "type": "grid", "layout": "3wide", "heading": "", "photos": PHOTOS[5:8], "captions": ["Prep", "Cutting in", "Clean-up"]},
    {"id": "b6", "type": "message", "heading": "A note for you", "text": "Thanks for having us out to look at the job. Any questions about the quote, just call."},
    {"id": "b7", "type": "reviews"},
]}

ESTIMATE = {"_id": "sample", "estimate_number": "EST-0057", "status": "sent", "createdAt": "2026-12-22T09:00:00",
            "clientName": "Sam Client", "clientAddress": "2 Example Road, Suburbtown VIC 3000", "clientPhone": "0400 000 001", "clientEmail": "sam@example.com",
            "jobAddressDetails": {"address": "2 Example Road", "suburb": "Suburbtown", "state": "VIC", "postcode": "3000"},
            "est_duration": "4 days", "start_date": "On acceptance",
            "_client_rows": R, "_note_zones": [], "subtotal": SUBTOTAL, "totalPrice": TOTAL, "tax": {"enabled": True, "rate": 10, "label": "GST"},
            "presentation_enabled": True, "presentation": PRESENTATION,
            "payment_schedule": [{"label": "Deposit on acceptance", "pct": 30}, {"label": "Progress payment", "pct": 40}, {"label": "On completion", "pct": 30}]}
BUSINESS = {"business_name": "Sample Painting Co", "abn": "00 000 000 000", "phone": "0400 000 000", "email": "hello@example.com", "address": "1 Sample Street, Suburbtown VIC 3000",
            "validity_days": 30, "tax_rate": 10, "tax_label": "GST",
            "bank_details": {"account_name": "Sample Painting Co", "bsb": "000-000", "acc_no": "00000000"},
            "ratings": [{"platform": "google", "rating": 4.9, "count": 87, "url": ""}, {"platform": "hipages", "rating": 4.8, "count": 41, "url": ""}]}
