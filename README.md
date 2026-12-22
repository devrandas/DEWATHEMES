# DEWATHEMES

A lightweight, browser-based HTML5 game portal for **https://dewathemes.it.com/**.

## Cloudflare Pages deployment

This repository is a static website. No build command or framework preset is required.

1. In Cloudflare, open **Workers & Pages → Create → Pages → Connect to Git**.
2. Select the GitHub repository `devrandas/DEWATHEMES`.
3. Set the production branch to `main`.
4. Set **Framework preset** to `None`.
5. Leave **Build command** empty.
6. Set **Build output directory** to `/` (repository root).
7. Deploy, then add `dewathemes.it.com` under **Custom domains** in the Pages project.
8. Follow the DNS records Cloudflare Pages provides. Keep proxy and SSL settings managed by Cloudflare.

## Project files

- `index.html` — game catalog, detail view, search, favorites, legal pages, and PWA install UI.
- `manifest.webmanifest` — installable web app metadata.
- `sw.js` — conservative same-origin offline shell cache; external game embeds are not cached.
- `favicon.svg` — site and app icon.
- `_headers` — baseline security and cache headers for Cloudflare Pages.
- `robots.txt` and `sitemap.xml` — crawler directives and homepage sitemap.

## Important content and publishing notes

- Game catalog entries are currently sourced from the configured game feed URLs in `index.html`. Confirm each game's embed availability and distribution/license terms before publishing it.
- Ratings are not displayed as user ratings because no verified rating source is connected.
- Editorial descriptions are currently generated from category templates. Replace them with game-specific, human-reviewed descriptions before applying for advertising monetization.
- The contact address shown on the site is `contact@dewathemes.it.com`; configure that mailbox or Cloudflare Email Routing before publishing the contact page.
- The legal pages are starter policies and should be reviewed against the site's actual analytics, advertising, cookies, and data practices.

## Local preview

Open `index.html` through a local static web server (rather than `file://`) to test service-worker and PWA behavior.
