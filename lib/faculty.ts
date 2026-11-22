/**
 * Faculties page content model + built-in defaults.
 * Everything here is overridden by Sanity (Studio > Faculty) when documents exist,
 * so the page still renders correctly before anything is published.
 */
export type FacultyMember = {
  id: string;
  slug: string;
  name: string;
  role: string;
  bio: string;
  tags: string[];
  /** Optional: rows are hidden when empty. */
  years?: string;
  learners?: string;
  /** Portrait URL. Missing = a clean silhouette placeholder is drawn. */
  image?: string;
  imagePosition?: string;
  crown?: boolean;
  openByDefault?: boolean;
  profileHref: string;
};

export type FacultyStat = { value: number; suffix: string; label: string };

export type FacultyPageContent = {
  heroBadge: string;
  titleLine1: string;
  titleLine2: string;
  titleAccent: string;
  description: string;
  chips: string[];
  primaryCtaLabel: string;
  watchIntroLabel: string;
  introVideoUrl: string;
  founderName: string;
  founderRole: string;
  stats: FacultyStat[];
  sectionKicker: string;
  sectionTitle: string;
  sectionTitleAccent: string;
  sectionSubtitle: string;
  bannerTitle: string;
  bannerTitleAccent: string;
  bannerDescription: string;
  bannerButtonLabel: string;
  bannerChecklistTitle: string;
  bannerChecklist: string[];
  bannerImage?: string;
  ctaTitle: string;
  ctaDescription: string;
  ctaButtonLabel: string;
  ctaButtonUrl: string;
};

export const DEFAULT_CONTENT: FacultyPageContent = {
  heroBadge: 'Our Faculties',
  titleLine1: 'Meet the Educators',
  titleLine2: 'Behind Your',
  titleAccent: 'English Success',
  description: 'A team of experienced educators, led by Ajay Singh Rajput (Ajay Sir), dedicated to making English learning simple, practical and result-oriented.',
  chips: ['Expert Mentors', 'Subject Specialists', 'Student Focused', 'Result Driven'],
  primaryCtaLabel: 'Meet Our Team',
  watchIntroLabel: 'Watch Intro',
  introVideoUrl: 'https://www.youtube.com/watch?v=d3UyoUsg-08',
  founderName: 'Ajay Sir',
  founderRole: '(Founder)',
  stats: [
    { value: 50000, suffix: '+', label: 'Happy Learners' },
    { value: 50, suffix: '+', label: 'Live Batches' },
    { value: 100, suffix: '+', label: 'Recorded Lessons' },
    { value: 8, suffix: '+', label: 'Years of Teaching' },
  ],
  sectionKicker: 'OUR FACULTIES',
  sectionTitle: 'Meet Our',
  sectionTitleAccent: 'Expert Faculties',
  sectionSubtitle: 'Dedicated educators, subject specialists and mentors who guide you at every step of your English learning journey.',
  bannerTitle: 'See Our Faculties',
  bannerTitleAccent: 'in Action',
  bannerDescription: 'Watch real classroom sessions, teaching style and how our mentors make English easy for everyone.',
  bannerButtonLabel: 'Watch Demo Class',
  bannerChecklistTitle: 'English',
  bannerChecklist: ['Speaking', 'Grammar', 'Vocabulary', 'Practice'],
  ctaTitle: 'Learn with\nOur Expert Team',
  ctaDescription: 'Join Persona Institute and get guided by experienced mentors.',
  ctaButtonLabel: 'Explore All Courses',
  ctaButtonUrl: '/courses',
};

/**
 * Built-in faculty list. Teachers without a photo show a clean placeholder
 * until a photo is uploaded in Studio > Faculty. Anything published in Sanity replaces this list.
 */
const member = (id: string, name: string, role: string, extra: Partial<FacultyMember> = {}): FacultyMember => ({
  id, slug: id, name, role, bio: '', tags: [], profileHref: '/about', ...extra,
});

export const DEFAULT_FACULTIES: FacultyMember[] = [
  member('ajay-sir', 'Ajay Singh Rajput (Ajay Sir)', 'MA English + B.Ed.', {
    bio: 'Founder of Persona Institute, making English learning simple, practical and result-oriented.',
    tags: ['Spoken English', 'Grammar'], years: '8+ Years Experience', learners: '50,000+ Learners',
    image: '/images/faculty/ajay-sir-card.webp', imagePosition: 'center 20%', crown: true, openByDefault: true,
  }),
  member('khushi-maam', "Khushi Ma'am", 'MA English + B.Ed.'),
  member('shyam-sir', 'Shyam Patidar Sir', 'MA English + B.Ed.', { image: '/images/faculty/shyam-patidar.webp', imagePosition: 'center 20%' }),
  member('bhushan-sir', 'Bhushan Patil Sir', 'MA English + B.Ed.', { image: '/images/faculty/bhushan-patil.webp', imagePosition: 'center 20%' }),
  member('pandey-maam', "Neeta Pandey Ma'am", 'B.A. (Honours)', { image: '/images/faculty/neeta-pandey.webp', imagePosition: 'center 20%' }),
  member('paliwal-maam', "Trupti Paliwal Ma'am", '', { image: '/images/faculty/trupti-paliwal.webp', imagePosition: 'center 18%' }),
  member('ambika-maam', "Ambika Soni Ma'am", 'B.Com (Private)', { image: '/images/faculty/ambika-soni.webp', imagePosition: 'center 20%' }),
  member('diksha-maam', "Diksha Ma'am", 'B.A.'),
];

/** Accepts a full YouTube link (watch / youtu.be / embed / shorts) or a bare 11-character id. */
export function youtubeIdFrom(value?: string, fallback = 'd3UyoUsg-08'): string {
  if (!value) return fallback;
  const v = value.trim();
  if (/^[\w-]{11}$/.test(v)) return v;
  try {
    const u = new URL(v);
    if (u.hostname.includes('youtu.be')) return u.pathname.split('/').filter(Boolean)[0] || fallback;
    const q = u.searchParams.get('v');
    if (q) return q;
    const parts = u.pathname.split('/').filter(Boolean);
    if (['embed', 'shorts', 'live'].includes(parts[0]) && parts[1]) return parts[1];
  } catch { /* not a URL */ }
  return fallback;
}
