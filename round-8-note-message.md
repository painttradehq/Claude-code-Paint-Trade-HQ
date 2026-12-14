# Note on round 8 — while it is running — SENT 14 Dec 00:41 UTC on Josh's "yes"; queued and accepted (round 8 was in its testing step)

Josh, 14 Dec: "check emeregnt i think it making some wiered stuff" → read its recent work (00:12 UTC on): desktop before / after differences on Settings › Account (1440, 1024) and comparisons of Calendar Week and Employees at 1440; the phone layout for Settings and Employees done as a growing block of `!important` CSS keyed on `data-testid` (`SettingsShell.tsx`, `EmployeesWall.tsx`), including `:has()`; work in progress stashed to take the "before" pictures. Told Josh; he said "yes" to sending this note.

---

## The message for Emergent

**Josh's rules, first:** no test runs on his account — not signed in to, not read, not written; every database read carries the TS_ business's own filter; seed only through the dry-run server; TS_ rows only, removed after; nothing leaves. The app and his account are live.

**After the slip in the Material round:** every seed and every run starts by checking the dry-run address is set, and stops if it is not.

**A note on round 8 from the admin chat, on Josh's word — not a new round. Read it before you report and fold it into this round.** It is not an answer to any open point of yours.

1. **The computer view must not change.** The brief says at 768 and wider not one pixel changes. Your own before / after shows differences on Settings › Account at 1440 and 1024, and you compared Calendar Week and Employees at 1440. In the report, say what each difference is. Any that is not a time word ("just now" / "44m ago") is a real change: undo it so the computer view is exactly as before.
2. **Build the phone layout into the components, as rounds 6 and 7 did** — under the phone check (`usePhone` / `components/phone/phoneKit.tsx` / `phoneRN.tsx`, or the component's own `narrow` / `phone` flag), not as a block of CSS that targets `data-testid` attributes with `!important`. Test ids are for tests: a renamed id would break the phone page without anyone noticing. Move the overrides you added in `components/settings/SettingsShell.tsx` and `components/employees/EmployeesWall.tsx` into the components they style. If any must stay as CSS, list each one in the report with the reason.
3. **No `:has()` selectors** — iPhones before iOS 15.4 ignore them, so those rows would not wrap there.
4. **Do not stash work in progress to take "before" pictures.** Take them from a separate checkout of the last commit (for example `git worktree add`), so nothing in progress can be lost.
5. Everything else in the round-8 brief stands. Report as the brief says, plus one line per point above.
