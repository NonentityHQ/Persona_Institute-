'use client';

import { useEffect, useRef } from 'react';
import Image from 'next/image';
import { m, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { Play } from 'lucide-react';
import type { FacultyPageContent } from '@/lib/faculty';

export default function ActionBanner({ content, onWatch }: { content: FacultyPageContent; onWatch: () => void }) {
  const ITEMS = content.bannerChecklist;
  const root = useRef<HTMLDivElement>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 90, damping: 18 });
  const sy = useSpring(my, { stiffness: 90, damping: 18 });
  const personX = useTransform(sx, [-1, 1], [-8, 8]);
  const playX = useTransform(sx, [-1, 1], [14, -14]);
  const playY = useTransform(sy, [-1, 1], [10, -10]);
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    el.classList.add('fac-banner-ready');
    if (typeof IntersectionObserver === 'undefined') {
      el.classList.add('fac-banner-visible');
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return;
      el.classList.add('fac-banner-visible');
      observer.disconnect();
    }, { threshold: 0.08, rootMargin: '0px 0px -4% 0px' });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const onMove = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set(((e.clientX - r.left) / r.width) * 2 - 1);
    my.set(((e.clientY - r.top) / r.height) * 2 - 1);
  };

  return (
    <div ref={root} className="fac-banner" onPointerMove={onMove} onPointerLeave={() => { mx.set(0); my.set(0); }}>
      <svg className="fac-swoosh" viewBox="0 0 400 200" fill="none" aria-hidden="true">
        <path d="M0 200 C120 160 200 60 400 20 V200Z" fill="url(#facSw)" />
        <defs><linearGradient id="facSw" x1="0" x2="1"><stop offset="0" stopColor="#7c3aed" stopOpacity=".15" /><stop offset="1" stopColor="#7c3aed" stopOpacity=".75" /></linearGradient></defs>
      </svg>

      <div className="grid items-center gap-6 px-7 py-9 sm:px-10 md:grid-cols-[1.05fr_1fr_.9fr] md:py-0">
        <div className="relative z-10 md:py-10">
          <h2 className="text-[clamp(1.9rem,3.2vw,2.8rem)] font-extrabold leading-[1.05] tracking-tight" aria-label={`${content.bannerTitle} ${content.bannerTitleAccent}`}>
            <span className="fac-clip block" aria-hidden="true"><span data-bt className="block">{content.bannerTitle}</span></span>
            <span className="fac-clip block" aria-hidden="true"><span data-bt className="block text-[#2fa8ff]">{content.bannerTitleAccent}</span></span>
          </h2>
          <p data-bp className="mt-4 max-w-sm text-[15.5px] leading-relaxed text-white/85">{content.bannerDescription}</p>
          <button data-bbtn type="button" onClick={onWatch} className="fac-demo-btn mt-6"><span className="ic"><Play size={15} fill="currentColor" /></span> {content.bannerButtonLabel}</button>
        </div>

        <div className="relative mx-auto -mb-1 h-[280px] w-full max-w-[360px] self-end md:h-[330px]">
          <m.div className="absolute inset-x-0 bottom-0" style={{ x: personX }}>
            <div data-bperson><Image src={content.bannerImage || '/images/ajay-sir-talk-cutout.webp'} alt="Ajay Sir teaching" width={1200} height={984} sizes="360px" className="h-auto w-full" /></div>
          </m.div>
          <m.div className="absolute right-[2%] top-[34%]" style={{ x: playX, y: playY }}>
            <button data-bplay type="button" onClick={onWatch} aria-label="Play demo class" className="fac-bigplay"><Play size={34} fill="currentColor" /></button>
          </m.div>
        </div>

        <div className="relative z-10 pb-2 md:py-10">
          <div data-bhand className="fac-hand relative inline-block text-[clamp(2rem,3.2vw,2.8rem)] leading-none text-white">
            {content.bannerChecklistTitle}
            <svg className="absolute -bottom-2 left-0 w-full" viewBox="0 0 120 10" fill="none" preserveAspectRatio="none" aria-hidden="true"><path data-bunder pathLength={1} strokeDasharray={1} strokeDashoffset={0} d="M2 6 C30 1 80 1 118 5" stroke="#fff" strokeWidth="2" strokeLinecap="round" /></svg>
          </div>
          <ul className="fac-hand mt-4 space-y-2.5">
            {ITEMS.map((t, i) => (
              <li key={t} className="fac-check-row">
                <svg data-box={i} width="26" height="26" viewBox="0 0 26 26" fill="none" aria-hidden="true">
                  <rect x="2" y="2" width="22" height="22" rx="5" stroke="#fff" strokeWidth="2" />
                  <path data-tick={i} pathLength={1} strokeDasharray={1} strokeDashoffset={0} d="M7 13.5 L11.5 18 L20 8" stroke="#52d3ff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span data-word={i}>{t}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
