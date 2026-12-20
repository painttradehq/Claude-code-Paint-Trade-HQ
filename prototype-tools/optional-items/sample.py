"""A sample quote: three areas, three optional items (one per area), GST on top."""
P_WALL = {"id": "p1", "brand": "Dulux", "name": "Wash&Wear Low Sheen", "colour": "Lexicon Quarter"}
P_CEIL = {"id": "p2", "brand": "Dulux", "name": "Ceiling White Flat", "colour": "White"}
P_TRIM = {"id": "p3", "brand": "Dulux", "name": "Aquanamel Semi Gloss", "colour": "Lexicon Quarter"}
P_FEAT = {"id": "p4", "brand": "Dulux", "name": "Wash&Wear Low Sheen", "colour": "Deep Ocean"}
AREAS = [("a1", "Living room", "4.2 × 5.1 × 2.7 m"), ("a2", "Master bedroom", "3.8 × 4.0 × 2.7 m"), ("a3", "Hallway and entry", "1.2 × 7.5 × 2.7 m")]
LINES = [
    # area, id, name, sub, qty, unit, rate, product, optional
    ("a1", "l1", "Walls", "2 coats · minor patching", 50.2, "m²", 14.50, P_WALL, False),
    ("a1", "l2", "Ceiling", "2 coats", 21.4, "m²", 12.00, P_CEIL, False),
    ("a1", "l3", "Skirting and architraves", "Sand, 2 coats", 26.0, "lm", 9.50, P_TRIM, False),
    ("a1", "o1", "Feature wall", "Deep Ocean · 2 coats", 13.8, "m²", 18.00, P_FEAT, True),
    ("a2", "l4", "Walls", "2 coats", 42.1, "m²", 14.50, P_WALL, False),
    ("a2", "l5", "Ceiling", "2 coats", 15.2, "m²", 12.00, P_CEIL, False),
    ("a2", "o2", "Built-in wardrobe doors", "Both sides · 2 coats", 4.0, "door", 145.00, P_TRIM, True),
    ("a3", "l6", "Walls", "2 coats", 46.4, "m²", 14.50, P_WALL, False),
    ("a3", "l7", "Doors and frames", "Both sides · 2 coats", 5.0, "door", 120.00, P_TRIM, False),
    ("a3", "o3", "Front door", "Both sides · stain and 2 coats clear", 1.0, "door", 380.00, None, True),
]

def rows():
    order = {a[0]: i for i, a in enumerate(AREAS)}
    names = {a[0]: a[1] for a in AREAS}
    dims = {a[0]: a[2] for a in AREAS}
    out = []
    for aid, lid, name, sub, qty, unit, rate, prod, opt in LINES:
        total = round(qty * rate, 2)
        out.append({"id": lid, "area_id": aid, "area_name": names[aid], "area_dims": dims[aid], "area_order": order[aid], "area_note": None,
                    "name": name, "sub": sub, "prep_text": "", "qty": qty, "unit_label": unit, "rate": rate, "total": total, "kind": "labour",
                    "optional": opt, "chosen": False, "photo_url": None, "product": prod, "hazard": None,
                    "line_total": total, "is_option": opt, "unit": unit, "unit_price": rate, "quantity": qty, "notes": sub, "category": "labour", "area": names[aid]})
    return out

R = rows()
SUBTOTAL = round(sum(r["total"] for r in R if not r["optional"]), 2)
OPTIONAL = round(sum(r["total"] for r in R if r["optional"]), 2)
GST = round(SUBTOTAL * 0.10, 2)
TOTAL = round(SUBTOTAL + GST, 2)

ESTIMATE = {"_id": "sample", "estimate_number": "EST-0071", "status": "sent", "createdAt": "2026-12-20T09:00:00",
            "clientName": "Alex Sample", "clientAddress": "12 Example Street, Ivanhoe VIC 3079", "clientPhone": "0400 000 000", "clientEmail": "alex@example.com",
            "jobAddressDetails": {"address": "12 Example Street", "suburb": "Ivanhoe", "state": "VIC", "postcode": "3079"},
            "est_duration": "4 days", "start_date": "On acceptance",
            "_client_rows": R, "_note_zones": [], "subtotal": SUBTOTAL, "totalPrice": TOTAL, "tax": {"enabled": True, "rate": 10, "label": "GST"}}
BUSINESS = {"business_name": "Your Painting Co", "abn": "12 345 678 901", "phone": "03 9000 0000", "email": "office@example.com.au", "address": "Melbourne VIC",
            "validity_days": 30, "tax_rate": 10, "tax_label": "GST"}
