'use client';

import { cleanSanityString } from '@/lib/sanity/client';
import { useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight, Play, Youtube, ExternalLink } from 'lucide-react';
import type { SanityYoutubeVideo } from '@/lib/sanity/client';
import { urlFor, sanityConfigured } from '@/lib/sanity/client';

function extractYoutubeId(url?: string): string | null {
  if (!url) return null;
  try {
    const u = new URL(url);
    if (u.hostname.includes('youtu.be')) return u.pathname.replace(/^\//, '').split('?')[0] || null;
    if (u.searchParams.get('v')) return u.searchParams.get('v');
    const parts = u.pathname.split('/').filter(Boolean);
    if (parts[0] === 'embed' && parts[1]) return parts[1];
    if (parts[0] === 'shorts' && parts[1]) return parts[1];
    if (parts[0] === 'live' && parts[1]) return parts[1];
  } catch {
    /* ignore */
  }
  return null;
}

function thumbFor(video: SanityYoutubeVideo, index: number): string {
  if (video.thumbnail?.asset && sanityConfigured) {
    try {
      return urlFor(video.thumbnail).width(720).height(405).fit('crop').format('webp').url();
    } catch {
      /* */
    }
  }
  const id = extractYoutubeId(cleanSanityString(video.youtubeUrl));
  if (id) return `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
  const fallbacks = [
    '/images/course-live-spoken.webp',
    '/images/course-recorded.webp',
    '/images/course-grammar-booster.webp',
    '/images/course-winter-special.webp',
  ];
  return fallbacks[index % fallbacks.length];
}

type Props = {
  videos: SanityYoutubeVideo[];
  title?: string;
  kicker?: string;
  subtitle?: string;
  channelUrl?: string;
};

/**
 * YouTube strip — all content from Sanity:
 * title, youtubeUrl, custom thumbnail, duration, category.
 */
export default function YoutubeSection({
  videos,
  title = 'YouTube Videos',
  kicker = 'Watch & Learn',
  subtitle = 'Free lessons, class highlights and student journeys.',
  channelUrl,
}: Props) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [finePointer, setFinePointer] = useState(false);
  const [failedVideoIds, setFailedVideoIds] = useState<Set<string>>(() => new Set());

  const list = useMemo(() => videos.filter((v) => v.active !== false), [videos]);

  // ---- marquee: slow endless auto-scroll; the list is rendered twice so the loop is seamless ----
  const [loopOn, setLoopOn] = useState(list.length >= 4);
  const autoLoop = loopOn && finePointer;
  const hoverRef = useRef(false);
  const holdUntil = useRef(0);
  const visibleRef = useRef(false);
  const loopStartRef = useRef<() => void>(() => {});
  const loopStopRef = useRef<() => void>(() => {});
  const resumeTimerRef = useRef<number | null>(null);
  const playingRef = useRef<string | null>(null);
  playingRef.current = playingId;

  useEffect(() => {
    const pointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setFinePointer(pointer.matches && !reduced.matches);
    update();
    pointer.addEventListener?.('change', update);
    reduced.addEventListener?.('change', update);
    return () => {
      pointer.removeEventListener?.('change', update);
      reduced.removeEventListener?.('change', update);
    };
  }, []);

  // Only duplicate cards when the real ones are wider than the viewport (otherwise there is nothing to scroll).
  useEffect(() => {
    const el = scrollerRef.current;
    if (!el || list.length < 2) { setLoopOn(false); return; }
    const measure = () => {
      const card = el.querySelector('article') as HTMLElement | null;
      if (!card) return;
      const gap = 20;
      setLoopOn(list.length * (card.offsetWidth + gap) - gap > el.clientWidth + 8);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [list.length]);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el || !autoLoop || playingId !== null) {
      loopStopRef.current();
      return;
    }

    let raf = 0;
    let last = 0;
    let pos = el.scrollLeft;
    let lastSet = pos;
    const SPEED = 42;
    const stop = () => {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      last = 0;
    };
    const tick = (now: number) => {
      if (hoverRef.current || !visibleRef.current || document.hidden || now < holdUntil.current || playingRef.current !== null) {
        stop();
        return;
      }
      const dt = last ? Math.min(now - last, 48) : 0;
      last = now;
      if (Math.abs(el.scrollLeft - lastSet) > 2) pos = el.scrollLeft;
      const clone = el.querySelector('[data-yt-clone="start"]') as HTMLElement | null;
      const first = el.querySelector('article') as HTMLElement | null;
      const loopLen = clone && first ? clone.offsetLeft - first.offsetLeft : 0;
      pos += (SPEED * dt) / 1000;
      if (loopLen > 0 && pos >= loopLen) pos -= loopLen;
      el.scrollLeft = pos;
      lastSet = el.scrollLeft;
      raf = requestAnimationFrame(tick);
    };
    const start = () => {
      if (!raf && !hoverRef.current && visibleRef.current && !document.hidden && playingRef.current === null && performance.now() >= holdUntil.current) {
        last = 0;
        raf = requestAnimationFrame(tick);
      }
    };
    const onVisibility = () => document.hidden ? stop() : start();
    const io = new IntersectionObserver(([entry]) => {
      visibleRef.current = Boolean(entry?.isIntersecting);
      if (visibleRef.current) start();
      else stop();
    }, { threshold: 0.05 });
    io.observe(el);
    loopStartRef.current = start;
    loopStopRef.current = stop;
    document.addEventListener('visibilitychange', onVisibility);
    start();
    return () => {
      stop();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      if (loopStartRef.current === start) loopStartRef.current = () => {};
      if (loopStopRef.current === stop) loopStopRef.current = () => {};
    };
  }, [autoLoop, playingId]);

  const hold = (ms = 3000) => {
    holdUntil.current = performance.now() + ms;
    loopStopRef.current();
    if (resumeTimerRef.current) window.clearTimeout(resumeTimerRef.current);
    resumeTimerRef.current = window.setTimeout(() => {
      resumeTimerRef.current = null;
      loopStartRef.current();
    }, ms);
  };
  useEffect(() => () => {
    if (resumeTimerRef.current) window.clearTimeout(resumeTimerRef.current);
  }, []);

  const items = useMemo(
    () => (autoLoop ? [...list.map((v) => ({ v, clone: false })), ...list.map((v) => ({ v, clone: true }))] : list.map((v) => ({ v, clone: false }))),
    [list, autoLoop],
  );

  const scrollBy = (dir: -1 | 1) => {
    scrollerRef.current?.scrollBy({ left: dir * 360, behavior: 'smooth' });
  };

  if (!list.length) {
    return (
      <section className="relative overflow-hidden bg-[#0b1220] py-12 text-white sm:py-16">
        <div className="relative mx-auto max-w-[1440px] px-4 text-center sm:px-5 lg:px-10">
          <p className="text-[11px] font-bold uppercase tracking-[.2em] text-rose-400">YOUTUBE</p>
          <h2 className="mt-2 text-2xl font-black sm:text-3xl">Latest Lessons & Shorts</h2>
          <p className="mt-2 text-sm text-slate-400">Open the official channels to watch the newest uploads.</p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <a href={channelUrl || 'https://www.youtube.com/@PersonaInstituteForEnglish'} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-red-600 px-5 py-2.5 text-sm font-bold text-white"><Youtube size={16}/> Persona Institute</a>
            <a href="https://www.youtube.com/@englishwithkhushi" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-2.5 text-sm font-bold text-white"><Youtube size={16}/> English with Khushi</a>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="relative overflow-hidden bg-[#0b1220] py-16 text-white sm:py-20">
      <div className="yt-soft-glow pointer-events-none absolute -left-24 top-0 h-72 w-72 rounded-full bg-rose-600/20 blur-3xl" />
      <div className="yt-soft-glow pointer-events-none absolute -right-16 bottom-0 h-64 w-64 rounded-full bg-amber-500/10 blur-3xl" />

      <div className="relative mx-auto max-w-[1440px] px-4 sm:px-5 lg:px-10">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div className="min-w-0 max-w-2xl">
            <p className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-rose-400">
              <Youtube size={14} className="text-red-500" /> {kicker}
            </p>
            <h2 className="mt-2 text-3xl font-black tracking-tight text-white sm:text-4xl">
              {title}
            </h2>
            {subtitle && <p className="mt-2 max-w-lg text-sm text-slate-400">{subtitle}</p>}
          </div>
          <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">
            <a
              href={channelUrl || 'https://www.youtube.com/@PersonaInstituteForEnglish'}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full bg-red-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-red-500"
            >
              <Youtube size={14} /> Persona Institute
            </a>
            <a
              href="https://www.youtube.com/@englishwithkhushi"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-bold text-white hover:bg-white/10"
            >
              <Youtube size={14} /> English with Khushi
            </a>
            <button
              type="button"
              aria-label="Previous"
              onClick={() => scrollBy(-1)}
              className="grid h-11 w-11 place-items-center rounded-full border border-white/15 bg-white/5 text-white backdrop-blur hover:bg-white/10"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              aria-label="Next"
              onClick={() => scrollBy(1)}
              className="grid h-11 w-11 place-items-center rounded-full border border-white/15 bg-white/5 text-white backdrop-blur hover:bg-white/10"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>

        <div
          ref={scrollerRef}
          className="-mx-1 flex gap-5 overflow-x-auto px-1 pb-3 scrollbar-hide"
          style={{ scrollSnapType: autoLoop ? 'none' : 'x mandatory', WebkitOverflowScrolling: 'touch' }}
          onMouseEnter={() => { hoverRef.current = true; loopStopRef.current(); }}
          onMouseLeave={() => { hoverRef.current = false; loopStartRef.current(); }}
          onFocusCapture={() => { hoverRef.current = true; loopStopRef.current(); }}
          onBlurCapture={() => { hoverRef.current = false; loopStartRef.current(); }}
          onTouchStart={() => hold(3500)}
          onPointerDown={() => hold(3500)}
          onWheel={() => hold(2500)}
        >
          {items.map(({ v: video, clone }, index) => {
            const ytUrl = cleanSanityString(video.youtubeUrl);
            const ytId = extractYoutubeId(ytUrl);
            const key = `${video._id}:${clone ? 'b' : 'a'}`;

            return (
              <article
                key={key}
                {...(clone ? { 'aria-hidden': true, inert: true } : {})}
                {...(clone && index === list.length ? { 'data-yt-clone': 'start' } : {})}
                className="group relative w-[min(88vw,320px)] shrink-0 snap-start sm:w-[300px]"
              >
                <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] shadow-2xl shadow-black/40 transition hover:border-white/20">
                  {/* Thumbnail / player */}
                  <div className="relative aspect-video shrink-0 bg-black">
                    {ytId && playingId === key ? (
                      failedVideoIds.has(video._id) ? (
                        <div className="absolute inset-0 grid place-items-center gap-2 bg-slate-950 p-4 text-center">
                          <p className="text-sm font-semibold text-white">This video cannot be embedded here.</p>
                          <a href={ytUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-red-600 px-4 py-2 text-xs font-bold text-white">Open on YouTube <ExternalLink size={13} /></a>
                        </div>
                      ) : (
                        <iframe
                          title={video.title || 'YouTube video'}
                          src={`https://www.youtube.com/embed/${ytId}?autoplay=1&playsinline=1&rel=0&modestbranding=1&controls=1`}
                          className="absolute inset-0 h-full w-full"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                          referrerPolicy="strict-origin-when-cross-origin"
                          loading="eager"
                          allowFullScreen
                          onError={() => setFailedVideoIds((current) => new Set(current).add(video._id))}
                        />
                      )
                    ) : (
                      <>
                        <Image
                          src={thumbFor(video, index % Math.max(list.length, 1))}
                          alt={video.title || 'Video'}
                          fill
                          className="object-cover"
                          sizes="(max-width: 640px) 88vw, 300px"
                        />
                        <div className="absolute inset-0 grid place-items-center bg-black/25">
                          {ytId ? (
                            <button
                              type="button"
                              onClick={() => { setFailedVideoIds((current) => { const next = new Set(current); next.delete(video._id); return next; }); setPlayingId(key); }}
                              className="grid h-14 w-14 place-items-center rounded-full bg-red-600 text-white shadow-lg transition hover:scale-105 hover:bg-red-500"
                              aria-label={`Play ${video.title || 'video'}`}
                            >
                              <Play size={22} fill="currentColor" className="ml-0.5" />
                            </button>
                          ) : ytUrl ? (
                            <a href={ytUrl} target="_blank" rel="noopener noreferrer"
                              className="grid h-14 w-14 place-items-center rounded-full bg-red-600 text-white shadow-lg"
                              aria-label={`Open ${video.title || 'video'} on YouTube`}>
                              <Play size={22} fill="currentColor" className="ml-0.5" />
                            </a>
                          ) : <span className="text-xs text-white/80">Coming soon</span>}
                        </div>
                      </>
                    )}
                    {video.duration && (
                      <span className="pointer-events-none absolute bottom-2 right-2 rounded bg-black/80 px-1.5 py-0.5 text-[11px] font-bold tabular-nums text-white">
                        {video.duration}
                      </span>
                    )}
                  </div>

                  {/* Meta — fixed structure so text never clips weirdly */}
                  <div className="flex min-h-[96px] flex-1 flex-col p-3.5 sm:p-4">
                    {video.category ? (
                      <p className="truncate text-[10px] font-bold uppercase tracking-wider text-rose-400">
                        {video.category}
                      </p>
                    ) : (
                      <p className="h-[14px]" aria-hidden />
                    )}
                    <h3 className="mt-1 line-clamp-2 text-[14px] font-bold leading-snug text-white sm:text-[15px]">
                      {video.title || 'Untitled video'}
                    </h3>
                    <div className="mt-auto pt-2">
                      {ytUrl ? (
                        <a
                          href={ytUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-semibold text-slate-400 transition hover:text-white"
                        >
                          Open on YouTube <ExternalLink size={12} />
                        </a>
                      ) : !ytUrl ? (
                        <span className="text-[11px] text-slate-600">Coming soon</span>
                      ) : null}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
