# Courses page rebuild (matches approved design)

- New `app/(public)/courses/CoursesHero.tsx` (hero), `fonts.ts` (local Plus Jakarta Sans in `app/fonts/`).
- New cutout photo `public/images/ajay-khushi-cutout.webp`.
- `app/globals.css`: old `.courses-hero-v2-*` CSS replaced by `.ch-*` (desktop scales on a 1568px grid via `--u`; stacks below 1200px) + restyled "Choose Your Learning App" tiles.
- `CoursesClient.tsx`: uses `<CoursesHero />`; app picker heading restyled. Filters/search/cards unchanged.
- `components/PublicHeader.tsx`: flat full-width header only on `/courses`.
- Not run: full `next build` / `tsc` (dependencies not installed in the editing environment).
