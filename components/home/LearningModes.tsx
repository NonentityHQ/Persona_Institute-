'use client';

import { useCallback, useMemo, useState } from 'react';
import Image from 'next/image';
import { m, useReducedMotion } from 'framer-motion';
import { useFinePointer } from '@/components/motion/useFinePointer';
import {
  ArrowRight, BarChart3, CalendarDays, GraduationCap, Layers, MapPin, MessageCircleQuestion, MonitorSmartphone, Play, User, Users, Wifi,
} from 'lucide-react';
import Reveal3D from '@/components/home3d/Reveal3D';
import { useRouteTransition } from '@/components/motion/RouteTransition';
import OfflineDemoModal, { type Center } from './OfflineDemoModal';
import { sanityFieldAttribute } from '@/lib/sanity/visual';
import { DEFAULT_LEARNING_MODES, type LearningModesContent } from '@/lib/learning-modes';
import '../../app/learning-modes.css';

const ONLINE_ICONS = [Play, Layers, MonitorSmartphone, MessageCircleQuestion];
const OFFLINE_ICONS = [Users, User, Layers, BarChart3];
const STEP_ICONS = [CalendarDays, MapPin, Users];
const DOC = 'learningModesSettings';
const edit = (path: string) => sanityFieldAttribute(DOC, DOC, path);

/** `address` and `whatsapp` come from the same Site Settings the Contact page uses. */
export default function LearningModes({ whatsapp, address, content = DEFAULT_LEARNING_MODES }: { whatsapp: string; address: string; content?: LearningModesContent }) {
  const { online, offline, demo } = content;
  const { navigate } = useRouteTransition();
  const finePointer = useFinePointer();
  const reducedMotion = useReducedMotion();
  const decorativeMotion = finePointer && !reducedMotion;
  const [formOpen, setFormOpen] = useState(false);
  const open = useCallback(() => setFormOpen(true), []);
  const close = useCallback(() => setFormOpen(false), []);

  const center: Center = useMemo(() => ({
    name: content.offline.centerName,
    address,
    mapsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`Persona Institute, ${address}`)}`,
  }), [address, content.offline.centerName]);

  return (
    <section id="courses" className="lm section-wrap h3d-section">
      <Reveal3D>
        <div className="flex items-center justify-center gap-4">
          <i className="lm-line" aria-hidden="true" />
          <span className="lm-pill" data-sanity={edit('pill')}><GraduationCap size={22} /> {content.pill}</span>
          <i className="lm-line lm-line--r" aria-hidden="true" />
        </div>
        <h2 className="lm-title mt-5 text-center" data-sanity={edit('titleBefore')}>{content.titleBefore} <span className="lm-red">{content.titleAccent}</span></h2>
        <p data-sanity={edit('intro')} className="mx-auto mt-3 max-w-3xl text-center text-[15px] leading-relaxed text-[#26376b] sm:text-[16.5px]">
          {content.intro}
        </p>
      </Reveal3D>

      <div className="relative mt-7 grid gap-5 lg:grid-cols-2 lg:gap-7">
        {/* ---------------- ONLINE ---------------- */}
        <Reveal3D from="left">
          <m.article whileHover={decorativeMotion ? { y: -6 } : undefined} transition={{ type: 'spring', stiffness: 300, damping: 22 }} className="lm-card lm-card--online h-full">
            <div className="flex h-full flex-col">
              <span className="lm-tag w-fit"><Wifi size={18} /> {online.tag}</span>
              <h3 className="lm-h3" data-sanity={edit('onlineTitle')}>{online.title} <span className="lm-red">{online.accent}</span></h3>
              <p className="lm-desc" data-sanity={edit('onlineDescription')}>{online.description}</p>
              <div className="lm-split">
                <div className="lm-left">
                  <ul className="lm-list">
                    {online.features.slice(0, 4).map((label, i) => {
                      const Icon = ONLINE_ICONS[i % ONLINE_ICONS.length];
                      return <li key={label + i} className="lm-li"><span className="lm-ico"><Icon size={20} className="text-[#e8143c]" /></span>{label}</li>;
                    })}
                  </ul>
                </div>
                <m.div className="lm-fig" animate={decorativeMotion ? { y: [0, -5, 0] } : undefined} transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}>
                  <div className="lm-frame" data-sanity={edit('onlineImage')}><Image src={online.image} alt={online.imageAlt} width={640} height={860} className="lm-img lm-img--online" sizes="(min-width: 1024px) 24vw, (min-width: 560px) 44vw, 92vw" /></div>
                </m.div>
              </div>
              <div className="lm-actions">
                <button type="button" onClick={() => navigate('/courses')} className="lm-btn lm-btn--red w-full sm:w-auto">{online.primaryButton} <ArrowRight size={18} /></button>
                <button type="button" onClick={() => navigate('/free-tests')} className="lm-btn lm-btn--white w-full sm:w-auto"><Play size={17} className="text-[#e8143c]" fill="currentColor" /> {online.secondaryButton}</button>
              </div>
            </div>
          </m.article>
        </Reveal3D>

        {/* "or" badge: between the cards on desktop, between the stacked cards on mobile */}
        <div className="pointer-events-none z-20 -my-1 flex justify-center lg:absolute lg:left-1/2 lg:top-[50%] lg:my-0 lg:-translate-x-1/2 lg:-translate-y-1/2" aria-hidden="true">
          <span className="lm-or">or</span>
        </div>

        {/* ---------------- OFFLINE ---------------- */}
        <Reveal3D from="right" delay={100}>
          <m.article whileHover={decorativeMotion ? { y: -6 } : undefined} transition={{ type: 'spring', stiffness: 300, damping: 22 }} className="lm-card lm-card--offline h-full">
            <div className="flex h-full flex-col">
              <span className="lm-tag w-fit"><MapPin size={18} /> {offline.tag}</span>
              <h3 className="lm-h3" data-sanity={edit('offlineTitle')}>{offline.title} <span className="lm-red">{offline.accent}</span></h3>
              <p className="lm-desc" data-sanity={edit('offlineDescription')}>{offline.description}</p>
              <div className="lm-split">
                <div className="lm-left">
                  <ul className="lm-list">
                    {offline.features.slice(0, 4).map((label, i) => {
                      const Icon = OFFLINE_ICONS[i % OFFLINE_ICONS.length];
                      return <li key={label + i} className="lm-li"><span className="lm-ico"><Icon size={20} className="text-[#2b4fd6]" /></span>{label}</li>;
                    })}
                  </ul>
                  <a href={center.mapsUrl} target="_blank" rel="noopener noreferrer" className="lm-addr">
                    <MapPin size={16} />
                    <span><b>{center.name}</b><br />{center.address}</span>
                  </a>
                </div>
                <m.div className="lm-fig" animate={decorativeMotion ? { y: [0, -5, 0] } : undefined} transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}>
                  <div className="lm-frame" data-sanity={edit('offlineImage')}><Image src={offline.image} alt={offline.imageAlt} width={640} height={860} className="lm-img lm-img--offline" sizes="(min-width: 1024px) 24vw, (min-width: 560px) 44vw, 92vw" /></div>
                </m.div>
              </div>
              <div className="lm-actions">
                <button type="button" onClick={open} className="lm-btn lm-btn--navy w-full sm:w-auto">{offline.primaryButton} <ArrowRight size={18} /></button>
                <a href={center.mapsUrl} target="_blank" rel="noopener noreferrer" className="lm-btn lm-btn--white w-full sm:w-auto"><MapPin size={18} className="text-[#e8143c]" /> {offline.secondaryButton}</a>
              </div>
            </div>
          </m.article>
        </Reveal3D>
      </div>

      {/* ---------------- DEMO STRIP ---------------- */}
      <Reveal3D delay={80}>
        <div className="lm-strip mt-5 lg:mt-6">
          <div className="grid items-center gap-5 lg:grid-cols-[auto_1.25fr_1.1fr_auto] lg:gap-8">
            <m.div className="mx-auto w-[96px] lg:w-[120px]" animate={decorativeMotion ? { rotate: [-3, 3, -3], y: [0, -4, 0] } : undefined} transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}>
              <Image src="/images/learning-mode/calendar.webp" alt="" width={148} height={140} className="h-auto w-full" sizes="120px" />
            </m.div>
            <div className="text-center lg:text-left">
              <span className="lm-tag !px-3.5 !py-2 !text-[13px]"><Users size={16} /> {demo.tag}</span>
              <h3 data-sanity={edit('demoTitle')} className="mt-3 text-[clamp(1.5rem,2.6vw,2.2rem)] font-black leading-tight tracking-tight">{demo.title} <span className="lm-red">{demo.accent}</span></h3>
              <p data-sanity={edit('demoText')} className="mt-2 text-[15px] leading-relaxed text-[#26376b]">{demo.text}</p>
            </div>
            <div className="grid grid-cols-3 lg:border-l lg:border-[#f0c4d0] lg:pl-6">
              {demo.steps.slice(0, 3).map((step, i) => {
                const Icon = STEP_ICONS[i % STEP_ICONS.length];
                const [a, b] = step.split('|');
                return <div key={step + i} className="lm-step"><Icon size={30} className="text-[#e8143c]" /><span>{a}{b ? <><br />{b}</> : null}</span></div>;
              })}
            </div>
            <button type="button" onClick={open} className="lm-btn lm-btn--red w-full lg:w-auto">{demo.button} <ArrowRight size={20} /></button>
          </div>
        </div>
      </Reveal3D>

      <OfflineDemoModal open={formOpen} onClose={close} whatsapp={whatsapp} center={center} />
    </section>
  );
}
