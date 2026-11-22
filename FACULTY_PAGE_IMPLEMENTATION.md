# Faculty page implementation

## Route
- New public route: `/faculties`
- Added under the existing **About Us** navigation dropdown so the header does not gain another top-level item.
- Added to the public footer quick links and `app/sitemap.ts`.

## Interactions
- Faculty cards reveal the complete profile overlay from bottom to top on hover/focus.
- Mobile cards open and close with a tap.
- Subtle pointer-based 3D tilt, hover lift, portrait zoom, scroll reveals, floating hero objects and orbit motion use the project's existing Framer Motion installation.
- The page respects `prefers-reduced-motion` for the primary card and scroll effects.
- Mobile faculty cards become a horizontal snap carousel with working previous/next controls.

## Existing assets used
- Ajay Sir: `/images/ajay-sir-persona-wide.webp` and `/images/ajay-sir-talk-cutout.webp`
- Classroom demo: `/images/hero-video-poster.webp`
- Course CTA: `/images/persona-books-display.webp`
- Khushi, Rohit and Neha currently use the existing small avatar assets under `/images/avatars/` as temporary visual placeholders. Replace them with approved, high-resolution faculty portraits before publishing the page. Their correct photo files were not present in the supplied project archive.

## Data to confirm before production
The faculty names and subject roles follow the supplied design reference. Confirm each introduction, experience detail, the four aggregate numbers in the stats strip, and any public-facing achievement with the institute before publishing. The implementation deliberately avoids inventing individual years-of-experience or student-count claims.

## Dependencies
No dependencies were added. The implementation reuses the project's installed `framer-motion` and `lucide-react` packages.
