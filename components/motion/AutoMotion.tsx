'use client';

/**
 * Lightweight optional page reveals for routes that do not already own a motion
 * system. One bounded DOM scan per route; no subtree MutationObserver and no
 * per-frame React work. Explicit Framer/GSAP/CSS motion components are skipped.
 */
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import './auto-motion.css';

const CARD = 'article,[class*="rounded-"][class*="shadow"],[class*="rounded-"][class*="border"],[class*="rounded-"][class*="bg-white"]';
const CANDIDATES = `h2,h3,form,table,${CARD}`;
const SKIP = '[data-pm-skip],header,nav,footer,dialog,[role="dialog"],[aria-hidden="true"],[style*="opacity"],[style*="transform"],[class*="c3d"],[class*="flip"],[class*="motion"]';
const MAX_REVEALS = 32;

export default function AutoMotion() {
  const pathname = usePathname();

  useEffect(() => {
    if (pathname === '/' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let observer: IntersectionObserver | null = null;
    let startTimer = 0;
    const root = document.querySelector<HTMLElement>('.page-stage');
    if (!root) return;

    // Let the route finish mounting before the one-time scan.
    startTimer = window.setTimeout(() => {
      const nodes = root.querySelectorAll<HTMLElement>(CANDIDATES);
      const targets: HTMLElement[] = [];

      for (const el of nodes) {
        if (targets.length >= MAX_REVEALS) break;
        if (el.closest(SKIP)) continue;

        const isCard = el.matches(CARD);
        if (isCard ? el.querySelector(CARD) : el.parentElement?.closest(CARD)) continue;

        const rect = el.getBoundingClientRect();
        if (rect.width < 48 || rect.height < 28 || rect.bottom < 0 || rect.top < window.innerHeight * 1.08) continue;
        const position = getComputedStyle(el).position;
        if (position === 'fixed' || position === 'sticky') continue;

        targets.push(el);
      }

      if (!targets.length || typeof IntersectionObserver === 'undefined') return;
      observer = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target as HTMLElement;
          observer?.unobserve(el);
          el.classList.add('pm-in');
          const timer = window.setTimeout(() => {
            el.classList.remove('pm-hide', 'pm-in', 'pm-zoom', 'pm-card');
            el.style.removeProperty('--pm-d');
          }, 850);
          // Keep timers local to their elements; no global polling or mutation scan.
          (el as HTMLElement & { __pmTimer?: number }).__pmTimer = timer;
        }
      }, { threshold: 0.01, rootMargin: '0px 0px 12% 0px' });

      targets.forEach((el, index) => {
        el.style.setProperty('--pm-d', `${Math.min(index % 4, 3) * 45}ms`);
        el.classList.add('pm-hide');
        if (el.matches('img,video')) el.classList.add('pm-zoom');
        else if (el.matches(CARD)) el.classList.add('pm-card');
        observer?.observe(el);
      });
    }, 140);

    return () => {
      window.clearTimeout(startTimer);
      observer?.disconnect();
      root.querySelectorAll<HTMLElement>('.pm-hide,.pm-in').forEach((el) => {
        const node = el as HTMLElement & { __pmTimer?: number };
        if (node.__pmTimer) window.clearTimeout(node.__pmTimer);
        node.classList.remove('pm-hide', 'pm-in', 'pm-zoom', 'pm-card');
        node.style.removeProperty('--pm-d');
      });
    };
  }, [pathname]);

  return null;
}
