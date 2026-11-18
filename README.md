# The Roof Pitch Calculator

**Brand:** The Roof Pitch Calculator · **Domain:** [theroofpitchcalculator.com](https://theroofpitchcalculator.com)

Production Astro **static** site for **roof pitch** geometry: X/12 pitch, degrees, slope percent, rafter length, and carpentry pitch multiplier — with a **live SVG diagram**.

> Educational estimate only. Not engineering advice. Not building-code compliance. Verify with local codes and a licensed professional.

---

## Stack

- Astro (`output: 'static'`)
- Tailwind CSS **v4** (`@tailwindcss/vite`)
- TypeScript math: `src/lib/roofPitch.ts` (single source of truth; client imports the same module)
- `@astrojs/sitemap`
- Craft UI: warm timber + ink palette, Fraunces + Source Sans 3 (not Inter / purple SaaS)

---

## Local development

```bash
cd /workspace/theroofpitchcalculator
npm i
npm run test:golden   # must pass
npm run favicons      # regenerate cedar mark + OG (optional)
npm run dev           # http://localhost:4321
```

Production preview:

```bash
npm run build && npm run preview
```

---

## Math

| Drive mode | Convention |
|------------|------------|
| Rise + Run | Use entered values |
| Pitch X/12 | Default **run = 12**; rise = X × (run ÷ 12) |
| Angle θ° | Default **run = 12**; rise = run × tan(θ); θ ∈ [0, 90) |
| Slope % | Default **run = 12**; rise = run × (s ÷ 100) |

| Output | Formula |
|--------|---------|
| Pitch X/12 | `12 × (rise ÷ run)` |
| Angle | `atan(rise ÷ run)` in degrees |
| Slope % | `100 × (rise ÷ run)` |
| Rafter | `√(rise² + run²)` |
| Multiplier | `rafter ÷ run = √(1 + (rise ÷ run)²)` |
| Overhang add | Horizontal overhang × multiplier (rafter page) |

**Units:** Inches, feet, and centimetres. Toggling units **rescales** length inputs/outputs (rise, run, overhang, rafter). Pitch X/12, degrees, and slope % are unchanged (ratios/angles).

### Golden checks

- **4/12** → ≈ **18.43°**, slope ≈ 33.33%, multiplier ≈ 1.0541
- **6/12** → ≈ **26.57°**, slope = 50%
- **22.5°** → pitch ≈ **4.97/12**
- Run ≤ 0 → null (guarded)

---

## Site map

| Path | Purpose |
|------|---------|
| `/` | Roof pitch calculator (hero) + chart + FAQ |
| `/rafter-length-calculator/` | Twin calculator + horizontal overhang |
| `/privacy/`, `/disclaimer/`, `/about/`, `/contact/` | Light legal / about |
| `404` / `500` | Error pages |

Out of scope: i18n, checklists/blog, roof-cost ZIP lead-gen, deck boards, AdSense, chat widgets.

---

## Environment

Copy `.env.example`:

```bash
PUBLIC_SITE_URL=https://theroofpitchcalculator.com
PUBLIC_GA4_ID=          # set only when ready, e.g. G-XXXXXXXXXX
```

- Canonical + OG + sitemap use `PUBLIC_SITE_URL` / `astro.config` `site`.
- GA4 script injects **only if** `PUBLIC_GA4_ID` is set.
- **No AdSense** / no `adsbygoogle`. Do not leave empty visible ad slots.

---


## Theme (dark / light)

- Toggle in the site header (sun/moon). Preference is stored in `localStorage` key `rpc-theme`.
- First visit follows `prefers-color-scheme`. An inline script in `BaseLayout` applies `class="dark"` on `<html>` before paint to avoid flash.
- Craft timber/ink palette in both modes (not generic purple dark).

## FAQ deep-links

FAQ lives as `#faq` on `/` and `/rafter-length-calculator/` (no separate empty FAQ page). Header/footer **FAQ** links to `/#faq` or `/rafter-length-calculator/#faq` when on the rafter context.

---
## Deploy — Cloudflare Pages (static Astro, NOT Workers)

### A) Dashboard

1. Connect repo to Cloudflare Pages.
2. Build: `npm run build` · Output: `dist` · Node **22+**.
3. Env: `PUBLIC_SITE_URL`, optional `PUBLIC_GA4_ID`.
4. Attach custom domain when ready (`theroofpitchcalculator.com`).

### B) Wrangler CLI (do not run unless asked)

```bash
npm run pages:deploy
# = npm run build && wrangler pages deploy dist --project-name=theroofpitchcalculator
```

`public/_headers` sets security headers on `/*` (custom domain **indexable**) and `X-Robots-Tag: noindex, nofollow` for `https://*.pages.dev/*` and `https://*.workers.dev/*`. **AdSense is off** (no adsbygoogle).

---

## Scripts

| Script | Purpose |
|--------|---------|
| `npm run dev` | Local Astro dev server |
| `npm run build` | Static build → `dist/` |
| `npm run preview` | Preview production build |
| `npm run test:golden` | Pitch/rafter regression tests |
| `npm run favicons` | Regenerate icons + OG |
| `npm run pages:deploy` | Build + wrangler Pages deploy (**manual only**) |

---

## Disclaimers (product)

Estimate from idealized right-triangle geometry. Not engineering advice. Not building-code compliance. Confirm with local codes and a qualified professional before cutting lumber or ordering materials.
