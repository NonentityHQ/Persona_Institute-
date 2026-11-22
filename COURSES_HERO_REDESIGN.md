# Courses page hero update — final cleanup

- Removed the floating flag sticker. The Indian tricolour and Ashoka Chakra now sit inside the “Learn with the Founders” label.
- Kept the supplied Ajay Sir and Khushi Ma’am photograph as the only hero portrait. It is displayed as a natural photo, not a generated cutout or stylised collage.
- Rebuilt the founder callouts without placeholder initials. Names and roles are explicit, and the curved arrows now point from the portrait area toward the corresponding name cards.
- Removed the decorative underline and oversized visual effects from the heading.
- Tightened the hero spacing and made the portrait/callout/stat layout more balanced across desktop, tablet, and mobile breakpoints.
- Preserved the existing app filters, search, course data, Classplus links, and course cards below the hero.
- Disabled the Next.js development route indicator so the black “N” badge does not appear in local screenshots. This does not hide build or runtime errors.
- Set the hero image optimizer quality to `80`, which is included in this project's Next.js image quality allowlist.

## Validation

- TypeScript/TSX transpile syntax check: passed.
- `next.config.ts` transpile syntax check: passed.
- `globals.css` PostCSS parse: passed.
- ZIP integrity check: passed after packaging.
- Full Next.js production build: not run because the supplied archive does not include installed dependencies or a lockfile.
