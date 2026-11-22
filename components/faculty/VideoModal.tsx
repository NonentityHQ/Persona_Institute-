'use client';

import { useEffect } from 'react';
import { AnimatePresence, m } from 'framer-motion';
import { X } from 'lucide-react';

export default function VideoModal({ open, onClose, videoId }: { open: boolean; onClose: () => void; videoId: string }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <m.div className="fac-modal" role="dialog" aria-modal="true" aria-label="Persona Institute introduction video" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
          <m.div className="relative w-full max-w-4xl overflow-hidden rounded-3xl bg-black shadow-2xl" initial={{ scale: 0.88, y: 30 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.92, y: 20 }} transition={{ type: 'spring', stiffness: 260, damping: 26 }} onClick={(e) => e.stopPropagation()}>
            <button type="button" onClick={onClose} aria-label="Close video" className="absolute right-3 top-3 z-10 grid h-10 w-10 place-items-center rounded-full bg-white/90 text-[#0f1d4d] transition hover:scale-110"><X size={20} /></button>
            <div className="aspect-video">
              <iframe className="h-full w-full" src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1`} title="Persona Institute introduction" allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />
            </div>
          </m.div>
        </m.div>
      )}
    </AnimatePresence>
  );
}
