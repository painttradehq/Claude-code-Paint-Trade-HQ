from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.utils import get_column_letter

OUT = "/home/user/Claude-code-Paint-Trade-HQ/PTHQ-load-tests-2026-12-28.xlsx"

F = "Arial"
base = Font(name=F, size=10)
bold = Font(name=F, size=10, bold=True)
title_f = Font(name=F, size=14, bold=True)
sub_f = Font(name=F, size=10, italic=True, color="555555")
head_f = Font(name=F, size=10, bold=True, color="FFFFFF")
head_fill = PatternFill("solid", fgColor="1F3A5F")
calc_fill = PatternFill("solid", fgColor="EEF2F6")
total_fill = PatternFill("solid", fgColor="DDE5EE")
live_fill = PatternFill("solid", fgColor="E8F4EA")
thin = Side(style="thin", color="C8CED6")
box = Border(left=thin, right=thin, top=thin, bottom=thin)
wrap_top = Alignment(wrap_text=True, vertical="top")
center_top = Alignment(wrap_text=True, vertical="top", horizontal="center")

wb = Workbook()


def header(ws, row, labels, widths):
    for i, (lab, w) in enumerate(zip(labels, widths), start=1):
        c = ws.cell(row=row, column=i, value=lab)
        c.font = head_f
        c.fill = head_fill
        c.alignment = Alignment(wrap_text=True, vertical="center", horizontal="center")
        c.border = box
        ws.column_dimensions[get_column_letter(i)].width = w
    ws.row_dimensions[row].height = 42


def cell(ws, r, c, v, fmt=None, font=base, fill=None, align=wrap_top):
    x = ws.cell(row=r, column=c, value=v)
    x.font = font
    x.alignment = align
    x.border = box
    if fmt:
        x.number_format = fmt
    if fill:
        x.fill = fill
    return x


# ---------------------------------------------------------------- Summary
ws = wb.active
ws.title = "Summary"
ws.column_dimensions["A"].width = 4
ws.column_dimensions["B"].width = 110
ws["B1"] = "Paint Trade HQ: load tests, 28 Dec 2026"
ws["B1"].font = title_f
ws["B2"] = "Times are Melbourne time (AEDT). All test data was removed after every run. The owner's own account and data were never used."
ws["B2"].font = sub_f
rows = [
    ("What was tested", True),
    ("Three places: (1) the preview copy of the app inside Emergent's workspace, (2) a private dry-run server inside the same workspace with its own test database, and (3) the live app at painttradehq.co, signed in as a separate test business, \"TS_ Testing Agent\".", False),
    ("Tool: k6. The preview and dry-run runs were driven by Emergent's agent. The live run was done from Grafana Cloud k6 in Sydney, outside Emergent, after Emergent support confirmed in writing that load testing our own published app is allowed.", False),
    ("", False),
    ("Main findings", True),
    ("1. Live handled 25 and then 50 people at once, and the climb toward 100, comfortably. Median 0.19 s; 95 in 100 requests under 0.25 s; slowest 0.79 s. Emergent's monitoring: CPU peak 8%, memory 17%, 0% errors at the app.", False),
    ("2. The only limit hit on live was Emergent's hosting edge (Cloudflare), which refuses one internet address above roughly 15 to 20 requests a second. 49 of 4,393 requests (1.1%) were refused in 5 to 8 ms and never reached the app. The test stops at the first one by design. Real customers each have their own address, so they are not affected by this.", False),
    ("3. The preview runs were mostly refused by the same edge limit (e.g. 80,182 of 88,682 in the load run), because Emergent's workspace traffic leaves through shared addresses. They show what breaks first, not how much live can take.", False),
    ("4. The dry-run server is one small 2-CPU box shared by the app, its database, the test tool and a front end. It slowed past 5 s at about 115 to 250 people but never crashed or restarted. Live is different: 2 copies in separate zones, each 1 vCPU / 4 GB (Emergent support).", False),
    ("5. Clean-up worked every time. After the live run, a separate clean-up run found 0 test rows left, and a manual check of Clients and Quotes confirmed it.", False),
    ("", False),
    ("Sheets in this file", True),
    ("All runs: every run, in order, with requests, refusals, failures and timings.", False),
    ("Live run by page: the live run broken down by page.", False),
    ("Other checks: related checks done the same day.", False),
    ("What's left: optional follow-ups.", False),
    ("Shaded columns are worked out by formula from the figures beside them. Each row's source is in its Source column.", False),
]
r = 4
for text, is_head in rows:
    c = ws.cell(row=r, column=2, value=text if text else None)
    c.font = bold if is_head else base
    c.alignment = Alignment(wrap_text=True, vertical="top")
    r += 1

# ---------------------------------------------------------------- All runs
ws = wb.create_sheet("All runs")
labels = ["#", "Time (AEDT)", "Where", "Test", "People at once", "Length",
          "Requests sent", "Refused by hosting edge (429)", "Reached the app",
          "Refused %", "Failed after reaching the app", "Answered OK",
          "Failed % (of those reaching the app)", "Median (ms)", "95th percentile (ms)",
          "Result and notes", "Source"]
widths = [4, 12, 20, 16, 16, 10, 11, 12, 11, 9, 12, 11, 12, 10, 11, 60, 26]
ws["A1"] = "All runs, 28 Dec 2026"
ws["A1"].font = title_f
ws["A2"] = "Shaded columns are formulas. Blank = nothing to count (no load sent)."
ws["A2"].font = sub_f
header(ws, 4, labels, widths)

PREV = "Preview copy (Emergent workspace)"
DRY = "Dry-run server (Emergent workspace, own test database)"
LIVE = "Live app, painttradehq.co (test business TS_ Testing Agent)"
SRC_PREV = "Emergent agent's k6 report, 28 Dec"
SRC_DRY = "App repo memory/reports/k6/*.agg.json"
SRC_LIVE = "Grafana Cloud k6 run 9266267"

data = [
    # time, where, test, people, length, sent, refused, failed, median, p95, notes, source
    ("before 12:34", PREV, "Smoke", "3", "1 min", 371, 0, 1, 87, 120,
     "Passed. The 1 failure was the test script's own mistake (wrong method to update a client), fixed before the next runs.", SRC_PREV),
    ("12:34 to 12:40", PREV, "Load", "100", "~5 min", 88682, 80182, 135, 18, 211,
     "9 in 10 requests refused by the hosting edge (workspace traffic shares addresses). Median is flattered by the instant refusals.", SRC_PREV),
    ("12:41 to 12:44", PREV, "Spike", "10 to 200 to 10", "~3 min", 7186, 1563, 18, 351, 8900,
     "Requests that got through often took 9 to 14 s at the peak.", SRC_PREV),
    ("12:45 to 12:51", PREV, "Stress", "climbing to 500", "~6 min", 30170, 17715, 187, 53, 14100,
     "Went past the planned 100 people (reported openly). Slowest hit k6's 60 s limit. Failures were almost all the sign-in page of the preview's development front end; API reads never failed. Backend never restarted.", SRC_PREV),
    ("before 13:47", DRY, "Smoke", None, None, 257, 0, 0, None, None,
     "All 257 answered OK. Quick check before the heavy runs; people and timings not reported.", "Emergent agent's report, 28 Dec"),
    ("13:47 to 13:53", DRY, "Load (heavy)", "500", "5 min", 16763, 0, 119, 7124, 32320,
     "Slowed past 5 s at about 250 people. 119 not answered: 83 dropped connections, 36 timeouts. Backend never restarted; app peak 1.07 cores / ~750 MB.", SRC_DRY),
    ("13:54 to 13:57", DRY, "Spike (heavy)", "50 to 1,000 to 50", "~3 min", 14565, 0, 9974, 589, 45812,
     "Mostly a test-rig limit: 9,431 failed because the machine running k6 ran out of outgoing connections. Also 488 timeouts, 55 dropped connections. Backend never restarted.", SRC_DRY),
    ("13:58 to 14:06", DRY, "Stress (heavy)", "climbing to 1,000", "~8 min", 37253, 0, 26686, 7774, 42607,
     "Slowed past 5 s at about 115 people. 25,287 failed on the test-rig connection limit, 1,335 timeouts, 64 dropped connections. Throughput topped out ~40 requests/s. Backend never restarted.", SRC_DRY),
    ("before 16:56", LIVE, "Attempt 1", None, None, None, None, None, None, None,
     "Stopped itself at sign-in (401): the test password was typed wrong in Grafana. No load sent.", "Grafana Cloud k6"),
    ("16:56", LIVE, "Attempt 2", None, None, None, None, None, None, None,
     "Signed in, then the safety check stopped it: business name did not start with TS_. No load sent.", "Grafana Cloud k6"),
    ("17:01", LIVE, "Attempt 3", None, None, None, None, None, None, None,
     "Safety check stopped it again (name was still \"Test painting\"). Renamed to \"TS_ Testing Agent\". No load sent.", "Grafana Cloud k6"),
    ("17:07 to 17:15", LIVE, "Load (main run)", "25, then 50, then climbing to 100", "7 min 48 s", 4393, 49, 0, 192, 248,
     "Stopped by design at the first hosting-edge refusal, on the climb to 100. 0 app refusals, 0 bad gateways (502). p99 485 ms, max 790 ms. Average 9.4 requests/s, peak 20.7. Made 121 test clients and 117 test quotes. Emergent monitoring: CPU peak 8%, memory 17%, response peak 420 ms, error rate 0%.", SRC_LIVE),
    ("17:50", LIVE, "Clean-up", "1", "24 s", None, None, None, None, None,
     "Found 0 test quotes and 0 test clients left: the main run had already tidied up. Manual check of Clients and Quotes confirmed it.", "Grafana Cloud k6 cleanup.js"),
]

first = 5
for i, row in enumerate(data):
    r = first + i
    (t, where, test, people, length, sent, refused, failed, med, p95, notes, src) = row
    fill = live_fill if where == LIVE else None
    cell(ws, r, 1, i + 1, "0", align=center_top, fill=fill)
    cell(ws, r, 2, t, fill=fill)
    cell(ws, r, 3, where, fill=fill)
    cell(ws, r, 4, test, font=bold, fill=fill)
    cell(ws, r, 5, people, fill=fill)
    cell(ws, r, 6, length, fill=fill)
    cell(ws, r, 7, sent, "#,##0", fill=fill)
    cell(ws, r, 8, refused, "#,##0", fill=fill)
    cell(ws, r, 9, f'=IF(G{r}="","",G{r}-H{r})', "#,##0", fill=calc_fill)
    cell(ws, r, 10, f'=IF(OR(G{r}="",G{r}=0),"",H{r}/G{r})', "0.0%", fill=calc_fill)
    cell(ws, r, 11, failed, "#,##0", fill=fill)
    cell(ws, r, 12, f'=IF(G{r}="","",I{r}-K{r})', "#,##0", fill=calc_fill)
    cell(ws, r, 13, f'=IF(OR(G{r}="",I{r}=0),"",K{r}/I{r})', "0.0%", fill=calc_fill)
    cell(ws, r, 14, med, "#,##0", fill=fill)
    cell(ws, r, 15, p95, "#,##0", fill=fill)
    cell(ws, r, 16, notes, fill=fill)
    cell(ws, r, 17, src, font=Font(name=F, size=9, color="555555"), fill=fill)
last = first + len(data) - 1
ws.freeze_panes = "E5"
ws.auto_filter.ref = f"A4:Q{last}"
n = last + 2
ws.cell(row=n, column=1, value="Notes").font = bold
notes = [
    "Refused by hosting edge = a 429 answered by Emergent's Cloudflare edge in a few ms; the app never saw these requests.",
    "Dry-run spike and stress: most failures were the test machine itself running out of outgoing connections, not the app.",
    "Live main run: green rows. Live = 2 copies in separate zones, each 1 vCPU / 4 GB (Emergent support, 28 Dec).",
]
for j, t in enumerate(notes, start=1):
    c = ws.cell(row=n + j, column=1, value=t)
    c.font = base

# ---------------------------------------------------------------- Live run by page
ws = wb.create_sheet("Live run by page")
ws["A1"] = "Live run 9266267 by page (17:07 to 17:15 AEDT, from Sydney)"
ws["A1"].font = title_f
ws["A2"] = "Times in milliseconds. Shaded columns and the totals row are formulas."
ws["A2"].font = sub_f
labels = ["Page", "Answered OK", "Refused by hosting edge (429)", "Total requests",
          "Refused %", "Share of all requests", "Average (ms)", "95th percentile (ms)",
          "99th percentile (ms)", "Slowest (ms)"]
widths = [22, 12, 14, 12, 10, 12, 11, 12, 12, 11]
header(ws, 4, labels, widths)
pages = [
    ("Dashboard", 589, 6, 210, 249, 491, 535),
    ("Quotes list", 607, 8, 204, 283, 490, 756),
    ("Clients list", 562, 7, 207, 343, 551, 790),
    ("Invoices list", 559, 4, 189, 227, 471, 523),
    ("Jobs list", 571, 7, 189, 224, 481, 546),
    ("Calendar", 587, 4, 222, 258, 503, 523),
    ("Leads", 514, 10, 187, 222, 310, 501),
    ("Create client", 121, 0, 192, 220, 499, 512),
    ("Update client", 117, 3, 191, 211, 239, 535),
    ("Create quote", 117, 0, 209, 257, 273, 298),
    ("Sign in (once, at start)", 1, 0, 795, None, None, None),
    ("Business check (once, at start)", 1, 0, 206, None, None, None),
]
first = 5
last = first + len(pages) - 1
tot = last + 1
for i, (pg, ok, rl, avg, p95, p99, mx) in enumerate(pages):
    r = first + i
    cell(ws, r, 1, pg, font=bold)
    cell(ws, r, 2, ok, "#,##0")
    cell(ws, r, 3, rl, "#,##0")
    cell(ws, r, 4, f"=B{r}+C{r}", "#,##0", fill=calc_fill)
    cell(ws, r, 5, f'=IF(D{r}=0,"",C{r}/D{r})', "0.0%", fill=calc_fill)
    cell(ws, r, 6, f"=D{r}/$D${tot}", "0.0%", fill=calc_fill)
    cell(ws, r, 7, avg, "#,##0")
    cell(ws, r, 8, p95, "#,##0")
    cell(ws, r, 9, p99, "#,##0")
    cell(ws, r, 10, mx, "#,##0")
cell(ws, tot, 1, "Total", font=bold, fill=total_fill)
cell(ws, tot, 2, f"=SUM(B{first}:B{last})", "#,##0", font=bold, fill=total_fill)
cell(ws, tot, 3, f"=SUM(C{first}:C{last})", "#,##0", font=bold, fill=total_fill)
cell(ws, tot, 4, f"=SUM(D{first}:D{last})", "#,##0", font=bold, fill=total_fill)
cell(ws, tot, 5, f'=IF(D{tot}=0,"",C{tot}/D{tot})', "0.0%", font=bold, fill=total_fill)
cell(ws, tot, 6, f"=SUM(F{first}:F{last})", "0.0%", font=bold, fill=total_fill)
cell(ws, tot, 7, f"=SUMPRODUCT(B{first}:B{last},G{first}:G{last})/B{tot}", "#,##0", font=bold, fill=total_fill)
cell(ws, tot, 8, f"=MAX(H{first}:H{last})", "#,##0", font=bold, fill=total_fill)
cell(ws, tot, 9, f"=MAX(I{first}:I{last})", "#,##0", font=bold, fill=total_fill)
cell(ws, tot, 10, f"=MAX(J{first}:J{last})", "#,##0", font=bold, fill=total_fill)
ws.freeze_panes = "B5"
n = tot + 2
ws.cell(row=n, column=1, value="Notes").font = bold
pnotes = [
    "Source: Grafana Cloud k6 run 9266267, HTTP tab, read from the run's screens on 28 Dec.",
    "Totals row: Average = average of the page averages weighted by answered requests; the percentile and slowest columns show the highest page value (percentiles can't be added up).",
    "The main test's pages add up to 4,393 requests (4,344 OK + 49 refused), matching Grafana's run summary. The two one-off calls at the start (sign in, business check) make 4,395.",
    "The 49 refusals came in a burst at 17:15:03 to 17:15:05, spread over every read page and 3 client updates, answered in 5 to 8 ms by the hosting edge.",
]
for j, t in enumerate(pnotes, start=1):
    c = ws.cell(row=n + j, column=1, value=t)
    c.font = base

# ---------------------------------------------------------------- Other checks
ws = wb.create_sheet("Other checks")
ws["A1"] = "Other checks, 28 Dec 2026"
ws["A1"].font = title_f
labels = ["Check", "Where", "What was done", "Result"]
widths = [30, 26, 60, 60]
header(ws, 3, labels, widths)
checks = [
    ("Live test script, rehearsal", "Dry-run server",
     "Emergent ran the live script for 3 people x 1 minute, then tried it against a business not named TS_, forced the stop rule, and ran the clean-up.",
     "68 requests, 0 failed, median 7 ms. The safety check refused the non-TS_ business after 2 requests. The stop rule stopped the run at 16 s and clean-up still ran. Clean-up removed 6 test clients and 4 test quotes and kept a TS_ client that wasn't part of the test."),
    ("Live test script, offline check", "Here (no network)",
     "The final Grafana versions of the scripts were run against a stand-in for k6 and the app.",
     "The safety check works both ways; the end-of-run tidy-up removes only the run's own rows; the clean-up script sweeps leftovers; only the 15 intended app routes are called."),
    ("Sign-out errors in the logs", "Preview logs (Emergent)",
     "Looked into 88,172 failed admin sign-outs, about 2,119 failed crew sign-outs and 2,488 failed admin sign-ins seen in the backend log.",
     "Old and already fixed. The admin ones date from mid-Sept to 14 Oct and the crew ones from 2 to 5 Nov, before the guards added on 11 Oct and 6 Nov. None in the last 26,900 log lines. Failed sign-ins: 2,070 from the app's own test suite, 418 from earlier test runs."),
    ("Connector fixes B-152 / B-153", "Dry-run server",
     "Re-ran the 16 Dec fixes for pricing a quote line through the Claude connector, on a TS_ test quote.",
     "Working on current code: subtotal $0 becomes $450, with the expected warning, and the line reads back its own rate and total."),
]
for i, row in enumerate(checks):
    r = 4 + i
    for j, v in enumerate(row, start=1):
        cell(ws, r, j, v, font=bold if j == 1 else base)
ws.freeze_panes = "A4"

# ---------------------------------------------------------------- What's left
ws = wb.create_sheet("What's left")
ws["A1"] = "What's left"
ws["A1"].font = title_f
labels = ["#", "Item", "Why", "Needed?", "Status"]
widths = [4, 40, 60, 12, 40]
header(ws, 3, labels, widths)
left = [
    ("Put the final live test scripts into the app's own code repository", "So the app repo holds the same scripts that were used in Grafana (literal settings, separate clean-up script, safer sign-in).", "Yes (housekeeping)", "Sent to Emergent 28 Dec; to be checked file by file once saved to GitHub."),
    ("Full 100-person live run spread over 2 to 3 Grafana load zones", "Each zone has its own address, so each stays under the hosting edge's per-address limit and the run can hold 100 people for the full 3 minutes.", "Optional", "Not started. Uses Grafana virtual-user hours (free plan: 500 a month)."),
    ("Ask Emergent support the exact per-address edge limit", "To size any future test so it stays under it, or ask whether a test address can be allowed through for a short window.", "Optional", "Not asked yet."),
]
for i, row in enumerate(left):
    r = 4 + i
    cell(ws, r, 1, i + 1, "0", align=center_top)
    for j, v in enumerate(row, start=2):
        cell(ws, r, j, v, font=bold if j == 2 else base)
ws.freeze_panes = "A4"

for s in wb.worksheets:
    s.sheet_view.showGridLines = False
    s.sheet_properties.pageSetUpPr = None
    s.page_setup.orientation = "landscape"
    s.page_setup.fitToWidth = 1

wb.save(OUT)
print("saved", OUT)
