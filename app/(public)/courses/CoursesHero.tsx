import Image from 'next/image';
import TransitionLink from '@/components/motion/TransitionLink';
import CountUp from '@/components/motion/CountUp';
import { ArrowRight, Crown, FileText, Headphones, Star, Users, Video } from 'lucide-react';

/* ---------- small inline icons (outline style, orange) ---------- */

function PdfIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M14 2H7a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7z" />
      <path d="M14 2v5h5" />
      <rect x="2.2" y="13" width="11" height="6" rx="1.2" fill="#fff" />
      <text x="7.7" y="17.6" textAnchor="middle" fontSize="4.6" fontWeight="800" fill="currentColor" stroke="none" fontFamily="Arial, sans-serif">PDF</text>
    </svg>
  );
}

function WhatsAppIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3.2 20.8l1.3-4.6A8.7 8.7 0 1 1 8 19.6z" />
      <path d="M9.2 7.9c.3-.3.7-.2.9.1l.9 1.7c.1.3 0 .6-.2.8l-.5.6c.7 1.4 1.8 2.5 3.3 3.3l.7-.6c.2-.2.5-.2.8-.1l1.7.9c.3.2.4.6.1.9-.9 1.1-2.1 1.4-3.4.9-2.9-1.1-4.7-2.9-5.5-5.4-.2-1.1.2-2.1 1.2-3.1z" fill="currentColor" stroke="none" />
    </svg>
  );
}

function PlayCircleIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9.5" />
      <path d="M10 8.3l5.6 3.7-5.6 3.7z" />
    </svg>
  );
}

function BarsIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3.2" y="12" width="4.6" height="9" rx="1" />
      <rect x="9.7" y="7" width="4.6" height="14" rx="1" />
      <rect x="16.2" y="2.5" width="4.6" height="18.5" rx="1" />
    </svg>
  );
}

function PersonIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="8" r="4" />
      <path d="M4.5 20.5c.6-3.9 3.7-6 7.5-6s6.9 2.1 7.5 6" />
    </svg>
  );
}

/* ---------- artwork ---------- */

/** Light gate-monument silhouette, bottom-left. Purely decorative. */
function Gate() {
  return (
    <svg className="ch-gate" viewBox="0 0 110 150" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="chGateFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#9fb0d3" stopOpacity=".62" />
          <stop offset=".75" stopColor="#bcc8e2" stopOpacity=".38" />
          <stop offset="1" stopColor="#d3dbee" stopOpacity=".08" />
        </linearGradient>
      </defs>
      {/* stepped crown */}
      <path d="M44 6h22v8h5v8h8v8h8v8h8v8H10v-8h8v-8h8v-8h8v-8h5Z" fill="url(#chGateFill)" />
      {/* body with the central arch */}
      <path d="M10 54h90v96H84V92C84 72 72 62 55 62S26 72 26 92v58H10Z" fill="url(#chGateFill)" />
      <path d="M10 54h90M16 46h78M24 38h62" stroke="#a9b8d8" strokeOpacity=".6" strokeWidth="1.3" />
    </svg>
  );
}

/** Desktop backdrop: warm bokeh, navy diagonal panel with orange edges, swooshes. Coordinates match a 1568 x 495 stage. */
function HeroBackdrop() {
  return (
    <svg className="ch-backdrop" viewBox="0 0 1568 495" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="chBase" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset=".42" stopColor="#f3f5fb" />
          <stop offset=".6" stopColor="#f5ecdc" />
          <stop offset="1" stopColor="#eef1f8" />
        </linearGradient>
        <linearGradient id="chNavy" x1="1" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0a2155" />
          <stop offset=".55" stopColor="#0d2d6e" />
          <stop offset="1" stopColor="#1a4797" />
        </linearGradient>
        <linearGradient id="chOrange" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#ff7a1a" />
          <stop offset="1" stopColor="#f25a00" />
        </linearGradient>
        <radialGradient id="chGlow" cx=".5" cy=".5" r=".5">
          <stop offset="0" stopColor="#fff3d2" stopOpacity=".95" />
          <stop offset="1" stopColor="#fff3d2" stopOpacity="0" />
        </radialGradient>
        <filter id="chBlur" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="14" />
        </filter>
        <filter id="chBlurSoft" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="7" />
        </filter>
      </defs>

      <rect width="1568" height="495" fill="url(#chBase)" />

      {/* soft warm bokeh behind the couple (interior light, windows, plant) */}
      <ellipse cx="800" cy="130" rx="230" ry="190" fill="url(#chGlow)" />
      <g filter="url(#chBlur)" opacity=".9">
        <rect x="640" y="40" width="26" height="230" rx="10" fill="#fff" opacity=".85" />
        <rect x="680" y="30" width="22" height="240" rx="10" fill="#efe3cc" opacity=".8" />
        <rect x="716" y="50" width="20" height="210" rx="10" fill="#fff" opacity=".75" />
        <rect x="800" y="30" width="46" height="120" rx="14" fill="#f3dba4" opacity=".8" />
        <rect x="860" y="10" width="42" height="150" rx="14" fill="#f6e3b8" opacity=".75" />
        <rect x="915" y="40" width="40" height="110" rx="14" fill="#ecd29a" opacity=".65" />
      </g>
      <g filter="url(#chBlurSoft)">
        <ellipse cx="728" cy="372" rx="20" ry="64" fill="#5f9a3f" opacity=".85" transform="rotate(-10 728 372)" />
        <ellipse cx="752" cy="392" rx="18" ry="60" fill="#7bb355" opacity=".8" transform="rotate(14 752 392)" />
        <ellipse cx="706" cy="400" rx="16" ry="48" fill="#6aa646" opacity=".75" transform="rotate(-32 706 400)" />
        <ellipse cx="738" cy="340" rx="14" ry="38" fill="#8dc26a" opacity=".7" transform="rotate(4 738 340)" />
      </g>

      {/* navy panel */}
      <path
        d="M1205 0C1172 56 1132 110 1090 150C990 250 850 372 745 420V495H1085C1140 478 1190 462 1240 445C1330 415 1380 372 1430 346C1480 320 1530 296 1568 282V0Z"
        fill="url(#chNavy)"
      />
      <path d="M1205 0C1172 56 1132 110 1090 150" fill="none" stroke="#f26a10" strokeWidth="3" strokeLinecap="round" />
      <path d="M1085 495C1140 478 1190 462 1240 445C1330 415 1380 372 1430 346C1480 320 1530 296 1568 282" fill="none" stroke="url(#chOrange)" strokeWidth="6" strokeLinecap="round" />
      <path d="M1230 486C1300 460 1350 428 1400 400C1460 366 1520 336 1568 318" fill="none" stroke="#fff" strokeOpacity=".16" strokeWidth="2" />

      {/* orange swooshes along the bottom */}
      <path d="M0 418C70 455 130 482 195 495H168C100 488 40 466 0 440Z" fill="url(#chOrange)" />
      <path d="M0 436C58 468 112 486 160 495H146C96 488 44 470 0 452Z" fill="#ff8a2a" opacity=".55" />
      <path d="M545 495C628 483 702 452 766 404C830 352 890 296 960 236L966 252C898 316 836 372 770 417C708 462 636 490 580 495Z" fill="url(#chOrange)" />

    </svg>
  );
}

/* ---------- component ---------- */

export default function CoursesHero() {
  return (
    <section className="ch" aria-labelledby="courses-hero-title">
      <div className="ch-stage">
        <HeroBackdrop />
        <Gate />

        <div className="ch-copy">
          <p className="ch-badge">
            <Crown size={20} strokeWidth={2.1} aria-hidden="true" />
            <span>Learn with the Founders</span>
          </p>

          <h1 id="courses-hero-title" className="ch-title">
            <span className="ch-title-line">Learn English</span>
            <span className="ch-title-accent">Your Way</span>
          </h1>

          <p className="ch-lead">
            Structured courses, live &amp; recorded classes, practice tests and personal guidance — all in one place.
          </p>

          <ul className="ch-chips">
            <li><Video aria-hidden="true" /><span>Live &amp; Recorded<br />Classes</span></li>
            <li><FileText aria-hidden="true" /><span>Practice Tests<br />&amp; Worksheets</span></li>
            <li><PdfIcon /><span>PDF Study<br />Materials</span></li>
            <li><Headphones aria-hidden="true" /><span>Personal<br />Guidance</span></li>
          </ul>

          <div className="ch-actions">
            <a href="#popular-courses" className="ch-btn ch-btn--primary">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3.5v17l14-8.5z" fill="currentColor" /></svg>
              <span>Explore Courses</span>
              <ArrowRight size={20} strokeWidth={2.2} aria-hidden="true" />
            </a>
            <TransitionLink href="/contact" className="ch-btn ch-btn--ghost">
              <WhatsAppIcon />
              <span>Get Demo Class</span>
            </TransitionLink>
          </div>
        </div>

        <div className="ch-visual">
          <Image
            src="/images/ajay-khushi-founders-v2.webp"
            alt="Ajay Singh Rajput (Ajay Sir) and Khushi Ma’am, founders of Persona Institute"
            width={860}
            height={1058}
            quality={80}
            priority
            sizes="(max-width: 1199px) 80vw, 31vw"
            className="ch-photo"
          />

          <svg className="ch-arrow ch-arrow--ajay" viewBox="0 0 100 52" fill="none" aria-hidden="true" focusable="false">
            <path d="M96 6C62 0 30 12 8 40" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
            <path d="M6 24l1 17 17-3" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <svg className="ch-arrow ch-arrow--khushi" viewBox="0 0 70 26" fill="none" aria-hidden="true" focusable="false">
            <path d="M66 6C48 2 28 4 8 15" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
            <path d="M18 6L7 15l14 5" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          </svg>

          <div className="ch-founder ch-founder--ajay">
            <div className="ch-founder-name">
              <span className="ch-avatar"><PersonIcon /></span>
              <strong>Ajay Singh Rajput<br />(Ajay Sir)</strong>
            </div>
            <span className="ch-founder-role">Founder &amp; Lead Mentor</span>
          </div>

          <div className="ch-founder ch-founder--khushi">
            <div className="ch-founder-name">
              <span className="ch-avatar"><PersonIcon /></span>
              <strong>Khushi Ma’am</strong>
            </div>
            <span className="ch-founder-role">English Educator<br />&amp; Co-Instructor</span>
          </div>

          <ul className="ch-stats" aria-label="Persona Institute highlights">
            <li><Users aria-hidden="true" strokeWidth={1.8} /><strong><CountUp value={10000} suffix="+" /></strong><span>Happy Learners</span></li>
            <li><PlayCircleIcon /><strong><CountUp value={500} suffix="+" /></strong><span>Video Lessons</span></li>
            <li><Star aria-hidden="true" strokeWidth={1.8} /><strong><CountUp value={4.8} decimals={1} suffix="/5" /></strong><span>Average Rating</span></li>
            <li><BarsIcon /><strong><CountUp value={95} suffix="%" /></strong><span>Visible Improvement</span></li>
          </ul>
        </div>
      </div>
    </section>
  );
}
