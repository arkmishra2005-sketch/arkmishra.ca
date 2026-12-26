# Ark Mishra • Architectural Engineering

GitHub Pages serves the root of the main branch. Changes to main are public. Use a local server to preview edits before committing.

## Add a project

1. In Pages CMS, select this repository and open Portfolio projects. Add a new item or edit an existing one. The same content lives in projects.json.
2. Enter a title and a unique lowercase slug. Keep existing slugs stable. Reserve top, work, studies, about and contact for the homepage.
3. Add a cover, design focus, short description, team credits and introduction. Leave the filter category blank to show the project under All only. An optional wide banner lets you use a separate crop inside the project. Separate team names with a vertical bar. Featured projects enter the opening carousel. Panorama preserves a very wide cover.
4. Add sections in reading order. Each one has a heading, explanation and optional figures. Give each figure a title and a caption that describes what the drawing shows. Use Full row for an overview or wide section. For large files, upload a smaller preview with the same proportions. The viewer opens the full image.
5. To compare two views, enable Compare on the section and add two consecutive regular figures with matching perspectives. Mark any earlier figures as Full row.
6. Save to deploy. Direct links use the project slug after a hash. The legacy directories support older links to the portfolio.

## Local preview

Run python -m http.server 8000 in the repository root and visit http://localhost:8000. Check phone and desktop widths, keyboard navigation, zoom and project links. Do not commit private source PDFs or local build files.

Fonts are served locally under the SIL Open Font License in fonts/OFL.txt. Blueprint mode calculates an illustrative edge trace from the cover in the browser.


## Interactive drawings

Blueprint mode is available on every featured cover. Move or drag to inspect the rendering, click or tap to change the lens size, or use the arrow keys and Escape.

For the Cæmez floor plans, keep one figure per floor under Floor plans. The captions describe the routes. The shared key and SVG paths in plans.js use the exact pixel dimensions of the source drawings. Use a new filename if replacing a plan. Until it has a corresponding map, the section will display regular zoomable drawings. Do not add a duplicate overview sheet.

## Photo sections

Select Photo layout for a set of at least four photographs. The first two photos open together, the middle photos form a detail strip and the last one closes the section at full width. Enter each photo’s pixel width and height so the rows match the original proportions. Keep detail titles short. The zoom viewer includes the complete captions.

To link to a specific chapter, append a slash and its lowercase hyphenated heading to the project link. For example, #caemez-community-centre/physical-model opens the model and presentation photographs.
