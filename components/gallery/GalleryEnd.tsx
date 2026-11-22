'use client';

import { useMemo } from 'react';
import { m, useReducedMotion } from 'framer-motion';
import { useFinePointer } from '@/components/motion/useFinePointer';
import { ArrowRight, CalendarDays } from 'lucide-react';
import TransitionLink from '@/components/motion/TransitionLink';
import Magnetic from '@/components/motion/Magnetic';
import type { GalleryContent, GalleryItem } from '@/lib/gallery';
import SwapImage from './SwapImage';

function Camera() {
  return (
    <svg viewBox="0 0 220 175" className="h-full w-full" aria-hidden="true">
      <defs>
        <linearGradient id="gcBody" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3b2a7a" /><stop offset="1" stopColor="#140a3a" /></linearGradient>
        <radialGradient id="gcLens" cx=".4" cy=".35" r=".8"><stop offset="0" stopColor="#c4b5fd" /><stop offset=".35" stopColor="#6d28d9" /><stop offset="1" stopColor="#12082e" /></radialGradient>
        <linearGradient id="gcRing" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#6b5bb5" /><stop offset="1" stopColor="#1a0f45" /></linearGradient>
      </defs>
      <path d="M40 40 L62 22 H100 L112 40Z" fill="#241254" />
      <rect x="14" y="38" width="192" height="116" rx="22" fill="url(#gcBody)" stroke="rgba(255,255,255,.25)" />
      <rect x="22" y="46" width="176" height="14" rx="7" fill="rgba(255,255,255,.1)" />
      <circle cx="170" cy="62" r="7" fill="#fbbf24" opacity=".9" /><circle cx="48" cy="62" r="5" fill="#a78bfa" />
      <circle cx="112" cy="102" r="56" fill="url(#gcRing)" /><circle cx="112" cy="102" r="47" fill="#0d0626" />
      <circle cx="112" cy="102" r="38" fill="url(#gcLens)" /><circle cx="112" cy="102" r="20" fill="#0d0626" opacity=".85" />
      <ellipse cx="98" cy="86" rx="12" ry="7" fill="#fff" opacity=".5" transform="rotate(-30 98 86)" /><circle cx="128" cy="118" r="5" fill="#fff" opacity=".25" />
    </svg>
  );
}

export default function GalleryEnd({ content, items }: { content: GalleryContent; items: GalleryItem[] }) {
  const finePointer = useFinePointer();
  const reducedMotion = useReducedMotion();
  const decorativeMotion = finePointer && !reducedMotion;
  const a = useMemo(() => items.map((i) => ({ src: i.image, alt: i.title })), [items]);
  const b = useMemo(() => [...a].reverse(), [a]);
  return (
    <div className="gal-end">
      <div className="grid items-center gap-6 px-6 py-8 sm:px-10 md:grid-cols-[250px_1fr_auto_auto] md:gap-8 md:py-0">
        <div className="relative mx-auto h-[170px] w-[250px] md:-mb-2 md:h-[190px]">
          <m.div className="absolute left-0 top-8 h-[92px] w-[76px] -rotate-12 rounded-md bg-white p-1 shadow-xl" animate={decorativeMotion ? { rotate: [-12, -8, -12] } : undefined} transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}>
            <div className="relative h-full w-full overflow-hidden"><SwapImage images={a} interval={3800} delay={300} sizes="80px" /></div>
          </m.div>
          <m.div className="absolute right-0 top-4 h-[100px] w-[80px] rotate-12 rounded-md bg-white p-1 shadow-xl" animate={decorativeMotion ? { rotate: [12, 8, 12] } : undefined} transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}>
            <div className="relative h-full w-full overflow-hidden"><SwapImage images={b} interval={4400} delay={1500} sizes="80px" /></div>
          </m.div>
          <m.div className="absolute inset-x-6 bottom-0 top-3" animate={decorativeMotion ? { y: [0, -5, 0] } : undefined} transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}><Camera /></m.div>
        </div>
        <div className="text-center md:py-9 md:text-left">
          <h2 className="text-[clamp(1.7rem,2.8vw,2.4rem)] font-extrabold leading-[1.08] tracking-tight">{content.endTitle}<br /><span className="text-[#b794ff]">{content.endAccent}</span></h2>
          <p className="mx-auto mt-3 max-w-xs text-[15px] leading-relaxed text-white/80 md:mx-0">{content.endText}</p>
        </div>
        <div className="hidden h-24 w-px bg-white/25 md:block" aria-hidden="true" />
        <Magnetic className="justify-self-center md:justify-self-end md:pr-2">
          <TransitionLink href={content.endButtonUrl} className="inline-flex items-center gap-3 rounded-full bg-white px-7 py-4 text-[15px] font-bold text-[#2e1065] shadow-[0_14px_30px_rgba(0,0,0,.3)] transition hover:-translate-y-0.5">
            <CalendarDays size={20} className="text-[#6d28d9]" /> {content.endButtonLabel} <ArrowRight size={18} />
          </TransitionLink>
        </Magnetic>
      </div>
    </div>
  );
}
