"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, m } from "framer-motion";
import {
  ArrowRight,
  ChevronDown,
  Info,
  Menu,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import TransitionLink from "@/components/motion/TransitionLink";
import ScrollProgress from "@/components/motion/ScrollProgress";
import BrandLoginButton from "@/components/BrandLoginButton";
import { DUR, EASE_IN_OUT, EASE_OUT } from "@/lib/motion";

type SubLink = {
  label: string;
  href: string;
  description: string;
  icon: LucideIcon;
};

type NavLink = {
  label: string;
  href: string;
  children?: SubLink[];
  match?: string[];
};

const links: NavLink[] = [
  { label: "Home", href: "/" },
  { label: "Courses", href: "/courses" },
  { label: "Book Store", href: "/book-store" },
  { label: "Free Tests", href: "/free-tests" },
  { label: "Success Stories", href: "/reviews" },
  { label: "Gallery", href: "/gallery" },
  {
    label: "About Us",
    href: "/about",
    match: ["/about", "/faculties"],
    children: [
      {
        label: "About Us",
        href: "/about",
        description: "Our story, mission and vision",
        icon: Info,
      },
      {
        label: "Faculty",
        href: "/faculties",
        description: "Meet our expert educators",
        icon: Users,
      },
    ],
  },
  { label: "Contact", href: "/contact" },
];

type Props = { active?: string; className?: string };

/**
 * Shared public navigation. The layout follows the supplied reference ZIP:
 * full-width sticky white header, brand at left, centered rounded nav pill,
 * and the login action at right. Gallery is a direct link and Faculty lives
 * inside the About Us menu. There is intentionally no search control.
 */
export default function PublicHeader({ active, className = "" }: Props) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileAboutOpen, setMobileAboutOpen] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const pathname = usePathname();

  const matchesPath = (paths: string[]) =>
    paths.some((path) =>
      path === "/"
        ? pathname === "/"
        : pathname === path || pathname.startsWith(`${path}/`),
    );

  const isActive = (link: NavLink) => {
    const paths = link.match ?? [link.href];
    return active !== undefined ? paths.includes(active) : matchesPath(paths);
  };

  const isSubActive = (href: string) =>
    active !== undefined ? active === href : pathname === href || pathname.startsWith(`${href}/`);

  useEffect(() => {
    setMenuOpen(false);
    setDropdownOpen(false);
    setMobileAboutOpen(false);
  }, [pathname]);

  // Close the desktop dropdown when clicking elsewhere or pressing Escape.
  useEffect(() => {
    if (!dropdownOpen) return;

    const onPointerDown = (event: PointerEvent) => {
      if (!navRef.current?.contains(event.target as Node)) setDropdownOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setDropdownOpen(false);
    };

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [dropdownOpen]);

  const desktopLinkClass =
    "nav-link-pill relative inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-2 text-[14px] font-medium transition-colors duration-200 2xl:px-3 2xl:text-[15px]";
  const activeClass = "font-semibold text-[#f04422]";
  const idleClass = "text-[#23417e] hover:bg-orange-50 hover:text-orange-600";
  const activePill = (
    <m.span
      layoutId="public-nav-pill"
      className="nav-pill"
      style={{ borderRadius: 9999 }}
      transition={{ duration: DUR.routeEnter, ease: EASE_IN_OUT }}
    />
  );

  return (
    <header
      className={`sticky top-0 z-[100] border-b border-orange-100/70 bg-white/95 shadow-[0_3px_18px_rgba(16,39,91,.035)] backdrop-blur-xl ${className}`}
    >
      <div className="mx-auto grid min-h-[76px] max-w-[1440px] grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-3 sm:px-5 lg:px-8 xl:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] xl:gap-4 xl:px-10">
        <TransitionLink
          href="/"
          aria-label="Persona Institute home"
          className="flex min-w-0 shrink-0 items-center gap-2.5 xl:justify-self-start"
        >
          <Image
            src="/images/persona-logo.webp"
            alt="Persona Institute logo"
            width={46}
            height={46}
            priority
            className="h-10 w-10 shrink-0 object-contain sm:h-11 sm:w-11"
          />
          <span className="min-w-0 leading-tight">
            <strong className="block truncate text-[15px] font-extrabold tracking-tight text-[#102d70] sm:text-xl">
              Persona Institute
            </strong>
            <span className="block whitespace-nowrap text-[10px] font-medium sm:text-xs">
              <span className="font-bold text-[#f04422]">for English</span>
              <span className="text-[#284b8e]"> · Learn · Practice · Grow</span>
            </span>
          </span>
        </TransitionLink>

        <nav
          ref={navRef}
          aria-label="Main navigation"
          className="hidden items-center gap-0.5 rounded-full border border-white/90 bg-white px-2 py-1 shadow-[0_3px_24px_rgba(16,39,91,.08)] xl:flex xl:justify-self-center"
        >
          {links.map((link) => {
            const selected = isActive(link);

            if (link.children) {
              return (
                <div key={link.label} className="relative">
                  <button
                    type="button"
                    aria-haspopup="menu"
                    aria-expanded={dropdownOpen}
                    onClick={() => setDropdownOpen((open) => !open)}
                    className={`${desktopLinkClass} ${selected || dropdownOpen ? activeClass : idleClass}`}
                  >
                    {selected && activePill}
                    <span className="relative z-[1]">{link.label}</span>
                    <ChevronDown
                      size={14}
                      className={`relative z-[1] transition-transform duration-200 ${dropdownOpen ? "rotate-180" : ""}`}
                    />
                  </button>

                  <AnimatePresence>
                    {dropdownOpen && (
                      <div className="absolute left-1/2 top-[calc(100%+13px)] z-[110] w-[286px] -translate-x-1/2">
                        <m.div
                          role="menu"
                          aria-label="About Us pages"
                          initial={{ opacity: 0, y: -8, scale: 0.97 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: -6, scale: 0.98 }}
                          transition={{ duration: DUR.fast, ease: EASE_OUT }}
                          style={{ transformOrigin: "top center" }}
                          className="relative rounded-2xl border border-orange-100 bg-white p-2 shadow-[0_20px_50px_rgba(16,45,112,.18)]"
                        >
                          <span
                            aria-hidden="true"
                            className="absolute -top-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 border-l border-t border-orange-100 bg-white"
                          />
                          {link.children.map(({ label, href, description, icon: Icon }) => {
                            const selectedChild = isSubActive(href);
                            return (
                              <TransitionLink
                                key={href}
                                href={href}
                                role="menuitem"
                                aria-current={selectedChild ? "page" : undefined}
                                onClick={() => setDropdownOpen(false)}
                                className={`group relative flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors duration-200 hover:bg-orange-50 ${selectedChild ? "bg-orange-50/80" : ""}`}
                              >
                                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-orange-50 text-[#f04422] transition-colors group-hover:bg-white">
                                  <Icon size={19} />
                                </span>
                                <span className="min-w-0">
                                  <b className={`block text-sm font-extrabold ${selectedChild ? "text-[#f04422]" : "text-[#102d70]"}`}>
                                    {label}
                                  </b>
                                  <span className="block text-xs text-[#52658d]">{description}</span>
                                </span>
                                <ArrowRight
                                  size={15}
                                  className="ml-auto -translate-x-1 text-[#f04422] opacity-0 transition duration-200 group-hover:translate-x-0 group-hover:opacity-100"
                                />
                              </TransitionLink>
                            );
                          })}
                        </m.div>
                      </div>
                    )}
                  </AnimatePresence>
                </div>
              );
            }

            return (
              <TransitionLink
                key={link.href}
                href={link.href}
                aria-current={selected ? "page" : undefined}
                className={`${desktopLinkClass} ${selected ? activeClass : idleClass}`}
              >
                {selected && activePill}
                <span className="relative z-[1]">{link.label}</span>
              </TransitionLink>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center justify-self-end gap-2 xl:justify-self-end">
          <BrandLoginButton
            onOpen={() => setMenuOpen(false)}
            className="inline-flex items-center justify-center rounded-full bg-gradient-to-r from-[#ff4a16] to-[#ff7014] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:opacity-90 sm:px-5 sm:py-3 sm:text-sm"
          />
          <button
            type="button"
            aria-label={menuOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={menuOpen}
            aria-controls="public-mobile-menu"
            onClick={() => setMenuOpen((open) => !open)}
            className="grid h-10 w-10 place-items-center rounded-full border border-slate-200 bg-white text-[#173879] transition-colors hover:bg-orange-50 xl:hidden"
          >
            {menuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav
          id="public-mobile-menu"
          aria-label="Mobile navigation"
          className="story-mobile-menu mx-3 mb-3 grid gap-1 rounded-2xl border border-orange-100 bg-white p-3 shadow-[0_16px_40px_rgba(16,45,112,.16)] xl:hidden sm:mx-5"
        >
          {links.map((link) => {
            const selected = isActive(link);
            const rowClass = `flex min-h-11 w-full items-center justify-between rounded-xl px-4 py-3 text-sm font-semibold transition-colors ${selected ? "bg-orange-50 text-[#f04422]" : "text-[#23417e] hover:bg-orange-50 hover:text-[#f04422]"}`;

            if (link.children) {
              return (
                <div key={link.label}>
                  <button
                    type="button"
                    aria-expanded={mobileAboutOpen}
                    onClick={() => setMobileAboutOpen((open) => !open)}
                    className={rowClass}
                  >
                    <span>{link.label}</span>
                    <ChevronDown
                      size={16}
                      className={`transition-transform duration-200 ${mobileAboutOpen ? "rotate-180" : ""}`}
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {mobileAboutOpen && (
                      <m.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: DUR.hover, ease: EASE_OUT }}
                        className="overflow-hidden"
                      >
                        <div className="ml-4 mt-1 grid gap-1 border-l-2 border-orange-100 pl-3">
                          {link.children.map(({ label, href, icon: Icon }) => (
                            <TransitionLink
                              key={href}
                              href={href}
                              onClick={() => setMenuOpen(false)}
                              aria-current={isSubActive(href) ? "page" : undefined}
                              className={`flex min-h-11 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors ${isSubActive(href) ? "bg-orange-50 text-[#f04422]" : "text-[#23417e] hover:bg-orange-50 hover:text-[#f04422]"}`}
                            >
                              <Icon size={17} />
                              <span>{label}</span>
                            </TransitionLink>
                          ))}
                        </div>
                      </m.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            }

            return (
              <TransitionLink
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                aria-current={selected ? "page" : undefined}
                className={rowClass}
              >
                <span>{link.label}</span>
                <ArrowRight size={15} />
              </TransitionLink>
            );
          })}
          <div className="mt-1">
            <BrandLoginButton block onOpen={() => setMenuOpen(false)} />
          </div>
        </nav>
      )}

      <ScrollProgress />
    </header>
  );
}
