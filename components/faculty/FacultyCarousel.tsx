'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, m } from 'framer-motion';
import { ArrowLeft, ArrowRight, BadgeCheck, Crown, GraduationCap, Users, X } from 'lucide-react';
import TransitionLink from '@/components/motion/TransitionLink';
import Card3D from '@/components/motion/Card3D';
import type { FacultyMember as Faculty, FacultyPageContent } from '@/lib/faculty';
import { EASE_OUT } from '@/lib/motion';

export default function FacultyCarousel({ content, members }: { content: FacultyPageContent; members: Faculty[] }) {
  const FACULTIES = members;
  const [active, setActive] = useState<number | null>(() => Math.max(0, members.findIndex((m) => m.openByDefault)));
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const n = FACULTIES.length;

  // Reveal the section heading once, with a single observer (no scroll plugin).
  useEffect(() => {
    const el = section.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') {
      el.classList.add('fac-section-visible');
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return;
      el.classList.add('fac-section-visible');
      observer.disconnect();
    }, { threshold: 0.08, rootMargin: '0px 0px -5% 0px' });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const go = (dir: 1 | -1) => {
    const next = (((active ?? (dir === 1 ? -1 : 0)) + dir) % n + n) % n;
    setActive(next);
    const card = track.current?.children[next] as HTMLElement | undefined;
    // Only scrolls the horizontal track on small screens; on desktop all four cards already fit.
    if (card && track.current && track.current.scrollWidth > track.current.clientWidth + 4) {
      track.current.scrollTo({ left: card.offsetLeft - (track.current.clientWidth - card.clientWidth) / 2, behavior: 'smooth' });
    }
  };

  return (
    <section ref={section} id="faculty-list" className="relative mx-auto max-w-[1320px] px-5 pb-6 pt-16 sm:px-8 lg:px-12 lg:pt-24">
      <div className="text-center">
        <div className="fac-kicker"><i data-kline /> {content.sectionKicker} <i data-kline /></div>
        <h2 className="fac-h2 mt-4" aria-label={`${content.sectionTitle} ${content.sectionTitleAccent}`}>
          {content.sectionTitle.split(' ').filter(Boolean).map((w, i) => <span key={`l${i}`} className="fac-clip mr-[.28em] inline-block align-top" aria-hidden="true"><span data-hword className="inline-block">{w}</span></span>)}
          {content.sectionTitleAccent.split(' ').filter(Boolean).map((w, i) => <span key={`a${i}`} className="fac-clip mr-[.28em] inline-block align-top last:mr-0" aria-hidden="true"><span data-hword className="fac-grad-text inline-block">{w}</span></span>)}
        </h2>
        <p data-hsub className="mx-auto mt-4 max-w-xl text-[17px] leading-relaxed text-[#26305f]">
          {content.sectionSubtitle}
        </p>
      </div>

      <div ref={track} className="fac-track mt-12" role="list">
        {FACULTIES.map((f, i) => (
          <m.div
            key={f.id}
            role="listitem"
            className="fac-card-wrap"
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.08 }}
            transition={{ duration: 0.42, ease: EASE_OUT, delay: i * 0.045 }}
          >
            <FacultyCard faculty={f} active={active === i} onActivate={() => setActive(i)} onClose={() => setActive(null)} />
          </m.div>
        ))}
      </div>

      <div className="mt-6 flex items-center justify-between">
        <button type="button" className="fac-arrow" onClick={() => go(-1)} aria-label="Previous faculty"><ArrowLeft size={20} /></button>
        <div className="flex items-center gap-2" role="tablist" aria-label="Choose faculty">
          {FACULTIES.map((f, i) => (
            <button key={f.id} type="button" role="tab" aria-selected={active === i} aria-label={f.name} data-on={active === i} className="fac-dot" onClick={() => setActive(i)} />
          ))}
        </div>
        <button type="button" className="fac-arrow" onClick={() => go(1)} aria-label="Next faculty"><ArrowRight size={20} /></button>
      </div>
    </section>
  );
}

function FacultyCard({ faculty: f, active, onActivate, onClose }: { faculty: Faculty; active: boolean; onActivate: () => void; onClose: () => void }) {
  return (
    <Card3D className="relative" lift={8}>
      <m.article
        className="fac-card"
        data-active={active}
        animate={{ scale: active ? 1.02 : 1 }}
        transition={{ type: 'spring', stiffness: 260, damping: 26 }}
        tabIndex={0}
        aria-label={`${f.name}, ${f.role}`}
        onMouseEnter={(e) => { if (window.matchMedia('(hover: hover)').matches && !active) onActivate(); void e; }}
        onFocus={onActivate}
        onClick={onActivate}
      >
        <div className="fac-photo">
          {f.image ? (
            <Image src={f.image} alt={f.name} fill sizes="(min-width:1024px) 280px, 74vw" className="object-cover" style={{ objectPosition: f.imagePosition }} />
          ) : (
            <Silhouette />
          )}

          <AnimatePresence initial={false}>
            {!active && (
              <m.div key="bar" className="fac-name-bar" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
                <span className="flex items-center gap-2">{f.crown && <Crown size={18} className="shrink-0 text-amber-300" fill="currentColor" />}{f.name}</span>
                <span className="fac-go"><ArrowRight size={18} /></span>
              </m.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {active && (
              <m.div
                key="detail" className="fac-detail"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 8 }}
                transition={{ duration: 0.28, ease: EASE_OUT }}
              >
                <button type="button" aria-label="Close details" onClick={(e) => { e.stopPropagation(); onClose(); }} className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-full text-white/90 transition hover:bg-white/20"><X size={20} /></button>

                <Stagger>
                  <h3 className="flex items-center gap-2 text-[24px] font-extrabold leading-tight">
                    <span>{f.name}</span><BadgeCheck size={22} className="shrink-0 text-[#38b6ff]" fill="#1d9bf0" stroke="#fff" />
                  </h3>
                  {f.role && <p className="mt-1 text-[15px] font-bold text-[#52d3ff]">{f.role}</p>}
                </Stagger>

                <Stagger delay={0.12}>
                  <ul className="space-y-2.5 text-[13.5px] leading-snug text-white/90">
                    {f.bio && <li className="flex gap-3"><GraduationCap size={20} className="mt-0.5 shrink-0" /> <span>{f.bio}</span></li>}
                    {f.years && <li className="flex gap-3"><Users size={20} className="shrink-0" /> <span>{f.years}</span></li>}
                    {f.learners && <li className="flex gap-3"><Users size={20} className="shrink-0" /> <span>{f.learners}</span></li>}
                  </ul>
                </Stagger>

                <Stagger delay={0.22}>
                  <div className="mt-1 flex flex-wrap gap-2">{f.tags.map((t) => <span key={t} className="fac-tag">{t}</span>)}</div>
                </Stagger>

                <Stagger delay={0.3}>
                  <TransitionLink href={f.profileHref} className="fac-view" onClick={(e: React.MouseEvent) => e.stopPropagation()}>View Profile <ArrowRight size={18} /></TransitionLink>
                </Stagger>
              </m.div>
            )}
          </AnimatePresence>
        </div>
      </m.article>
    </Card3D>
  );
}

function Stagger({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  return <m.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease: EASE_OUT, delay: 0.18 + delay }}>{children}</m.div>;
}

/** Used until a real portrait is added to lib/faculty.ts. */
function Silhouette() {
  return (
    <svg viewBox="0 0 300 410" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="facSilBg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#c9d3ff" /><stop offset="1" stopColor="#8f9cf0" /></linearGradient>
        <linearGradient id="facSilFg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3b3f9a" /><stop offset="1" stopColor="#1f2263" /></linearGradient>
      </defs>
      <rect width="300" height="410" fill="url(#facSilBg)" />
      <circle cx="150" cy="150" r="56" fill="url(#facSilFg)" />
      <path d="M40 410 C44 300 90 252 150 252 S256 300 260 410Z" fill="url(#facSilFg)" />
    </svg>
  );
}
