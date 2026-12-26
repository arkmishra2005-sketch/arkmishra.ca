# Ark Mishra portfolio

## Publish a test site

This project uses the public arkmishra2005-sketch/arkmishra.ca repository. All committed content will be public. Review the bio, credits, contact details, and imagery before uploading. Extract the ZIP and put its contents at the repository root, including .pages.yml and .nojekyll. GitHub Desktop can commit the whole folder. Use Settings → Pages → Deploy from a branch → main → /(root). Test the github.io address before connecting any domain.

## Edit projects

At https://app.pagescms.org/ connect the repository, select main, and open Portfolio projects. Add a list item with a unique lowercase, hyphenated slug. Avoid top, work, studies, about and contact. Choose a category, upload a landscape cover and optional gallery images, and select Featured to include it in the opening slides. Use web-sized images. Keep existing slugs stable for old links. Save to trigger Pages deployment. The image files live in images/ and the data lives in projects.json. Direct links to new projects use /#your-slug. The existing project folders preserve previous Google Sites links.

## Local preview

Run python -m http.server 8000 at the repository root and open http://localhost:8000. The separate standalone preview is a snapshot and does not need a server.

## Domain

Keep Google Sites connected while reviewing. When ready, follow https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site and verify arkmishra.ca before switching. Save the current DNS and forwarding settings. Add www.arkmishra.ca to GitHub Pages before changing web records at the active DNS provider. Preserve mail and verification records. Test both hostnames, HTTPS and existing links before disconnecting Google Sites. If necessary restore the saved web records while Google Sites remains mapped.
