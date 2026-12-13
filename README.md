# Oman German website

One-page English website for Oman German (AAC blocks, lintels, roof slabs, wall panels, glue mortar).

- `site/` is the website itself. This is the folder Cloudflare publishes.
- Contact details and the quote-form setting are at the top of `site/assets/script.js` (currently placeholders).
- Product text is at the bottom of `site/index.html` in `<template id="tpl-...">` blocks.
- Photos are in `site/assets/img/` (cut from the old catalogues; replace with the same file names).

## Cloudflare settings (Workers & Pages > Create application > GitHub)
- Repository: `omangerman`, branch `main`
- Build command: leave empty
- Deploy command: `npx wrangler deploy` (the default)
- `wrangler.jsonc` at the top of the repo tells Cloudflare to publish the `site` folder

## Version points
Each saved version is a Git commit; named releases are tags (`v1` = first iteration for client review).
Rollback: re-deploy an earlier deployment in Cloudflare, or ask to restore a tag.
