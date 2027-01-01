# What's already out there

**Rule: before starting a roadmap step, search for existing tools first and update this page. Reuse if the licence allows, build only what is missing.**

Licence guide: MIT and Apache-2.0 are generally fine in a commercial SaaS if notices are kept. AGPL can require sharing our source. "Non-commercial" means do not use. "Listed" means we read it in a listing and have not checked the licence file.

Last checked: 1 January 2027

| Project | What it does | Licence | Decision |
|---|---|---|---|
| open-takeoff (constructelligence-lab) 0.1.1 | Measure lengths, areas, counts on PDFs | MIT, file read | **Using** its scale and geometry code |
| pdf.js (`pdfjs-dist`) 6.5.438 | Reads and draws PDFs | Apache-2.0, per npm | **Using** |
| OpenTakeoff (kentucky-ai) | Takeoff with one-click room detection | Apache-2.0, listed | **Look at next**: compare its room detection with ours |
| OpenConstructionERP | Construction ERP with PDF takeoff | AGPL-3.0, listed | Ideas only, do not copy code |
| CubiCasa5k | AI model and 5,000 labelled floor plans | Not confirmed, believed non-commercial | Do not use until checked |
| floorplan-detection (xmarva) | Wall and room detection, built on CubiCasa5k | Not checked | Same concern as CubiCasa5k |

Commercial tools to compare against (Claude plugins, not tried): Assemble Pro, Free Estimates X Contractor Scale Up, Aginera for Manufacturing.

## To search for before each step
- Step 2, exteriors: elevation drawing takeoff, facade part detection
- Step 3, 3D: floor plan to 3D in the browser (three.js based), IFC/BIM viewers
