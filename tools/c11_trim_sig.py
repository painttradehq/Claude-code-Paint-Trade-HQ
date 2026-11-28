import base64, io


def _trim_sig(b64: str) -> str:
    """Round C11 — the drawing cut to its ink for the PDF (the stored file is never changed); never smaller than a third of the pad each way,
    so a dot does not fill the box. Any problem returns the drawing as it is."""
    from PIL import Image
    try:
        im = Image.open(io.BytesIO(base64.b64decode(b64)))
        w, h = im.size
        if w * h > 4_000_000:
            return b64
        im = im.convert("RGBA")
        flat = Image.new("RGB", im.size, "white")
        flat.paste(im, mask=im.getchannel("A"))
        box = flat.convert("L").point(lambda v: 255 if v < 200 else 0).getbbox()  # ink = clearly darker than white, on a clear or a white pad
        if not box:
            return b64
        left, top, right, bottom = box
        m = max(8, round(min(w, h) * 0.04))
        cw = min(w, max(right - left + 2 * m, w // 3))
        ch = min(h, max(bottom - top + 2 * m, h // 3))
        x0 = int(min(max((left + right) / 2 - cw / 2, 0), w - cw))
        y0 = int(min(max((top + bottom) / 2 - ch / 2, 0), h - ch))
        out = io.BytesIO()
        im.crop((x0, y0, x0 + cw, y0 + ch)).save(out, "PNG")
        return base64.b64encode(out.getvalue()).decode()
    except Exception:  # noqa: BLE001 — the name still prints; the drawing prints uncut
        return b64
