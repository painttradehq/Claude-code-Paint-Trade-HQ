"""Presentation pages. A template (and a quote's own copy) is a list of **blocks** the admin orders freely, split into PDF pages at each `break`.
Round 74 types: hero, grid (2x2 | 3wide), message, about, reviews, links, break. Presentation makeover adds: cover, before_after, process, why,
badges, team, testimonials, colours, faq, similar, cta — plus `heading` / `bg` on any block, `cols` on a grid, `photo` / `side` on about, and
`look: {accent, font}`. A row stored before the makeover reads back exactly as it was: no new key is added to a block that did not store it.
`cover_image_url`, `intro` and `photos` keep mirroring the blocks. Reviews & ratings: `business.ratings = [{platform, rating, count, url}]` (≤ 3)."""
from __future__ import annotations

import re
import uuid
from typing import Any

MAX_PHOTOS = 30
MAX_BLOCKS = 30
MAX_BREAKS = 10
MAX_TEXT = 2000
MAX_HEADING = 80
OLD_TYPES = ("hero", "grid", "message", "about", "reviews", "links", "break")
NEW_TYPES = ("cover", "before_after", "process", "why", "badges", "team", "testimonials", "colours", "faq", "similar", "cta")
TYPES = OLD_TYPES + NEW_TYPES
SINGLETONS = ("cover", "reviews", "links", "colours", "similar", "cta")
LABELS = {"cover": "Cover page", "hero": "Big photo", "grid": "Photo grid", "before_after": "Before and after", "about": "Photo and words", "message": "Personal note", "process": "Our process",
          "why": "Why choose us", "badges": "Guarantees and memberships", "team": "Meet the team", "testimonials": "Testimonials", "reviews": "Review ratings", "colours": "Colours for this job",
          "faq": "Common questions", "similar": "Similar jobs", "cta": "Accept button", "break": "New PDF page", "links": "Links"}
GRID_SIZE = {"2x2": 4, "3wide": 3}
GRID_COLS = (2, 3, 4)
GRID_MAX = 8
BGS = ("white", "tint", "brand")
FONTS = ("classic", "clean", "bold")
ICONS = ("shield", "star", "clock", "broom", "award", "check", "leaf", "home", "brush", "heart")
ITEMS: dict[str, tuple[tuple[str, ...], int]] = {"process": (("title", "text"), 8), "why": (("icon", "title", "text"), 8), "badges": (("icon", "title", "text"), 8),
                                                 "team": (("name", "role", "photo"), 8), "testimonials": (("quote", "name", "suburb"), 6), "faq": (("q", "a"), 10)}
ITEM_MAX_LEN = {"title": 80, "name": 80, "role": 80, "suburb": 80, "text": 400, "quote": 400, "q": 160, "a": 600}
FILL_INS = ("first_name", "business_name", "suburb", "job_type")
_TAG_RX = re.compile(r"\{([a-zA-Z_][a-zA-Z0-9_]*)\}")
DEFAULT_TITLE = "Our work"
DEFAULT_HEADLINE = "A bit about us"
DEFAULT_MESSAGE = "A note for you"
DEFAULT_COVER = "Your {job_type} proposal"
DEFAULT_BUTTON = "View and accept your estimate"

PLATFORMS: dict[str, str] = {"google": "Google", "hipages": "hipages", "oneflare": "Oneflare", "serviceseeking": "ServiceSeeking", "airtasker": "Airtasker", "facebook": "Facebook",
                             "productreview": "ProductReview.com.au", "womo": "Word of Mouth", "truelocal": "TrueLocal", "houzz": "Houzz", "trustpilot": "Trustpilot"}
PLATFORM_MARKS: dict[str, tuple[str, str]] = {"google": ("G", "#4285F4"), "hipages": ("hi", "#2F6F5E"), "oneflare": ("1f", "#1B75BC"), "serviceseeking": ("SS", "#E8572A"), "airtasker": ("A", "#00B2D7"), "facebook": ("f", "#1877F2"),
                                              "productreview": ("PR", "#D42D2D"), "womo": ("W", "#E0A800"), "truelocal": ("TL", "#2E8B57"), "houzz": ("h", "#4DBC15"), "trustpilot": ("T", "#00B67A")}
MAX_RATINGS = 3


class BlockError(ValueError):
    def __init__(self, field: str, message: str):
        super().__init__(message)
        self.field, self.message = field, message


def _pad(xs: list | None, n: int, fill: Any = "") -> list:
    xs = [x if x is not None else fill for x in (xs or [])][:n]
    return xs + [fill] * (n - len(xs))


def _id() -> str:
    return uuid.uuid4().hex[:8]


def _hero(photo: str = "", heading: str = DEFAULT_TITLE, caption: str = "") -> dict:
    return {"id": _id(), "type": "hero", "heading": heading, "photo": photo or "", "caption": caption or ""}


def _grid(layout: str, photos: list | None = None, captions: list | None = None, heading: str = "") -> dict:
    n = GRID_SIZE[layout]
    return {"id": _id(), "type": "grid", "heading": heading or "", "layout": layout, "photos": _pad(photos, n), "captions": _pad(captions, n)}


def _text(kind: str, heading: str, text: str = "") -> dict:
    return {"id": _id(), "type": kind, "heading": heading, "text": text or ""}


def _plain(kind: str) -> dict:
    return {"id": _id(), "type": kind}


def default_blocks(kind: str | None, intro: str = "") -> list[dict]:
    """The new-template start: residential two pages (hero, grid, break, message, about, grid 3wide, reviews, links); commercial one page."""
    if (kind or "residential").lower() == "commercial":
        return [_hero(), _grid("2x2")] + ([_plain("break"), _text("about", DEFAULT_HEADLINE, intro)] if intro else [])
    return [_hero(), _grid("2x2"), _plain("break"), _text("message", DEFAULT_MESSAGE), _text("about", DEFAULT_HEADLINE, intro), _grid("3wide"), _plain("reviews"), _plain("links")]


def _from_pages(tpl: dict[str, Any]) -> list[dict]:
    """Part 1's `pages` (or the Round 25 fields the same way) → blocks, as the prototype's ensureBlocks."""
    pg = tpl.get("pages") if isinstance(tpl.get("pages"), dict) and isinstance(tpl["pages"].get("one"), dict) else None
    if pg:
        one, two = pg.get("one") or {}, pg.get("two") or {}
        hero, p1, c1 = one.get("hero_url") or "", _pad(one.get("photos"), 4), _pad(one.get("captions"), 4)
        title = (one.get("title") or DEFAULT_TITLE).strip() or DEFAULT_TITLE
        on, headline, p2, c2 = two.get("on") is not False, (two.get("headline") or DEFAULT_HEADLINE).strip() or DEFAULT_HEADLINE, _pad(two.get("photos"), 3), _pad(two.get("captions"), 3)
        reviews, links = two.get("show_reviews") is not False, two.get("show_links") is not False
    else:
        photos = [u for u in (tpl.get("photos") or []) if u]
        hero = tpl.get("cover_image_url") or ""
        if hero and photos and photos[0] == hero:
            photos = photos[1:]
        if not hero and photos:
            hero, photos = photos[0], photos[1:]
        title, p1, c1 = DEFAULT_TITLE, _pad(photos[:4], 4), _pad([], 4)
        on, headline, p2, c2, reviews, links = True, DEFAULT_HEADLINE, _pad(photos[4:7], 3), _pad([], 3), True, True
    out = [_hero(hero, title), _grid("2x2", p1, c1)]
    if on:
        out.append(_plain("break"))
        out.append(_text("about", headline, tpl.get("intro") or tpl.get("about_us") or ""))
        out.append(_grid("3wide", p2, c2))
        if reviews:
            out.append(_plain("reviews"))
        if links:
            out.append(_plain("links"))
    return out


def _norm(b: dict[str, Any]) -> dict[str, Any]:
    """One block in its canonical shape (ids kept, slots padded). A Round 74 block gets no makeover key it did not store."""
    kind = str(b.get("type") or "")
    out: dict[str, Any] = {"id": str(b.get("id") or _id()), "type": kind}
    old = kind in OLD_TYPES
    if kind in ("hero", "grid", "message", "about") or (kind in NEW_TYPES) or (kind in ("reviews", "links") and "heading" in b):
        out["heading"] = str(b.get("heading") if b.get("heading") is not None else (DEFAULT_COVER if kind == "cover" and "heading" not in b else ""))
    if kind == "hero":
        out["photo"], out["caption"] = str(b.get("photo") or ""), str(b.get("caption") or "")
    elif kind == "grid" and b.get("cols") in GRID_COLS:
        photos = [str(u or "") for u in (b.get("photos") or [])][:GRID_MAX]
        out["cols"], out["photos"], out["captions"] = b["cols"], photos, _pad([str(c or "") for c in (b.get("captions") or [])], len(photos))
    elif kind == "grid":
        layout = b.get("layout") if b.get("layout") in GRID_SIZE else "2x2"
        out["layout"], out["photos"], out["captions"] = layout, _pad([str(u or "") for u in (b.get("photos") or [])], GRID_SIZE[layout]), _pad([str(c or "") for c in (b.get("captions") or [])], GRID_SIZE[layout])
    elif kind in ("message", "about"):
        out["text"] = str(b.get("text") or "")
        if kind == "about" and ("photo" in b or "side" in b):
            out["photo"], out["side"] = str(b.get("photo") or ""), "left" if b.get("side") == "left" else "right"
    elif kind == "cover":
        out["photo"], out["show_number_date"] = str(b.get("photo") or ""), b.get("show_number_date") is not False
    elif kind == "before_after":
        out["before"], out["after"] = str(b.get("before") or ""), str(b.get("after") or "")
    elif kind in ITEMS:
        fields = ITEMS[kind][0]
        out["items"] = [{f: (str(x.get(f) or "") if f != "icon" else (x.get("icon") if x.get("icon") in ICONS else ICONS[0])) for f in fields} for x in (b.get("items") or []) if isinstance(x, dict)]
    elif kind == "similar":
        out["count"] = 6 if b.get("count") == 6 else 3
    elif kind == "cta":
        out["text"], out["button"] = str(b.get("text") or ""), str(b.get("button") or DEFAULT_BUTTON)
    if kind not in ("break", "cover") and (not old or b.get("bg") in BGS):
        out["bg"] = b.get("bg") if b.get("bg") in BGS else "white"
    return out


def unknown_fill_ins(*texts: Any) -> list[str]:
    return sorted({t for x in texts for t in _TAG_RX.findall(str(x or "")) if t not in FILL_INS})


_ONE = {"cover": "One cover page per presentation", "reviews": "One Review ratings block per presentation", "links": "One Links block per presentation",
        "colours": "One Colours block per presentation", "similar": "One Similar jobs block per presentation", "cta": "One Accept button per presentation"}


def validate_blocks(blocks: Any) -> list[dict]:
    """The posted list → normalised blocks, or BlockError (→ 400) on the limits."""
    if not isinstance(blocks, list):
        raise BlockError("blocks", "blocks must be a list")
    if len(blocks) > MAX_BLOCKS:
        raise BlockError("blocks", f"At most {MAX_BLOCKS} blocks")
    out, photos = [], 0
    for raw in blocks:
        if not isinstance(raw, dict) or raw.get("type") not in TYPES:
            raise BlockError("blocks", "Unknown block type")
        kind = raw["type"]
        if kind == "grid" and "cols" in raw:
            if raw.get("cols") not in GRID_COLS:
                raise BlockError("blocks", "A photo grid is 2, 3 or 4 photos across")
            if len(raw.get("photos") or []) > GRID_MAX:
                raise BlockError("blocks", f"A photo grid holds up to {GRID_MAX} photos")
        elif kind == "grid":
            if raw.get("layout") not in GRID_SIZE:
                raise BlockError("blocks", "A photo grid is 2x2 or 3wide")
            if len([u for u in (raw.get("photos") or []) if u]) > GRID_SIZE[raw["layout"]]:
                raise BlockError("blocks", f"A {raw['layout']} grid holds {GRID_SIZE[raw['layout']]} photos")
        if len(str(raw.get("heading") or "")) > MAX_HEADING:
            raise BlockError("blocks", f"A heading is at most {MAX_HEADING} characters")
        if len(str(raw.get("text") or "")) > MAX_TEXT:
            raise BlockError("blocks", f"A text is at most {MAX_TEXT} characters")
        if raw.get("bg") is not None and raw.get("bg") not in BGS:
            raise BlockError("blocks", "A background is white, tint or brand")
        if kind == "cta" and len(str(raw.get("button") or "")) > 40:
            raise BlockError("blocks", "The button text is at most 40 characters")
        if kind == "similar" and raw.get("count") not in (None, 3, 6):
            raise BlockError("blocks", "Similar jobs shows 3 or 6 jobs")
        if kind in ITEMS:
            fields, most = ITEMS[kind]
            items = raw.get("items") or []
            if not isinstance(items, list) or any(not isinstance(x, dict) for x in items):
                raise BlockError("blocks", f"{LABELS[kind]}: items must be a list")
            if len(items) > most:
                raise BlockError("blocks", f"{LABELS[kind]} holds up to {most}")
            for x in items:
                if "icon" in fields and x.get("icon") not in ICONS:
                    raise BlockError("blocks", "Pick an icon from the list")
                for f in fields:
                    if f in ITEM_MAX_LEN and len(str(x.get(f) or "")) > ITEM_MAX_LEN[f]:
                        raise BlockError("blocks", f"{LABELS[kind]}: that is at most {ITEM_MAX_LEN[f]} characters")
        bad = unknown_fill_ins(raw.get("heading"), raw.get("text"))
        if bad:
            raise BlockError("blocks", f"{{{bad[0]}}} is not a fill-in. Use {{first_name}}, {{suburb}}, {{job_type}} or {{business_name}}")
        b = _norm(raw)
        out.append(b)
        photos += len(block_photos(b))
    for kind in SINGLETONS:
        if sum(1 for b in out if b["type"] == kind) > 1:
            raise BlockError("blocks", _ONE[kind])
    if any(b["type"] == "cover" for b in out[1:]):
        raise BlockError("blocks", "The cover page goes first")
    if sum(1 for b in out if b["type"] == "break") > MAX_BREAKS:
        raise BlockError("blocks", f"At most {MAX_BREAKS} new PDF pages")
    if photos > MAX_PHOTOS:
        raise BlockError("blocks", f"At most {MAX_PHOTOS} photos across the pages")
    return out


def validate_look(look: Any) -> dict[str, Any]:
    if not isinstance(look, dict):
        raise BlockError("look", "look must be an object")
    accent, font = look.get("accent") or None, look.get("font") or "classic"
    if accent is not None and not re.fullmatch(r"#[0-9a-fA-F]{6}", str(accent)):
        raise BlockError("look", "A colour is written like #2E6B5E")
    if font not in FONTS:
        raise BlockError("look", "Fonts are classic, clean or bold")
    return {"accent": accent, "font": font}


def look_of(pres: dict[str, Any] | None, business: dict[str, Any] | None, fallback: str = "") -> tuple[str, str]:
    """(accent, font) for a template or quote copy: its own look, else the business's Quote PDF colour and the classic fonts."""
    look = (pres or {}).get("look") if isinstance((pres or {}).get("look"), dict) else {}
    font = look.get("font") if look.get("font") in FONTS else "classic"
    return (look.get("accent") or (business or {}).get("pdf_accent_color") or fallback), font


def block_photos(b: dict[str, Any]) -> list[str]:
    t = b.get("type")
    if t in ("hero", "cover") or (t == "about" and b.get("photo")):
        return [b["photo"]] if b.get("photo") else []
    if t == "grid":
        return [u for u in (b.get("photos") or []) if u]
    if t == "before_after":
        return [u for u in (b.get("before"), b.get("after")) if u]
    if t == "team":
        return [x["photo"] for x in (b.get("items") or []) if x.get("photo")]
    return []


def has_content(b: dict[str, Any]) -> bool:
    """Something to show: a photo, text, items — or a block the app fills in itself."""
    return bool(block_photos(b) or b.get("text") or b.get("items") or b.get("type") in ("reviews", "links", "colours", "similar", "cta"))


def ensure_blocks(tpl: dict[str, Any]) -> list[dict]:
    """The template's blocks, derived from part 1's pages or the Round 25 fields when it has none."""
    raw = tpl.get("blocks")
    if isinstance(raw, list):
        return [_norm(b) for b in raw if isinstance(b, dict) and b.get("type") in TYPES]
    return _from_pages(tpl)


def all_photos(blocks: list[dict]) -> list[str]:
    return [u for b in blocks for u in block_photos(b)]


def page_count(blocks: list[dict]) -> int:
    return 1 + sum(1 for b in blocks if b["type"] == "break")  # as the prototype: a break is a page (the renderers skip an empty one)


def pdf_pages(blocks: list[dict]) -> int:
    """The cover is a page of its own; the rest splits at each break."""
    rest = [b for b in blocks if b["type"] != "cover"]
    return (1 if len(rest) != len(blocks) else 0) + (page_count(rest) if rest or len(rest) == len(blocks) else 0)


def split_pages(blocks: list[dict]) -> list[list[dict]]:
    """[[page 1 blocks], [page 2 blocks], …] — the break itself is dropped; an empty page is dropped too."""
    pages: list[list[dict]] = [[]]
    for b in blocks:
        if b["type"] == "break":
            pages.append([])
        else:
            pages[-1].append(b)
    return [p for p in pages if p] or [[]]


def with_blocks(tpl: dict[str, Any]) -> dict[str, Any]:
    """The template with `blocks` filled in and the mirrors (`cover_image_url`, `intro`, `photos`) kept in step; part 1's `pages` dropped."""
    blocks = ensure_blocks(tpl)
    hero = next((b["photo"] for b in blocks if b["type"] in ("cover", "hero") and b.get("photo")), "")
    about = next((b["text"] for b in blocks if b["type"] == "about"), None)
    out = {k: v for k, v in tpl.items() if k != "pages"}
    out.update({"blocks": blocks, "cover_image_url": hero, "photos": all_photos(blocks)})
    if about is not None:
        out["intro"] = about
    return out


_WORDS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight"]
_PARTS = {"cover": "a cover", "before_after": "before and after", "process": "your process", "why": "why choose you", "badges": "guarantees", "team": "the team", "testimonials": "testimonials",
          "colours": "the job's colours", "faq": "questions", "similar": "similar jobs", "cta": "the accept button"}


def describe(tpl: dict[str, Any]) -> str:
    """The card line from the blocks: "Two pages: a hero, four photos, a note, your story, three photos, reviews."."""
    blocks = ensure_blocks(tpl)
    parts = []
    for b in blocks:
        if b["type"] == "hero" and b.get("photo"):
            parts.append("a hero")
        elif b["type"] == "grid":
            n = len(block_photos(b))
            if n:
                parts.append(f"{_WORDS[n]} photo{'s' if n != 1 else ''}")
        elif b["type"] == "message":
            parts.append("a note")
        elif b["type"] == "about":
            parts.append("your story")
        elif b["type"] == "reviews":
            parts.append("reviews")
        elif b["type"] == "links":
            parts.append("links")
        elif b["type"] in _PARTS:
            parts.append(_PARTS[b["type"]])
    n = page_count(blocks)
    head = "Two pages" if n == 2 else "One page" if n == 1 else f"{n} pages"
    return f"{head}: {', '.join(parts)}." if parts else f"{head}, nothing on it yet."


def summary(tpl: dict[str, Any]) -> str:
    blocks = ensure_blocks(tpl)
    n = len(all_photos(blocks))
    return f"{page_count(blocks)} page{'s' if page_count(blocks) >= 2 else ''} · {n} photo{'s' if n != 1 else ''}"


# ─── What the pages show: fill-ins, colours, similar jobs ────────────────

_COMMERCIAL = ("commercial", "strata", "body corporate")
_DONE = ("done", "completed", "complete", "finished")


def is_commercial(estimate_type: str | None) -> bool:
    return any(w in (estimate_type or "").lower() for w in _COMMERCIAL)


def _suburb(addr: str) -> str:
    """The suburb of "street, suburb STATE postcode[, Australia]": the last part before the country, without state or postcode.
    Never part of the street: a part with a number in it is not a suburb, and an address with no comma gives ""."""
    parts = [x.strip() for x in str(addr or "").split(",") if x.strip()]
    if parts and parts[-1].lower() == "australia":
        parts.pop()
    while len(parts) >= 2:
        last = re.sub(r"(^|\s+)(NSW|VIC|QLD|SA|WA|TAS|NT|ACT)\b.*$", "", parts[-1]).strip()
        last = re.sub(r"(^|\s+)\d{4}$", "", last).strip()
        if last and not re.search(r"\d", last):
            return last
        parts.pop()
    return ""


def site_of(est: dict[str, Any]) -> tuple[str, str]:
    """(site address, suburb) of a quote."""
    ja = est.get("jobAddressDetails") or {}
    site = ", ".join(x for x in [ja.get("address"), " ".join(y for y in [ja.get("suburb"), ja.get("state"), ja.get("postcode")] if y)] if x) or est.get("clientAddress") or ""
    return site, str(ja.get("suburb") or "").strip() or _suburb(site)


def quote_colours(est: dict[str, Any]) -> list[dict[str, Any]]:
    """The quote's colours (as the builder's Colour picker lists them), each with its product and the areas it is on."""
    areas = {a.get("id"): a.get("name") for a in (est.get("areas") or []) if isinstance(a, dict)}
    out: dict[str, dict[str, Any]] = {}

    def add(colour: Any, product: Any, area: Any) -> None:
        if not isinstance(colour, str) or not colour.strip():
            return
        row = out.setdefault(colour.strip(), {"name": colour.strip(), "product": "", "areas": []})
        if product and not row["product"]:
            row["product"] = str(product)
        if area and area not in row["areas"]:
            row["areas"].append(str(area))

    for ln in est.get("lines") or []:
        if not isinstance(ln, dict):
            continue
        area = ln.get("area_name") or areas.get(ln.get("area_id"))
        prod = ln.get("product") if isinstance(ln.get("product"), dict) else {}
        add(ln.get("colour"), prod.get("name") or ln.get("product_name"), area)
        add(prod.get("colour"), prod.get("name"), area)
        for p in ln.get("products") or []:
            if isinstance(p, dict):
                add(p.get("colour"), p.get("name") or p.get("product_name"), area)
    for p in est.get("products") or []:
        if isinstance(p, dict):
            add(p.get("colour"), p.get("name") or p.get("product_name"), p.get("area_name") or areas.get(p.get("area_id")))
    return list(out.values())


def _dist(a: tuple[float, float], b: tuple[float, float]) -> float:
    import math
    return math.hypot((a[0] - b[0]) * 111.0, (a[1] - b[1]) * 111.0 * math.cos(math.radians(a[0])))


async def similar_jobs(aid: str, count: int, estimate_type: str | None = None, kind: str | None = None, not_estimate: str | None = None, near: tuple[float, float] | None = None) -> list[dict[str, Any]]:
    """The business's own done jobs of the same type, each with a photo: {photo, suburb, type, year}. Never a client name or a street address."""
    from database import db
    rows = await db.projects.find({"owner_admin_id": aid, "status": {"$in": list(_DONE)}},
                                  {"estimate_type": 1, "estimate_id": 1, "location_label": 1, "site_address": 1, "clientAddress": 1, "location_lat": 1, "location_lng": 1, "completed_date": 1, "createdAt": 1, "created_at": 1}).to_list(500)
    want = (estimate_type or "").strip().lower()
    keep = []
    for p in rows:
        t = str(p.get("estimate_type") or "")
        if not_estimate and p.get("estimate_id") == not_estimate:
            continue
        if (want and t.strip().lower() != want) or (not want and kind and is_commercial(t) != (kind == "commercial")):
            continue
        keep.append(p)
    if not keep:
        return []
    photos: dict[str, str] = {}
    async for ph in db.project_photos.find({"owner_admin_id": aid, "project_id": {"$in": [p["_id"] for p in keep]}, "url": {"$nin": [None, ""]}}, {"url": 1, "project_id": 1}).sort("created_at", -1):
        photos.setdefault(ph["project_id"], ph["url"])
    keep = [p for p in keep if p["_id"] in photos]
    when = lambda p: str(p.get("completed_date") or p.get("createdAt") or p.get("created_at") or "")
    keep.sort(key=when, reverse=True)
    if near:
        far = lambda p: _dist(near, (float(p["location_lat"]), float(p["location_lng"]))) if p.get("location_lat") is not None and p.get("location_lng") is not None else None
        keep.sort(key=lambda p: (0, far(p)) if far(p) is not None else (1, 0))
    return [{"photo": photos[p["_id"]], "suburb": _suburb(p.get("location_label") or p.get("site_address") or p.get("clientAddress") or ""), "type": str(p.get("estimate_type") or ""), "year": when(p)[:4]} for p in keep[:count]]


def fill(text: Any, client: dict[str, Any], business_name: str) -> str:
    """Fill-ins → the quote's values. The client never sees a {tag}."""
    vals = {"first_name": client.get("first_name") or "there", "business_name": business_name or "us", "suburb": client.get("suburb") or "your area", "job_type": client.get("job_type") or "painting"}
    return _TAG_RX.sub(lambda m: vals.get(m.group(1), ""), str(text or ""))


async def preview_data(aid: str, est: dict[str, Any] | None, kind: str | None = None, count: int = 6) -> dict[str, Any]:
    """What the app fills in: the client, number, date, colours and similar jobs. Without a quote (template editing) only the similar jobs."""
    if not est:
        return {"client": {"first_name": "", "name": "", "suburb": "", "job_type": "", "address": ""}, "number": "", "date": "", "colours": [], "link": "", "similar": await similar_jobs(aid, count, kind=kind or "residential")}
    site, suburb = site_of(est)
    ja = est.get("jobAddressDetails") or {}
    near = (float(ja["lat"]), float(ja["lng"])) if ja.get("lat") is not None and ja.get("lng") is not None else None
    name = str(est.get("clientName") or "").strip()
    from services.merge_tags import APP_URL
    return {"client": {"first_name": name.split(" ")[0] if name else "", "name": name, "suburb": suburb, "job_type": str(est.get("estimate_type") or "").strip().lower(), "address": site},
            "number": est.get("estimate_number") or "", "date": str(est.get("createdAt") or est.get("created_at") or "")[:10], "colours": quote_colours(est),
            "link": f"{APP_URL}/quote/{est['share_token']}" if est.get("share_token") else "",
            "similar": await similar_jobs(aid, count, estimate_type=est.get("estimate_type") or "", kind=None if est.get("estimate_type") else "residential", not_estimate=est.get("_id") or est.get("id"), near=near)}


async def resolve(est: dict[str, Any], business: dict[str, Any], pres: dict[str, Any]) -> dict[str, Any]:
    """The quote copy as the client gets it: blocks normalised, fill-ins replaced, and `data` (client, number, date, colours, similar, link, ratings)."""
    out = with_blocks(pres)
    sim = next((b for b in out["blocks"] if b["type"] == "similar"), None)
    data = await preview_data(est.get("owner_admin_id"), est, count=sim["count"] if sim else 3)
    if not sim:
        data["similar"] = []
    data["ratings"] = ratings_of(business)
    for b in out["blocks"]:
        for k in ("heading", "text"):
            if b.get(k):
                b[k] = fill(b[k], data["client"], business.get("business_name") or "")
    out["data"] = data
    return out


async def resolved_estimate(est: dict[str, Any], business: dict[str, Any]) -> dict[str, Any]:
    """The estimate with its presentation resolved, for the presentation PDF."""
    return {**est, "presentation": await resolve(est, business, est["presentation"])} if isinstance(est.get("presentation"), dict) else est


# ─── Reviews & ratings ────────────────────────────────────────────────────

def ratings_of(bp: dict[str, Any]) -> list[dict[str, Any]]:
    """The business's rating rows; the old Google fields become the first (google) row when `ratings` is missing."""
    rows = bp.get("ratings")
    if isinstance(rows, list):
        return [r for r in (_rating_row(x) for x in rows) if r]
    if bp.get("google_reviews_url") or bp.get("google_review_rating") or bp.get("google_review_count"):
        return [{"platform": "google", "rating": _num(bp.get("google_review_rating")), "count": int(bp.get("google_review_count") or 0), "url": bp.get("google_reviews_url") or ""}]
    return []


def _num(x: Any) -> float:
    try:
        return round(float(x or 0), 1)
    except (TypeError, ValueError):
        return 0.0


def _rating_row(x: Any) -> dict[str, Any] | None:
    if not isinstance(x, dict) or x.get("platform") not in PLATFORMS:
        return None
    return {"platform": x["platform"], "rating": _num(x.get("rating")), "count": int(x.get("count") or 0), "url": str(x.get("url") or "")}


def validate_ratings(rows: Any) -> list[dict[str, Any]]:
    if not isinstance(rows, list):
        raise BlockError("ratings", "ratings must be a list")
    if len(rows) > MAX_RATINGS:
        raise BlockError("ratings", f"Up to {MAX_RATINGS} platforms")
    out, seen = [], set()
    for x in rows:
        if not isinstance(x, dict) or x.get("platform") not in PLATFORMS:
            raise BlockError("ratings", "Unknown platform")
        if x["platform"] in seen:
            raise BlockError("ratings", "Each platform once")
        seen.add(x["platform"])
        try:
            rating = float(x.get("rating") or 0)
        except (TypeError, ValueError) as e:
            raise BlockError("ratings", "Rating is 0 to 5") from e
        if rating < 0 or rating > 5:
            raise BlockError("ratings", "Rating is 0 to 5")
        try:
            count = int(x.get("count") or 0)
        except (TypeError, ValueError) as e:
            raise BlockError("ratings", "Count is a whole number") from e
        if count < 0:
            raise BlockError("ratings", "Count is a whole number")
        out.append({"platform": x["platform"], "rating": round(rating, 1), "count": count, "url": str(x.get("url") or "").strip()})
    return out


def google_mirror(rows: list[dict[str, Any]]) -> dict[str, Any]:
    """The old Google fields, written from the google row so everything that still reads them keeps working."""
    g = next((r for r in rows if r["platform"] == "google"), None)
    return {"google_reviews_url": g["url"] if g else "", "google_review_rating": g["rating"] if g else None, "google_review_count": g["count"] if g else None}
