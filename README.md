# portfolio-site

Personal portfolio for Andrew, served at https://andrewmichael1851.com (and www).

This is a personal project, built on personal accounts. It contains nothing from any employer.

## Pages

- `/` Home: one scrolling journey out through the orrery, with stops for About, Experience, Projects, and Contact (`site/js/orbit.js`)
- `/projects/aec-showbook/` and `/projects/sharpspring-widget/` case studies (`/projects/` redirects to `/#projects`)
- `/experience/` the full resume
- `/contact/` redirects to `/#contact` (see `site/_redirects`)

Plain static HTML and CSS in `site/`. No framework and no build step beyond the design check.

## Design system

- `site/css/tokens.css` holds every colour, type size, space, corner, shadow and motion timing. The direction is "Deep space": a dark navy sky when the device is in dark mode, a matching daytime palette otherwise. Fonts are self-hosted in `site/fonts/` (Space Grotesk, Inter, IBM Plex Mono, all SIL Open Font License). The smallest type step is 16px, and every text colour meets WCAG AA contrast or better (body text is AAA).
- CSS, JS and the favicon are linked with a `?v=` version stamp on every page. Bump it on all pages whenever those files change, so returning visitors get the new version.
- `site/css/components.css` holds the base styles and the component set (orrery background, header, nav, hero, line art, card, button, tag, timeline, facts, footer). The orrery is a minimal planetary model that turns slowly behind every page and stops for people who ask their device to reduce motion.
- `npm run build` runs `scripts/check-design.mjs`, which fails on any colour, size, space, corner, shadow, inline style or `<style>` block that does not come from the tokens. CI runs the same check on every PR.

## Run it

```sh
npm install
npm run dev      # wrangler dev, serves site/ locally
```

## Deploy

Same setup as AEC Showbook: Cloudflare Workers static assets, connected to this repo through Cloudflare's Git integration (Workers Builds). Build command `npm run build`, deploy command `npx wrangler deploy`; config is in `wrangler.jsonc`. Pushes to `main` go live; other branches get preview URLs.

Custom domains `andrewmichael1851.com` and `www.andrewmichael1851.com` are attached through `routes` in `wrangler.jsonc`. Deploys create the DNS records and certificates.
