# Success Stories + public navigation update

## What changed
- Rebuilt the Success Stories hero as an editorial two-column layout.
- Moved the existing `success-hero-background.webp` group photo into a large framed visual on the right.
- Removed the full-bleed group-photo background, adding a soft pearl/blue background and restrained navy/orange frame accents.
- Kept the learner stories list connected to Sanity. No sample testimonials, fabricated video cards, or unsupported performance statistics were added.
- Replaced the large empty-state panel with a compact responsive callout when no stories are published.
- Changed the public header to a full-width static bar across public routes; removed scroll-hide behavior and the rounded floating shell.
- Removed the fixed bottom quick-navigation bar on mobile; the normal top header and menu remain.
- Removed the decorative waving flag from the Courses hero because it was competing with the content. The group photograph on Success Stories retains the flag naturally present in the real photo.
- Corrected the Courses founders photo sizing so the full cutout fits within the desktop hero stage instead of being clipped vertically.

## Validation
- TypeScript/TSX transpile syntax check passed for the edited source files.
- `app/globals.css` parsed successfully with PostCSS.
- A full Next.js production build was not run because dependencies are not installed in this supplied project archive.
