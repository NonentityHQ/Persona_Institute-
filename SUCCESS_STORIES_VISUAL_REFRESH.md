# Success Stories visual refresh

Updated the public `/reviews` page to better match the approved Persona Institute visual direction.

- Rebalanced the certificate-celebration hero into a left copy column and a large right-side group photo.
- Reduced the photo's left-edge curve from an oversized oval to a shallow curved divider so it no longer intrudes into the text column.
- Scaled the hero height and typography with viewport width to preserve the intended composition on both standard desktop and wide screens.
- Kept the certificate photo full-bleed within the visual area, with a subtle transition at its left edge and no card frame.
- Restyled the learner-stories empty state as a horizontal callout with clear course/contact actions. Published stories still come only from Sanity content.
- Refined the lower Ajay Sir call-to-action panel using the existing institute photo.
- Harmonized the shared public footer with a deeper navy treatment and subtle blue wave accents.
- Kept existing navigation, routes, Sanity filters, and links intact.

Validation performed: TSX transpilation checks for the edited component, PostCSS parsing of `app/globals.css`, and ZIP archive integrity. A full Next.js production build was not run in this workspace because `node_modules` is not included in the supplied archive.
