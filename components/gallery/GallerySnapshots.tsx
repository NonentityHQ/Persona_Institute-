'use client';

import { useMemo, useState } from 'react';
import { m } from 'framer-motion';
import { Maximize2, Play } from 'lucide-react';
import { EASE_OUT } from '@/lib/motion';
import type { GalleryContent, GalleryItem } from '@/lib/gallery';
import SwapImage from './SwapImage';

const LAYOUT = [
  'col-span-2 lg:col-span-5 lg:h-[236px] aspect-[16/9] lg:aspect-auto',
  'col-span-1 lg:col-span-3 lg:h-[236px] aspect-[4/3] lg:aspect-auto',
  'col-span-1 lg:col-span-3 lg:h-[204px] aspect-[4/3] lg:aspect-auto',
  'col-span-1 lg:col-span-3 lg:h-[204px] aspect-[4/3] lg:aspect-auto',
  'col-span-1 lg:col-span-3 lg:h-[204px] aspect-[4/3] lg:aspect-auto',
  'col-span-2 sm:col-span-1 lg:col-span-3 lg:h-[204px] aspect-[16/9] sm:aspect-[4/3] lg:aspect-auto',
];
const INTERVALS = [4600, 3800, 5200, 4200, 5600, 4000];

function Tile({ k, list, onOpen, sizes }: { k: number; list: GalleryItem[]; onOpen: (item: GalleryItem) => void; sizes: string }) {
  const [idx, setIdx] = useState(0);
  const cur = list[Math.min(idx, list.length - 1)];
  const images = useMemo(() => list.map((x) => ({ src: x.image, alt: x.title })), [list]);
  return (
    <m.div
      className={`gal-tile ${LAYOUT[k]}`}
      initial={{ opacity: 0, y: 28, scale: 0.94 }} whileInView={{ opacity: 1, y: 0, scale: 1 }} viewport={{ once: true, amount: 0.05 }}
      transition={{ duration: 0.7, ease: EASE_OUT, delay: k * 0.08 }}
      role="button" tabIndex={0} aria-label={`Open ${cur.title}`}
      onClick={() => onOpen(cur)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onOpen(cur); } }}
    >
      <SwapImage images={images} interval={INTERVALS[k]} delay={k * 650} sizes={sizes} onIndex={setIdx} />
      <span className="gal-expand" aria-hidden="true">{cur.videoUrl ? <Play size={16} fill="currentColor" /> : <Maximize2 size={17} />}</span>
      <span className="gal-tile-ov">{cur.title}</span>
    </m.div>
  );
}

export default function GallerySnapshots({ content, pool, filterKey, onOpen }: { content: GalleryContent; pool: GalleryItem[]; filterKey: string; onOpen: (item: GalleryItem, list: GalleryItem[]) => void }) {
  const tiles = useMemo(() => Array.from({ length: 6 }, (_, k) => { const n = pool.length; return Array.from({ length: Math.min(4, n) }, (_, j) => pool[(k + j) % n]); }), [pool]);
  return (
    <div id="snapshots" className="scroll-mt-28">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-12 lg:gap-4">
        <div className="col-span-2 flex flex-col justify-center pb-2 lg:col-span-4 lg:pr-4">
          <h2 className="gal-h2 !text-[clamp(2rem,3.4vw,2.9rem)] !leading-[1.02]">{content.snapshotsTitle}<br /><span className="gal-accent">{content.snapshotsAccent}</span></h2>
          <svg className="mt-1 h-4 w-44" viewBox="0 0 180 14" fill="none" aria-hidden="true"><path d="M4 10 C40 2 100 2 176 6" stroke="#7c3aed" strokeWidth="3.5" strokeLinecap="round" /><path d="M20 12 C70 6 120 6 170 10" stroke="#a78bfa" strokeWidth="2.5" strokeLinecap="round" /></svg>
          <p className="mt-3 max-w-xs text-[15px] leading-relaxed text-[#3b2a7a]">{content.snapshotsText}</p>
        </div>
        {tiles.slice(0, 2).map((list, k) => <Tile key={`${filterKey}-${k}`} k={k} list={list} sizes={k === 0 ? '(min-width:1024px) 520px, 100vw' : '(min-width:1024px) 320px, 50vw'} onOpen={(it) => onOpen(it, pool)} />)}
        {tiles.slice(2).map((list, k) => <Tile key={`${filterKey}-${k + 2}`} k={k + 2} list={list} sizes="(min-width:1024px) 320px, 50vw" onOpen={(it) => onOpen(it, pool)} />)}
      </div>
    </div>
  );
}
