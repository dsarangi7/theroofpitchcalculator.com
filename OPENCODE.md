# OpenCode / VS Code handoff — The Roof Pitch Calculator

Static Astro site: **roof pitch / angle / slope % / rafter / multiplier** with **live SVG diagram**. Educational estimate — not engineering / not code compliance.

**Domain:** https://theroofpitchcalculator.com

## Hard rules (Dibya-cleared)
1. Bidirectional drive: rise+run, X/12, angle°, slope % — lock **run=12** when driving from pitch/angle/slope (document in UI)
2. Outputs always: X/12, degrees, slope %, rafter hyp, pitch multiplier
3. Live SVG diagram required (not screenshots alone)
4. Overhang on rafter page: **horizontal** measure → add = overhang × multiplier
5. **No AdSense**; GA4 only via `PUBLIC_GA4_ID`
6. Premium craft UI (timber + ink) — not Vercel-black / Inter-purple clone; dark mode keeps the same craft feel
7. Keep golden tests green: `npm run test:golden` (4/12≈18.43°, 6/12≈26.57°, 22.5°≈4.97/12)

## Stack
Astro static, Tailwind 4, `@astrojs/sitemap`, CF Pages, Fraunces + Source Sans 3, no AdSense.

## Local workflow
```bash
cd /workspace/theroofpitchcalculator   # or unzip this handoff
npm i
npm run test:golden                    # must pass
npm run build
npm run preview                        # http://localhost:4321
```

Optional: `npm run favicons` · `npm run dev`

## Deploy (Cloudflare Pages — not Workers)
```bash
# After wrangler login — do not deploy unless asked
npm run pages:deploy
# = npm run build && wrangler pages deploy dist --project-name=theroofpitchcalculator
```
- Custom domain: **theroofpitchcalculator.com** (indexable)
- Env: `PUBLIC_SITE_URL=https://theroofpitchcalculator.com`, optional `PUBLIC_GA4_ID`
- `public/_headers`: security on `/*`; **noindex** `https://*.pages.dev/*` and `https://*.workers.dev/*`
- Sitemap: `https://theroofpitchcalculator.com/sitemap-index.xml` (via `@astrojs/sitemap` + `robots.txt`)
- **AdSense off**

## Theme
Header sun/moon toggle · `localStorage` key `rpc-theme` · respects `prefers-color-scheme` on first visit · early inline script sets `html.dark`

## FAQ
Deep-link `#faq` on home and rafter pages (header/footer FAQ links). No empty FAQ page.

## Competitors (context)
roofpitchcalculator.com — diagrams + charts but cost-lead spam. Win on cleaner UX + trustworthy live diagram.

## Next for agent
Domain DNS, GA4, CF Pages + custom domain, GSC/Bing. Deck boards / cost estimator / AdSense stay out of scope.
