'use client';

import { useCallback, useState } from 'react';
import { Caveat, Plus_Jakarta_Sans } from 'next/font/google';
import FacultyHero from '@/components/faculty/FacultyHero';
import FacultyCarousel from '@/components/faculty/FacultyCarousel';
import ActionBanner from '@/components/faculty/ActionBanner';
import CtaStrip from '@/components/faculty/CtaStrip';
import VideoModal from '@/components/faculty/VideoModal';
import { Reveal } from '@/components/motion/Reveal';
import { youtubeIdFrom, type FacultyMember, type FacultyPageContent } from '@/lib/faculty';
import '../../faculties.css';

const jakarta = Plus_Jakarta_Sans({ subsets: ['latin'], weight: ['400', '500', '600', '700', '800'], variable: '--font-jakarta', display: 'swap' });
const caveat = Caveat({ subsets: ['latin'], weight: ['500', '600'], variable: '--font-caveat', display: 'swap' });

export default function FacultiesPageClient({ content, members }: { content: FacultyPageContent; members: FacultyMember[] }) {
  const [video, setVideo] = useState(false);
  const open = useCallback(() => setVideo(true), []);
  const close = useCallback(() => setVideo(false), []);

  return (
    <main className={`fac ${jakarta.variable} ${caveat.variable}`}>
      <FacultyHero content={content} onWatchIntro={open} />
      <FacultyCarousel content={content} members={members} />
      <div className="mx-auto max-w-[1320px] space-y-8 px-5 pb-20 pt-12 sm:px-8 lg:px-12">
        <Reveal><ActionBanner content={content} onWatch={open} /></Reveal>
        <Reveal delay={0.08}><CtaStrip content={content} /></Reveal>
      </div>
      <VideoModal open={video} onClose={close} videoId={youtubeIdFrom(content.introVideoUrl)} />
    </main>
  );
}
