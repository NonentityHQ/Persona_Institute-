'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import type { SwapSrc } from './SwapImage';

/**
 * A curved film-strip marquee. Every frame is positioned from its x along the curve, so while it travels its
 * tilt, depth and height change continuously (it leans one way on the left, the other way on the right).
 * Transforms are written straight to the DOM in one rAF loop; it pauses off-screen, slows on hover and can be dragged.
 */
export default function FilmReel({
  frames, labels, variant = 'top', speed = 40, direction = 1, onOpen,
}: {
  frames: SwapSrc[]; labels?: string[]; variant?: 'top' | 'bottom'; speed?: number; direction?: 1 | -1; onOpen?: (i: number) => void;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const nodes = useRef<(HTMLDivElement | null)[]>([]);
  const textPath = useRef<SVGTextPathElement>(null);
  const textEl = useRef<SVGTextElement>(null);
  const state = useRef({ scroll: 0, hover: false, drag: false, moved: 0, lastX: 0, factor: 1, unit: 900, visible: false });
  const [cw, setCw] = useState(0);
  const [autoMotion, setAutoMotion] = useState(false);

  useEffect(() => {
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setAutoMotion(fine.matches && !reduced.matches);
    update();
    fine.addEventListener?.('change', update);
    reduced.addEventListener?.('change', update);
    return () => {
      fine.removeEventListener?.('change', update);
      reduced.removeEventListener?.('change', update);
    };
  }, []);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setCw(Math.round(e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const g = useMemo(() => {
    if (!cw || !frames.length) return null;
    const small = cw < 640;
    const w = Math.round(Math.min(Math.max(cw / (small ? 3.1 : 6.3), 120), 236));
    const h = Math.round(w * 0.7);
    const gap = Math.round(w * 0.1);
    const step = w + gap;
    const count = Math.ceil((cw + 3 * step) / step);
    const L = count * step;
    const A = Math.round(Math.min(Math.max(cw * 0.05, 14), 62)) * (variant === 'top' ? 1 : -0.62);
    const band = h + (labels?.length ? 66 : 34);
    const H = Math.round(band + Math.abs(A) + 46);
    const y0 = (A > 0 ? 18 : 18 + Math.abs(A)) + band / 2 + 8;
    return { w, h, step, count, L, A, band, H, y0 };
  }, [cw, frames.length, variant, labels?.length]);

  // y offset of the strip's centre line for a given t (-1..1 across the width)
  const curve = useCallback((t: number) => (g ? g.A * (1 - t * t) : 0), [g]);

  const apply = useCallback(() => {
    if (!g) return;
    const s = state.current;
    const half = cw / 2;
    for (let i = 0; i < g.count; i++) {
      const el = nodes.current[i];
      if (!el) continue;
      const x = ((((i * g.step + s.scroll + g.step) % g.L) + g.L) % g.L) - g.step;
      const t = Math.max(-1.25, Math.min(1.25, (x + g.w / 2 - half) / half));
      const cy = g.y0 + curve(t) - (labels?.length ? 14 : 0);
      const rot = (Math.atan((-2 * g.A * t) / half) * 180) / Math.PI;
      const ry = -t * 17;
      const sc = 1 - 0.1 * t * t;
      el.style.transform = `translate3d(${x.toFixed(1)}px,${(cy - g.h / 2).toFixed(1)}px,0) rotate(${rot.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) scale(${sc.toFixed(3)})`;
      el.style.zIndex = String(100 - Math.round(Math.abs(t) * 40));
    }
    if (textPath.current) {
      const u = s.unit || 900;
      textPath.current.setAttribute('startOffset', String((((s.scroll % u) + u) % u) - u));
    }
  }, [g, cw, curve, labels?.length]);

  // measure one cycle of the label text so the lettering can loop seamlessly
  useEffect(() => {
    if (!labels?.length) return;
    const measure = () => { if (textEl.current) state.current.unit = Math.max(200, textEl.current.getComputedTextLength() / 4); };
    measure();
    document.fonts?.ready.then(measure).catch(() => {});
  }, [labels, cw]);

  useEffect(() => {
    if (!g) return;
    apply();
    if (!autoMotion) return; // touch devices keep a stable, draggable strip

    const el = wrap.current;
    if (!el) return;
    let raf = 0;
    let last = 0;

    const stop = () => {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      last = 0;
    };
    const tick = (now: number) => {
      if (!state.current.visible || document.hidden) {
        stop();
        return;
      }
      const dt = last ? Math.min(now - last, 48) / 1000 : 0;
      last = now;
      const current = state.current;
      const target = current.drag ? 0 : current.hover ? 0.22 : 1;
      current.factor += (target - current.factor) * Math.min(1, dt * 6);
      current.scroll += -direction * speed * current.factor * dt;
      apply();
      raf = requestAnimationFrame(tick);
    };
    const start = () => {
      if (!raf && state.current.visible && !document.hidden) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };

    const io = new IntersectionObserver(([entry]) => {
      state.current.visible = Boolean(entry?.isIntersecting);
      if (state.current.visible) start();
      else stop();
    }, { threshold: 0 });
    io.observe(el);

    const onVisibility = () => {
      if (document.hidden) stop();
      else start();
    };
    document.addEventListener('visibilitychange', onVisibility);
    start();

    return () => {
      stop();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [g, apply, speed, direction, autoMotion]);

  const pointer = {
    onPointerDown: (e: React.PointerEvent) => { const s = state.current; s.drag = true; s.moved = 0; s.lastX = e.clientX; },
    onPointerMove: (e: React.PointerEvent) => {
      const s = state.current;
      if (e.pointerType === 'mouse') s.hover = true;
      if (!s.drag) return;
      const dx = e.clientX - s.lastX; s.lastX = e.clientX; s.moved += Math.abs(dx); s.scroll += dx; apply();
    },
    onPointerUp: () => { state.current.drag = false; },
    onPointerCancel: () => { state.current.drag = false; },
    onPointerLeave: () => { state.current.drag = false; state.current.hover = false; },
  };

  // curved ribbon + lettering path (same curve as the frames)
  const geo = useMemo(() => {
    if (!g) return null;
    const pts: { x: number; y: number }[] = [];
    for (let x = -80; x <= cw + 80; x += 24) pts.push({ x, y: g.y0 + curve(Math.max(-1.4, Math.min(1.4, (x - cw / 2) / (cw / 2)))) });
    const top = pts.map((p, i) => `${i ? 'L' : 'M'}${p.x},${(p.y - g.band / 2).toFixed(1)}`).join(' ');
    const bot = [...pts].reverse().map((p) => `L${p.x},${(p.y + g.band / 2).toFixed(1)}`).join(' ');
    const text = pts.map((p, i) => `${i ? 'L' : 'M'}${p.x},${(p.y + g.h / 2 + 12).toFixed(1)}`).join(' ');
    return { band: `${top} ${bot} Z`, text };
  }, [g, cw, curve]);

  const label = labels?.length ? Array.from({ length: 4 }, () => `${labels.join('   •   ')}   •   `).join('') : '';

  return (
    <div ref={wrap} className="gal-reel" style={{ height: g ? g.H : undefined }} {...pointer} role="region" aria-label="Photo reel">
      {g && geo && (
        <>
          <svg className="gal-reel-band" width={cw} height={g.H} viewBox={`0 0 ${cw} ${g.H}`} aria-hidden="true">
            <defs>
              <linearGradient id={`rb-${variant}`} x1="0" x2="1">
                <stop offset="0" stopColor="#6d28d9" /><stop offset=".45" stopColor="#8b5cf6" /><stop offset="1" stopColor="#5b21b6" />
              </linearGradient>
              <path id={`rt-${variant}`} d={geo.text} />
            </defs>
            <path d={geo.band} fill="rgba(255,255,255,.55)" transform="translate(0,5)" />
            <path d={geo.band} fill={`url(#rb-${variant})`} stroke="rgba(255,255,255,.7)" strokeWidth="2" />
            {label && (
              <text ref={textEl} className="gal-reel-text" fill="#fff" fillOpacity=".92">
                <textPath ref={textPath} href={`#rt-${variant}`} startOffset="0">{label}</textPath>
              </text>
            )}
          </svg>
          <div className="gal-reel-frames" style={{ perspective: 1100 }}>
            {Array.from({ length: g.count }, (_, i) => {
              const f = frames[i % frames.length];
              return (
                <div
                  key={i}
                  ref={(el) => { nodes.current[i] = el; }}
                  className="gal-frame"
                  style={{ width: g.w, height: g.h, transform: `translate3d(${i * g.step}px,${g.y0 - g.h / 2}px,0)` }}
                  role="button" tabIndex={0} aria-label={`Open photo: ${f.alt}`}
                  onClick={() => { if (state.current.moved < 6) onOpen?.(i % frames.length); }}
                  onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onOpen?.(i % frames.length); } }}
                >
                  <Image src={f.src} alt="" fill sizes={`${g.w}px`} className="object-cover" draggable={false} loading={i < 5 ? 'eager' : 'lazy'} />
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
