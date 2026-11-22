import 'server-only';
import { unstable_cache } from 'next/cache';
import { defineQuery } from 'next-sanity';
import { client, sanityConfigured, cleanSanityString, urlFor, optimizeSanityUrl } from './client';
import { DEFAULT_GALLERY_CONTENT, DEFAULT_GALLERY_ITEMS, GALLERY_CATEGORIES, type GalleryCategory, type GalleryContent, type GalleryItem } from '@/lib/gallery';
import { DEFAULT_LEARNING_MODES, type LearningModesContent } from '@/lib/learning-modes';
import { DEFAULT_CONTENT, DEFAULT_FACULTIES, type FacultyMember, type FacultyPageContent } from '@/lib/faculty';
import { sanityFetch } from './live';
import type {
  SanityOffer,
  SanityReel,
  SanityYoutubeVideo,
  SiteSettings,
  SanityBook,
  SanityBookCategory,
  SanityBookOffer,
  SanityBookStoreSettings,
  SanitySiteCard,
} from './client';

async function fetchSanity<T>(query: string, params: Record<string, unknown> = {}): Promise<T> {
  if (process.env.SANITY_API_READ_TOKEN) {
    const result = await sanityFetch({ query: defineQuery(query), params });
    return result.data as T;
  }
  return client.fetch<T>(query, params);
}

// ---------- Queries ----------
const offerFields = `
  _id, active, badge, title, subtitle, priceText, ctaLabel, ctaLink,
  handwrittenNote, image, showCountdown, countdownEnd, backgroundStyle, order
`;

const reelFields = `
  _id, title, thumbnail, videoUrl, instagramUrl, category, duration, active, order
`;

export async function getActiveOffer(): Promise<SanityOffer | null> {
  if (!sanityConfigured) return null;
  try {
    const offers = await fetchSanity<SanityOffer[]>(
      `*[_type == "offer" && active == true] | order(order asc)[0...1]{ ${offerFields} }`
    );
    return offers?.[0] ?? null;
  } catch (e) {
    console.warn('[sanity] getActiveOffer failed', e);
    return null;
  }
}

export async function getReels(): Promise<SanityReel[]> {
  if (!sanityConfigured) return [];
  try {
    // Newest published Instagram reel documents appear first; order remains a fallback.
    return await fetchSanity<SanityReel[]>(
      `*[_type == "reel" && active == true] | order(_updatedAt desc, order asc){ ${reelFields}, _updatedAt }`
    );
  } catch (e) {
    console.warn('[sanity] getReels failed', e);
    return [];
  }
}

export async function getSiteSettings(): Promise<SiteSettings | null> {
  if (!sanityConfigured) return null;
  try {
    return await fetchSanity<SiteSettings>(
      `*[_type == "siteSettings"][0]{
        heroEyebrow, heroTitleLine1, heroTitlePrefix, heroTypedWords,
        heroSubtitle, heroVideoUrl, heroImage, heroSecondaryImage, learnersCount, learnersText,
        instagramUrl, youtubeChannelUrl,
        reelsSectionTitle, reelsSectionKicker, reelsSectionSubtitle,
        youtubeSectionTitle, youtubeSectionKicker, youtubeSectionSubtitle,
        statLearners, statYears, statBatches, statSatisfaction,
        aboutTitle, aboutBody, aboutImage,
        contactEmail, contactPhone, contactPhoneSecondary, contactAddress, contactWhatsapp
      }`
    );
  } catch (e) {
    console.warn('[sanity] getSiteSettings failed', e);
    return null;
  }
}


const youtubeFields = `
  _id, title, youtubeUrl, thumbnail, duration, category, active, order
`;

const PERSONA_YOUTUBE_CHANNEL_ID = 'UCvuIFLYgXozUGG1MI4G96eQ';
const YOUTUBE_CHANNELS = [
  { id: PERSONA_YOUTUBE_CHANNEL_ID, label: 'Persona Institute' },
  { handle: 'englishwithkhushi', label: 'English with Khushi' },
] as const;

function xmlText(entry: string, tag: string): string {
  const match = entry.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, 'i'));
  return (match?.[1] || '').replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').trim();
}

const resolveYoutubeChannelIdCached = unstable_cache(
  async (handle: string): Promise<string | null> => {
    try {
      // YouTube's channel HTML can exceed Vercel's 2 MB Data Cache item limit.
      // Fetch it without the Next fetch cache, then cache only the tiny parsed channel ID.
      const response = await fetch(`https://www.youtube.com/@${handle}`, {
        headers: { 'User-Agent': 'Mozilla/5.0 (compatible; PersonaWebsite/1.0)' },
        cache: 'no-store',
      });
      if (!response.ok) return null;
      const html = await response.text();
      const match = html.match(/(?:\"channelId\"|\"externalId\"|itemprop=\"channelId\" content=\")(?::\s*\"|\")?(UC[\w-]{20,})/i);
      return match?.[1] || html.match(/UC[\w-]{20,}/)?.[0] || null;
    } catch {
      return null;
    }
  },
  ['youtube-channel-id-by-handle'],
  { revalidate: 86400, tags: ['youtube-channel-id'] },
);

async function resolveYoutubeChannelId(handle: string): Promise<string | null> {
  return resolveYoutubeChannelIdCached(handle);
}

async function getLatestYoutubeFeed(): Promise<SanityYoutubeVideo[]> {
  const resolved = await Promise.all(YOUTUBE_CHANNELS.map(async (channel) => ({
    label: channel.label,
    id: 'id' in channel ? channel.id : await resolveYoutubeChannelId(channel.handle),
  })));
  const feeds = await Promise.all(resolved.filter((channel) => channel.id).map(async (channel) => {
    try {
      const response = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${channel.id}`, {
        headers: { 'User-Agent': 'Mozilla/5.0 (compatible; PersonaWebsite/1.0)' },
        next: { revalidate: 1800 },
      });
      if (!response.ok) {
        console.warn(`[youtube] RSS request failed for ${channel.label}: HTTP ${response.status}`);
        return [] as Array<SanityYoutubeVideo & { publishedAt?: string }>;
      }
      const xml = await response.text();
      const entries = Array.from(xml.matchAll(/<entry\b[^>]*>([\s\S]*?)<\/entry>/gi));
      if (!entries.length) console.warn(`[youtube] RSS returned no entries for ${channel.label}`);
      return entries.map((match, index) => {
        const entry = match[1];
        const id = xmlText(entry, 'yt:videoId');
        if (!id) return null;
        return {
          _id: `youtube-${id}`,
          title: xmlText(entry, 'title') || 'Latest lesson',
          youtubeUrl: `https://www.youtube.com/watch?v=${id}`,
          category: channel.label,
          active: true,
          order: index,
          publishedAt: xmlText(entry, 'published') || xmlText(entry, 'updated'),
        };
      }).filter(Boolean) as Array<SanityYoutubeVideo & { publishedAt?: string }>;
    } catch (error) {
      console.warn(`[youtube] RSS fetch failed for ${channel.label}:`, error);
      return [] as Array<SanityYoutubeVideo & { publishedAt?: string }>;
    }
  }));
  return feeds.flat().sort((a, b) => (b.publishedAt || '').localeCompare(a.publishedAt || '')).slice(0, 12);
}

export async function getYoutubeVideos(): Promise<SanityYoutubeVideo[]> {
  // Keep both sources visible: public channel uploads plus manually curated Sanity videos.
  // Previously, even one RSS result suppressed every curated Sanity video.
  const [latest, curated] = await Promise.all([
    getLatestYoutubeFeed(),
    sanityConfigured
      ? fetchSanity<SanityYoutubeVideo[]>(
          `*[_type == "youtubeVideo" && active != false] | order(order asc) { ${youtubeFields} }`
        ).catch(() => [] as SanityYoutubeVideo[])
      : Promise.resolve([] as SanityYoutubeVideo[]),
  ]);

  const videoKey = (video: SanityYoutubeVideo) => {
    const url = cleanSanityString(video.youtubeUrl);
    const id = url.match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?.*?v=|embed\/|shorts\/|live\/))([\w-]{11})/i)?.[1];
    return id || video._id;
  };
  const byId = new Map<string, SanityYoutubeVideo>();
  // Latest uploads first; curated records fill gaps and preserve manually selected lessons.
  for (const video of [...curated.slice(0, 4), ...latest, ...curated.slice(4)]) {
    if (video.active === false) continue;
    const key = videoKey(video);
    if (key && !byId.has(key)) byId.set(key, video);
  }
  return [...byId.values()].slice(0, 12);
}

// ---------- Book Store ----------
const bookFields = `
  _id, title, slug, cover, badge, price, oldPrice, rating, reviewCount,
  shortDescription, description, isCombo, comboLabel, featured, heroFeatured,
  buyUrl, active, order,
  category->{ _id, title, slug },
  comboBooks[]->{ _id, title, cover }
`;

const bookCategoryFields = `_id, title, slug, subtitle, icon, order, active`;

const bookOfferFields = `
  _id, active, badge, title, subtitle, highlights, ctaLabel, ctaLink,
  secondaryCtaLabel, secondaryCtaLink, image, price, oldPrice, savingsText,
  priceNote, comboLabel, showCountdown, countdownEnd, order,
  includedBooks[]->{ _id, title, cover }
`;

const bookStoreSettingsFields = `
  heroEyebrow, heroTitleLine1, heroTitleAccent, heroSubtitle,
  exploreCtaLabel, comboCtaLabel, features, stats,
  whyEyebrow, whyTitle, whyItems, testimonials,
  categoriesEyebrow, categoriesTitle, featuredEyebrow, featuredTitle
`;

export async function getBooks(): Promise<SanityBook[]> {
  if (!sanityConfigured) return [];
  try {
    return await fetchSanity<SanityBook[]>(
      `*[_type == "book" && active != false] | order(order asc) { ${bookFields} }`
    );
  } catch (e) {
    console.warn('[sanity] getBooks failed', e);
    return [];
  }
}

export async function getBookCategories(): Promise<SanityBookCategory[]> {
  if (!sanityConfigured) return [];
  try {
    return await fetchSanity<SanityBookCategory[]>(
      `*[_type == "bookCategory" && active != false] | order(order asc) { ${bookCategoryFields} }`
    );
  } catch (e) {
    console.warn('[sanity] getBookCategories failed', e);
    return [];
  }
}

export async function getBookOffer(): Promise<SanityBookOffer | null> {
  if (!sanityConfigured) return null;
  try {
    const rows = await fetchSanity<SanityBookOffer[]>(
      `*[_type == "bookOffer" && active == true] | order(order asc)[0...1]{ ${bookOfferFields} }`
    );
    return rows?.[0] ?? null;
  } catch (e) {
    console.warn('[sanity] getBookOffer failed', e);
    return null;
  }
}

export async function getBookStoreSettings(): Promise<SanityBookStoreSettings | null> {
  if (!sanityConfigured) return null;
  try {
    const rows = await fetchSanity<SanityBookStoreSettings[]>(
      `*[_type == "bookStoreSettings"][0...1]{ ${bookStoreSettingsFields} }`
    );
    return rows?.[0] ?? null;
  } catch (e) {
    console.warn('[sanity] getBookStoreSettings failed', e);
    return null;
  }
}


export async function getSiteCards(page: string): Promise<SanitySiteCard[]> {
  if (!sanityConfigured) return [];
  try {
    const rows = await fetchSanity<SanitySiteCard[]>(
      `*[_type == "siteCard" && page == $page && active != false] | order(order asc) {
        _id, key, page, section, externalId, order, active,
        eyebrow, title, subtitle, location, description, features,
        image, "imageUrl": image.asset->url, imageAlt,
        secondaryImage, "secondaryImageUrl": secondaryImage.asset->url, imageFit, imagePosition,
        badge, priceText, oldPriceText, discountText, rating, reviewCount,
        buttonLabel, buttonUrl, secondaryButtonLabel, secondaryButtonUrl, accent
      }`,
      { page }
    );
    // Serve resized WebP/AVIF from Sanity's CDN instead of the full-size original upload.
    return (rows ?? []).map((card) => ({
      ...card,
      imageUrl: optimizeSanityUrl(card.imageUrl, 1400),
      secondaryImageUrl: optimizeSanityUrl(card.secondaryImageUrl, 900),
    }));
  } catch (e) {
    console.warn('[sanity] getSiteCards failed', e);
    return [];
  }
}


// ---------- Faculties page ----------
type SanityImage = { asset?: { _ref: string }; hotspot?: unknown } | null | undefined;

const imageUrl = (img: SanityImage, width: number): string | undefined =>
  img?.asset ? urlFor(img as never).width(width).fit('max').auto('format').quality(80).url() : undefined;

const str = (v: unknown): string | undefined => (typeof v === 'string' && v.trim() ? v : undefined);
const list = (v: unknown): string[] | undefined => {
  const out = Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string' && x.trim().length > 0) : [];
  return out.length ? out : undefined;
};

export async function getFacultyPageData(): Promise<{ content: FacultyPageContent; members: FacultyMember[] }> {
  const fallback = { content: DEFAULT_CONTENT, members: DEFAULT_FACULTIES };
  if (!sanityConfigured) return fallback;
  try {
    const [s, rows] = await Promise.all([
      fetchSanity<Record<string, any> | null>(`*[_type == "facultyPageSettings"][0]{
        heroBadge, titleLine1, titleLine2, titleAccent, description, chips, primaryCtaLabel, watchIntroLabel, introVideoUrl,
        founderName, founderRole, stats[]{ value, suffix, label },
        sectionKicker, sectionTitle, sectionTitleAccent, sectionSubtitle,
        bannerTitle, bannerTitleAccent, bannerDescription, bannerButtonLabel, bannerChecklistTitle, bannerChecklist, bannerImage,
        ctaTitle, ctaDescription, ctaButtonLabel, ctaButtonUrl
      }`),
      fetchSanity<Record<string, any>[]>(`*[_type == "facultyMember" && active != false] | order(order asc, _createdAt asc){
        _id, name, "slug": slug.current, role, bio, tags, yearsText, learnersText, photo, imagePosition, isFounder, openByDefault, profileUrl
      }`),
    ]);

    const d = DEFAULT_CONTENT;
    const stats = Array.isArray(s?.stats)
      ? s!.stats.filter((x: any) => typeof x?.value === 'number' && x?.label).map((x: any) => ({ value: x.value as number, suffix: (x.suffix as string) ?? '', label: x.label as string }))
      : [];

    const content: FacultyPageContent = {
      heroBadge: str(s?.heroBadge) ?? d.heroBadge,
      titleLine1: str(s?.titleLine1) ?? d.titleLine1,
      titleLine2: str(s?.titleLine2) ?? d.titleLine2,
      titleAccent: str(s?.titleAccent) ?? d.titleAccent,
      description: str(s?.description) ?? d.description,
      chips: list(s?.chips) ?? d.chips,
      primaryCtaLabel: str(s?.primaryCtaLabel) ?? d.primaryCtaLabel,
      watchIntroLabel: str(s?.watchIntroLabel) ?? d.watchIntroLabel,
      introVideoUrl: cleanSanityString(s?.introVideoUrl) || d.introVideoUrl,
      founderName: str(s?.founderName) ?? d.founderName,
      founderRole: str(s?.founderRole) ?? d.founderRole,
      stats: stats.length ? stats : d.stats,
      sectionKicker: str(s?.sectionKicker) ?? d.sectionKicker,
      sectionTitle: str(s?.sectionTitle) ?? d.sectionTitle,
      sectionTitleAccent: str(s?.sectionTitleAccent) ?? d.sectionTitleAccent,
      sectionSubtitle: str(s?.sectionSubtitle) ?? d.sectionSubtitle,
      bannerTitle: str(s?.bannerTitle) ?? d.bannerTitle,
      bannerTitleAccent: str(s?.bannerTitleAccent) ?? d.bannerTitleAccent,
      bannerDescription: str(s?.bannerDescription) ?? d.bannerDescription,
      bannerButtonLabel: str(s?.bannerButtonLabel) ?? d.bannerButtonLabel,
      bannerChecklistTitle: str(s?.bannerChecklistTitle) ?? d.bannerChecklistTitle,
      bannerChecklist: list(s?.bannerChecklist) ?? d.bannerChecklist,
      bannerImage: imageUrl(s?.bannerImage, 1200),
      ctaTitle: str(s?.ctaTitle) ?? d.ctaTitle,
      ctaDescription: str(s?.ctaDescription) ?? d.ctaDescription,
      ctaButtonLabel: str(s?.ctaButtonLabel) ?? d.ctaButtonLabel,
      ctaButtonUrl: cleanSanityString(s?.ctaButtonUrl) || d.ctaButtonUrl,
    };

    const members: FacultyMember[] = (rows || []).filter((r) => str(r.name)).map((r) => ({
      id: r._id,
      slug: cleanSanityString(r.slug) || r._id,
      name: r.name,
      role: r.role || '',
      bio: r.bio || '',
      tags: list(r.tags) ?? [],
      years: str(r.yearsText),
      learners: str(r.learnersText),
      image: imageUrl(r.photo, 800),
      imagePosition: cleanSanityString(r.imagePosition) || 'center 18%',
      crown: Boolean(r.isFounder),
      openByDefault: Boolean(r.openByDefault),
      profileHref: cleanSanityString(r.profileUrl) || '/about',
    }));

    return { content, members: members.length ? members : DEFAULT_FACULTIES };
  } catch (e) {
    console.warn('[sanity] getFacultyPageData failed', e);
    return fallback;
  }
}


// ---------- Gallery page ----------
const fmtDate = (iso?: string) => {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return undefined;
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
};

/** Sanity hotspot (set by the editor) -> CSS object-position, so faces are never cut off. */
const hotspotPos = (img: any): string | undefined => {
  const h = img?.hotspot;
  if (h && typeof h.x === 'number' && typeof h.y === 'number') return `${Math.round(h.x * 100)}% ${Math.round(h.y * 100)}%`;
  return undefined;
};

export async function getGalleryPageData(): Promise<{ content: GalleryContent; items: GalleryItem[] }> {
  const fallback = { content: DEFAULT_GALLERY_CONTENT, items: DEFAULT_GALLERY_ITEMS };
  if (!sanityConfigured) return fallback;
  try {
    const [s, rows] = await Promise.all([
      fetchSanity<Record<string, any> | null>(`*[_type == "galleryPageSettings"][0]{
        kicker, titleLine1, titleAccent, description, primaryButton, secondaryButton, reelVideoUrl, reelLabels,
        exploreTitle, exploreAccent, snapshotsTitle, snapshotsAccent, snapshotsText, endTitle, endAccent, endText, endButtonLabel, endButtonUrl
      }`),
      fetchSanity<Record<string, any>[]>(`*[_type == "galleryItem" && active != false && defined(image.asset)] | order(order asc, _createdAt asc){
        _id, title, category, image, caption, eventDate, videoUrl, featured
      }`),
    ]);
    const d = DEFAULT_GALLERY_CONTENT;
    const content: GalleryContent = {
      kicker: str(s?.kicker) ?? d.kicker,
      titleLine1: str(s?.titleLine1) ?? d.titleLine1,
      titleAccent: str(s?.titleAccent) ?? d.titleAccent,
      description: str(s?.description) ?? d.description,
      primaryButton: str(s?.primaryButton) ?? d.primaryButton,
      secondaryButton: str(s?.secondaryButton) ?? d.secondaryButton,
      reelVideoUrl: cleanSanityString(s?.reelVideoUrl) || d.reelVideoUrl,
      reelLabels: list(s?.reelLabels) ?? d.reelLabels,
      exploreTitle: str(s?.exploreTitle) ?? d.exploreTitle,
      exploreAccent: str(s?.exploreAccent) ?? d.exploreAccent,
      snapshotsTitle: str(s?.snapshotsTitle) ?? d.snapshotsTitle,
      snapshotsAccent: str(s?.snapshotsAccent) ?? d.snapshotsAccent,
      snapshotsText: str(s?.snapshotsText) ?? d.snapshotsText,
      endTitle: str(s?.endTitle) ?? d.endTitle,
      endAccent: str(s?.endAccent) ?? d.endAccent,
      endText: str(s?.endText) ?? d.endText,
      endButtonLabel: str(s?.endButtonLabel) ?? d.endButtonLabel,
      endButtonUrl: cleanSanityString(s?.endButtonUrl) || d.endButtonUrl,
    };
    const items: GalleryItem[] = (rows || []).flatMap((r) => {
      const image = imageUrl(r.image, 1400);
      const cat = cleanSanityString(r.category) as GalleryCategory;
      if (!image || !str(r.title)) return [];
      return [{
        id: r._id, title: r.title, category: (GALLERY_CATEGORIES as readonly string[]).includes(cat) ? cat : 'Events', image,
        caption: str(r.caption), date: fmtDate(cleanSanityString(r.eventDate)), videoUrl: cleanSanityString(r.videoUrl) || undefined, featured: Boolean(r.featured),
        pos: hotspotPos(r.image),
      }];
    });
    return { content, items: items.length ? items : DEFAULT_GALLERY_ITEMS };
  } catch (e) {
    console.warn('[sanity] getGalleryPageData failed', e);
    return fallback;
  }
}


// ---------- Home: Learning Modes ----------
export async function getLearningModesContent(): Promise<LearningModesContent> {
  const d = DEFAULT_LEARNING_MODES;
  if (!sanityConfigured) return d;
  try {
    const s = await fetchSanity<Record<string, any> | null>(`*[_type == "learningModesSettings"][0]{
      pill, titleBefore, titleAccent, intro,
      onlineTag, onlineTitle, onlineAccent, onlineDescription, onlineFeatures, onlineImage, onlineImageAlt, onlinePrimaryButton, onlineSecondaryButton,
      offlineTag, offlineTitle, offlineAccent, offlineDescription, offlineFeatures, offlineImage, offlineImageAlt, offlinePrimaryButton, offlineSecondaryButton, offlineCenterName,
      demoTag, demoTitle, demoAccent, demoText, demoSteps, demoButton
    }`);
    if (!s) return d;
    return {
      pill: str(s.pill) ?? d.pill,
      titleBefore: str(s.titleBefore) ?? d.titleBefore,
      titleAccent: str(s.titleAccent) ?? d.titleAccent,
      intro: str(s.intro) ?? d.intro,
      online: {
        tag: str(s.onlineTag) ?? d.online.tag,
        title: str(s.onlineTitle) ?? d.online.title,
        accent: str(s.onlineAccent) ?? d.online.accent,
        description: str(s.onlineDescription) ?? d.online.description,
        features: list(s.onlineFeatures) ?? d.online.features,
        image: imageUrl(s.onlineImage, 1000) ?? d.online.image,
        imageAlt: str(s.onlineImageAlt) ?? d.online.imageAlt,
        primaryButton: str(s.onlinePrimaryButton) ?? d.online.primaryButton,
        secondaryButton: str(s.onlineSecondaryButton) ?? d.online.secondaryButton,
      },
      offline: {
        tag: str(s.offlineTag) ?? d.offline.tag,
        title: str(s.offlineTitle) ?? d.offline.title,
        accent: str(s.offlineAccent) ?? d.offline.accent,
        description: str(s.offlineDescription) ?? d.offline.description,
        features: list(s.offlineFeatures) ?? d.offline.features,
        image: imageUrl(s.offlineImage, 1000) ?? d.offline.image,
        imageAlt: str(s.offlineImageAlt) ?? d.offline.imageAlt,
        primaryButton: str(s.offlinePrimaryButton) ?? d.offline.primaryButton,
        secondaryButton: str(s.offlineSecondaryButton) ?? d.offline.secondaryButton,
        centerName: str(s.offlineCenterName) ?? d.offline.centerName,
      },
      demo: {
        tag: str(s.demoTag) ?? d.demo.tag,
        title: str(s.demoTitle) ?? d.demo.title,
        accent: str(s.demoAccent) ?? d.demo.accent,
        text: str(s.demoText) ?? d.demo.text,
        steps: list(s.demoSteps) ?? d.demo.steps,
        button: str(s.demoButton) ?? d.demo.button,
      },
    };
  } catch (e) {
    console.warn('[sanity] getLearningModesContent failed', e);
    return d;
  }
}
