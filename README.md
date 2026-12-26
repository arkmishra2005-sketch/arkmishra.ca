# Ark Mishra • Architectural Engineering

GitHub Pages serves the root of the main branch. Changes to main are public. Use a local server to preview edits before committing.

## Add a project

1. In Pages CMS, select this repository and open Portfolio projects. Add a new item or edit an existing one. The same content lives in projects.json.
2. Enter a title and a unique lowercase slug. Keep existing slugs stable. Reserve top, work, studies, about and contact for the homepage.
3. Add a cover, category, design focus, short description, team credits and introduction. Separate team names with a vertical bar. Featured projects enter the opening carousel. Panorama preserves a very wide cover.
4. Add sections in reading order. Each one has a heading, explanation and optional figures. Give each figure a title and a caption that describes what the drawing shows. Use Full row for an overview or wide section. For large files, upload a smaller preview with the same proportions. The viewer opens the full image.
5. To compare two views, enable Compare on the section and add two consecutive regular figures with matching perspectives. Mark any earlier figures as Full row.
6. Save to deploy. Direct links use the project slug after a hash. The legacy directories support older links to the portfolio.

## Local preview

Run python -m http.server 8000 in the repository root and visit http://localhost:8000. Check phone and desktop widths, keyboard navigation, zoom and project links. Do not commit private source PDFs or local build files.

Fonts are served locally under the SIL Open Font License in fonts/OFL.txt. Blueprint mode calculates an illustrative edge trace from the cover in the browser.
