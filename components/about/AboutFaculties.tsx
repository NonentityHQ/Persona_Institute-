"use client";

import Image from "next/image";
import { m } from "framer-motion";
import { ArrowRight, BadgeCheck, Crown, GraduationCap, Users } from "lucide-react";
import TransitionLink from "@/components/motion/TransitionLink";
import { DUR, EASE_OUT, STAGGER, fadeUp, staggerParent } from "@/lib/motion";
import { DEFAULT_FACULTIES, type FacultyMember } from "@/lib/faculty";

const card = {
  hidden: { opacity: 0, y: 26, scale: 0.98 },
  show: { opacity: 1, y: 0, scale: 1, transition: { duration: DUR.reveal, ease: EASE_OUT } },
};

/** Drawn when a faculty member has no portrait yet. */
function Silhouette() {
  return (
    <svg viewBox="0 0 300 380" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="aboutFacBg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffe6d6" /><stop offset="1" stopColor="#ffc9ad" /></linearGradient>
        <linearGradient id="aboutFacFg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ff7a45" /><stop offset="1" stopColor="#e8431f" /></linearGradient>
      </defs>
      <rect width="300" height="380" fill="url(#aboutFacBg)" />
      <circle cx="150" cy="140" r="52" fill="url(#aboutFacFg)" opacity=".85" />
      <path d="M44 380 C48 280 92 236 150 236 S252 280 256 380Z" fill="url(#aboutFacFg)" opacity=".85" />
    </svg>
  );
}

/**
 * "Our Faculties" preview for the About page.
 * Uses the same members as /faculties (Sanity first, built-in defaults otherwise),
 * so editing a faculty member in the Studio updates both places.
 */
export default function AboutFaculties({ members }: { members?: FacultyMember[] }) {
  const list = (members && members.length ? members : DEFAULT_FACULTIES).slice(0, 4);

  return (
    <m.section
      id="faculties"
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.08, margin: "0px 0px -4% 0px" }}
      variants={fadeUp}
      className="relative mx-auto max-w-[1440px] px-5 py-8 lg:px-10"
    >
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <span className="rounded-full bg-[#fff0df] px-3 py-1 text-[10px] font-extrabold tracking-wider text-[#f04c20]">OUR FACULTIES</span>
          <h2 className="mt-3 text-2xl font-black tracking-tight sm:text-3xl">
            Meet the Educators <span className="bg-gradient-to-r from-[#ff4a16] to-[#ff7014] bg-clip-text text-transparent">Behind Persona</span>
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#52658d]">
            Experienced mentors, led by Ajay Sir, who make English learning simple, practical and result-oriented.
          </p>
        </div>
        <TransitionLink
          href="/faculties"
          className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#ff6840] bg-white px-5 py-2.5 text-sm font-bold text-[#102d70] shadow-sm transition hover:-translate-y-0.5 hover:bg-orange-50"
        >
          View All Faculties <ArrowRight size={16} />
        </TransitionLink>
      </div>

      <m.div
        variants={staggerParent(STAGGER * 1.4)}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.15 }}
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        {list.map((f) => (
          <m.article key={f.id} variants={card} className="group h-full">
            <TransitionLink
              href="/faculties"
              aria-label={`${f.name}, ${f.role}. Open Our Faculties`}
              className="relative flex h-full flex-col overflow-hidden rounded-[24px] border border-orange-100 bg-white shadow-[0_14px_38px_rgba(20,40,90,.08)] transition duration-300 hover:-translate-y-1.5 hover:shadow-[0_24px_52px_rgba(20,40,90,.16)]"
            >
              <div className="relative aspect-[4/4.4] overflow-hidden bg-orange-50">
                {f.image ? (
                  <Image
                    src={f.image}
                    alt={f.name}
                    fill
                    sizes="(min-width:1024px) 22vw, (min-width:640px) 46vw, 92vw"
                    className="object-cover transition duration-700 group-hover:scale-[1.05]"
                    style={{ objectPosition: f.imagePosition }}
                  />
                ) : (
                  <Silhouette />
                )}
                <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-[#0b1f55]/85 via-[#0b1f55]/35 to-transparent" />
                {f.crown && (
                  <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-extrabold tracking-wide text-[#f04422] shadow">
                    <Crown size={12} fill="currentColor" className="text-amber-500" /> FOUNDER
                  </span>
                )}
                <div className="absolute inset-x-0 bottom-0 p-4 text-white">
                  <h3 className="flex items-center gap-1.5 text-lg font-extrabold leading-tight">
                    <span className="truncate">{f.name}</span>
                    <BadgeCheck size={18} className="shrink-0 text-[#38b6ff]" fill="#1d9bf0" stroke="#fff" />
                  </h3>
                  <p className="mt-0.5 text-xs font-bold text-[#ffd2bd]">{f.role}</p>
                </div>
              </div>

              <div className="flex flex-1 flex-col p-4">
                <p className="line-clamp-2 text-xs leading-relaxed text-[#52658d]">{f.bio}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {f.tags.map((tag) => (
                    <span key={tag} className="rounded-full bg-[#fff0e8] px-2.5 py-1 text-[10px] font-bold text-[#e2491d]">{tag}</span>
                  ))}
                </div>
                {(f.years || f.learners) && (
                  <ul className="mt-3 grid gap-1 text-[11px] font-semibold text-[#284779]">
                    {f.years && <li className="flex items-center gap-2"><GraduationCap size={14} className="text-[#f04422]" />{f.years}</li>}
                    {f.learners && <li className="flex items-center gap-2"><Users size={14} className="text-[#f04422]" />{f.learners}</li>}
                  </ul>
                )}
                <span className="mt-auto inline-flex items-center gap-1.5 pt-3 text-xs font-extrabold text-[#f04422]">
                  View profile <ArrowRight size={14} className="transition-transform duration-200 group-hover:translate-x-1" />
                </span>
              </div>
            </TransitionLink>
          </m.article>
        ))}
      </m.div>
    </m.section>
  );
}
