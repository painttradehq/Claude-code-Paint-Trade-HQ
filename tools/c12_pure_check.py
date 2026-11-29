import sys, types
sys.path.insert(0, sys.argv[1] + "/backend")
dbm = types.ModuleType("database"); dbm.db = None; sys.modules["database"] = dbm
from services import crew_app_settings as cas
ok = 0
def refused(v, line):
    global ok
    try: cas._clean_must_reads(v)
    except cas.SettingsError as e: assert e.field == "must_reads" and e.message == line, e.message; ok += 1; return
    raise AssertionError(("not refused", v))
one = {"title": "A", "text": "B"}
refused([one] * 13, "Add up to 12 must reads."); refused("x", "Each must read needs a title and some words."); refused([{"title": " ", "text": "x"}], "Each must read needs a title and some words.")
refused([{"title": "x" * 81, "text": "x"}], "A title is at most 80 characters."); refused([{"title": "x", "text": "x" * 1501}], "The words are at most 1,500 characters.")
refused([{"id": "a", **one}, {"id": "a", **one}], "Each must read needs a title and some words.")
assert cas._clean_must_reads([{"id": "k", "title": " T ", "text": " W\nw "}]) == [{"title": "T", "text": "W\nw", "id": "k"}]
saved = [{"id": "a", "title": "T", "text": "W", "rev": 2, "updated_at": "x"}, {"id": "b", "title": "T2", "text": "W2", "rev": 1, "updated_at": "x"}]
st = cas.must_read_state(saved, {"a": {"rev": 1, "at": "t1"}, "b": {"rev": 1, "at": "t2"}})
assert st[0]["read_at"] is None and st[0]["updated"] is True and st[1]["read_at"] == "t2" and st[1]["updated"] is False
assert cas.must_read_state(saved, None)[0]["updated"] is False
m = cas._merge({"onboarding": {"must_reads": saved, "junk": 1}}); assert m["onboarding"]["must_reads"] == saved and "junk" not in m["onboarding"]
assert cas.for_crew(m, False)["onboarding"]["must_reads"][0] == {"id": "a", "title": "T", "text": "W", "rev": 2}
assert cas.for_admin(m)["onboarding"]["must_reads"][0] == saved[0] and cas.for_crew(cas._merge(None), False)["onboarding"]["must_reads"] == []
q = cas.crew_query("o"); assert q["admin_id"] == {"$exists": False} and q["flag_type"] == {"$ne": "red"}
print("pure checks ok; refusals", ok)
