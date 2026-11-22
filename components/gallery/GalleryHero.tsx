'use client';

import { useEffect, useMemo, useRef } from 'react';
import { m, useMotionValue, useReducedMotion, useSpring, useTransform, type MotionValue } from 'framer-motion';
import { Image as ImageIcon, Play } from 'lucide-react';
import { EASE_OUT } from '@/lib/motion';
import { useFinePointer } from '@/components/motion/useFinePointer';
import type { GalleryContent, GalleryItem } from '@/lib/gallery';
import SwapImage, { type SwapSrc } from './SwapImage';

const pick = (items: GalleryItem[], cats: string[]): SwapSrc[] => {
  const hit = items.filter((i) => cats.includes(i.category));
  return (hit.length ? hit : items).map((i) => ({ src: i.image, alt: i.title }));
};

function Card({ cls, rot, delay, depth, px, py, children }: { cls: string; rot: number; delay: number; depth: number; px: MotionValue<number>; py: MotionValue<number>; children: React.ReactNode }) {
  const x = useTransform(px, [-1, 1], [-depth, depth]);
  const y = useTransform(py, [-1, 1], [-depth * 0.7, depth * 0.7]);
  const fine = useFinePointer();
  const reduced = useReducedMotion();
  const premiumMotion = fine && !reduced;
  return (
    <m.div className={`gal-pos ${cls}`} style={premiumMotion ? { x, y } : undefined}>
      <m.div className="absolute inset-0" animate={premiumMotion ? { y: [0, -9, 0] } : { y: 0 }} transition={premiumMotion ? { duration: 5 + delay, repeat: Infinity, ease: 'easeInOut', delay: 1.2 + delay } : { duration: 0 }}>
        <m.div
          className="gal-card"
          initial={premiumMotion ? { opacity: 0, y: 44, scale: 0.94, rotate: rot * 1.5 } : false}
          animate={{ opacity: 1, y: 0, scale: 1, rotate: rot }}
          transition={{ duration: premiumMotion ? 0.72 : 0.36, ease: EASE_OUT, delay: premiumMotion ? 0.2 + delay * 0.2 : delay * 0.04 }}
          whileHover={premiumMotion ? { scale: 1.04, rotate: rot * 0.4, zIndex: 20 } : undefined}
        >
          <div className="gal-card-in">{children}</div>
        </m.div>
      </m.div>
    </m.div>
  );
}

export default function GalleryHero({ content, items, onWatchReel }: { content: GalleryContent; items: GalleryItem[]; onWatchReel: () => void }) {
  const root = useRef<HTMLElement>(null);
  const fine = useFinePointer();
  const px = useMotionValue(0); const py = useMotionValue(0);
  const sx = useSpring(px, { stiffness: 90, damping: 18 }); const sy = useSpring(py, { stiffness: 90, damping: 18 });

  const pools = useMemo(() => {
    const feat = items.filter((i) => i.featured);
    return {
      main: (feat.length ? feat : items).map((i) => ({ src: i.image, alt: i.title })),
      left: pick(items, ['Classes', 'Events', 'Seminars']),
      r1: pick(items, ['Achievements', 'Meetups']),
      r2: pick(items, ['Workshops', 'Events', 'Classes']),
    };
  }, [items]);

  useEffect(() => {
    root.current?.classList.add('gal-hero-ready');
  }, []);

  const onMove = (e: React.PointerEvent) => {
    if (!fine || e.pointerType !== 'mouse') return;
    const r = e.currentTarget.getBoundingClientRect();
    px.set(((e.clientX - r.left) / r.width) * 2 - 1); py.set(((e.clientY - r.top) / r.height) * 2 - 1);
  };

  return (
    <section ref={root} className="gal-hero" onPointerMove={onMove} onPointerLeave={() => { px.set(0); py.set(0); }}>
      <div className="mx-auto grid max-w-[1320px] items-center gap-8 px-5 pb-12 pt-8 sm:px-8 lg:grid-cols-[1fr_1.12fr] lg:gap-4 lg:px-12 lg:pb-16 lg:pt-12">
        <div className="relative z-10">
          <p data-k className="gal-kicker gal-hide"><ImageIcon size={22} /> {content.kicker} <i /></p>
          <h1 className="gal-title mt-5" aria-label={`${content.titleLine1} ${content.titleAccent}`}>
            <span className="gal-clip" aria-hidden="true"><span data-line className="gal-line">{content.titleLine1}</span></span>
            <span className="gal-clip" aria-hidden="true"><span data-line className="gal-line"><span className="gal-title-accent">{content.titleAccent}</span></span></span>
          </h1>
          <p data-fade className="gal-hide mt-6 max-w-md text-[18px] leading-relaxed text-[#2b1d5e]">{content.description}</p>
          <div data-fade className="gal-hide mt-8 flex flex-wrap items-center gap-4">
            <button type="button" onClick={onWatchReel} className="gal-btn gal-btn--solid"><span className="ic"><Play size={15} fill="currentColor" /></span> {content.primaryButton}</button>
            <a href="#snapshots" className="gal-btn gal-btn--ghost"><ImageIcon size={19} className="text-[#6d28d9]" /> {content.secondaryButton}</a>
          </div>
        </div>

        <div className="gal-stage" aria-label="Featured gallery photos">
          <Card cls="gal-c-left" rot={-10} delay={0.1} depth={18} px={sx} py={sy}><SwapImage images={pools.left} interval={4300} delay={0} sizes="(min-width:1024px) 230px, 40vw" /></Card>
          <Card cls="gal-c-r2" rot={13} delay={0.5} depth={20} px={sx} py={sy}><SwapImage images={pools.r2} interval={5100} delay={2200} sizes="(min-width:1024px) 160px, 30vw" /></Card>
          <Card cls="gal-c-r1" rot={8} delay={0.3} depth={26} px={sx} py={sy}><SwapImage images={pools.r1} interval={4600} delay={1500} sizes="(min-width:1024px) 180px, 30vw" /></Card>
          <Card cls="gal-c-main" rot={4} delay={0} depth={32} px={sx} py={sy}>
            <SwapImage images={pools.main} interval={3900} delay={800} sizes="(min-width:1024px) 300px, 50vw" priority />
            <div className="absolute inset-0 z-[3]" style={{ background: 'linear-gradient(to top, rgba(30,10,80,.55), transparent 55%)' }} />
            <button type="button" onClick={onWatchReel} aria-label="Watch the gallery reel on YouTube" className="gal-ytbtn"><span className="gal-yt3d" aria-hidden="true"><span className="gal-yt-face"><svg viewBox="0 0 24 24" width="30" height="30"><path d="M9 6.8v10.4a.6.6 0 0 0 .9.5l8.6-5.2a.6.6 0 0 0 0-1L9.9 6.3a.6.6 0 0 0-.9.5Z" fill="#fff"/></svg></span></span></button>
            <div className="gal-sign gal-hand"><b>Ajay Sir</b></div>
          </Card>
        </div>
      </div>
    </section>
  );
}
