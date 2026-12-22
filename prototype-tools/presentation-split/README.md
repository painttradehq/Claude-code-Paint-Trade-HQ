# presentation-split prototype tooling
1. `python3 render.py DIR` — renders the app's real `services/pdf.py` quote HTML (today / proposed quote / proposed presentation) with weasyprint, motor and the database stubbed (`stubs.py`), sample data in `sample.py`.
2. `NODE_PATH=$(npm root -g) node topdf.js DIR today quote presentation` — Chromium prints each to an A4 PDF.
3. `./pages.sh DIR` — PDF pages → JPEGs (~900 px, quality 70).
4. `python3 build.py DIR ../../presentation-split.html` — embeds the pages into `template.html`.
The app clone at /home/user/the-newest-update-of-pthq is read only.
