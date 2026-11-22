# Persona Institute — Sanity CMS Setup

Marketing content (offers, Instagram reels, hero copy) is managed from **Sanity**.  
Course list & prices continue to come from **Classplus** (or the local `lib/data.ts` until the Classplus API is wired).

---

## 1. Create a free Sanity project

1. Go to [https://www.sanity.io/manage](https://www.sanity.io/manage) and sign up / log in.
2. **Create project** → name it `persona-institute` (or anything).
3. Choose dataset `production`.
4. Copy the **Project ID**.

## 2. Environment variables

Create `.env.local` in the project root:

```env
NEXT_PUBLIC_SANITY_PROJECT_ID=xxxxxxxx   # paste Project ID
NEXT_PUBLIC_SANITY_DATASET=production
NEXT_PUBLIC_SANITY_API_VERSION=2024-01-01
NEXT_PUBLIC_API_BASE_URL=http://localhost:8080/api
```

## 3. Install & run

```bash
npm install
npm run dev
```

Open:

- Website: http://localhost:3000  
- Sanity Studio (embedded): http://localhost:3000/studio  

First time Studio may ask you to log in with the same Sanity account.

## 4. Content you can edit from the dashboard

| Document type        | What it controls                                      |
|----------------------|-------------------------------------------------------|
| **Special Offer Card** | Offer banner: badge, title, price, countdown, CTA, image, handwritten note |
| **Instagram Reel**   | Reels carousel: thumbnail, title, category, duration, Instagram / video link |
| **Site Settings**    | Hero eyebrow, rotating words, subtitle, learners count, section titles |

### Recommended workflow

1. Create **one** `Site Settings` document and fill hero + section labels.
2. Create 1 active **Special Offer Card** (set `Active = true`). Use a real end datetime for the countdown.
3. Create 6–12 **Instagram Reel** documents. Prefer **portrait (9:16)** thumbnails. Set `order` so the sequence feels right. Paste Instagram Reel links so cards open the real post.
4. Turn `Active` off on old offers/reels instead of deleting — you can bring them back for the next campaign.

## 5. Classplus (courses & prices)

Courses currently render from `lib/data.ts`. When Classplus API credentials are ready:

- Keep using `lib/api/courses.ts` (`getCourses`, `getCourseBySlug`).
- Replace the static import in `HomePageClient` / courses page with the API response.
- Offer cards and reels stay in Sanity — do **not** put Classplus product IDs into Sanity unless you need a marketing overlay on top of a specific course.

## 6. Image tips

- Offer image: square or landscape, ~800px wide.
- Reel thumbnails: **9:16 portrait**, at least 720×1280. Hotspot helps crop focus.
- Images are served from `cdn.sanity.io` (already allowed in `next.config.ts`).

## 7. Best practices (Sanity side)

- **Singleton for Site Settings**: In Studio structure you can pin a single “Site Settings” document so editors don’t create duplicates.
- **Preview**: Later you can add Presentation tool + draft tokens for live preview before publish.
- **Roles**: Invite content editors with Editor role only — keep Admin for developers.
- **Webhooks / on-demand revalidation**: When traffic grows, add a Sanity webhook that hits `/api/revalidate` so offer changes appear instantly instead of waiting for the 60s ISR window (`revalidate = 60` on the home page).

## 8. What stays code-only (not Sanity)

- Portal / student dashboard UI
- Auth & OTP flow
- Classplus enrollment & payments
- Framer Motion animations (Grow Carousel behaviour is coded; only the **data** for each reel is in Sanity)

---

After content is published in Studio, refresh the homepage — the offer banner and reels section update automatically.
EOF


## 9. Vercel token and Preview Mode

- For a **public** Sanity dataset, published content can be fetched without `SANITY_API_READ_TOKEN`.
- `SANITY_API_READ_TOKEN` is required only to use Sanity Presentation / Draft Mode, or to read from a **private** dataset.
- To enable Preview Mode: open Sanity Manage → your project → API → Tokens → create a **Viewer** token. Add it in Vercel → Project → Settings → Environment Variables as `SANITY_API_READ_TOKEN` for Production (and Preview if needed), then redeploy.
- Keep this token server-only. Do not prefix it with `NEXT_PUBLIC_`, and never commit the real token into Git.
- If the token is absent, the Draft Mode endpoint now returns visitors to the published site instead of throwing a 500 error. Preview mode remains unavailable until the token is configured.

## Faculties page (/faculties)

In Studio there is a separate **Faculty** tab (top of the sidebar):

- **Faculty Page Content** - one document: hero text, stats, section heading, "See Our Faculties in Action" banner, bottom call-to-action, intro video link.
- **Faculty Members** - one document per teacher (name, role, short description, tags, experience/learners lines, photo, order, show/hide).

If nothing is published yet the page shows built-in default content. Changes appear within ~2 minutes (or instantly in the Visual Website Editor).

## Offline demo requests (home page "Book Free Demo Class" form)

Submissions are saved in Studio under **Demo Requests** (change the status as you call people).
This needs a server-side token. In Sanity (manage.sanity.io > API > Tokens) create a token with **Editor** access and add it to `.env.local` / hosting env:

    SANITY_API_WRITE_TOKEN=your-token

Without the token the form still works: after submitting, the visitor gets a button that sends the same details to your WhatsApp number (Site Settings > WhatsApp).

## Gallery page (/gallery)

Separate **Gallery** tab in Studio:

- **Gallery Page Content** - hero text, the words on the moving film strip, headings, reel video link, bottom banner.
- **Gallery Photos** - one document per photo: title, category (Classes / Events / Seminars / Workshops / Achievements / Meetups / Videos), photo, short description, optional date, optional YouTube link (becomes a video), "Featured" (rotates in the big banner) and display order.

The page ships with sample photos. As soon as you publish your own, they replace the samples everywhere (hero cards, film strips, snapshots and featured banner all rotate through your photos).

## Images, videos and storage (read before uploading)

**Sanity does not compress uploads.** The original file is stored exactly as uploaded (a 6 MB phone photo stays 6 MB).
What Sanity's CDN does is serve resized WebP/AVIF *copies* on the fly (`?w=...&auto=format&q=80`). Those copies are
cached and are not counted as storage, and the website already asks for them (see `urlFor` / `optimizeSanityUrl`).
So: the website stays fast either way, but oversized originals still eat your storage quota.

To protect storage, every image field in Studio now has guard-rails (`sanity/lib/imageValidation.ts`):

| Field | Hard limit (cannot publish) | Warning |
|---|---|---|
| Gallery photo | 2 MB, min 1000px wide | over 1.2 MB / over 2400px wide |
| Faculty photo | 1 MB, min 500px wide | over 600 KB |
| Book cover | 800 KB, min 400px wide | over 500 KB |
| Site cards, hero, about images | 1.5 MB (student photo 800 KB) | over 900 KB (500 KB) |
| Reels / YouTube thumbnails, offers | 500-800 KB | over 300-500 KB |

Only JPG, PNG, WebP and AVIF are offered in the file picker. Studio validates *after* the upload, so a rejected file can
still sit in Media as an unused asset: delete it there to free the space. Before uploading, compress at https://squoosh.app
(WebP, quality 80, width about 1600px for gallery photos). That takes a 5 MB photo to roughly 150-300 KB.

**Videos: do not upload video files to Sanity.** Upload the video to YouTube (Unlisted is fine) and paste the link into
the `YouTube link` field (Gallery photo, Gallery reel, Faculty intro). YouTube hosts, compresses and streams it for free;
Sanity only stores a short text link. If a video must live on your own site later, use a video host (Mux or Cloudflare
Stream) and store its URL in Sanity, never the file itself.

**Add / hide / delete Gallery and Faculty from Studio.** Run this once to import the current photos and teachers:

    npm run seed:sanity     # needs SANITY_API_WRITE_TOKEN (Editor) in .env.local

Afterwards use Studio > Gallery > Gallery Photos and Studio > Faculty > Faculty Members. "Show on website" hides an item,
Delete removes it. Note: if you delete EVERY item of a kind, the site falls back to the built-in sample content again.
