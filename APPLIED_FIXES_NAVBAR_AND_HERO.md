# Applied UI fixes

## Courses hero image
- The desktop and mobile Courses hero now point to the same versioned image: `/images/ajay-khushi-founders-v2.webp`.
- The new filename avoids serving stale Next.js image-optimizer/browser cache variants from the previous asset path.

## Faculty hero image
- The Faculty hero now always uses `/images/ajay-sir-tablet.webp`.
- The old Sanity `heroImage` field is retained for existing content but marked as legacy and is no longer fetched/used by the page.

## Public navigation
- The public navbar is now a floating, fixed bar with rounded corners, a soft shadow and backdrop blur.
- It hides while the visitor is actively scrolling and reappears 520 ms after scrolling pauses. It stays visible near the top of the page and while the mobile menu is open.

## Validation
- Syntax transpilation passed for all changed TypeScript/TSX files.
- A full Next.js production build was not run because this ZIP does not contain `node_modules`.
