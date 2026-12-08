# portfolio-site

Personal portfolio for Andrew, served at https://andrewmichael1851.com (and www).

This is a personal project, built on personal accounts. It contains nothing from any employer.

## Pages

- `/` Home and About
- `/projects/` Projects, starting with the [AEC Showbook](https://aecshowbook.com) case study at `/projects/aec-showbook/`
- `/experience/` Experience and resume
- `/contact/` Contact

Plain static HTML and CSS in `site/`. No framework and no build step beyond the design check.

## Design system

- `site/css/tokens.css` holds every colour, type size, space, corner and shadow. Light and dark themes follow the device. The smallest type step is 16px, and text colours meet WCAG AAA contrast.
- `site/css/components.css` holds the base styles and the component set (header, nav, hero, card, button, tag, timeline, footer).
- `npm run build` runs `scripts/check-design.mjs`, which fails on any colour, size, space, corner, shadow, inline style or `<style>` block that does not come from the tokens. CI runs the same check on every PR.

## Run it

```sh
npm install
npm run dev      # wrangler dev, serves site/ locally
```

## Deploy

Same setup as AEC Showbook: Cloudflare Workers static assets, connected to this repo through Cloudflare's Git integration (Workers Builds). Build command `npm run build`, deploy command `npx wrangler deploy`; config is in `wrangler.jsonc`. Pushes to `main` go live; other branches get preview URLs.

Custom domains `andrewmichael1851.com` and `www.andrewmichael1851.com` are attached through `routes` in `wrangler.jsonc`. Deploys create the DNS records and certificates.
