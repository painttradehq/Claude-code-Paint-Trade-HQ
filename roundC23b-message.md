Round C23b — Two small fixes in the crew's Content card. Save this message as `memory/specs/crew/c23b-round-message.md`. Nothing is uploaded with this round.

This is a crew round on Josh's word. It does not start, continue or change any admin-chat round. If an admin-chat round is in progress or waiting, finish that first.

## The two fixes — `frontend/components/project/photos/ProjectPhotos.tsx`, only what shows when `crew` is set

1. **The storage line goes for the crew.** On a project whose quote has its own folder, the crew see "App storage" and "Paint Trade HQ › Project-Portfolios › EST-…" between "Add photo or video" and the filters. That block starts `{(photosLink || folder?.tree) && <span`; make it `{!crew && (photosLink || folder?.tree) && <span`. The owner keeps it exactly as it is.
2. **"Add photo or video" is centred.** The crew's `photo-add` button is full width with its words at the left. Add `justifyContent: 'center'` to that button's style, as in the prototype.

Nothing else changes: not the photo viewer, not the owner's card, not the server.

## Rules

- Touch only that file, plus this message, the report, its pictures and a PRD line. Nothing under `app/admin/*`. No new package, no env change, no What's new card.
- `TS_` rows only, through the dry-run test server, removed at the end (0 left). No bare `pytest`; no backend test is needed.
- Never publish.

## Check — iPhone user agent with touch, 390 × 844, then 360 × 800

1. A TS_ project whose quote has a folder (the photos reply carries `folder.tree: true`): the crew's Content card reads button, then filters, then photos; no "App storage", no "Project-Portfolios". Say in the report that the reply did carry the folder, so the check means something.
2. The button's words are centred; the filters are still on one line at 360; adding a photo still works.
3. The owner's project page at 1440 and 390: the Photos card still shows the folder line, as before.
4. Pictures in `memory/reports/roundC23b/`: the crew's Content card at 390 and 360, and the owner's card at 1440. Also replace `memory/reports/roundC23/page-bottom-390.png`: it is the same file as `page-top-390.png`, so take it again scrolled to My reports and Content.

Report as `memory/reports/roundC23b-report.md`, starting with the words **"Round C23b done"**: each check at both sizes as agent-tested or Unverified, the changed files, and anything this message left open. Then stop. Do not offer next action items.
