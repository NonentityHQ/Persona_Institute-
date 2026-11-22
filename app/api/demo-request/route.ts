import { NextResponse } from 'next/server';
import { createClient } from 'next-sanity';
import { apiVersion, dataset, projectId, sanityConfigured } from '@/lib/sanity/client';

export const runtime = 'nodejs';

const LEVELS = ['Beginner', 'Intermediate', 'Advanced', 'Not sure'];
const SLOTS = ['Morning', 'Afternoon', 'Evening', 'Any time'];

// Tiny in-memory throttle (per server instance): 5 requests / 10 min / IP.
const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < 10 * 60 * 1000);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 2000) hits.clear();
  return recent.length > 5;
}

const clean = (v: unknown, max: number) => (typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max) : '');

export async function POST(req: Request) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  if (limited(ip)) return NextResponse.json({ ok: false, error: 'Too many requests. Please try again in a few minutes.' }, { status: 429 });

  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return NextResponse.json({ ok: false, error: 'Invalid request.' }, { status: 400 }); }

  // Honeypot: real users never fill this hidden field.
  if (clean(body.website, 50)) return NextResponse.json({ ok: true, saved: false });

  const name = clean(body.name, 80);
  let phone = clean(body.phone, 20).replace(/\D/g, '');
  if (phone.length === 12 && phone.startsWith('91')) phone = phone.slice(2);
  if (phone.length === 11 && phone.startsWith('0')) phone = phone.slice(1);
  const email = clean(body.email, 120);
  const level = LEVELS.includes(clean(body.level, 30)) ? clean(body.level, 30) : 'Not sure';
  const slot = SLOTS.includes(clean(body.slot, 30)) ? clean(body.slot, 30) : 'Any time';
  const date = /^\d{4}-\d{2}-\d{2}$/.test(clean(body.date, 12)) ? clean(body.date, 12) : '';
  const message = clean(body.message, 500);
  const center = clean(body.center, 120) || 'Khandwa';
  const consent = body.consent === true;

  if (name.length < 2) return NextResponse.json({ ok: false, error: 'Please enter your name.' }, { status: 400 });
  if (!/^[6-9]\d{9}$/.test(phone)) return NextResponse.json({ ok: false, error: 'Please enter a valid 10-digit mobile number.' }, { status: 400 });
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return NextResponse.json({ ok: false, error: 'Please enter a valid email or leave it empty.' }, { status: 400 });
  if (!consent) return NextResponse.json({ ok: false, error: 'Please tick the consent box to continue.' }, { status: 400 });

  const token = process.env.SANITY_API_WRITE_TOKEN;
  if (!sanityConfigured || !token) {
    // Not configured to store leads: the client then offers the WhatsApp hand-off.
    return NextResponse.json({ ok: true, saved: false });
  }

  try {
    const writer = createClient({ projectId, dataset, apiVersion, token, useCdn: false, perspective: 'raw' });
    await writer.create({
      _type: 'demoRequest',
      name, phone, email: email || undefined, level, preferredDate: date || undefined, preferredSlot: slot,
      center, message: message || undefined, consent: true, status: 'new', source: 'home-offline-demo',
      submittedAt: new Date().toISOString(),
    });
    return NextResponse.json({ ok: true, saved: true });
  } catch (e) {
    console.error('[demo-request] save failed', e);
    return NextResponse.json({ ok: true, saved: false });
  }
}
