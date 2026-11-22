# Hero image update (Ajay Sir thumbs-up photo)

New files in `public/images/`:
- `about-hero-ajay-thumbs.webp` – panoramic hero background (old person removed, new person + soft glow). Used by **About** hero (inline style in `AboutPageClient.tsx`) and **Free Tests** hero (`.tests-hero-bg` in `app/globals.css`).
- `ajay-sir-thumbs-cutout.webp` – transparent-background cutout. Used by **Contact** hero (`ContactPageClient.tsx`).
- `gallery/ajay-sir-thumbs-blue.webp` – original photo. Used on the **Gallery memory cube** "top" face, replacing the white-shirt photo (`local.cubeThumbs` in `GalleryPageClient.tsx`).

Old files (`about-hero-background.webp`, `ajay-sir-contact-person.webp`, `hero-video-poster.webp`) are untouched; the cube bottom face and the home hero still use their original images.

## Follow-up fix
- Free Tests / About hero: an older rule (`background-size: cover !important`) zoomed and cropped the portrait. Added a higher-specificity override at the end of `app/globals.css` (desktop >=1024px: `auto 100%`, position 62%). Background switched to `about-hero-ajay-thumbs-v2.webp`, which fades to transparent at the left/right edges so no seam shows.
- Navbar links: 13px -> 14px (xl), 14px -> 15px (2xl) in `components/PublicHeader.tsx`.
