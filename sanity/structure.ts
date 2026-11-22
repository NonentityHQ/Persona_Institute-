import type { StructureBuilder, StructureResolver } from 'sanity/structure';

/**
 * Studio sidebar: ONE "Pages" tab that opens with a page picker.
 * Pick a page first, then you only see that page's own sections (settings, cards, photos, etc.).
 * Everything that is not tied to a single page stays below, so nothing disappears.
 */

type PageDef = { id: string; title: string; icon: string; href: string };

export const PAGES: PageDef[] = [
  { id: 'home', title: 'Home', icon: '🏠', href: '/' },
  { id: 'courses', title: 'Courses', icon: '📚', href: '/courses' },
  { id: 'book-store', title: 'Book Store', icon: '📖', href: '/book-store' },
  { id: 'free-tests', title: 'Free Tests', icon: '📝', href: '/free-tests' },
  { id: 'success-stories', title: 'Success Stories', icon: '🏆', href: '/reviews' },
  { id: 'gallery', title: 'Gallery', icon: '🖼️', href: '/gallery' },
  { id: 'about', title: 'About Us', icon: 'ℹ️', href: '/about' },
  { id: 'faculty', title: 'Faculty', icon: '👩‍🏫', href: '/faculties' },
  { id: 'contact', title: 'Contact', icon: '☎️', href: '/contact' },
];

// Types that live inside a page folder (hidden from the bottom "All other content" list).
const HANDLED_TYPES = [
  'siteSettings', 'learningModesSettings', 'offer', 'reel', 'youtubeVideo',
  'bookStoreSettings', 'book', 'bookCategory', 'bookOffer',
  'galleryPageSettings', 'galleryItem', 'facultyPageSettings', 'facultyMember',
  'siteCard', 'demoRequest',
];

const single = (S: StructureBuilder, type: string, title: string, icon: string, documentId: string) =>
  S.listItem().title(title).id(documentId).icon(() => icon)
    .child(S.document().schemaType(type).documentId(documentId).title(title));

/** Existing singleton documents were created before fixed ids were used, so list them (always 0 or 1 item). */
const legacySingle = (S: StructureBuilder, type: string, title: string, icon: string) =>
  S.listItem().title(title).id(`${type}-single`).icon(() => icon)
    .child(S.documentTypeList(type).title(title));

const cards = (S: StructureBuilder, page: string, title = 'Cards & content on this page') =>
  S.listItem().title(title).id(`cards-${page}`).icon(() => '🧩')
    .child(
      S.documentList()
        .title(title)
        .schemaType('siteCard')
        .filter('_type == "siteCard" && page == $page')
        .params({ page })
        .initialValueTemplates([S.initialValueTemplateItem(`siteCard-${page}`)]),
    );

const list = (S: StructureBuilder, type: string, title: string, icon: string) =>
  S.documentTypeListItem(type).title(title).icon(() => icon);

function pageContents(S: StructureBuilder, id: string) {
  switch (id) {
    case 'home':
      return [
        legacySingle(S, 'siteSettings', 'Hero, stats & contact details', '🎯'),
        single(S, 'learningModesSettings', 'Learning Modes (Online / Offline)', '🎓', 'learningModesSettings'),
        list(S, 'offer', 'Offer banner', '🎁'),
        list(S, 'reel', 'Instagram reels', '🎬'),
        list(S, 'youtubeVideo', 'YouTube videos', '▶️'),
        S.divider(),
        cards(S, 'home', 'Homepage cards (What do you want, etc.)'),
      ];
    case 'courses':
      return [cards(S, 'courses', 'Course cards (override Classplus data)')];
    case 'book-store':
      return [
        legacySingle(S, 'bookStoreSettings', 'Book Store page content', '📝'),
        S.divider(),
        list(S, 'book', 'Books', '📕'),
        list(S, 'bookCategory', 'Book categories', '🗂️'),
        list(S, 'bookOffer', 'Book offers', '🎁'),
        S.divider(),
        cards(S, 'book-store'),
      ];
    case 'free-tests':
      return [cards(S, 'free-tests', 'Free test cards')];
    case 'success-stories':
      return [cards(S, 'success-stories', 'Student stories')];
    case 'gallery':
      return [
        single(S, 'galleryPageSettings', 'Gallery page content', '📝', 'galleryPageSettings'),
        S.divider(),
        list(S, 'galleryItem', 'Gallery photos & videos', '📷'),
      ];
    case 'about':
      return [
        legacySingle(S, 'siteSettings', 'About text & image (Site Settings → About)', '📝'),
        S.divider(),
        cards(S, 'about', 'About page cards (app cards etc.)'),
      ];
    case 'faculty':
      return [
        single(S, 'facultyPageSettings', 'Faculty page content', '📝', 'facultyPageSettings'),
        S.divider(),
        list(S, 'facultyMember', 'Faculty members', '🧑‍🏫'),
      ];
    case 'contact':
      return [
        legacySingle(S, 'siteSettings', 'Phone, WhatsApp, email & address (Site Settings → Contact)', '📞'),
        S.divider(),
        cards(S, 'contact', 'Contact cards & FAQs'),
        S.divider(),
        S.listItem().title('Demo requests (form submissions)').id('demoRequests').icon(() => '📅')
          .child(S.documentTypeList('demoRequest').title('Offline Demo Requests').defaultOrdering([{ field: 'submittedAt', direction: 'desc' }])),
      ];
    default:
      return [];
  }
}

export const structure: StructureResolver = (S) =>
  S.list()
    .title('Content')
    .items([
      S.listItem()
        .title('Pages — pick a page first')
        .id('pages')
        .icon(() => '📄')
        .child(
          S.list()
            .title('Select a page')
            .items(
              PAGES.map((p) =>
                S.listItem()
                  .title(p.title)
                  .id(`page-${p.id}`)
                  .icon(() => p.icon)
                  .child(S.list().title(`${p.title} page`).items(pageContents(S, p.id))),
              ),
            ),
        ),
      S.divider(),
      ...S.documentTypeListItems().filter((item) => !HANDLED_TYPES.includes(item.getId() || '')),
    ]);
