"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/events", label: "Events" },
  { href: "/about", label: "About" },
  { href: "/partners", label: "Partners" },
  { href: "/contact", label: "Contact" },
];

export function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const isHome = pathname === "/";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Hide public navbar inside admin workspace if desired, or keep clean
  const isSolidBlack = !isHome || scrolled || mobileOpen;

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-colors duration-300 ${
        isSolidBlack
          ? "bg-[#000000]/95 backdrop-blur-md border-b border-[#15151A]"
          : "bg-transparent"
      }`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
        <Link
          href="/"
          className="flex items-center gap-3 group focus:outline-none"
          aria-label="Urban Tribe Home"
        >
          <div className="bg-[#000000] rounded-xl p-1 border border-[#15151A] overflow-hidden shrink-0">
            <Image
              src="/images/urban-tribe-logo.jpg"
              alt="Urban Tribe UT Logo"
              width={48}
              height={32}
              className="h-8 w-auto object-contain"
              priority
            />
          </div>
          <span className="font-display text-lg font-bold tracking-wider text-[#F3EADF] uppercase">
            Urban Tribe
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-8" aria-label="Main navigation">
          {NAV_LINKS.map((link) => {
            const active =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm font-medium tracking-wide transition-colors ${
                  active
                    ? "text-[#0053FA]"
                    : "text-[#F3EADF] hover:text-[#0053FA]"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden md:flex items-center gap-3">
          <Link
            href="/tickets"
            className="ut-lift inline-flex items-center justify-center rounded-full bg-[#0053FA] px-5 py-2.5 text-sm font-semibold text-[#F3EADF] hover:bg-[#0053FA]/90 focus:outline-none focus:ring-2 focus:ring-[#0053FA] focus:ring-offset-2 focus:ring-offset-[#000000]"
          >
            Get Tickets
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="md:hidden inline-flex items-center justify-center rounded-xl bg-[#15151A] p-2.5 text-[#F3EADF] hover:text-[#0053FA]"
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden bg-[#000000] border-t border-[#15151A] px-4 py-6 space-y-4">
          <nav className="flex flex-col space-y-3" aria-label="Mobile navigation">
            {NAV_LINKS.map((link) => {
              const active =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-xl px-4 py-3 text-base font-medium ${
                    active
                      ? "bg-[#15151A] text-[#0053FA]"
                      : "text-[#F3EADF] hover:bg-[#15151A]"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
          <Link
            href="/tickets"
            onClick={() => setMobileOpen(false)}
            className="block w-full text-center rounded-full bg-[#0053FA] px-5 py-3.5 text-base font-semibold text-[#F3EADF]"
          >
            Get Tickets
          </Link>
        </div>
      )}
    </header>
  );
}
