'use client';

import { useEffect, useId, useMemo, useRef, useState, type FormEvent } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, m } from 'framer-motion';
import { CalendarDays, CheckCircle2, Clock, GraduationCap, Loader2, Mail, MapPin, MessageCircle, Phone, ShieldCheck, User, X } from 'lucide-react';
import { EASE_OUT } from '@/lib/motion';

export type Center = { name: string; address: string; mapsUrl: string };

const LEVELS = ['Beginner', 'Intermediate', 'Advanced', 'Not sure'];
const SLOTS = ['Morning', 'Afternoon', 'Evening', 'Any time'];

type Form = { name: string; phone: string; email: string; level: string; date: string; slot: string; message: string; consent: boolean; website: string };
const EMPTY: Form = { name: '', phone: '', email: '', level: 'Not sure', date: '', slot: 'Any time', message: '', consent: false, website: '' };
type Errors = Partial<Record<'name' | 'phone' | 'email' | 'consent', string>>;

const digits = (v: string) => v.replace(/\D/g, '');
const normalizePhone = (v: string) => { let d = digits(v); if (d.length === 12 && d.startsWith('91')) d = d.slice(2); if (d.length === 11 && d.startsWith('0')) d = d.slice(1); return d; };
const waHref = (number: string) => { const d = digits(number); return `https://wa.me/${d.length === 10 ? `91${d}` : d}`; };
const niceDate = (iso: string) => { if (!iso) return ''; const [y, mo, d] = iso.split('-').map(Number); return new Date(y, mo - 1, d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }); };

export default function OfflineDemoModal({ open, onClose, whatsapp, center: CENTER }: { open: boolean; onClose: () => void; whatsapp: string; center: Center }) {
  const uid = useId();
  // Rendered in <body>: a transformed ancestor (scroll-reveal) would otherwise trap `position: fixed` and the navbar would cover the top.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const [form, setForm] = useState<Form>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');
  const [saved, setSaved] = useState(false);
  const [serverError, setServerError] = useState('');
  const firstRef = useRef<HTMLInputElement>(null);
  const today = useMemo(() => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!open) return;
    const prevFocus = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    const t = window.setTimeout(() => firstRef.current?.focus(), 80);
    return () => { window.clearTimeout(t); document.removeEventListener('keydown', onKey); document.body.style.overflow = prevOverflow; prevFocus?.focus?.(); };
  }, [open, onClose]);

  // Fresh form each time it is opened (but keep the success screen until closed).
  useEffect(() => { if (open) { setForm(EMPTY); setErrors({}); setState('idle'); setServerError(''); setSaved(false); } }, [open]);

  const set = <K extends keyof Form>(k: K, v: Form[K]) => { setForm((f) => ({ ...f, [k]: v })); if (k in errors) setErrors((e) => ({ ...e, [k]: undefined })); };

  const message = () => [
    'Hello Persona Institute! I want to book a *Free Offline Demo Class*.',
    `Name: ${form.name}`, `Mobile: ${normalizePhone(form.phone)}`, form.email && `Email: ${form.email}`,
    `English level: ${form.level}`, form.date && `Preferred date: ${niceDate(form.date)}`, `Preferred time: ${form.slot}`,
    `Center: ${CENTER.name}`, form.message && `Note: ${form.message}`,
  ].filter(Boolean).join('\n');
  const whatsappUrl = `${waHref(whatsapp)}?text=${encodeURIComponent(message())}`;

  const validate = (): Errors => {
    const e: Errors = {};
    if (form.name.trim().length < 2) e.name = 'Please enter your name.';
    if (!/^[6-9]\d{9}$/.test(normalizePhone(form.phone))) e.phone = 'Enter a valid 10-digit mobile number.';
    if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) e.email = 'Enter a valid email or leave it empty.';
    if (!form.consent) e.consent = 'Please tick this box so we can contact you about the demo.';
    return e;
  };

  const submit = async (ev: FormEvent) => {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) { (document.querySelector(`[data-bad="true"] input`) as HTMLElement | null)?.focus(); return; }
    setState('sending'); setServerError('');
    try {
      const res = await fetch('/api/demo-request', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, phone: normalizePhone(form.phone), center: CENTER.name }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) { setServerError(data.error || 'Could not send the request. Please try again or use WhatsApp.'); setState('error'); return; }
      setSaved(Boolean(data.saved)); setState('done');
    } catch {
      setServerError('Network problem. Please try again or send your details on WhatsApp.'); setState('error');
    }
  };

  if (!mounted) return null;
  return createPortal(
    <AnimatePresence>
      {open && (
        <m.div className="lm-modal" role="presentation" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
          <m.div role="dialog" aria-modal="true" aria-labelledby={`${uid}-t`} className="lm-sheet" initial={{ opacity: 0, y: 40, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 24, scale: 0.97 }} transition={{ duration: 0.35, ease: EASE_OUT }}>
            <div className="relative overflow-hidden rounded-t-[28px] bg-gradient-to-r from-[#ff1f45] to-[#d80f3a] px-6 py-5 text-white sm:px-8">
              <button type="button" onClick={onClose} aria-label="Close" className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full bg-white/20 transition hover:bg-white/35"><X size={19} /></button>
              <p className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-[.16em] text-white/90"><GraduationCap size={16} /> Offline Classes</p>
              <h2 id={`${uid}-t`} className="mt-1 pr-10 text-2xl font-black leading-tight sm:text-3xl">Book Your Free Demo Class</h2>
              <p className="mt-1 text-sm text-white/90">Visit our center, experience our teaching style and then decide.</p>
            </div>

            {state === 'done' ? (
              <div className="px-6 py-8 text-center sm:px-8" role="status">
                <m.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 16 }} className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-green-50 text-green-600"><CheckCircle2 size={46} /></m.div>
                <h3 className="mt-4 text-2xl font-black text-[#0f2a63]">{saved ? 'Request received!' : 'Almost done!'}</h3>
                <p className="mx-auto mt-2 max-w-md text-[15px] leading-relaxed text-[#4b5e86]">
                  {saved
                    ? `Thank you, ${form.name.trim().split(' ')[0]}. Our team will call you on ${normalizePhone(form.phone)} to confirm your demo slot.`
                    : 'Tap the button below to send your details on WhatsApp. Our team will reply and confirm your demo slot.'}
                </p>
                <dl className="mx-auto mt-5 grid max-w-md gap-2 rounded-2xl bg-[#f4f7ff] p-4 text-left text-sm text-[#26376b]">
                  <div className="flex gap-2"><CalendarDays size={17} className="mt-0.5 shrink-0 text-[#e8143c]" /><span>{form.date ? niceDate(form.date) : 'Date to be confirmed'} · {form.slot}</span></div>
                  <div className="flex gap-2"><MapPin size={17} className="mt-0.5 shrink-0 text-[#e8143c]" /><span>{CENTER.address}</span></div>
                </dl>
                <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
                  <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="lm-btn lm-btn--red"><MessageCircle size={19} /> {saved ? 'Also message on WhatsApp' : 'Send on WhatsApp'}</a>
                  <button type="button" onClick={onClose} className="lm-btn lm-btn--white border border-slate-200">Close</button>
                </div>
              </div>
            ) : (
              <form onSubmit={submit} noValidate className="space-y-4 px-6 py-6 sm:px-8">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="lm-field" htmlFor={`${uid}-n`}>Student name <span className="text-[#e8143c]">*</span></label>
                    <div className="lm-input" data-bad={Boolean(errors.name)}><User size={18} /><input ref={firstRef} id={`${uid}-n`} name="name" autoComplete="name" value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="Enter full name" maxLength={80} aria-invalid={Boolean(errors.name)} /></div>
                    {errors.name && <p className="lm-err" role="alert">{errors.name}</p>}
                  </div>
                  <div>
                    <label className="lm-field" htmlFor={`${uid}-p`}>Mobile number <span className="text-[#e8143c]">*</span></label>
                    <div className="lm-input" data-bad={Boolean(errors.phone)}><Phone size={18} /><span className="border-r border-slate-200 pr-2 text-sm font-semibold">+91</span><input id={`${uid}-p`} name="phone" type="tel" inputMode="numeric" autoComplete="tel-national" value={form.phone} onChange={(e) => set('phone', e.target.value)} placeholder="10-digit number" maxLength={14} aria-invalid={Boolean(errors.phone)} /></div>
                    {errors.phone && <p className="lm-err" role="alert">{errors.phone}</p>}
                  </div>
                </div>

                <div>
                  <label className="lm-field" htmlFor={`${uid}-e`}>Email <span className="font-medium text-slate-400">(optional)</span></label>
                  <div className="lm-input" data-bad={Boolean(errors.email)}><Mail size={18} /><input id={`${uid}-e`} name="email" type="email" autoComplete="email" value={form.email} onChange={(e) => set('email', e.target.value)} placeholder="you@example.com" maxLength={120} aria-invalid={Boolean(errors.email)} /></div>
                  {errors.email && <p className="lm-err" role="alert">{errors.email}</p>}
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="lm-field" htmlFor={`${uid}-l`}>Your English level</label>
                    <div className="lm-input"><GraduationCap size={18} /><select id={`${uid}-l`} value={form.level} onChange={(e) => set('level', e.target.value)}>{LEVELS.map((x) => <option key={x}>{x}</option>)}</select></div>
                  </div>
                  <div>
                    <label className="lm-field" htmlFor={`${uid}-s`}>Preferred time</label>
                    <div className="lm-input"><Clock size={18} /><select id={`${uid}-s`} value={form.slot} onChange={(e) => set('slot', e.target.value)}>{SLOTS.map((x) => <option key={x}>{x}</option>)}</select></div>
                  </div>
                </div>

                <div>
                  <label className="lm-field" htmlFor={`${uid}-d`}>Preferred date <span className="font-medium text-slate-400">(optional)</span></label>
                  <div className="lm-input"><CalendarDays size={18} /><input id={`${uid}-d`} type="date" min={today} value={form.date} onChange={(e) => set('date', e.target.value)} /></div>
                </div>

                <div className="flex items-start gap-3 rounded-2xl bg-[#f4f7ff] p-3.5 text-sm text-[#26376b]">
                  <MapPin size={19} className="mt-0.5 shrink-0 text-[#e8143c]" />
                  <span><b>{CENTER.name}</b><br /><span className="text-[#4b5e86]">{CENTER.address}</span></span>
                </div>

                <div>
                  <label className="lm-field" htmlFor={`${uid}-m`}>Anything we should know? <span className="font-medium text-slate-400">(optional)</span></label>
                  <div className="lm-input"><textarea id={`${uid}-m`} rows={2} value={form.message} onChange={(e) => set('message', e.target.value)} placeholder="Goal, batch timing or any question" maxLength={500} className="resize-y" /></div>
                </div>

                {/* honeypot: hidden from people, bots fill it */}
                <div aria-hidden="true" style={{ position: 'absolute', left: '-9999px', height: 0, overflow: 'hidden' }}>
                  <label>Website<input tabIndex={-1} autoComplete="off" value={form.website} onChange={(e) => set('website', e.target.value)} /></label>
                </div>

                <div>
                  <label className="flex cursor-pointer items-start gap-3 rounded-2xl border-2 border-[#ffd3dc] bg-[#fff5f8] p-3.5 text-sm leading-snug text-[#26376b]" data-bad={Boolean(errors.consent)}>
                    <input type="checkbox" checked={form.consent} onChange={(e) => set('consent', e.target.checked)} aria-invalid={Boolean(errors.consent)} className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer accent-[#e8143c]" />
                    <span><ShieldCheck size={16} className="mr-1 inline text-[#e8143c]" /><b>I agree to be contacted</b> by Persona Institute on call, SMS or WhatsApp about this demo class, and allow them to use my details only for this purpose. <span className="text-[#e8143c]">*</span></span>
                  </label>
                  {errors.consent && <p className="lm-err" role="alert">{errors.consent}</p>}
                </div>

                {state === 'error' && (
                  <div role="alert" className="rounded-2xl bg-red-50 p-3.5 text-sm text-red-800">
                    {serverError} <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="font-extrabold underline">Send on WhatsApp instead</a>
                  </div>
                )}

                <button type="submit" disabled={state === 'sending'} className="lm-btn lm-btn--red w-full disabled:opacity-70">
                  {state === 'sending' ? <><Loader2 size={20} className="animate-spin" /> Sending…</> : <>Book Free Demo Class</>}
                </button>
                <p className="text-center text-xs text-slate-400">No payment needed. We will never share your details.</p>
              </form>
            )}
          </m.div>
        </m.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
