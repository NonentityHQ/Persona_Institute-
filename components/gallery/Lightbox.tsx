'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Image from 'next/image';
import { AnimatePresence, m } from 'framer-motion';
import { CalendarDays, ChevronLeft, ChevronRight, Play, X } from 'lucide-react';
import { youtubeId, type GalleryItem } from '@/lib/gallery';
import { EASE_OUT } from '@/lib/motion';

/** Full-screen viewer: arrows, keyboard, swipe, and YouTube playback for video items. */
export default function Lightbox({ items, index, onClose, onIndex }: { items: GalleryItem[]; index: number | null; onClose: () => void; onIndex: (i: number) => void }) {
  const [mounted, setMounted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const touch = useRef(0);
  useEffect(() => setMounted(true), []);
  const open = index !== null && items.length > 0;
  const item = open ? items[Math.min(index!, items.length - 1)] : null;
  const n = items.length;

  const go = useCallback((d: number) => { setPlaying(false); onIndex((((index ?? 0) + d) % n + n) % n); }, [index, n, onIndex]);

  useEffect(() => { setPlaying(Boolean(item?.autoplay && youtubeId(item.videoUrl))); }, [index, item?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); else if (e.key === 'ArrowRight') go(1); else if (e.key === 'ArrowLeft') go(-1); };
    document.addEventListener('keydown', key);
    const prev = document.body.style.overflow; document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', key); document.body.style.overflow = prev; };
  }, [open, go, onClose]);

  if (!mounted) return null;
  const vid = item ? youtubeId(item.videoUrl) : null;

  return createPortal(
    <AnimatePresence>
      {open && item && (
        <m.div className="gal-lightbox" role="dialog" aria-modal="true" aria-label={item.title} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}
          onTouchStart={(e) => { touch.current = e.touches[0].clientX; }}
          onTouchEnd={(e) => { const dx = e.changedTouches[0].clientX - touch.current; if (Math.abs(dx) > 60) go(dx < 0 ? 1 : -1); }}>
          <button type="button" onClick={onClose} aria-label="Close" className="gal-lb-btn right-4 top-4"><X size={22} /></button>
          {n > 1 && <button type="button" onClick={() => go(-1)} aria-label="Previous" className="gal-lb-btn left-3 top-1/2 -translate-y-1/2"><ChevronLeft size={26} /></button>}
          {n > 1 && <button type="button" onClick={() => go(1)} aria-label="Next" className="gal-lb-btn right-3 top-1/2 -translate-y-1/2"><ChevronRight size={26} /></button>}

          <m.figure key={item.id} className="gal-lb-card" initial={{ opacity: 0, y: 24, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.4, ease: EASE_OUT }}>
            <div className="relative aspect-video w-full overflow-hidden bg-black">
              {playing && vid ? (
                <iframe className="absolute inset-0 h-full w-full" src={`https://www.youtube-nocookie.com/embed/${vid}?autoplay=1&rel=0&modestbranding=1`} title={item.title} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />
              ) : (
                <>
                  <Image src={item.image} alt={item.title} fill sizes="(min-width:1024px) 960px, 100vw" className="object-contain" priority />
                  {vid && (
                    <button type="button" onClick={() => setPlaying(true)} aria-label="Play video" className="absolute left-1/2 top-1/2 grid h-20 w-20 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white/95 text-[#5b21b6] shadow-2xl transition hover:scale-110"><Play size={34} fill="currentColor" /></button>
                  )}
                </>
              )}
            </div>
            <figcaption className="px-5 py-4 text-white">
              <p className="text-xs font-bold uppercase tracking-[.16em] text-violet-300">{item.category}{item.date && <span className="ml-3 inline-flex items-center gap-1 normal-case tracking-normal text-violet-200"><CalendarDays size={13} /> {item.date}</span>}</p>
              <h3 className="mt-1 text-lg font-extrabold sm:text-xl">{item.title}</h3>
              {item.caption && <p className="mt-1 text-sm text-white/75">{item.caption}</p>}
              <p className="mt-2 text-xs text-white/50">{(index ?? 0) + 1} / {n}</p>
            </figcaption>
          </m.figure>
        </m.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
