'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { m, useReducedMotion } from 'framer-motion';
import { useFinePointer } from '@/components/motion/useFinePointer';

export type SwapSrc = { src: string; alt: string };

/**
 * Cross-fades through a few photos on its own (slow Ken-Burns zoom while a photo is showing).
 * All layers are mounted once so the next photo is already loaded when it fades in.
 * Pauses while off-screen and for reduced-motion users.
 */
export default function SwapImage({
  images, interval = 4200, delay = 0, sizes, priority = false, onIndex, className = '',
}: {
  images: SwapSrc[]; interval?: number; delay?: number; sizes: string; priority?: boolean; onIndex?: (i: number) => void; className?: string;
}) {
  // Three layers are enough for a smooth cross-fade without downloading a whole gallery stack.
  const layers = images.slice(0, 3);
  const [active, setActive] = useState(0);
  const [visible, setVisible] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const fine = useFinePointer();
  const premiumMotion = fine && !reduce;

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.1 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    // Keep mobile visuals static: repeated image swaps trigger extra decoding and paint work.
    if (layers.length < 2 || !visible || !premiumMotion) return;
    let timer = 0;
    const start = window.setTimeout(() => {
      timer = window.setInterval(() => setActive((v) => (v + 1) % layers.length), interval);
    }, delay);
    return () => { window.clearTimeout(start); window.clearInterval(timer); };
  }, [layers.length, visible, premiumMotion, interval, delay]);

  useEffect(() => { onIndex?.(active); }, [active, onIndex]);

  const visibleLayers = premiumMotion ? layers : layers.slice(0, 1);

  return (
    <div ref={box} className={`absolute inset-0 overflow-hidden ${className}`}>
      {visibleLayers.map((img, i) => {
        const on = i === active;
        return (
          <m.div
            key={img.src}
            className="absolute inset-0"
            initial={false}
            animate={on
              ? { opacity: 1, scale: premiumMotion ? 1.045 : 1, transition: { opacity: { duration: premiumMotion ? 0.65 : 0.28 }, scale: { duration: premiumMotion ? interval / 1000 + 1.2 : 0, ease: 'linear' } } }
              : { opacity: 0, scale: 1, transition: { opacity: { duration: premiumMotion ? 0.65 : 0.28 }, scale: { duration: 0, delay: premiumMotion ? 0.65 : 0 } } }}
            style={{ willChange: on && premiumMotion ? 'transform, opacity' : 'opacity', zIndex: on ? 2 : 1 }}
          >
            <Image src={img.src} alt={on ? img.alt : ''} fill sizes={sizes} priority={priority && i === 0} className="object-cover" draggable={false} />
          </m.div>
        );
      })}
    </div>
  );
}
