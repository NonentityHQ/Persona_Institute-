import { getFacultyPageData } from '@/lib/sanity/server';
import FacultiesPageClient from './FacultiesPageClient';

export const metadata = {
  title: 'Our Faculties',
  description: 'Meet the educators behind Persona Institute, led by Ajay Singh Rajput (Ajay Sir): experienced mentors who make English learning simple, practical and result-oriented.',
  alternates: { canonical: '/faculties' },
};

export const revalidate = 120;

export default async function FacultiesPage() {
  const { content, members } = await getFacultyPageData();
  return <FacultiesPageClient content={content} members={members} />;
}
