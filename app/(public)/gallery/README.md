# Persona Institute Gallery — single page

Marquee section is UNCHANGED (same markup, CSS, images, animation).

## Files
- `GalleryPageClient.tsx` -> `app/(public)/gallery/GalleryPageClient.tsx`
- `page.tsx` -> `app/(public)/gallery/page.tsx` (thin server wrapper with metadata)

No new dependencies (framer-motion, lucide-react, next, react already in the project).

## Sections (top to bottom)
1. Hero: "Persona Memories", 6-face 3D glass cube (drag to rotate with momentum, slow auto-rotate, pause/play button), mouse-parallax floating cards, glass note card
2. Marquee (untouched)
3. Featured Memories: 3D coverflow carousel (arrows, dots, swipe/drag, click a side card, auto-advance, pauses on hover) over a blurred cinematic backdrop
4. "Moments that Define Persona" header + stats (count-up)
5. Category filter (sliding pill) — sits directly above the photos it filters
6. 7-photo mosaic (filter dims non-matching photos so the layout never breaks), click opens lightbox
7. "Relive. Revisit. Reconnect." CTA banner
8. Lightbox (arrows, <- -> keys, Esc)

## Edit these
- `gallery` array + `featuredItem`: photos, titles, dates, `tags` (which filter tabs a photo belongs to). Photos are still placeholders.
- `blurbs`: the short caption under each title in the Featured Memories carousel.
- `spotlight`: which photos appear in the carousel and in what order.
- `stats`: the 3 numbers.

## Notes
- Every non-marquee image uses the `Img` helper: if a URL ever fails it falls back to a known-good photo instead of showing broken-image text.
- Animations are intentionally light: reveals are fade + rise, the cube/carousel pause when off-screen, no looping blur/gradient animations.
- Respects prefers-reduced-motion.
