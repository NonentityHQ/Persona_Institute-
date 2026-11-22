"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import {
  AnimatePresence,
  MotionConfig,
  animate,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
  type Variants,
} from "framer-motion";
import { useFinePointer } from "@/components/motion/useFinePointer";
import {
  ArrowRight,
  CalendarDays,
  Camera,
  ChevronLeft,
  ChevronRight,
  Crown,
  GraduationCap,
  Image as ImageIcon,
  Layers,
  LayoutGrid,
  MapPin,
  Maximize2,
  Pause,
  Play,
  PlayCircle,
  Trophy,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";

/* ------------------------------------------------------------------ */
/* DATA                                                                */
/* ------------------------------------------------------------------ */

import type { GalleryItem as LibItem } from "@/lib/gallery";

type GalleryItem = {
  id: string;
  src: string;
  alt: string;
  title: string;
  category: string;
  date: string;
  tags: string[]; // which filter tabs this photo belongs to
  pos?: string; // object-position so faces are never cropped
  blurb: string;
};

const FALLBACK_IMG = "/images/gallery/persona-students-outside.webp";

/** Turns the photos (Sanity, or the built-in real photos) into everything the page needs. */
function buildGalleryData(items: LibItem[]) {
  const all: GalleryItem[] = items.map((it) => ({
    id: it.id,
    src: it.image,
    alt: it.title,
    title: it.title,
    category: it.category,
    date: it.date || it.category,
    tags: it.videoUrl ? [it.category, "Videos"] : [it.category],
    pos: it.pos,
    blurb: it.caption || "",
  }));
  const pick = (n: number) => all.length ? Array.from({ length: n }, (_, i) => all[i % all.length]) : [];
  const featured = items.map((it, i) => (it.featured ? all[i] : null)).filter(Boolean) as GalleryItem[];
  return {
    all,
    // mosaic slots in layout order: campus, top-1, top-2, bottom-1..3, tall right
    mosaic: pick(7),
    // 6 different photos, one per cube face
    cube: pick(6),
    // carousel: featured photos first, then fill up
    spotlight: (featured.length >= 3 ? featured : [...featured, ...all.filter((a) => !featured.includes(a))]).slice(0, 8),
    // every photo goes in the marquee
    marquee: all,
    hero: pick(6),
  };
}

const categories: { label: string; icon: LucideIcon }[] = [
  { label: "All Memories", icon: LayoutGrid },
  { label: "Classes", icon: GraduationCap },
  { label: "Events", icon: CalendarDays },
  { label: "Workshops", icon: Layers },
  { label: "Achievements", icon: Trophy },
  { label: "Meetups", icon: Users },
  { label: "Videos", icon: PlayCircle },
];

const stats: { icon: LucideIcon; to: number; suffix: string; label: string }[] = [
  { icon: ImageIcon, to: 2500, suffix: "+", label: "Photos" },
  { icon: PlayCircle, to: 180, suffix: "+", label: "Videos" },
  { icon: CalendarDays, to: 50, suffix: "+", label: "Events" },
];

type ReelItem = { id: string; src: string; category: string; pos?: string };

/* ------------------------------------------------------------------ */
/* MOTION PRESETS                                                      */
/* ------------------------------------------------------------------ */

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

const stagger = (gap = 0.09, delay = 0): Variants => ({
  hidden: {},
  show: { transition: { staggerChildren: gap, delayChildren: delay } },
});
const rise: Variants = {
  hidden: { opacity: 0, y: 34 },
  show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE } },
};
const pop: Variants = {
  hidden: { opacity: 0, scale: 0.6, y: 20 },
  show: { opacity: 1, scale: 1, y: 0, transition: { type: "spring", stiffness: 220, damping: 16 } },
};
const lineUp: Variants = {
  hidden: { y: "115%" },
  show: { y: 0, transition: { duration: 0.95, ease: EASE } },
};
const wordIn: Variants = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: EASE } },
};
const tileIn: Variants = {
  hidden: { opacity: 0, y: 36, scale: 0.97 },
  show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.75, ease: EASE } },
};

const HERO_LEAD = "A visual journey of classes, events, workshops and the incredible community that makes Persona special.";

/* ------------------------------------------------------------------ */
/* SMALL PIECES                                                        */
/* ------------------------------------------------------------------ */

function Stagger({ children, className = "", gap = 0.09, delay = 0, amount = 0.2 }: { children: ReactNode; className?: string; gap?: number; delay?: number; amount?: number }) {
  return (
    <motion.div className={className} variants={stagger(gap, delay)} initial="hidden" whileInView="show" viewport={{ once: true, amount }}>
      {children}
    </motion.div>
  );
}

function MagneticButton({
  children,
  href,
  variant = "primary",
}: {
  children: ReactNode;
  href: string;
  variant?: "primary" | "secondary" | "cta" | "light";
}) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 180, damping: 16, mass: 0.25 });
  const sy = useSpring(y, { stiffness: 180, damping: 16, mass: 0.25 });
  const cls = {
    primary: "pg-button",
    secondary: "pg-button pg-button--secondary",
    cta: "pg-cta__button",
    light: "pg-featured__btn",
  }[variant];

  return (
    <motion.a
      href={href}
      className={cls}
      style={{ x: sx, y: sy }}
      whileTap={{ scale: 0.95 }}
      onPointerMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect();
        x.set((event.clientX - rect.left - rect.width / 2) * 0.16);
        y.set((event.clientY - rect.top - rect.height / 2) * 0.22);
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      {children}
    </motion.a>
  );
}

function CountUp({ to, suffix = "" }: { to: number; suffix?: string }) {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (!inView) return;
    const controls = animate(0, to, { duration: 1.8, ease: "easeOut", onUpdate: (v) => setValue(Math.round(v)) });
    return () => controls.stop();
  }, [inView, to]);
  return (
    <strong ref={ref}>
      {value.toLocaleString("en-US")}
      {suffix}
    </strong>
  );
}

/* ---- <img> that falls back to a known-good photo if its URL ever fails ---- */
function Img({ src, alt, style, className }: { src: string; alt: string; style?: CSSProperties; className?: string }) {
  return (
    <img
      className={className}
      src={src}
      alt={alt}
      loading="lazy"
      draggable={false}
      style={style}
      onError={(event) => {
        const el = event.currentTarget;
        if (el.dataset.fallback) return;
        el.dataset.fallback = "1";
        el.src = FALLBACK_IMG;
      }}
    />
  );
}

/* ---- Photo tile: reveal + clean hover (zoom, lift, expand icon) ---- */
function PhotoTile({ item, className, dimmed, onOpen }: { item: GalleryItem; className: string; dimmed: boolean; onOpen: (item: GalleryItem) => void }) {
  return (
    <motion.div className={`pg-tile ${className}`} variants={tileIn}>
      <button type="button" className={`pg-photo ${dimmed ? "is-dim" : ""}`} onClick={() => onOpen(item)} aria-label={`Open ${item.title}`}>
        <span className="pg-photo__inner">
          <Img src={item.src} alt={item.alt} style={item.pos ? { objectPosition: item.pos } : undefined} />
          <span className="pg-photo__expand"><Maximize2 size={15} /></span>
        </span>
      </button>
    </motion.div>
  );
}

/* ---- Hero floating card with mouse-parallax depth ---- */
function ParallaxFloat({ src, className, depth, rotate, delay, hx, hy }: { src: string; className: string; depth: number; rotate: number; delay: number; hx: MotionValue<number>; hy: MotionValue<number> }) {
  const x = useSpring(useTransform(hx, [-0.5, 0.5], [-depth, depth]), { stiffness: 60, damping: 14 });
  const y = useSpring(useTransform(hy, [-0.5, 0.5], [-depth, depth]), { stiffness: 60, damping: 14 });
  return (
    <motion.div
      className={`pg-float ${className}`}
      style={{ x, y, rotate }}
      initial={{ opacity: 0, scale: 0.5 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay, duration: 0.9, ease: EASE }}
    >
      <Img src={src} alt="" />
    </motion.div>
  );
}

/* ---- The glass memory cube: 6 faces, drag to rotate, auto-rotates, momentum ---- */
const REST_X = -16;
const REST_Y = -30;
const AUTO_SPEED = 9; // degrees / second

function MemoryCube({ photos }: { photos: GalleryItem[] }) {
  const reduce = useReducedMotion();
  const finePointer = useFinePointer();
  const rotY = useMotionValue(REST_Y - 140);
  const rotX = useMotionValue(REST_X);
  const tx = useMotionValue(0);
  const ty = useMotionValue(0);
  const tiltY = useSpring(useTransform(tx, [-0.5, 0.5], [-9, 9]), { stiffness: 80, damping: 16 });
  const tiltX = useSpring(useTransform(ty, [-0.5, 0.5], [7, -7]), { stiffness: 80, damping: 16 });
  const [auto, setAuto] = useState(true);
  const [grabbing, setGrabbing] = useState(false);
  const introCtl = useRef<ReturnType<typeof animate> | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const inView = useInView(stageRef, { amount: 0.2 });
  const s = useRef({ drag: false, intro: true, vy: 0, lx: 0, ly: 0, lt: 0, auto: true });

  useEffect(() => {
    s.current.auto = auto;
  }, [auto]);

  // intro: the cube spins in and settles on the "hero pose"
  useEffect(() => {
    if (reduce || !finePointer) {
      rotY.set(REST_Y);
      rotX.set(REST_X);
      s.current.intro = false;
      return;
    }
    introCtl.current = animate(rotY, REST_Y, {
      duration: 1.2,
      ease: EASE,
      delay: 0.12,
      onComplete: () => {
        s.current.intro = false;
        s.current.vy = 0;
      },
    });
    return () => introCtl.current?.stop();
  }, [reduce, finePointer, rotX, rotY]);

  // Run the idle rotation only while the cube is visible on a desktop pointer.
  useEffect(() => {
    if (reduce || !finePointer || !inView || !auto) return;
    let raf = 0;
    let last = 0;
    const tick = (now: number) => {
      const st = s.current;
      if (!st.intro && !st.drag && !document.hidden) {
        const dt = last ? Math.min(now - last, 50) / 1000 : 0;
        const target = st.auto ? AUTO_SPEED : 0;
        st.vy += (target - st.vy) * Math.min(1, dt * 2);
        rotY.set(rotY.get() + st.vy * dt);
        rotX.set(rotX.get() + (REST_X - rotX.get()) * Math.min(1, dt * 2.4));
      }
      last = now;
      raf = window.requestAnimationFrame(tick);
    };
    const stop = () => {
      if (raf) window.cancelAnimationFrame(raf);
      raf = 0;
    };
    const onVisibility = () => {
      if (document.hidden) stop();
      else if (!raf) { last = 0; raf = window.requestAnimationFrame(tick); }
    };
    raf = window.requestAnimationFrame(tick);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      stop();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [reduce, finePointer, inView, auto, rotX, rotY]);

  function down(event: ReactPointerEvent<HTMLDivElement>) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    const st = s.current;
    introCtl.current?.stop();
    st.intro = false;
    st.drag = true;
    st.vy = 0;
    st.lx = event.clientX;
    st.ly = event.clientY;
    st.lt = performance.now();
    event.currentTarget.setPointerCapture(event.pointerId);
    setGrabbing(true);
  }

  function move(event: ReactPointerEvent<HTMLDivElement>) {
    const st = s.current;
    if (st.drag) {
      const dx = event.clientX - st.lx;
      const dy = event.clientY - st.ly;
      const now = performance.now();
      const dt = Math.max(now - st.lt, 1) / 1000;
      rotY.set(rotY.get() + dx * 0.55);
      rotX.set(clamp(rotX.get() - dy * 0.45, -80, 80));
      st.vy = st.vy * 0.5 + ((dx * 0.55) / dt) * 0.5;
      st.lx = event.clientX;
      st.ly = event.clientY;
      st.lt = now;
    } else if (event.pointerType === "mouse") {
      const rect = event.currentTarget.getBoundingClientRect();
      tx.set((event.clientX - rect.left) / rect.width - 0.5);
      ty.set((event.clientY - rect.top) / rect.height - 0.5);
    }
  }

  function up(event: ReactPointerEvent<HTMLDivElement>) {
    const st = s.current;
    if (!st.drag) return;
    st.drag = false;
    if (performance.now() - st.lt > 90) st.vy = 0; // stopped before release → no fling
    st.vy = clamp(st.vy, -520, 520);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
    setGrabbing(false);
  }

  function leave() {
    tx.set(0);
    ty.set(0);
  }

  const faceNames = ["front", "right", "back", "left", "top", "bottom"];
  const faces = faceNames.map((name, i) => ({ name, src: photos[i]?.src ?? FALLBACK_IMG, alt: photos[i]?.title ?? "Persona memory", pos: photos[i]?.pos }));

  return (
    <div
      ref={stageRef}
      className={`pg-cube-stage ${grabbing ? "is-grabbing" : ""}`}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      onPointerLeave={leave}
    >
      <div className="pg-cube-glow" />
      <div className="pg-cube-ring pg-cube-ring--one" />
      <div className="pg-cube-shadow" />

      <motion.div
        className="pg-cube-wrap"
        style={{ rotateX: tiltX, rotateY: tiltY }}
        initial={{ scale: 0.3, y: 90 }}
        animate={{ scale: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 60, damping: 13, delay: 0.2 }}
      >
        <motion.div
          className="pg-cube-bob"
          animate={finePointer && !reduce ? { y: [0, -6, 0] } : undefined}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        >
          <motion.div className="pg-cube" style={{ rotateX: rotX, rotateY: rotY }}>
            {faces.map((f) => (
              <div key={f.name} className={`pg-cube__face pg-cube__face--${f.name}`}>
                <div className="pg-cube__pane">
                  <Img src={f.src} alt={f.alt} style={f.pos ? { objectPosition: f.pos } : undefined} />
                </div>
                <span className="pg-cube__glass" />
              </div>
            ))}
          </motion.div>
        </motion.div>
      </motion.div>

      <motion.div className="pg-cube-hint" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.6, duration: 0.7 }}>
        <span>Drag to rotate</span>
        <button
          type="button"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={() => setAuto((v) => !v)}
          aria-label={auto ? "Pause auto rotate" : "Resume auto rotate"}
        >
          {auto ? <Pause size={13} fill="currentColor" /> : <Play size={13} fill="currentColor" />}
        </button>
      </motion.div>
    </div>
  );
}

function PhotoMarquee({ items, reverse = false, label }: { items: ReelItem[]; reverse?: boolean; label: string }) {
  const repeated = [...items, ...items, ...items];
  return (
    <div className={`pg-marquee ${reverse ? "pg-marquee--reverse" : ""}`} aria-label={label}>
      <div className="pg-marquee__track">
        {repeated.map((item, index) => (
          <div className="pg-marquee__item" key={`${item.id}-${index}`}>
            <img src={item.src} alt="" loading="lazy" style={{ objectPosition: item.pos || "50% 30%" }} />
            <span>{item.category}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---- Featured Memories: 3D coverflow with a blurred cinematic backdrop ---- */

function Spotlight({ spotlight, onOpen }: { spotlight: GalleryItem[]; onOpen: (item: GalleryItem) => void }) {
  const reduce = useReducedMotion();
  const finePointer = useFinePointer();
  const sectionRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const inView = useInView(sectionRef, { amount: 0.35 });
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [stageW, setStageW] = useState(700);
  const swipe = useRef({ x: 0, moved: false });
  const n = spotlight.length;
  const cur = spotlight[index];
  const isVideo = cur.tags.includes("Videos");
  const go = (d: number) => setIndex((i) => (i + d + n) % n);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setStageW(entry.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // auto-advance (stops on hover, when off-screen, or with reduced motion)
  useEffect(() => {
    if (reduce || !finePointer || paused || !inView) return;
    const timer = window.setInterval(() => setIndex((i) => (i + 1) % n), 6500);
    return () => window.clearInterval(timer);
  }, [reduce, finePointer, paused, inView, index, n]);

  const offsetOf = (i: number) => {
    let o = i - index;
    if (o > n / 2) o -= n;
    if (o < -n / 2) o += n;
    return o;
  };
  const spread = stageW * 0.27;

  return (
    <motion.div
      ref={sectionRef}
      className="pg-spot"
      initial={{ opacity: 0, y: 46 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.9, ease: EASE }}
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
    >
      <div className="pg-spot__bg" aria-hidden="true">
        <AnimatePresence initial={false}>
          <motion.img
            key={cur.id}
            src={cur.src}
            alt=""
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.9, ease: "easeInOut" }}
          />
        </AnimatePresence>
      </div>
      <div className="pg-spot__shade" />

      <div className="pg-spot__text">
        <span className="pg-spot__badge"><Crown size={15} fill="currentColor" /> Featured Memories</span>
        <div className="pg-spot__body">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={cur.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.32, ease: EASE }}
            >
              <h2>{cur.title}</h2>
              <p>{cur.blurb}</p>
              <div className="pg-spot__meta">
                <b>{cur.category}</b>
                <span>{cur.date}</span>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="pg-spot__actions">
          <button type="button" className="pg-spot__cta" onClick={() => onOpen(cur)}>
            {isVideo ? <Play size={15} fill="currentColor" /> : <Maximize2 size={15} />}
            {isVideo ? "Watch moment" : "View photo"}
          </button>
          <div className="pg-spot__nav">
            <button type="button" onClick={() => go(-1)} aria-label="Previous memory"><ChevronLeft size={20} /></button>
            <button type="button" onClick={() => go(1)} aria-label="Next memory"><ChevronRight size={20} /></button>
          </div>
        </div>

        <div className="pg-spot__dots">
          {spotlight.map((s, i) => (
            <button key={s.id} type="button" className={i === index ? "is-on" : ""} onClick={() => setIndex(i)} aria-label={`Show ${s.title}`} />
          ))}
          <span className="pg-spot__count">0{index + 1} / 0{n}</span>
        </div>
      </div>

      <div
        ref={stageRef}
        className="pg-spot__stage"
        onPointerDown={(event) => {
          swipe.current = { x: event.clientX, moved: false };
        }}
        onPointerUp={(event) => {
          const dx = event.clientX - swipe.current.x;
          if (Math.abs(dx) > 6) swipe.current.moved = true;
          if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
        }}
      >
        <div className="pg-spot__glow" />
        <div className="pg-spot__floor" />
        {spotlight.map((item, i) => {
          const o = offsetOf(i);
          const a = Math.abs(o);
          const sign = Math.sign(o);
          const visible = a <= 2;
          return (
            <motion.div
              key={item.id}
              className="pg-spot__card"
              role="button"
              tabIndex={visible ? 0 : -1}
              aria-label={o === 0 ? `Open ${item.title}` : `Show ${item.title}`}
              style={{ zIndex: 10 - a, pointerEvents: visible ? "auto" : "none" }}
              initial={false}
              animate={{
                x: sign * (a === 1 ? spread : a === 2 ? spread * 1.62 : spread * 2),
                z: -a * 130,
                rotateY: -sign * (a === 0 ? 0 : a === 1 ? 38 : 50),
                scale: a === 0 ? 1 : a === 1 ? 0.86 : 0.72,
                opacity: visible ? 1 : 0,
              }}
              transition={{ type: "spring", stiffness: 130, damping: 20, mass: 0.9 }}
              onClick={() => {
                if (swipe.current.moved) return;
                if (o === 0) onOpen(item);
                else setIndex(i);
              }}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  if (o === 0) onOpen(item);
                  else setIndex(i);
                }
              }}
            >
              <Img src={item.src} alt={item.alt} style={item.pos ? { objectPosition: item.pos } : undefined} />
              <motion.span className="pg-spot__veil" animate={{ opacity: a === 0 ? 0 : 0.28 + a * 0.12 }} transition={{ duration: 0.5 }} />
              <span className="pg-spot__tag">{item.category}</span>
              {item.tags.includes("Videos") && (
                <span className="pg-spot__video" aria-hidden="true"><Play size={13} fill="currentColor" /></span>
              )}
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/* PAGE                                                                */
/* ------------------------------------------------------------------ */

export default function GalleryPageClient({ items }: { items: LibItem[] }) {
  const { all, mosaic, cube, spotlight, marquee, hero } = useMemo(() => buildGalleryData(items), [items]);
  const lightboxItems = all;
  const finePointer = useFinePointer();
  const reduce = useReducedMotion();
  const [activeCategory, setActiveCategory] = useState("All Memories");
  const [selected, setSelected] = useState<GalleryItem | null>(null);

  const isDimmed = (item: GalleryItem) => activeCategory !== "All Memories" && !item.tags.includes(activeCategory);

  /* scroll progress bar + hero depth */
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 28, mass: 0.3 });

  /* hero mouse parallax */
  const hx = useMotionValue(0);
  const hy = useMotionValue(0);

  useEffect(() => {
    if (!selected) return;
    const step = (direction: number) => {
      const current = lightboxItems.findIndex((item) => item.id === selected.id);
      setSelected(lightboxItems[(current + direction + lightboxItems.length) % lightboxItems.length]);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelected(null);
      if (event.key === "ArrowRight") step(1);
      if (event.key === "ArrowLeft") step(-1);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [selected]);

  const openNext = (direction: number) => {
    if (!selected) return;
    const current = lightboxItems.findIndex((item) => item.id === selected.id);
    setSelected(lightboxItems[(current + direction + lightboxItems.length) % lightboxItems.length]);
  };

  return (
    <MotionConfig reducedMotion="user">
      <main className="pg-page">
        <motion.div className="pg-scroll-progress" style={{ scaleX: progress }} />

        {/* ============ HERO ============ */}
        <section
          className="pg-hero"
          onPointerMove={(event) => {
            if (event.pointerType !== "mouse") return;
            const rect = event.currentTarget.getBoundingClientRect();
            hx.set((event.clientX - rect.left) / rect.width - 0.5);
            hy.set((event.clientY - rect.top) / rect.height - 0.5);
          }}
        >
          <div className="pg-hero__glow pg-hero__glow--one" />
          <div className="pg-hero__glow pg-hero__glow--two" />

          <div className="pg-container pg-hero__inner">
            <motion.div className="pg-hero__copy">
              <motion.div className="pg-eyebrow" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.7, ease: EASE }}>
                <ImageIcon size={20} strokeWidth={1.8} />
                <span>GALLERY</span>
                <motion.i initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} style={{ originX: 0 }} transition={{ delay: 0.6, duration: 0.9, ease: EASE }} />
              </motion.div>

              <motion.h1 variants={stagger(0.14, 0.12)} initial="hidden" animate="show">
                <span className="pg-line"><motion.span className="pg-h1-dark" variants={lineUp}>Persona</motion.span></span>
                <span className="pg-line"><motion.span className="pg-h1-grad" variants={lineUp}>Memories</motion.span></span>
              </motion.h1>

              <motion.p variants={stagger(0.035, 0.6)} initial="hidden" animate="show" aria-label={HERO_LEAD}>
                {HERO_LEAD.split(" ").map((word, i) => (
                  <motion.span key={i} className="pg-word" variants={wordIn} aria-hidden="true">{word}</motion.span>
                ))}
              </motion.p>

              <motion.div className="pg-hero__actions" variants={stagger(0.12, 1.1)} initial="hidden" animate="show">
                <motion.span variants={pop} className="pg-hero__action">
                  <MagneticButton href="#featured">
                    <span className="pg-play-dot"><Play size={13} fill="currentColor" /></span>
                    Watch Gallery Reel
                  </MagneticButton>
                </motion.span>
                <motion.span variants={pop} className="pg-hero__action">
                  <MagneticButton href="#gallery" variant="secondary">
                    <ImageIcon size={19} strokeWidth={1.8} />
                    Explore Photos
                  </MagneticButton>
                </motion.span>
              </motion.div>
            </motion.div>

            <motion.div className="pg-hero__visual">
              <ParallaxFloat src={hero[1]?.src ?? ""} className="pg-float--one" depth={26} rotate={-9} delay={0.9} hx={hx} hy={hy} />
              <ParallaxFloat src={hero[3]?.src ?? ""} className="pg-float--two" depth={38} rotate={14} delay={1.1} hx={hx} hy={hy} />
              <ParallaxFloat src={hero[4]?.src ?? ""} className="pg-float--three" depth={20} rotate={-16} delay={1.3} hx={hx} hy={hy} />
              <MemoryCube photos={cube} />
              <motion.div
                className="pg-hero-note"
                style={{ rotateY: -12, rotateZ: 3, transformPerspective: 600 }}
                initial={{ opacity: 0, x: 40 }}
                animate={{ opacity: 1, x: 0 }}
                whileHover={{ rotateY: 0, rotateZ: 0, scale: 1.05 }}
                transition={{ duration: 0.9, delay: 0.9, ease: EASE }}
              >
                <p>
                  Classes<br />Events<br />Workshops<br />Achievements<br />&amp; More…
                </p>
                <motion.span className="pg-hero-note__arrow" animate={finePointer && !reduce ? { x: [0, 5, 0] } : undefined} transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}>
                  <ArrowRight size={20} />
                </motion.span>
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* ============ MARQUEE (unchanged) ============ */}
        <section className="pg-reel-section" aria-label="A moving reel of Persona memories">
          <div className="pg-reel-topline">
            <span>THE PEOPLE</span><span>THE MOMENTS</span><span>THE JOURNEY</span>
          </div>
          <PhotoMarquee items={marquee.map((m) => ({ id: m.id, src: m.src, category: m.category, pos: m.pos }))} label="Persona photo reel moving left" />
          <PhotoMarquee items={[...marquee].reverse().map((m) => ({ id: m.id, src: m.src, category: m.category, pos: m.pos }))} reverse label="Persona photo reel moving right" />
        </section>

        {/* ============ FEATURED MEMORIES ============ */}
        <section className="pg-container pg-spot-wrap" id="featured">
          <Spotlight spotlight={spotlight} onOpen={setSelected} />
        </section>

        {/* ============ MOMENTS THAT DEFINE PERSONA ============ */}
        <section className="pg-gallery-section pg-container" id="gallery">
          <Stagger className="pg-gallery-intro" gap={0.14} amount={0.4}>
            <div className="pg-gallery-title">
              <motion.span className="pg-gallery-label" variants={rise}><Camera size={16} strokeWidth={1.8} /> Gallery</motion.span>
              <h2>
                <span className="pg-mask"><motion.span variants={lineUp}>Moments that</motion.span></span>
                <span className="pg-mask"><motion.span variants={lineUp}><em>Define Persona</em></motion.span></span>
              </h2>
              
            </div>

            <motion.p className="pg-gallery-desc" variants={rise}>
              Real moments, real learning and a real community — explore the journey of Persona Institute.
            </motion.p>

            <motion.div className="pg-stats" variants={{ hidden: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE } } }}>
              {stats.map(({ icon: Icon, to, suffix, label }) => (
                <div className="pg-stat" key={label}>
                  <span className="pg-stat__icon"><Icon size={34} strokeWidth={1.4} /></span>
                  <div>
                    <CountUp to={to} suffix={suffix} />
                    <span>{label}</span>
                  </div>
                </div>
              ))}
            </motion.div>
          </Stagger>

          {/* filter lives right above the photos it filters */}
          <motion.div
            className="pg-category-row pg-gallery-tabs"
            role="tablist"
            aria-label="Filter memories"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ duration: 0.7, ease: EASE }}
          >
            {categories.map(({ label, icon: Icon }) => {
              const active = activeCategory === label;
              return (
                <motion.button
                  type="button"
                  role="tab"
                  aria-selected={active}
                  key={label}
                  className={`pg-category ${active ? "is-active" : ""}`}
                  onClick={() => setActiveCategory(label)}
                  whileTap={{ scale: 0.96 }}
                >
                  {active && (
                    <motion.span layoutId="pg-tab-pill" className="pg-category__pill" transition={{ type: "spring", stiffness: 380, damping: 32 }} />
                  )}
                  <span className="pg-category__icon"><Icon size={21} strokeWidth={1.7} /></span>
                  <span className="pg-category__label">{label}</span>
                </motion.button>
              );
            })}
          </motion.div>

          <Stagger className="pg-mosaic" gap={0.08} amount={0.15}>
            {mosaic[0] && <PhotoTile item={mosaic[0]} className="pg-m-campus" dimmed={isDimmed(mosaic[0])} onOpen={setSelected} />}
            <div className="pg-mosaic__mid">
              {mosaic.slice(1, 3).map((m, i) => <PhotoTile key={`t${i}`} item={m} className="pg-m-top" dimmed={isDimmed(m)} onOpen={setSelected} />)}
              {mosaic.slice(3, 6).map((m, i) => <PhotoTile key={`b${i}`} item={m} className="pg-m-bottom" dimmed={isDimmed(m)} onOpen={setSelected} />)}
            </div>
            {mosaic[6] && <PhotoTile item={mosaic[6]} className="pg-m-ajay" dimmed={isDimmed(mosaic[6])} onOpen={setSelected} />}
          </Stagger>

          {/* every other photo: nothing uploaded is ever left out of "All Memories" */}
          {all.length > 7 && (
            <Stagger className="pg-more" gap={0.06} amount={0.1}>
              {all.slice(7).map((m) => <PhotoTile key={m.id} item={m} className="pg-m-more" dimmed={isDimmed(m)} onOpen={setSelected} />)}
            </Stagger>
          )}
        </section>

        {/* ============ CTA BANNER ============ */}
        <section className="pg-cta pg-container">
          <motion.div
            className="pg-cta__panel"
            variants={{
              hidden: { opacity: 0, y: 70, scale: 0.94 },
              show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.95, ease: EASE, staggerChildren: 0.12, delayChildren: 0.25 } },
            }}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.4 }}
          >
            <div className="pg-cta__bg" aria-hidden="true" />

                        <motion.div
              className="pg-cta__clap"
              aria-hidden="true"
              variants={{
                hidden: { opacity: 0, y: -60, rotate: -24, scale: 0.5 },
                show: { opacity: 1, y: 0, rotate: 0, scale: 1, transition: { type: "spring", stiffness: 160, damping: 11 } },
              }}
            >
              <div className="pg-cta__clap-inner">
                <svg viewBox="0 0 170 165" fill="none">
                  <defs>
                    <linearGradient id="pgClapBody" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0" stopColor="#4f8dff" />
                      <stop offset="1" stopColor="#2a2fc4" />
                    </linearGradient>
                  </defs>
                  <g transform="rotate(-9 85 85)">
                    <rect x="20" y="66" width="130" height="82" rx="11" fill="url(#pgClapBody)" stroke="#c4dcff" strokeWidth="2.5" />
                    <circle cx="85" cy="108" r="25" fill="#fff" />
                    <path d="M77 95l24 13-24 13z" fill="#2956e8" />
                    <g className="pg-clap-top">
                      <rect x="20" y="36" width="134" height="28" rx="6" fill="#101c5a" stroke="#c4dcff" strokeWidth="2.5" />
                      {[0, 1, 2, 3, 4, 5].map((i) => {
                        const x = 30 + i * 21;
                        return <polygon key={i} points={`${x},62 ${x + 6},38 ${x + 17},38 ${x + 11},62`} fill="#fff" />;
                      })}
                    </g>
                  </g>
                </svg>
              </div>
            </motion.div>

            <div className="pg-cta__copy">
              <h2>
                <motion.span className="pg-word" variants={rise}>Relive.</motion.span>
                <motion.span className="pg-word" variants={rise}>Revisit.</motion.span>
                <motion.span className="pg-word pg-word--accent" variants={rise}>Reconnect.</motion.span>
              </h2>
              <motion.p variants={rise}>Browse through classes, events, achievements and special moments from Persona.</motion.p>
            </div>
            <motion.i className="pg-cta__divider" variants={{ hidden: { scaleY: 0 }, show: { scaleY: 1, transition: { duration: 0.7 } } }} />
            <motion.div variants={pop} className="pg-cta__button-wrap">
              <MagneticButton href="#gallery" variant="cta">
                <ImageIcon size={19} strokeWidth={1.8} />
                Explore Full Gallery
                <ArrowRight size={17} />
              </MagneticButton>
            </motion.div>
          </motion.div>
        </section>

        {/* ============ LIGHTBOX ============ */}
        <AnimatePresence>
          {selected && (
            <motion.div
              className="pg-lightbox"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelected(null)}
              role="dialog"
              aria-modal="true"
              aria-label={selected.title}
            >
              <motion.div
                className="pg-lightbox__panel"
                initial={{ opacity: 0, scale: 0.9, y: 24, rotateX: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0, rotateX: 0 }}
                exit={{ opacity: 0, scale: 0.96, y: 12 }}
                transition={{ type: "spring", stiffness: 220, damping: 24 }}
                style={{ transformPerspective: 1200 }}
                onClick={(event) => event.stopPropagation()}
              >
                <button className="pg-lightbox__close" onClick={() => setSelected(null)} aria-label="Close image"><X /></button>
                <button className="pg-lightbox__arrow pg-lightbox__arrow--left" onClick={() => openNext(-1)} aria-label="Previous image"><ChevronLeft /></button>
                <AnimatePresence mode="wait" initial={false}>
                  <motion.img
                    key={selected.id}
                    src={selected.src}
                    alt={selected.alt}
                    initial={{ opacity: 0, scale: 0.97 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 1.02 }}
                    transition={{ duration: 0.25 }}
                  />
                </AnimatePresence>
                <button className="pg-lightbox__arrow pg-lightbox__arrow--right" onClick={() => openNext(1)} aria-label="Next image"><ChevronRight /></button>
                <div className="pg-lightbox__caption">
                  <span>{selected.category} · {selected.date}</span>
                  <strong>{selected.title}</strong>
                  <small>Use ← → keys to browse · Esc to close</small>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        <style jsx global>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Poppins:ital,wght@0,400;0,500;0,600;0,700;0,800;1,500;1,600;1,700;1,800&display=swap');
        :root { --pg-ink:#07122e; --pg-blue:#1d4ed8; --pg-cyan:#3fd0ff; --pg-violet:#7c5cf5; --pg-line:rgba(18,48,120,.12); }
        html { scroll-behavior:smooth; }
        .pg-page { position:relative; overflow:hidden; color:var(--pg-ink); background:linear-gradient(180deg,#f1f1ff 0%,#eef1ff 45%,#f5f6ff 100%); font-family:'DM Sans',Arial,sans-serif; isolation:isolate; }
        .pg-page * { box-sizing:border-box; }
        .pg-page button { font-family:inherit; cursor:pointer; }
        .pg-container { width:min(1280px, calc(100% - 64px)); margin-inline:auto; }
        .pg-scroll-progress { position:fixed; z-index:100; top:0; left:0; right:0; height:3px; transform-origin:left; background:linear-gradient(90deg,#12b9f0,#1765e8,#8157ff); pointer-events:none; }

        /* ---------- HERO ---------- */
        .pg-hero { position:relative; overflow:hidden; background:radial-gradient(ellipse at 18% 8%,#fff 0%,rgba(255,255,255,0) 42%),linear-gradient(180deg,#f3f2ff 0%,#e8ebff 70%,#e3e8ff 100%); }
        .pg-hero__glow { position:absolute; border-radius:50%; pointer-events:none; filter:blur(70px); }
        .pg-hero__glow--one { width:620px; height:520px; right:-60px; top:-60px; background:rgba(110,130,255,.32); }
        .pg-hero__glow--two { width:420px; height:360px; left:34%; bottom:-120px; background:rgba(170,120,255,.22); }
        .pg-hero__inner { position:relative; z-index:2; display:grid; grid-template-columns:.9fr 1.1fr; align-items:center; gap:10px; padding-top:62px; padding-bottom:78px; }
        .pg-hero__copy { position:relative; z-index:5; max-width:520px; }
        .pg-eyebrow { display:flex; align-items:center; gap:10px; color:#0a1634; font-family:Poppins,sans-serif; font-size:14px; font-weight:600; letter-spacing:.1em; }
        .pg-eyebrow i { width:46px; height:2px; margin-left:4px; border-radius:2px; background:linear-gradient(90deg,#2563eb,rgba(37,99,235,0)); }
        .pg-hero h1 { margin:22px 0 18px; font-family:Poppins,sans-serif; font-style:italic; font-weight:800; font-size:clamp(3.4rem,6.3vw,5.7rem); line-height:.98; letter-spacing:-.05em; }
        .pg-h1-dark { color:#050d26; }
        .pg-hero__copy>p { max-width:330px; margin:0; color:#10204a; font-size:17px; line-height:1.5; }
        .pg-hero__actions { display:flex; flex-wrap:wrap; gap:14px; margin-top:30px; }
        .pg-button { display:inline-flex; align-items:center; justify-content:center; gap:12px; min-height:54px; padding:0 26px 0 14px; border-radius:99px; color:#fff; background:linear-gradient(105deg,#0a1f6b,#1236b8 60%,#1b4fd8); text-decoration:none; font-family:Poppins,sans-serif; font-size:14px; font-weight:600; box-shadow:0 14px 30px rgba(20,50,170,.32),inset 0 1px 0 rgba(255,255,255,.35); transition:box-shadow .25s,filter .25s; }
        .pg-button:hover { box-shadow:0 18px 38px rgba(20,50,170,.4),0 0 0 5px rgba(60,100,230,.1); }
        .pg-play-dot { display:grid; place-items:center; width:32px; height:32px; border-radius:50%; color:#0f2a86; background:#fff; padding-left:2px; }
        .pg-button--secondary { padding:0 26px; color:#0d1c44; border:1px solid rgba(15,35,100,.28); background:rgba(255,255,255,.72); box-shadow:0 8px 20px rgba(30,50,130,.08); backdrop-filter:blur(6px); }
        .pg-button--secondary:hover { box-shadow:0 12px 26px rgba(30,50,130,.16); }


        /* ---------- MARQUEE (unchanged) ---------- */
        .pg-reel-section { position:relative; padding:28px 0 34px; background:#0b1c3b; overflow:hidden; }
        .pg-reel-section:before,.pg-reel-section:after { content:""; position:absolute; z-index:2; left:0; right:0; height:1px; background:linear-gradient(90deg,transparent,#49c8f4,#8a6bff,transparent); box-shadow:0 0 18px #31baf8; }
        .pg-reel-section:before { top:0; }.pg-reel-section:after { bottom:0; }
        .pg-reel-topline,.pg-closing-reel__label { display:flex; justify-content:space-between; width:min(1280px,calc(100% - 64px)); margin:0 auto 14px; color:#91b2e5; font-size:8px; font-weight:900; letter-spacing:.24em; }
        .pg-marquee { position:relative; width:100%; overflow:hidden; padding:7px 0; mask-image:linear-gradient(90deg,transparent,black 7%,black 93%,transparent); }
        .pg-marquee__track { display:flex; align-items:center; gap:13px; width:max-content; animation:pgMarquee 48s linear infinite; }
        .pg-marquee--reverse .pg-marquee__track { animation-name:pgMarqueeReverse; animation-duration:54s; }
        .pg-marquee:hover .pg-marquee__track { animation-play-state:paused; }
        .pg-marquee__item { position:relative; width:185px; height:105px; flex:none; padding:4px; border:1px solid rgba(255,255,255,.55); border-radius:14px; background:linear-gradient(140deg,rgba(255,255,255,.24),rgba(255,255,255,.04)); transform:skewX(-7deg); box-shadow:0 8px 24px rgba(0,0,0,.2); transition:transform .35s,border-color .35s,box-shadow .35s; }
        .pg-marquee__item:nth-child(3n) { transform:skewX(-7deg) translateY(7px) rotate(-1.5deg); }
        .pg-marquee__item:nth-child(4n) { transform:skewX(-7deg) translateY(-5px) rotate(1deg); }
        .pg-marquee__item:hover { z-index:3; transform:skewX(0) translateY(-8px) scale(1.12); border-color:#70d9ff; box-shadow:0 0 0 1px rgba(85,199,255,.5),0 15px 35px rgba(34,144,255,.28); }
        .pg-marquee__item img { width:100%; height:100%; object-fit:cover; display:block; border-radius:10px; }
        .pg-marquee__item span { position:absolute; bottom:8px; left:10px; padding:4px 7px; border-radius:5px; color:white; background:rgba(4,19,46,.58); font-size:7px; font-weight:900; letter-spacing:.13em; text-transform:uppercase; backdrop-filter:blur(8px); }
        @keyframes pgMarquee { from{transform:translateX(0)} to{transform:translateX(-33.333%)} }
        @keyframes pgMarqueeReverse { from{transform:translateX(-33.333%)} to{transform:translateX(0)} }

        /* ---------- CATEGORY TABS ---------- */
        .pg-tabs { padding-top:38px; }

        /* ---------- FEATURED ---------- */

        /* ---------- MOMENTS THAT DEFINE PERSONA ---------- */
        .pg-gallery-section { padding-top:42px; padding-bottom:44px; }
        .pg-gallery-intro { display:flex; align-items:center; gap:30px; margin-bottom:28px; }
        .pg-gallery-title { flex:none; }
        .pg-gallery-label { display:inline-flex; align-items:center; gap:8px; color:#0d1b40; font-size:14px; font-weight:500; }
        .pg-gallery-title h2 { margin:6px 0 0; font-family:Poppins,sans-serif; font-style:italic; font-weight:700; font-size:clamp(2rem,3.3vw,3rem); line-height:1.04; letter-spacing:-.04em; color:#050d26; }
        .pg-gallery-title h2 em { color:#2342d8; font-style:italic; }
        .pg-swoosh { display:block; width:160px; height:14px; margin:4px 0 0 18px; }
        .pg-gallery-desc { flex:0 1 220px; margin:0; padding-left:28px; border-left:1px solid rgba(20,40,110,.2); color:#10204a; font-size:14px; line-height:1.55; }
        .pg-stats { display:flex; margin-left:auto; padding:20px 12px; border:1px solid #fff; border-radius:22px; background:rgba(255,255,255,.72); box-shadow:0 14px 38px rgba(60,80,190,.12); backdrop-filter:blur(10px); }
        .pg-stat { display:flex; align-items:center; gap:14px; padding:0 30px; color:#0f2f9c; }
        .pg-stat+.pg-stat { border-left:1px solid rgba(20,40,110,.14); }
        .pg-stat strong { display:block; color:#07122e; font-family:Poppins,sans-serif; font-size:22px; font-weight:700; line-height:1.1; }
        .pg-stat span { display:block; color:#33466f; font-size:14px; }
        .pg-mosaic { display:grid; grid-template-columns:23.5fr 56fr 19.5fr; gap:10px; height:clamp(300px,28.5vw,390px); }
        .pg-mosaic__mid { display:grid; grid-template-columns:repeat(6,minmax(0,1fr)); grid-template-rows:repeat(2,minmax(0,1fr)); gap:10px; min-width:0; }
        .pg-more { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); grid-auto-rows:clamp(150px,15vw,210px); gap:10px; margin-top:10px; }
        .pg-m-top { grid-column:span 3; }
        .pg-m-bottom { grid-column:span 2; }

        /* ---------- CTA ---------- */
        .pg-cta { padding-top:34px; padding-bottom:64px; }
        .pg-cta__panel { position:relative; display:flex; align-items:center; gap:34px; min-height:108px; padding:20px 44px 20px 230px; border:1px solid rgba(140,175,255,.6); border-radius:60px; color:#fff; background:linear-gradient(100deg,#0a1f63 0%,#111c72 55%,#0b1a5a 100%); box-shadow:0 0 0 4px rgba(255,255,255,.65),0 0 40px rgba(90,120,255,.35),0 20px 50px rgba(30,50,170,.3); }
        .pg-cta__bg { position:absolute; inset:0; overflow:hidden; border-radius:inherit; pointer-events:none; }
        .pg-cta__bg svg { width:100%; height:100%; }
        .pg-cta__copy { position:relative; z-index:1; flex:1 1 auto; }
        .pg-cta__copy h2 { margin:0 0 6px; font-family:Poppins,sans-serif; font-weight:700; font-size:clamp(1.5rem,2.5vw,2.1rem); letter-spacing:-.02em; line-height:1.15; }
        .pg-cta__copy h2 em { color:var(--pg-cyan); font-style:normal; }
        .pg-cta__copy p { max-width:380px; margin:0; color:#d6e3ff; font-size:14px; line-height:1.45; }
        .pg-cta__divider { position:relative; z-index:1; flex:none; width:1px; height:64px; background:rgba(255,255,255,.28); }
        .pg-cta__button { position:relative; z-index:1; flex:none; display:inline-flex; align-items:center; gap:12px; padding:16px 28px; border-radius:99px; color:#0d1f5e; background:#fff; text-decoration:none; font-family:Poppins,sans-serif; font-size:14px; font-weight:600; box-shadow:0 12px 26px rgba(0,10,60,.35); transition:transform .25s,box-shadow .25s; }
        .pg-cta__button:hover { transform:translateY(-2px); box-shadow:0 16px 32px rgba(0,10,60,.45); }

        /* ---------- LIGHTBOX ---------- */
        .pg-lightbox { position:fixed; z-index:200; inset:0; display:grid; place-items:center; padding:30px; background:rgba(3,12,29,.88); backdrop-filter:blur(18px); }
        .pg-lightbox__panel { position:relative; width:min(100%,1100px); max-height:90vh; display:grid; grid-template-columns:1fr; grid-template-rows:minmax(0,1fr) auto; overflow:hidden; border:1px solid rgba(255,255,255,.2); border-radius:20px; background:#071a39; box-shadow:0 35px 100px rgba(0,0,0,.4); }
        .pg-lightbox__panel>img { width:100%; max-height:76vh; display:block; object-fit:contain; background:#06142d; }
        .pg-lightbox__close,.pg-lightbox__arrow { position:absolute; z-index:3; display:grid; place-items:center; border:1px solid rgba(255,255,255,.35); border-radius:50%; color:white; background:rgba(4,19,43,.5); backdrop-filter:blur(12px); }
        .pg-lightbox__close { top:14px; right:14px; width:42px; height:42px; }
        .pg-lightbox__arrow { top:45%; width:46px; height:46px; }
        .pg-lightbox__arrow--left { left:14px; }.pg-lightbox__arrow--right { right:14px; }
        .pg-lightbox__caption { display:flex; align-items:center; gap:15px; padding:16px 22px; color:white; }
        .pg-lightbox__caption span { color:#65d7ff; font-size:9px; font-weight:900; letter-spacing:.12em; text-transform:uppercase; }
        .pg-lightbox__caption strong { font-family:Poppins,sans-serif; font-size:16px; }
        .pg-lightbox__caption small { margin-left:auto; color:#8fa7c8; font-size:9px; }


        /* ---------- HERO (animated) ---------- */
        .pg-hero h1 .pg-line { display:block; overflow:hidden; padding:.08em .14em .12em 0; margin:-.08em 0 -.12em; }
        .pg-hero h1 .pg-line>span { display:inline-block; will-change:transform; }
        .pg-h1-grad { color:transparent; background:linear-gradient(95deg,#12279e 0%,#2342d8 32%,#6a3df0 64%,#2342d8 100%); background-size:220% 100%; -webkit-background-clip:text; background-clip:text; }
        .pg-word { display:inline-block; margin-right:.26em; }
        .pg-hero__lead-fix { display:block; }
        .pg-hero__action { display:inline-flex; }
        .pg-mask { display:block; overflow:hidden; padding:.04em .08em .1em 0; margin-bottom:-.1em; }
        .pg-mask>span { display:inline-block; }

        /* ---------- HERO VISUAL + CUBE ---------- */
        .pg-hero__visual { position:relative; min-height:500px; display:grid; place-items:center; }
        .pg-cube-stage { --w:290px; --h:320px; --d:260px; position:relative; width:100%; height:500px; display:grid; place-items:center; perspective:1500px; cursor:grab; touch-action:pan-y; user-select:none; -webkit-user-select:none; }
        .pg-cube-stage.is-grabbing { cursor:grabbing; }
        .pg-cube-wrap,.pg-cube-bob,.pg-cube { transform-style:preserve-3d; }
        .pg-cube-wrap { position:relative; z-index:3; width:var(--w); height:var(--h); margin-left:-24px; }
        .pg-cube-bob { width:100%; height:100%; }
        .pg-cube { position:relative; width:100%; height:100%; }
        .pg-cube__face { position:absolute; padding:9px; border:1px solid rgba(255,255,255,.95); border-radius:24px; background:linear-gradient(140deg,rgba(255,255,255,.92),rgba(196,212,255,.6)); box-shadow:0 0 0 1px rgba(120,145,255,.35),inset 0 0 20px rgba(255,255,255,.9),0 30px 70px rgba(50,70,215,.28); backface-visibility:hidden; -webkit-backface-visibility:hidden; }
        .pg-cube__pane { width:100%; height:100%; overflow:hidden; border-radius:16px; background:#cfdcff; }
        .pg-cube__pane img { width:100%; height:100%; display:block; object-fit:cover; pointer-events:none; -webkit-user-drag:none; }
        .pg-cube__glass { position:absolute; inset:0; z-index:3; border-radius:inherit; pointer-events:none; background:linear-gradient(125deg,rgba(255,255,255,.5),rgba(255,255,255,0) 30%,rgba(255,255,255,0) 66%,rgba(150,180,255,.28)); }
        .pg-cube__face--front { width:var(--w); height:var(--h); left:0; top:0; transform:translateZ(calc(var(--d) / 2)); }
        .pg-cube__face--back { width:var(--w); height:var(--h); left:0; top:0; transform:rotateY(180deg) translateZ(calc(var(--d) / 2)); }
        .pg-cube__face--right { width:var(--d); height:var(--h); left:calc((var(--w) - var(--d)) / 2); top:0; transform:rotateY(90deg) translateZ(calc(var(--w) / 2)); }
        .pg-cube__face--left { width:var(--d); height:var(--h); left:calc((var(--w) - var(--d)) / 2); top:0; transform:rotateY(-90deg) translateZ(calc(var(--w) / 2)); }
        .pg-cube__face--top { width:var(--w); height:var(--d); left:0; top:calc((var(--h) - var(--d)) / 2); transform:rotateX(90deg) translateZ(calc(var(--h) / 2)); }
        .pg-cube__face--bottom { width:var(--w); height:var(--d); left:0; top:calc((var(--h) - var(--d)) / 2); transform:rotateX(-90deg) translateZ(calc(var(--h) / 2)); }
        .pg-cube-glow { position:absolute; z-index:0; width:460px; height:460px; border-radius:50%; background:radial-gradient(circle,rgba(110,140,255,.42),transparent 68%); }
        .pg-cube-ring { position:absolute; z-index:1; left:50%; bottom:46px; border-radius:50%; border:1px solid rgba(70,100,240,.38); box-shadow:0 0 34px rgba(90,120,255,.25),inset 0 0 34px rgba(90,120,255,.14); }
        .pg-cube-ring--one { width:460px; height:120px; margin-left:-244px; }
        .pg-cube-shadow { position:absolute; z-index:1; bottom:70px; left:50%; width:300px; height:40px; margin-left:-174px; border-radius:50%; background:radial-gradient(ellipse,rgba(40,60,190,.4),transparent 70%); filter:blur(6px); }
        .pg-cube-hint { position:absolute; z-index:8; left:50%; bottom:0; display:flex; align-items:center; gap:10px; padding:6px 6px 6px 16px; border:1px solid rgba(255,255,255,.9); border-radius:99px; color:#17265a; background:rgba(255,255,255,.6); box-shadow:0 10px 26px rgba(50,70,190,.14); backdrop-filter:blur(10px); font-size:12px; font-weight:600; letter-spacing:.02em; white-space:nowrap; translate:-50% 0; }
        .pg-cube-hint button { display:grid; place-items:center; width:28px; height:28px; border:0; border-radius:50%; color:#fff; background:linear-gradient(135deg,#1236b8,#2e5bea); }
        .pg-float { position:absolute; z-index:1; overflow:hidden; border:2px solid rgba(255,255,255,.75); border-radius:9px; box-shadow:0 12px 26px rgba(40,60,160,.2); animation:pgFloat 7s ease-in-out infinite; pointer-events:none; }
        .pg-float img { width:100%; height:100%; display:block; object-fit:cover; }
        .pg-float--one { width:70px; height:66px; left:12%; top:3%; filter:blur(2.5px); }
        .pg-float--two { width:96px; height:84px; left:1%; top:56%; filter:blur(1px); animation-delay:-2s; }
        .pg-float--three { width:82px; height:74px; right:4%; bottom:10%; filter:blur(3px); animation-delay:-4s; }
        .pg-hero-note { position:absolute; z-index:6; right:0; top:46px; width:156px; padding:20px 20px 14px; border:1px solid rgba(255,255,255,.9); border-radius:20px; background:rgba(255,255,255,.5); box-shadow:0 18px 40px rgba(50,70,190,.16); backdrop-filter:blur(14px); }
        .pg-hero-note p { margin:0; color:#0d1b40; font-family:Poppins,sans-serif; font-style:italic; font-weight:500; font-size:15px; line-height:1.55; }
        .pg-hero-note__arrow { display:block; margin:8px 0 0 auto; width:max-content; color:#2342d8; }

        /* ---------- CATEGORY TABS ---------- */
        .pg-category-row { display:flex; align-items:center; justify-content:space-between; padding:9px; border:1px solid rgba(255,255,255,.95); border-radius:99px; background:rgba(255,255,255,.7); box-shadow:0 12px 34px rgba(60,80,190,.1); backdrop-filter:blur(10px); }
        .pg-category { position:relative; display:flex; align-items:center; justify-content:center; gap:10px; flex:1 1 auto; min-height:52px; padding:0 20px; border:0; border-radius:99px; color:#0d1b40; background:transparent; font-family:Poppins,sans-serif; font-size:14px; font-weight:500; white-space:nowrap; transition:color .3s; }
        .pg-category:not(:first-child):before { content:""; position:absolute; left:0; top:25%; bottom:25%; width:1px; background:rgba(20,40,110,.18); transition:opacity .2s; }
        .pg-category.is-active:before,.pg-category.is-active+.pg-category:before { opacity:0; }
        .pg-category__pill { position:absolute; inset:0; z-index:0; border-radius:99px; background:linear-gradient(105deg,#0f2f9c,#2250e0); box-shadow:0 10px 22px rgba(25,60,200,.3),inset 0 1px 0 rgba(255,255,255,.35); }
        .pg-category__icon,.pg-category__label { position:relative; z-index:1; display:inline-flex; }
        .pg-category.is-active { color:#fff; font-weight:600; }
        .pg-category:not(.is-active):hover { color:#2250e0; }

        /* ---------- FEATURED ---------- */

        /* ---------- PHOTO TILES (3D tilt) ---------- */
        .pg-tile { display:block; min-width:0; min-height:0; }
        .pg-photo { position:relative; display:block; width:100%; height:100%; padding:0; border:0; border-radius:14px; background:transparent; transform-style:preserve-3d; will-change:transform; }
        .pg-photo__inner { position:absolute; inset:0; overflow:hidden; border-radius:14px; background:#cdd7f3; box-shadow:0 10px 26px rgba(40,60,160,.16); transition:opacity .4s,filter .4s,box-shadow .4s; }
        .pg-photo:hover .pg-photo__inner { box-shadow:0 26px 50px rgba(40,60,210,.32); }
        .pg-photo.is-dim .pg-photo__inner { opacity:.28; filter:grayscale(.9); }
        .pg-photo__inner img { position:absolute; inset:0; width:100%; height:100%; display:block; object-fit:cover; transition:transform .9s cubic-bezier(.2,.7,.2,1); }
        .pg-photo:hover .pg-photo__inner img { transform:scale(1.08); }
        .pg-photo:hover .pg-photo__glare { opacity:1; }
        .pg-photo__expand { position:absolute; top:10px; right:10px; display:grid; place-items:center; width:30px; height:30px; border:1px solid rgba(255,255,255,.5); border-radius:9px; color:#fff; background:rgba(10,20,60,.42); backdrop-filter:blur(8px); transition:background .25s,transform .25s; }
        .pg-photo:hover .pg-photo__expand { background:rgba(35,66,216,.85); transform:rotate(90deg) scale(1.08); }

        /* ---------- CTA extras ---------- */
        .pg-cta__clap { position:absolute; z-index:2; left:36px; top:-26px; width:165px; height:160px; filter:drop-shadow(0 14px 18px rgba(0,10,70,.45)); }
        .pg-cta__clap-inner { width:100%; height:100%; }
        .pg-cta__clap svg { width:100%; height:100%; overflow:visible; }
        .pg-clap-top { transform-origin:20px 66px; transform:rotate(-13deg); animation:pgClap 3.8s ease-in-out infinite; }
        .pg-cta__button-wrap { position:relative; z-index:1; flex:none; display:block; }
        .pg-cta__button { overflow:hidden; }
        .pg-cta__button:after { content:""; position:absolute; top:0; bottom:0; left:-80%; width:50%; background:linear-gradient(100deg,transparent,rgba(90,130,255,.4),transparent); transform:skewX(-20deg); animation:pgShine 3.2s ease-in-out infinite; }
        .pg-cta__copy h2 .pg-word--accent { color:var(--pg-cyan); }

        /* ---------- KEYFRAMES ---------- */
        @keyframes pgFloat { 0%,100%{ translate:0 0 } 50%{ translate:0 -12px } }
        @keyframes pgShine { 0%,55%{ left:-80% } 100%{ left:140% } }
        @keyframes pgClap { 0%,58%,100%{ transform:rotate(-13deg) } 68%{ transform:rotate(-1deg) } 76%{ transform:rotate(-13deg) } 84%{ transform:rotate(-4deg) } 92%{ transform:rotate(-13deg) } }

        /* ---------- FEATURED MEMORIES (coverflow) ---------- */
        .pg-spot-wrap { padding-top:56px; }
        .pg-spot { --cw:300px; position:relative; display:grid; grid-template-columns:minmax(0,.82fr) minmax(0,1.18fr); align-items:center; gap:8px; min-height:540px; padding:44px 24px 44px 48px; overflow:hidden; border-radius:30px; color:#fff; background:#0a1b52; box-shadow:0 0 0 4px rgba(255,255,255,.65),0 0 0 5px rgba(110,140,255,.35),0 30px 70px rgba(40,60,190,.32); isolation:isolate; }
        .pg-spot__bg { position:absolute; inset:0; z-index:-2; overflow:hidden; }
        .pg-spot__bg img { position:absolute; inset:-8%; width:116%; height:116%; object-fit:cover; filter:blur(28px) saturate(1.25) brightness(.62); }
        .pg-spot__shade { position:absolute; inset:0; z-index:-1; background:linear-gradient(100deg,rgba(8,20,72,.92) 0%,rgba(12,32,104,.7) 50%,rgba(8,22,78,.78) 100%); }
        .pg-spot__text { position:relative; z-index:3; display:flex; flex-direction:column; align-items:flex-start; }
        .pg-spot__badge { display:inline-flex; align-items:center; gap:8px; padding:8px 14px; border:1px solid rgba(255,255,255,.3); border-radius:99px; color:#fff; background:rgba(255,255,255,.14); font-family:Poppins,sans-serif; font-size:12.5px; font-weight:500; backdrop-filter:blur(10px); }
        .pg-spot__badge svg { color:#ffc531; }
        .pg-spot__body { min-height:200px; margin-top:20px; }
        .pg-spot__text h2 { margin:0 0 12px; font-family:Poppins,sans-serif; font-weight:700; font-size:clamp(1.9rem,3vw,2.9rem); line-height:1.08; letter-spacing:-.03em; }
        .pg-spot__text p { max-width:340px; margin:0; color:#dbe6ff; font-size:15px; line-height:1.55; }
        .pg-spot__meta { display:flex; align-items:center; flex-wrap:wrap; gap:12px; margin-top:18px; color:#cfe0ff; font-size:13.5px; }
        .pg-spot__meta b { padding:5px 12px; border-radius:99px; color:#7fe0ff; background:rgba(63,208,255,.16); font-size:12px; font-weight:600; }
        .pg-spot__actions { display:flex; align-items:center; gap:16px; margin-top:26px; }
        .pg-spot__cta { display:inline-flex; align-items:center; gap:10px; padding:13px 24px; border:0; border-radius:99px; color:#0d1f5e; background:#fff; font-family:Poppins,sans-serif; font-size:14px; font-weight:600; box-shadow:0 10px 24px rgba(0,10,60,.3); transition:transform .25s,box-shadow .25s; }
        .pg-spot__cta:hover { transform:translateY(-2px); box-shadow:0 14px 30px rgba(0,10,60,.4); }
        .pg-spot__nav { display:flex; gap:10px; }
        .pg-spot__nav button { display:grid; place-items:center; width:46px; height:46px; padding:0; border:1px solid rgba(255,255,255,.35); border-radius:50%; color:#fff; background:rgba(255,255,255,.12); backdrop-filter:blur(8px); transition:background .25s,transform .25s; }
        .pg-spot__nav button:hover { background:rgba(255,255,255,.28); transform:scale(1.06); }
        .pg-spot__dots { display:flex; align-items:center; gap:8px; margin-top:26px; }
        .pg-spot__dots button { width:8px; height:8px; padding:0; border:0; border-radius:99px; background:rgba(255,255,255,.35); transition:width .35s,background .35s; }
        .pg-spot__dots button.is-on { width:28px; background:#7fe0ff; }
        .pg-spot__count { margin-left:10px; color:rgba(255,255,255,.7); font-size:12px; letter-spacing:.06em; }
        .pg-spot__stage { position:relative; z-index:2; height:470px; perspective:1600px; touch-action:pan-y; cursor:grab; user-select:none; -webkit-user-select:none; }
        .pg-spot__glow { position:absolute; left:50%; top:50%; width:440px; height:440px; margin:-220px 0 0 -220px; border-radius:50%; background:radial-gradient(circle,rgba(110,150,255,.38),transparent 68%); pointer-events:none; }
        .pg-spot__floor { position:absolute; left:50%; bottom:20px; width:320px; height:34px; margin-left:-160px; border-radius:50%; background:radial-gradient(ellipse,rgba(0,0,30,.55),transparent 70%); pointer-events:none; }
        .pg-spot__card { position:absolute; left:50%; top:50%; width:var(--cw); height:calc(var(--cw) * 1.22); margin:calc(var(--cw) * -.61) 0 0 calc(var(--cw) / -2); overflow:hidden; border:3px solid rgba(255,255,255,.88); border-radius:22px; background:#1a2c6e; box-shadow:0 30px 60px rgba(0,5,40,.5); cursor:pointer; will-change:transform; }
        .pg-spot__card img { position:absolute; inset:0; width:100%; height:100%; display:block; object-fit:cover; pointer-events:none; }
        .pg-spot__veil { position:absolute; inset:0; background:#050f3a; pointer-events:none; }
        .pg-spot__tag { position:absolute; left:12px; bottom:12px; padding:6px 12px; border:1px solid rgba(255,255,255,.4); border-radius:99px; color:#fff; background:rgba(8,20,70,.5); backdrop-filter:blur(8px); font-size:11px; font-weight:700; letter-spacing:.06em; text-transform:uppercase; }
        .pg-spot__video { position:absolute; top:12px; right:12px; display:grid; place-items:center; width:32px; height:32px; padding-left:2px; border:1px solid rgba(255,255,255,.5); border-radius:50%; color:#fff; background:rgba(8,20,70,.5); backdrop-filter:blur(8px); }

        /* ---------- PHOTO TILE hover + gallery filter spacing ---------- */
        .pg-gallery-tabs { margin:0 0 22px; }
        .pg-photo__inner img { transition:transform .9s cubic-bezier(.2,.7,.2,1); }
        .pg-photo:hover { transform:translateY(-4px); }
        .pg-photo { transition:transform .45s cubic-bezier(.2,.7,.2,1); }
        .pg-cta__bg { background:radial-gradient(ellipse at 14% 110%,rgba(56,189,248,.3),transparent 55%),radial-gradient(ellipse at 92% -10%,rgba(99,102,241,.38),transparent 55%); }
        .pg-cta__button:after { animation:none; }
        .pg-cta__button:hover:after { left:140%; transition:left .8s ease; }

        /* ---------- RESPONSIVE ---------- */
        @media(max-width:1100px) {
          .pg-category { padding:0 12px; font-size:13px; }
          .pg-spot { padding-left:34px; }
          .pg-gallery-intro { flex-wrap:wrap; }
          .pg-stats { margin-left:0; width:100%; justify-content:space-around; }
          .pg-cta__panel { padding-left:210px; gap:22px; }
        }
        @media(max-width:1000px) {
          .pg-hero__inner { grid-template-columns:1fr 1fr; }
          .pg-cube-stage { transform:scale(.82); }
          .pg-hero-note { right:-6px; width:108px; }
        }
        @media(max-width:700px) {
          .pg-container { width:calc(100% - 36px); }
          .pg-hero__inner { display:flex; flex-direction:column; align-items:stretch; gap:0; padding-top:44px; padding-bottom:46px; }
          .pg-hero__copy { max-width:100%; }
          .pg-hero h1 { font-size:clamp(3.2rem,16vw,4.6rem); }
          .pg-hero__copy>p { font-size:15px; }
          .pg-button { min-height:48px; font-size:13px; }
          .pg-hero__visual { min-height:340px; margin-top:20px; }
          .pg-cube-stage { height:340px; transform:scale(.72); }
          .pg-hero-note { top:0; right:-4px; width:96px; padding:14px 12px 10px; }
          .pg-hero-note p { font-size:11px; }
          .pg-float { display:none; }
          .pg-cube-hint { font-size:11px; }
          .pg-spot-wrap { padding-top:34px; }
          .pg-spot { --cw:200px; grid-template-columns:1fr; gap:0; min-height:0; padding:22px 18px 28px; border-radius:24px; }
          .pg-spot__stage { order:-1; height:320px; }
          .pg-spot__body { min-height:176px; }
          .pg-spot__text h2 { font-size:1.8rem; }
          .pg-spot__text p { max-width:none; font-size:14px; }
          .pg-spot__nav button { width:42px; height:42px; }
          .pg-reel-section { padding:20px 0 22px; }
          .pg-reel-topline,.pg-closing-reel__label { width:calc(100% - 36px); font-size:7px; letter-spacing:.13em; }
          .pg-marquee__item { width:142px; height:83px; }
          .pg-marquee__track { gap:9px; animation:none !important; transform:none !important; }
          .pg-spot__bg img { filter:none; }
          .pg-spot__glow, .pg-cube-glow { filter:none; opacity:.45; }
          .pg-stats, .pg-spot, .pg-button--secondary { backdrop-filter:none; -webkit-backdrop-filter:none; }
          .pg-photo, .pg-marquee__item { will-change:auto; }
          .pg-marquee__item span { backdrop-filter:none; -webkit-backdrop-filter:none; }
          .pg-tabs { padding-top:26px; }
          .pg-category-row { overflow-x:auto; justify-content:flex-start; gap:2px; margin-right:-18px; padding:7px 18px 7px 7px; border-radius:99px 0 0 99px; scrollbar-width:none; }
          .pg-category-row::-webkit-scrollbar { display:none; }
          .pg-category { flex:none; min-height:46px; padding:0 16px; font-size:13px; }
          .pg-gallery-section { padding-top:30px; }
          .pg-gallery-intro { display:block; }
          .pg-gallery-desc { margin-top:14px; padding:0; border:0; flex:none; font-size:13px; }
          .pg-stats { margin-top:18px; padding:14px 4px; border-radius:18px; }
          .pg-stat { flex-direction:column; align-items:flex-start; gap:6px; padding:0 12px; }
          .pg-stat svg { width:26px; height:26px; }
          .pg-stat strong { font-size:17px; }
          .pg-stat span { font-size:12px; }
          .pg-mosaic { display:grid; grid-template-columns:1fr 1fr; grid-auto-rows:150px; grid-auto-flow:dense; gap:8px; height:auto; }
          .pg-mosaic__mid { display:contents; }
          .pg-m-top,.pg-m-bottom { grid-column:auto; }
          .pg-more { grid-template-columns:1fr 1fr; grid-auto-rows:150px; gap:8px; margin-top:8px; }
          .pg-m-campus,.pg-m-ajay { grid-row:span 2; }
          .pg-photo { border-radius:12px; }
          .pg-cta { padding-bottom:46px; }
          .pg-cta__panel { flex-direction:column; align-items:flex-start; gap:16px; padding:92px 22px 24px; border-radius:30px; }
          .pg-cta__clap { left:22px; top:-34px; width:128px; height:124px; }
          .pg-cta__divider { display:none; }
          .pg-cta__button { width:100%; justify-content:center; }
          .pg-lightbox { padding:12px; }
          .pg-lightbox__panel { border-radius:13px; }
          .pg-lightbox__panel>img { max-height:72vh; }
          .pg-lightbox__caption { display:grid; gap:5px; padding:12px 15px; }
          .pg-lightbox__caption small { margin:0; }
          .pg-lightbox__arrow { width:38px; height:38px; }
        }
        @media(prefers-reduced-motion:reduce) {
          .pg-page *, .pg-page *:before, .pg-page *:after { animation-duration:.01ms!important; animation-iteration-count:1!important; scroll-behavior:auto!important; transition-duration:.01ms!important; }
        }
      `}</style>
      </main>
    </MotionConfig>
  );
}
