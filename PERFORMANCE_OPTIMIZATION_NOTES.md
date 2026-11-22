# Persona Institute – Performance optimization notes

## What changed

- Continuous decorative motion is gated to fine-pointer desktop devices and respects `prefers-reduced-motion`.
- Desktop-only carousel and reel loops stop when their section leaves the viewport, the browser tab is hidden, or the user is interacting with the carousel. Touch devices retain native swipe/scroll behaviour without duplicate loop cards.
- Gallery photo cross-fades are limited to a small set of layers and are not auto-cycled on touch devices, reducing image decoding and paint work.
- Scroll reveal scanning is bounded to a small number of candidates and uses one-shot `IntersectionObserver` reveals instead of continuous DOM polling.
- The home hero video iframe is loaded only after the visitor chooses to play it; the poster remains the initial visual.
- The Book Store and Offer Banner countdowns are isolated so their one-second updates do not re-render their full page/section trees.
- About page statistic counters start only when visible and update their text without triggering a React render on every animation frame.
- Mobile reveal thresholds and decorative blur/backdrop effects are reduced to improve reliability on smaller and lower-powered devices.
- Removed the unused GSAP dependency after its imports and ScrollTrigger usage were removed from the project.

## Validation

- Parsed all 110 TypeScript/TSX/JavaScript source files with the installed TypeScript transpiler: no syntax diagnostics.
- Validated `package.json` JSON and checked the edited CSS files for balanced braces.
- Verified no remaining GSAP/ScrollTrigger imports or calls in `app`, `components`, or `lib`.
- A full Next.js production build and real-device performance benchmark were not run because dependencies (`node_modules`) are not installed in this working copy. Please run `npm install` and `npm run build` in the deployment environment before publishing.

## Expected behaviour

Desktop keeps the richer looping/parallax effects where they add value. Touch devices use lighter one-shot reveals and manual swipe/scroll interactions instead of heavy autoplay loops. This reduces unnecessary work; actual frame rate still depends on the phone, browser, network, and the size of CMS-provided media.
