/**
 * Gallery page content model + built-in defaults.
 * Anything published in Sanity (Studio > Gallery) overrides these, so the page also works before Studio is filled.
 */
export const GALLERY_CATEGORIES = ['Classes', 'Events', 'Seminars', 'Workshops', 'Achievements', 'Meetups', 'Videos'] as const;
export type GalleryCategory = (typeof GALLERY_CATEGORIES)[number];

export type GalleryItem = {
  id: string;
  title: string;
  category: GalleryCategory;
  image: string;
  caption?: string;
  /** Already formatted, e.g. "12 Nov 2025". Hidden when empty. */
  date?: string;
  /** YouTube link: the item opens as a video in the lightbox. */
  videoUrl?: string;
  featured?: boolean;
  /** Start playing the video as soon as the lightbox opens. */
  autoplay?: boolean;
  /** CSS object-position so faces are never cropped, e.g. "50% 20%". Comes from the Sanity hotspot. */
  pos?: string;
};

export type GalleryContent = {
  kicker: string;
  titleLine1: string;
  titleAccent: string;
  description: string;
  primaryButton: string;
  secondaryButton: string;
  reelVideoUrl: string;
  reelLabels: string[];
  exploreTitle: string;
  exploreAccent: string;
  snapshotsTitle: string;
  snapshotsAccent: string;
  snapshotsText: string;
  endTitle: string;
  endAccent: string;
  endText: string;
  endButtonLabel: string;
  endButtonUrl: string;
};

export const DEFAULT_GALLERY_CONTENT: GalleryContent = {
  kicker: 'PERSONA GALLERY',
  titleLine1: 'Persona',
  titleAccent: 'Memories',
  description: 'Every classroom, every event, every achievement is a step in our shared journey.',
  primaryButton: 'Watch Gallery Reel',
  secondaryButton: 'Explore Photos',
  reelVideoUrl: 'https://www.youtube.com/watch?v=d3UyoUsg-08',
  reelLabels: ['PERSONA INSTITUTE', 'OUR JOURNEY', 'CLASSES', 'EVENTS', 'WORKSHOPS', 'ACHIEVEMENTS', 'STUDENT MEETUPS'],
  exploreTitle: 'Explore',
  exploreAccent: 'Our Moments',
  snapshotsTitle: 'Gallery',
  snapshotsAccent: 'Snapshots',
  snapshotsText: 'Relive the best moments from classes, events and student achievements.',
  endTitle: 'More Memories',
  endAccent: 'Await...',
  endText: 'Stay connected for upcoming events, workshops and special sessions.',
  endButtonLabel: 'View Upcoming Events',
  endButtonUrl: '/contact',
};

const img = (n: string) => `/images/gallery/${n}.webp`;

/**
 * Built-in photos: only real photographs (no AI-generated images).
 * Replace / add photos any time in Studio > Gallery > Gallery Photos. Once at least one photo is
 * published there, Sanity photos are used everywhere (cube, marquee, snapshots, All Memories).
 */
export const DEFAULT_GALLERY_ITEMS: GalleryItem[] = [
  { id: 'g-outdoor', title: 'Persona Team Outside the Institute', category: 'Meetups', image: img('group-outdoor-staff'), pos: '50% 40%', featured: true, caption: 'Faculty, staff and students together in front of the institute.' },
  { id: 'g-stage', title: 'Certificate Ceremony on Stage', category: 'Achievements', image: img('group-stage-certificates'), pos: '50% 38%', featured: true, caption: 'Students receiving their certificates with the Persona team.' },
  { id: 'g-rooftop', title: 'Rooftop Group Photo', category: 'Events', image: img('group-rooftop-flag'), pos: '50% 45%', featured: true, caption: 'A group moment on the institute rooftop.' },
  { id: 'g-ajay-office', title: 'Ajay Sir at the Institute', category: 'Classes', image: img('ajay-office-thumbs'), pos: '50% 30%', caption: 'Ajay Singh Rajput (Ajay Sir) in the institute office.' },
  { id: 'g-students', title: 'Students Outside Persona', category: 'Classes', image: img('persona-students-outside'), pos: '50% 78%', featured: true, caption: 'Students gathered outside Persona Institute.' },
  { id: 'g-ajay-gesture', title: 'Ajay Sir Explaining a Concept', category: 'Workshops', image: img('ajay-office-gesture'), pos: '50% 18%', caption: 'Concepts explained simply, step by step.' },
  { id: 'g-ajay-navy', title: 'Ajay Sir', category: 'Workshops', image: img('ajay-suit-navy-thumbs'), pos: '50% 18%', caption: 'Ajay Sir, founder of Persona Institute.' },
  { id: 'g-ajay-beige', title: 'Ajay Sir with Students\' Success Board', category: 'Achievements', image: img('ajay-suit-beige-thumbs'), pos: '50% 22%', caption: 'A proud moment at the institute.' },
  { id: 'g-ajay-blue', title: 'Ajay Sir Thumbs Up', category: 'Classes', image: img('ajay-sir-thumbs-blue'), pos: '50% 30%', caption: 'Learn English with confidence.' },
  { id: 'g-founders', title: 'Ajay Sir & Khushi Ma\'am', category: 'Meetups', image: img('ajay-khushi-couple'), pos: '50% 10%', caption: 'The founders of Persona Institute.' },
];

export function youtubeId(value?: string): string | null {
  if (!value) return null;
  const v = value.trim();
  if (/^[\w-]{11}$/.test(v)) return v;
  try {
    const u = new URL(v);
    if (u.hostname.includes('youtu.be')) return u.pathname.split('/').filter(Boolean)[0] || null;
    const q = u.searchParams.get('v');
    if (q) return q;
    const parts = u.pathname.split('/').filter(Boolean);
    if (['embed', 'shorts', 'live'].includes(parts[0]) && parts[1]) return parts[1];
  } catch { /* not a URL */ }
  return null;
}
