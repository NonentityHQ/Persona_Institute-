'use client';

import { useEffect, useRef } from 'react';
import Image from 'next/image';
import { m, useMotionValue, useSpring, useTransform, type MotionValue } from 'framer-motion';
import { ArrowRight, BarChart3, BookOpen, GraduationCap, Layers, Play, Users } from 'lucide-react';
import TransitionLink from '@/components/motion/TransitionLink';
import Magnetic from '@/components/motion/Magnetic';
import FacultyStats from './FacultyStats';
import type { FacultyPageContent } from '@/lib/faculty';

const CHIP_ICONS = [GraduationCap, Layers, Users, BarChart3];
/** "Subject Specialists" -> ["Subject", "Specialists"] (first word / rest). */
const splitChip = (label: string): [string, string] => { const i = label.indexOf(' '); return i < 0 ? [label, ''] : [label.slice(0, i), label.slice(i + 1)]; };

const SPRING = { stiffness: 90, damping: 18, mass: 0.6 };

export default function FacultyHero({ content, onWatchIntro }: { content: FacultyPageContent; onWatchIntro: () => void }) {
  const root = useRef<HTMLElement>(null);

  // Pointer parallax (framer-motion). Each layer moves by a different depth.
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const sx = useSpring(px, SPRING);
  const sy = useSpring(py, SPRING);
  const personX = useTransform(sx, [-1, 1], [-10, 10]);
  const personY = useTransform(sy, [-1, 1], [-6, 6]);
  const iconX = useTransform(sx, [-1, 1], [-26, 26]);
  const iconY = useTransform(sy, [-1, 1], [-18, 18]);
  const ringX = useTransform(sx, [-1, 1], [14, -14]);
  const ringY = useTransform(sy, [-1, 1], [8, -8]);
  // Each glass icon leans toward the pointer (real perspective tilt).
  const bookRX = useTransform(sy, [-1, 1], [6, 22]);
  const bookRY = useTransform(sx, [-1, 1], [-26, -6]);
  const playRX = useTransform(sy, [-1, 1], [8, 24]);
  const playRY = useTransform(sx, [-1, 1], [6, 26]);
  const aaRX = useTransform(sy, [-1, 1], [4, 20]);
  const aaRY = useTransform(sx, [-1, 1], [-22, -2]);

  const onMove = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    const r = e.currentTarget.getBoundingClientRect();
    px.set(((e.clientX - r.left) / r.width) * 2 - 1);
    py.set(((e.clientY - r.top) / r.height) * 2 - 1);
  };
  const onLeave = () => { px.set(0); py.set(0); };

  // CSS owns entrance motion so it stays smooth and reliable on touch devices.
  useEffect(() => {
    root.current?.classList.add('fac-hero-ready');
  }, []);

  return (
    <section ref={root} className="fac-hero" onPointerMove={onMove} onPointerLeave={onLeave}>
      <div className="fac-hero-bg" aria-hidden="true">
        <div className="fac-blob fac-blob-a" data-blob />
        <div className="fac-blob fac-blob-b" data-blob />
        <div className="fac-blob fac-blob-c" data-blob />
        <div className="fac-dots" />
      </div>
      <svg className="fac-wave" viewBox="0 0 1440 360" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="facWave" x1="0" x2="1">
            <stop offset="0" stopColor="#dfe6ff" stopOpacity=".0" />
            <stop offset=".5" stopColor="#d5ddff" stopOpacity=".75" />
            <stop offset="1" stopColor="#e6dcff" stopOpacity=".6" />
          </linearGradient>
        </defs>
        <path d="M0 240 C240 120 460 330 760 230 S1220 90 1440 200 V360 H0Z" fill="url(#facWave)" />
        <path d="M0 290 C300 200 520 350 820 280 S1250 190 1440 270 V360 H0Z" fill="#f1f3ff" opacity=".9" />
      </svg>

      <div className="mx-auto grid max-w-[1320px] items-center gap-6 px-5 pb-12 pt-6 sm:px-8 lg:grid-cols-[1.05fr_1fr] lg:gap-4 lg:px-12 lg:pb-16 lg:pt-8">
        {/* ---------- copy ---------- */}
        <div className="relative z-10">
          <span data-pill className="fac-pill fac-hide"><Users size={18} /> {content.heroBadge}</span>

          <h1 className="fac-h1 mt-6" aria-label={`${content.titleLine1} ${content.titleLine2} ${content.titleAccent}`}>
            <span className="fac-clip block" aria-hidden="true"><span data-line className="fac-line">{content.titleLine1}</span></span>
            <span className="fac-clip block" aria-hidden="true"><span data-line className="fac-line">{content.titleLine2}</span></span>
            <span className="fac-clip block" aria-hidden="true"><span data-line className="fac-line"><span className="fac-grad-text">{content.titleAccent}</span></span></span>
          </h1>

          <p data-fade className="fac-hide mt-5 max-w-[32rem] text-[16px] leading-relaxed text-[#26305f]">
            {content.description}
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            {content.chips.slice(0, 4).map((label, i) => {
              const Icon = CHIP_ICONS[i] ?? Users;
              const [a, b] = splitChip(label);
              return (
                <div key={label + i} data-fade className="fac-chip fac-hide">
                  <Icon size={24} strokeWidth={1.8} />
                  <span>{a}{b && <><br />{b}</>}</span>
                </div>
              );
            })}
          </div>

          <div data-fade className="fac-hide mt-8 flex flex-wrap items-center gap-6">
            <Magnetic>
              <a href="#faculty-list" className="fac-btn-primary">{content.primaryCtaLabel} <ArrowRight size={20} /></a>
            </Magnetic>
            <button type="button" onClick={onWatchIntro} className="group inline-flex items-center gap-3 font-bold text-[#1a2560]">
              <span className="fac-play-ring transition-transform group-hover:scale-110"><Play size={18} fill="currentColor" /></span>
              {content.watchIntroLabel}
            </button>
          </div>
        </div>

        {/* ---------- artwork ---------- */}
        <div className="relative">
          <div className="fac-stage">
            <div className="fac-aura-wrap" aria-hidden="true"><div data-aura className="fac-aura fac-hide" /></div>

            {/* back half of the orbit ring (passes behind Ajay Sir) */}
            <div className="fac-ring fac-ring--back">
              <m.div style={{ x: ringX, y: ringY }}><div data-ring><OrbitRing half="back" /></div></m.div>
            </div>

            <m.div className="absolute inset-0 z-[2]" style={{ x: personX, y: personY }}>
              <div className="absolute inset-0">
                <div data-person className="fac-person fac-hide">
                  <Image src="/images/ajay-sir-talk-cutout.webp" alt="Ajay Singh Rajput (Ajay Sir), founder of Persona Institute" width={1200} height={1088} priority sizes="(min-width:1024px) 520px, 90vw" className="h-auto w-full" />
                </div>
              </div>
            </m.div>

            {/* front half of the ring (passes in front of the body) */}
            <div className="fac-ring fac-ring--front">
              <m.div style={{ x: ringX, y: ringY }}><div data-ring><OrbitRing half="front" /></div></m.div>
            </div>

            <m.div className="absolute inset-0 z-[4]" style={{ x: iconX, y: iconY }}>
              <Icon3D kind="book" rx={bookRX} ry={bookRY} />
              <Icon3D kind="play" rx={playRX} ry={playRY} />
              <Icon3D kind="aa" rx={aaRX} ry={aaRY} />
            </m.div>

            <div data-sign className="fac-sign fac-hand fac-hide">
              <b>{content.founderName}</b>
              <span>{content.founderRole}</span>
              <svg className="absolute left-[56%] top-[86%] h-[64px] w-[90px] overflow-visible" viewBox="0 0 90 64" fill="none" aria-hidden="true">
                <path data-arrow pathLength={1} strokeDasharray={1} strokeDashoffset={0} d="M4 4 C6 36 30 58 74 52 M62 42 L75 52 L63 61" stroke="#2a2f8f" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      <div className="relative mx-auto -mt-6 max-w-[1320px] px-5 sm:px-8 lg:-mt-12 lg:px-12" data-stats>
        <FacultyStats stats={content.stats} />
      </div>
    </section>
  );
}

/** Glowing orbit. Two copies are clipped to the upper and lower half so the comet passes behind, then in front. */
function OrbitRing({ half }: { half: 'back' | 'front' }) {
  const id = `facClip-${half}`;
  const gid = `facRingGrad-${half}`;
  return (
    <svg viewBox="0 0 620 300" className="block w-full overflow-visible" aria-hidden="true">
      <defs>
        <clipPath id={id}>{half === 'back' ? <rect x="-40" y="-40" width="700" height="190" /> : <rect x="-40" y="150" width="700" height="190" />}</clipPath>
        <linearGradient id={gid} x1="0" x2="1">
          <stop offset="0" stopColor="#7c3aed" />
          <stop offset=".5" stopColor="#3aa0ff" />
          <stop offset="1" stopColor="#c084fc" />
        </linearGradient>
      </defs>
      <g clipPath={`url(#${id})`}>
        <ellipse cx="310" cy="150" rx="290" ry="108" fill="none" stroke={`url(#${gid})`} strokeWidth="14" opacity=".22" />
        <ellipse cx="310" cy="150" rx="290" ry="108" fill="none" stroke={`url(#${gid})`} strokeWidth="3.2" strokeLinecap="round" />
        <ellipse data-comet pathLength={100} strokeDasharray="16 84" cx="310" cy="150" rx="290" ry="108" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
      </g>
    </svg>
  );
}

const BASE_TILT = { book: 'fac-3d--book', play: 'fac-3d--play', aa: 'fac-3d--aa' } as const;

/** Glass tile with a visible thickness, gloss and pointer-driven tilt. Pure CSS + SVG, no filters. */
function Icon3D({ kind, rx, ry }: { kind: keyof typeof BASE_TILT; rx: MotionValue<number>; ry: MotionValue<number> }) {
  return (
    <div data-float data-3d className={`fac-3d ${BASE_TILT[kind]}`} aria-hidden="true">
      <m.div className="fac-3d-body" style={{ rotateX: rx, rotateY: ry, transformPerspective: 700 }}>
        <span className="fac-3d-face">
          {kind === 'book' && <BookGlyph />}
          {kind === 'play' && <PlayGlyph />}
          {kind === 'aa' && <span className="fac-aa-text">Aa</span>}
        </span>
      </m.div>
    </div>
  );
}

function BookGlyph() {
  return (
    <svg viewBox="0 0 64 64" fill="none">
      <defs>
        <linearGradient id="facPg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#cfdcff" /></linearGradient>
        <linearGradient id="facPgR" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#c3d3ff" /></linearGradient>
      </defs>
      <path d="M6 18 C16 13 25 14 32 20 V54 C25 48 16 47 6 51Z" fill="#1c2f9e" opacity=".55" transform="translate(0 3)" />
      <path d="M58 18 C48 13 39 14 32 20 V54 C39 48 48 47 58 51Z" fill="#1c2f9e" opacity=".55" transform="translate(0 3)" />
      <path d="M6 15 C16 10 25 11 32 17 V51 C25 45 16 44 6 48Z" fill="url(#facPg)" />
      <path d="M58 15 C48 10 39 11 32 17 V51 C39 45 48 44 58 48Z" fill="url(#facPgR)" />
      <path d="M32 17 V51" stroke="#8fa6e8" strokeWidth="1.6" />
      <g stroke="#9db2ee" strokeWidth="1.4" strokeLinecap="round" opacity=".9">
        <path d="M12 22 C17 20 22 20.5 27 23" /><path d="M12 28 C17 26 22 26.5 27 29" /><path d="M12 34 C17 32 22 32.5 27 35" />
        <path d="M52 22 C47 20 42 20.5 37 23" /><path d="M52 28 C47 26 42 26.5 37 29" /><path d="M52 34 C47 32 42 32.5 37 35" />
      </g>
      <path d="M44 11 V27 L48.5 23.5 L53 27 V13Z" fill="#ff4d6d" />
    </svg>
  );
}

function PlayGlyph() {
  return (
    <svg viewBox="0 0 64 64" fill="none">
      <defs>
        <linearGradient id="facYt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ff5a4d" /><stop offset=".55" stopColor="#ff0000" /><stop offset="1" stopColor="#c20000" /></linearGradient>
      </defs>
      <rect x="4" y="15" width="56" height="40" rx="12" fill="#7a0000" opacity=".55" />
      <rect x="4" y="11" width="56" height="40" rx="12" fill="url(#facYt)" />
      <path d="M8 22 C8 15 12 13 20 13 H44 C52 13 56 15 56 22 C40 24 24 24 8 22Z" fill="#fff" opacity=".28" />
      <path d="M26 20 L26 42 L45 31Z" fill="#fff" />
    </svg>
  );
}
