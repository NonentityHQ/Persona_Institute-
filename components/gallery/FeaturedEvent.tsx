'use client';

import { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, m, useReducedMotion } from 'framer-motion';
import { ArrowRight, CalendarDays, Crown } from 'lucide-react';
import { EASE_OUT } from '@/lib/motion';
import { useFinePointer } from '@/components/motion/useFinePointer';
import type { GalleryItem } from '@/lib/gallery';
import SwapImage from './SwapImage';

/** Rotates the featured items on its own (pauses on hover). Last words of the title are highlighted. */
function splitTitle(title: string): [string, string] {
  const k = title.toLowerCase().lastIndexOf(' with ');
  if (k > 0) return [title.slice(0, k + 6), title.slice(k + 6)];
  const w = title.split(' ');
  return w.length > 2 ? [w.slice(0, -2).join(' ') + ' ', w.slice(-2).join(' ')] : [title, ''];
}

export default function FeaturedEvent({ items, onOpen, onViewAll }: { items: GalleryItem[]; onOpen: (item: GalleryItem) => void; onViewAll: () => void }) {
  const finePointer = useFinePointer();
  const reducedMotion = useReducedMotion();
  const ambientMotion = finePointer && !reducedMotion;
  const featured = useMemo(() => { const f = items.filter((i) => i.featured); return f.length ? f : items.slice(0, 3); }, [items]);
  const [i, setI] = useState(0);
  const [hover, setHover] = useState(false);
  const [visible, setVisible] = useState(false);
  const [node, setNode] = useState<HTMLDivElement | null>(null);
  const cur = featured[i % featured.length];
  const side = useMemo(() => items.filter((x) => x.id !== cur.id).map((x) => ({ src: x.image, alt: x.title })), [items, cur.id]);

  useEffect(() => {
    if (!node) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.25 });
    io.observe(node);
    return () => io.disconnect();
  }, [node]);
  useEffect(() => {
    if (featured.length < 2 || !ambientMotion || hover || !visible) return;
    const t = window.setTimeout(() => setI((v) => (v + 1) % featured.length), 6500);
    return () => window.clearTimeout(t);
  }, [i, hover, visible, featured.length, ambientMotion]);

  const [a, b] = splitTitle(cur.title);

  return (
    <div ref={setNode} className="gal-feat" onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
      <div className="grid lg:grid-cols-[1.08fr_1fr_.82fr]">
        <div className="relative min-h-[240px] sm:min-h-[300px]">
          <span className="gal-feat-chip"><Crown size={16} fill="currentColor" /> Featured Event</span>
          <AnimatePresence initial={false}>
            <m.div key={cur.id} className="absolute inset-0" initial={{ opacity: 0, scale: 1.12 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 1.1, ease: EASE_OUT }}>
              <Image src={cur.image} alt={cur.title} fill sizes="(min-width:1024px) 470px, 100vw" className="object-cover" />
            </m.div>
          </AnimatePresence>
          <div className="absolute inset-0 z-[2]" style={{ background: 'linear-gradient(90deg, transparent 55%, #3b1580 100%)' }} />
          <button type="button" onClick={() => onOpen(cur)} aria-label={`Open ${cur.title}`} className="gal-ytbtn"><span className="gal-yt3d" aria-hidden="true"><span className="gal-yt-face"><svg viewBox="0 0 24 24" width="30" height="30"><path d="M9 6.8v10.4a.6.6 0 0 0 .9.5l8.6-5.2a.6.6 0 0 0 0-1L9.9 6.3a.6.6 0 0 0-.9.5Z" fill="#fff"/></svg></span></span></button>
        </div>

        <div className="relative z-10 flex flex-col justify-center px-6 py-7 sm:px-9 lg:py-9">
          <AnimatePresence mode="wait" initial={false}>
            <m.div key={cur.id} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.45, ease: EASE_OUT }}>
              {cur.date && <p className="flex items-center gap-2 text-sm font-semibold text-violet-200"><CalendarDays size={17} /> {cur.date}</p>}
              <h3 className="mt-2 text-[clamp(1.45rem,2.4vw,2.1rem)] font-extrabold leading-tight tracking-tight">{a}<span className="text-[#c4a1ff]">{b}</span></h3>
              {cur.caption && <p className="mt-3 max-w-sm text-[15px] leading-relaxed text-white/80">{cur.caption}</p>}
            </m.div>
          </AnimatePresence>
          <div className="mt-6 flex flex-wrap items-center gap-5">
            <button type="button" onClick={onViewAll} className="gal-feat-btn">View Full Gallery <ArrowRight size={18} /></button>
            {featured.length > 1 && (
              <div className="flex items-center gap-2" role="tablist" aria-label="Featured items">
                {featured.map((f, k) => <button key={f.id} type="button" role="tab" aria-selected={k === i % featured.length} aria-label={f.title} data-on={k === i % featured.length} className="gal-dot" onClick={() => setI(k)} />)}
              </div>
            )}
          </div>
        </div>

        <div className="relative hidden min-h-[300px] lg:block">
          <m.div className="absolute right-6 top-6 w-[78%] rotate-[7deg]" animate={ambientMotion ? { y: [0, -6, 0] } : undefined} transition={{ duration: 5.2, repeat: Infinity, ease: 'easeInOut' }}>
            <div className="gal-card gal-card--flow" style={{ aspectRatio: '4 / 3' }}><div className="gal-card-in"><SwapImage key={`s1-${cur.id}`} images={side} interval={4300} delay={400} sizes="220px" /></div></div>
          </m.div>
          <m.div className="absolute bottom-6 right-2 w-[78%] -rotate-[5deg]" animate={ambientMotion ? { y: [0, 6, 0] } : undefined} transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut', delay: 0.6 }}>
            <div className="gal-card gal-card--flow" style={{ aspectRatio: '4 / 3' }}><div className="gal-card-in"><SwapImage key={`s2-${cur.id}`} images={[...side].reverse()} interval={5000} delay={1800} sizes="220px" /></div></div>
          </m.div>
        </div>
      </div>
    </div>
  );
}
