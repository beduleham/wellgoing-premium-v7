# WELLGOING · Premium Website V7 — Vercel TEST

This is an independent, public **static preview** of the WELLGOING V7 website. It does not touch the previous `beduleham/wellgoing-site` repository.

## Deploy to Vercel
- Import `beduleham/wellgoing-premium-v7` as a **new project**.
- Framework Preset: **Other**; Root Directory: `./`.
- Build Command: none; Output Directory: `.` (repository root; default if no `public` directory).
- Deploy and review the generated `.vercel.app` URL.

## Preview-only limits
- This static preview includes nine content pages and a privacy draft, plus premium imagery, motion and responsive UI.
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
- AI CARE links continue to the separate service at `https://app.wellgoing.kr/`; old Korean and English AI introduction routes redirect there. That service is maintained separately.
- Shared images and styles stay at the root. English copy, form labels, email drafts, product dialogs, gallery descriptions and sharing messages are localized.
- To update: edit the Korean HTML/content and translation dictionaries `_build/i18n/en.json` and `js-en.json`, then run `python _build/i18n/generate.py` and `python _build/i18n/check.py` (Python 3 + lxml; Node.js for syntax checks). Commit the generated `en/` files; deployment requires no build step.
- The generator fails for untranslated Korean copy. Do not hand-edit generated English files. Language-specific canonical/alternate links use the existing Vercel origin; update the generator origin along with site metadata when the production domain changes.
- Verified at desktop, 900px tablet, and 390px / 320px mobile widths, including menu language changes, product dialog/gallery, AI steps and inquiry type preservation. Existing mailto-only inquiry handling and preview indexing headers are retained.
