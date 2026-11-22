import { getFacultyPageData, getSiteCards } from '@/lib/sanity/server';
import AboutPageClient from './AboutPageClient';

export const metadata = { title: 'About Persona Institute for English', description: 'Learn about Persona Institute for English, our learning approach, faculties and commitment to practical communication skills.', alternates: { canonical: '/about' } };

export const revalidate = 120;

export default async function AboutPage() {
  const [siteCards, { members }] = await Promise.all([getSiteCards('about'), getFacultyPageData()]);
  return <AboutPageClient siteCards={siteCards} faculty={members} />;
}
