# Copy these files over your project (same paths). Includes last turn's navbar/About changes.

Then: `npm install` is NOT needed. Run `npm run seed:sanity` once (needs SANITY_API_WRITE_TOKEN in .env.local).

## This turn
- app/home3d.css                    all 6 stat icons red (blue override removed); hero shows 5 avatars
- app/(public)/HomePageClient.tsx   avatars use your student photos (a1-a5, 128px); Book Store card uses the Book Store hero image
- public/images/avatars/a1..a7.webp your 7 student photos, face-cropped, 128x128 WebP, 2.7-4.5 KB each
- components/home/LearningModes.tsx + app/learning-modes.css
                                    Online/Offline photos are ~40% wider, fill the card height, both cards equal height, buttons aligned
- sanity/lib/imageValidation.ts     NEW size / width / format guard-rails for Studio images
- sanity/schemas/*.ts (10 files)    every image field now uses the guard-rails + only jpg/png/webp/avif accepted
- lib/sanity/client.ts, server.ts   site-card images are served as resized WebP/AVIF from Sanity's CDN (not the full original)
- scripts/seed-sanity.ts + package.json (npm run seed:sanity)
                                    one-time import of current gallery photos + faculty into Sanity (safe to re-run)
- SANITY_SETUP.md                   new "Images, videos and storage" section

## Last turn (already given)
- components/PublicHeader.tsx, app/(public)/layout.tsx, components/about/AboutFaculties.tsx, app/(public)/about/*

## Not in the repo (cannot be deleted from code)
The old blue/red/yellow books image on the home Book Store card lives in Sanity (Site Card "home-book-store" > Main photo).
The code no longer reads it. Remove it in Studio (clear the field, then delete the asset from Media) to free storage.
