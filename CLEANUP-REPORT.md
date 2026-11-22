# Persona Institute — Empirical files removed

This archive has been cleaned to keep the Persona Institute Next.js application only.

## Removed
- The unrelated Empirical Vite application (`src/`, `index.html`, `vite.config.ts`).
- The separate Empirical Sanity Studio (`sanity-studio/`) and its Empirical-only handoff/translation notes.
- Empirical branding and founder assets (Empirical logo/mark, Jayram/Rahul portraits, and related unused files).
- Empirical cleanliness-drive, tree-planting, rally and cleanup-gallery assets, including `gallery/photo-01.webp` through `photo-50.webp` and the before/after cleanup images.
- Unused legacy font files that were only part of the removed Vite application.

## Preserved
- Persona's Next.js `app/`, `components/`, `lib/`, and `scripts/` code.
- Persona's Sanity configuration and schemas (`sanity/`, `sanity.config.ts`).
- Persona logos, favicons, faculty/founder images, course/book assets and Persona gallery images.
- Classplus and Sanity environment examples and the existing Next.js package manifest.

## Install note
The uploaded `package-lock.json` belonged to the removed `react-vite-tailwind` project and contained Vite dependencies; it did not match Persona's `package.json` (`persona-institute-frontend`). It was intentionally omitted rather than leaving a broken lockfile. After extracting this archive in the Persona project folder, run `npm install` once to generate a matching lockfile, then run `npm run build`.
