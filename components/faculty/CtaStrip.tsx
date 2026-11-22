'use client';

import { ArrowRight } from 'lucide-react';
import TransitionLink from '@/components/motion/TransitionLink';
import Magnetic from '@/components/motion/Magnetic';
import type { FacultyPageContent } from '@/lib/faculty';

export default function CtaStrip({ content }: { content: FacultyPageContent }) {


  return (
    <div className="fac-cta">
      <div className="grid items-center gap-6 md:grid-cols-[auto_1fr_auto] md:gap-8">
        <svg viewBox="0 0 220 150" className="mx-auto h-[118px] w-[170px]" aria-hidden="true">
          <defs>
            <linearGradient id="facBk1" x1="0" x2="1"><stop offset="0" stopColor="#6a3df0" /><stop offset="1" stopColor="#9b6bff" /></linearGradient>
            <linearGradient id="facBk2" x1="0" x2="1"><stop offset="0" stopColor="#2f8cff" /><stop offset="1" stopColor="#66b4ff" /></linearGradient>
          </defs>
          <g data-books>
            <rect x="26" y="104" width="150" height="24" rx="5" fill="url(#facBk1)" />
            <rect x="26" y="104" width="150" height="6" rx="3" fill="#fff" opacity=".35" />
            <rect x="34" y="80" width="140" height="24" rx="5" fill="url(#facBk2)" />
            <rect x="34" y="80" width="140" height="6" rx="3" fill="#fff" opacity=".4" />
            <rect x="44" y="58" width="118" height="22" rx="5" fill="#2c3a99" />
            <rect x="44" y="58" width="118" height="5" rx="3" fill="#fff" opacity=".25" />
          </g>
          <g data-cap>
            <path d="M104 6 L184 36 L104 66 L24 36Z" fill="#1d2a72" />
            <path d="M62 52 V74 C62 86 146 86 146 74 V52 L104 66Z" fill="#2c3a99" />
            <path d="M104 6 L184 36 L104 66 L24 36Z" fill="none" stroke="#fff" strokeOpacity=".25" />
            <g data-tassel><path d="M178 38 V70" stroke="#f5b82e" strokeWidth="3" strokeLinecap="round" /><rect x="173" y="68" width="10" height="16" rx="3" fill="#f5b82e" /></g>
          </g>
        </svg>

        <div className="border-[#c8cef2] md:border-l md:pl-8">
          <h3 className="text-[clamp(1.5rem,2.4vw,2.1rem)] font-extrabold leading-[1.1] tracking-tight">{content.ctaTitle.split('\n').map((line, i) => <span key={i} className="block">{line}</span>)}</h3>
          <p className="mt-2 max-w-sm text-[15.5px] leading-relaxed text-[#3c4777]">{content.ctaDescription}</p>
        </div>

        <Magnetic className="justify-self-center md:justify-self-end">
          <TransitionLink href={content.ctaButtonUrl} className="fac-btn-cta">{content.ctaButtonLabel} <ArrowRight size={22} /></TransitionLink>
        </Magnetic>
      </div>
    </div>
  );
}
