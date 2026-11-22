'use client';

import { LayoutGroup, m } from 'framer-motion';
import { CalendarDays, GraduationCap, Layers, Mic, Presentation, Trophy, Users, Video } from 'lucide-react';
import { GALLERY_CATEGORIES, type GalleryContent, type GalleryItem } from '@/lib/gallery';

export type Filter = 'All' | (typeof GALLERY_CATEGORIES)[number];
const ICONS = { All: Layers, Classes: GraduationCap, Events: CalendarDays, Seminars: Mic, Workshops: Presentation, Achievements: Trophy, Meetups: Users, Videos: Video } as const;

export default function ExploreChips({ content, items, value, onChange }: { content: GalleryContent; items: GalleryItem[]; value: Filter; onChange: (f: Filter) => void }) {
  const counts = (c: Filter) => (c === 'All' ? items.length : items.filter((i) => i.category === c).length);
  const all: Filter[] = ['All', ...GALLERY_CATEGORIES];
  return (
    <div>
      <div className="gal-sidelines">
        <i aria-hidden="true" />
        <h2 className="gal-h2 text-center">{content.exploreTitle} <span className="gal-accent">{content.exploreAccent}</span></h2>
        <i aria-hidden="true" />
      </div>
      <LayoutGroup id="gal-chips">
        <div className="gal-chips mt-6" role="group" aria-label="Filter photos by category">
          {all.map((c) => {
            const Icon = ICONS[c];
            const on = value === c;
            const empty = counts(c) === 0;
            return (
              <button key={c} type="button" className="gal-chip" aria-pressed={on} data-empty={empty} disabled={empty && !on} onClick={() => onChange(c)}>
                {on && <m.span layoutId="galChipBg" className="gal-chip-bg" transition={{ type: 'spring', stiffness: 380, damping: 30 }} />}
                <Icon size={24} strokeWidth={1.8} />
                <span>{c === 'All' ? <>All<br />Memories</> : c}</span>
              </button>
            );
          })}
        </div>
      </LayoutGroup>
    </div>
  );
}
