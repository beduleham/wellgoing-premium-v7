# WELLGOING · Premium Website V7 — Vercel TEST

This is an independent, public **static preview** of the WELLGOING V7 website. It does not touch the previous `beduleham/wellgoing-site` repository.

## Deploy to Vercel
- Import `beduleham/wellgoing-premium-v7` as a **new project**.
- Framework Preset: **Other**; Root Directory: `./`.
- Build Command: none; Output Directory: `.` (repository root; default if no `public` directory).
- Deploy and review the generated `.vercel.app` URL.

## Preview-only limits
- This static preview includes 11 Korean routes and 11 generated English routes, with shared design-system components, product imagery and responsive UI.
- The inquiry form uses **mailto:**, does **not** save submissions in a database.
- Admin login, content publishing, uploaded media management and inquiry DB are **not** deployed in this static preview.
- Real administrator/API operations need an adapted serverless backend, external PostgreSQL and object storage; do not use the previous SQLite / persistent-volume FastAPI server directly on Vercel Functions.
- The `X-Robots-Tag: noindex, nofollow` header deliberately excludes this trial version from search engines.
- Product test/certification claims and privacy policy require company approval prior to the production launch.

## Structure
`index.html` + subpages · CSS and JS at root · `assets/` images and silent botanical motion video · `vercel.json` trial headers.

## Safety
No passwords, .env, databases or user submissions are included. This repository is public, so only publish files intended to be public.

## Korean and English
- Korean pages remain at `/`; English pages are served from `/en/`.
- `KR | EN` appears in the desktop header and at the top of the mobile menu. Switching preserves the page, inquiry preset and section anchor.
- AI CARE links open in a new tab to the separate service at `https://app.wellgoing.kr/`; old Korean and English AI introduction routes redirect there. That service is maintained separately.
- Shared images and styles stay at the root. English copy, form labels, email drafts, product dialogs, gallery descriptions and sharing messages are localized.
- To update: edit the Korean HTML/content and translation dictionaries `_build/i18n/en.json` and `js-en.json`, then run `python _build/i18n/generate.py` and `python _build/i18n/check.py` (Python 3 + lxml; Node.js for syntax checks). Commit the generated `en/` files; deployment requires no build step.
- The generator fails for untranslated Korean copy. Do not hand-edit generated English files. Language-specific canonical/alternate links use the existing Vercel origin; update the generator origin along with site metadata when the production domain changes.

## Design System 1.0

The website now uses the AI CARE visual language across Korean and English pages. Open `/design-system/` for the live component guide and read [the design system documentation](design-system/README.md) for reuse and maintenance.

- `design-system/tokens.json` → generated `tokens.css`: shared design values.
- `design-system/components.css` + `components.js`: reusable visual elements and accessible interactions.
- `website.css` + `refinements.css`: site-specific responsive layouts. Old style files remain as historical references but are not loaded by page HTML.
- `_build/layout/header.html` and `footer.html`: shared navigation. Run `python _build/layout/sync.py` after editing them, then regenerate translations.
- `python _build/design-system/build.py` regenerates tokens. `python _build/design-system/check.py` checks tokens, links, component IDs, styles and AI destinations.
- Existing mailto-only inquiries, AI service redirects and preview indexing headers are retained.

## Design / inquiry refinements · 2026-12-02
- Product pages prioritize the available Body Shield; Dent Shield is clearly marked as in development.
- `assets/documents/` contains readable compressed copies of supplied print brochures and packaging. These are not original certificates or test reports.
- `inquiry.js` handles validated context presets and localized email drafts/copying. `/api/inquiry` is **disabled by default**: no mail service is currently configured. It does not report receipt for email drafts. See `_build/inquiry/README.md` before enabling server delivery.
- Current Naver Smart Store home link is retained; a verified individual product URL has not been supplied.
- Search indexing stays disabled until the company confirms its production domain and launch. Privacy retention/controller/vendor details also need operational confirmation before launch.

## Brand / service / product separation · December 2026
- Main navigation groups content into BRAND, AI Care Note (the existing external service), PRODUCTS and Contact. Product documentation now belongs to PRODUCTS.
- The home page contains one brand scene, one AI service introduction and one product image. Product detail imagery stays in the product area.
- BRAND contains company information, partnership guidance and the supplied Buyers Guide Spanish/Chinese features. Source pages open in accessible native dialogs, with a no-JavaScript anchor fallback. These are media features, not certifications or proof of institutional partnership.
- New supplied Dent Shield visuals are used in the catalog and detail page. Development status remains unchanged; imagery does not establish final specifications or availability.
- No partner list or company certification entries are published until supporting materials are supplied.
- Store links use the client-supplied `https://smartstore.naver.com/wellgoing`; an individual product purchase URL is still unavailable.
- Run layout sync, English generation and both existing validation scripts after edits. The browser-reviewed pages include desktop Korean/English, mobile-width layouts, navigation, language switching and both press dialogs.

## Editorial polish · December 2026
- Utility pages now use compact headings and a single reading column. Contact retains its mailto-only behavior with one delivery notice beside the action.
- Top-level home-return text links are removed; product detail pages use consistent breadcrumb navigation.
- Supplied people, hands, water, forest and leaf photos have responsive WebP variants in `assets/editorial/`. Nature photos are decorative, not ingredient evidence; person photos are not testimonials.
- Product documents have first-page previews, and media cards use compact edition links. Original PDFs and press pages remain accessible.
- External-link text remains available to assistive technology, with a small visual window icon. Brand section navigation reflects reading position.
- Shared typography, spacing, card corners and secondary actions are refined in tokens and `refinements.css`; changes are included in generated English pages.
