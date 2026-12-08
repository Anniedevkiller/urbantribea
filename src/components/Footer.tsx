import Image from "next/image";
import Link from "next/link";
import { COMPANY_INFO, PLACEHOLDER_CONTACT } from "@/lib/constants";

export function Footer() {
  return (
    <footer className="bg-[#000000] text-[#F3EADF] border-t border-[#15151A]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-[#15151A]">
          <div className="md:col-span-5 space-y-5">
            <Link href="/" className="inline-flex items-center gap-3">
              <div className="bg-[#000000] rounded-xl p-1.5 border border-[#15151A]">
                <Image
                  src="/images/urban-tribe-logo.jpg"
                  alt="Urban Tribe UT Logo"
                  width={56}
                  height={38}
                  className="h-9 w-auto object-contain"
                />
              </div>
              <span className="font-display text-xl font-bold tracking-wider uppercase text-[#F3EADF]">
                Urban Tribe
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-[#9AA0B5] max-w-md">
              {COMPANY_INFO.shortIntro}
            </p>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#0053FA]">
              {COMPANY_INFO.tagline}
            </p>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h3 className="font-display text-xs font-bold uppercase tracking-widest text-[#9AA0B5]">
              Explore
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/events" className="text-[#F3EADF] hover:text-[#0053FA] transition-colors">
                  Events
                </Link>
              </li>
              <li>
                <Link
                  href="/events/afrifest-2027"
                  className="text-[#F3EADF] hover:text-[#0053FA] transition-colors"
                >
                  AFRIFEST 2027
                </Link>
              </li>
              <li>
                <Link href="/tickets" className="text-[#F3EADF] hover:text-[#0053FA] transition-colors">
                  Get Tickets
                </Link>
              </li>
              <li>
                <Link href="/about" className="text-[#F3EADF] hover:text-[#0053FA] transition-colors">
                  About Urban Tribe
                </Link>
              </li>
              <li>
                <Link href="/partners" className="text-[#F3EADF] hover:text-[#0053FA] transition-colors">
                  Partners & Sponsorship
                </Link>
              </li>
              <li>
                <Link href="/gallery" className="text-[#F3EADF] hover:text-[#0053FA] transition-colors">
                  Gallery
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-3">
            <h3 className="font-display text-xs font-bold uppercase tracking-widest text-[#9AA0B5]">
              Contact & Operations
            </h3>
            <ul className="space-y-2 text-sm text-[#9AA0B5]">
              <li>
                <span className="text-[#F3EADF]">Base:</span> {PLACEHOLDER_CONTACT.location}
              </li>
              <li>
                <span className="text-[#F3EADF]">Email:</span> {PLACEHOLDER_CONTACT.email}
              </li>
              <li>
                <span className="text-[#F3EADF]">Phone:</span> {PLACEHOLDER_CONTACT.phone}
              </li>
            </ul>
            <div className="pt-3 flex flex-wrap gap-3 text-xs">
              <Link
                href="/contact"
                className="rounded-full border border-[#15151A] bg-[#15151A] px-3.5 py-1.5 text-[#F3EADF] hover:border-[#0053FA] transition-colors"
              >
                Contact Page
              </Link>
              <Link
                href="/verify"
                className="rounded-full border border-[#15151A] bg-[#15151A] px-3.5 py-1.5 text-[#9AA0B5] hover:text-[#F3EADF] hover:border-[#0053FA] transition-colors"
              >
                Staff Ticket Verify
              </Link>
              <Link
                href="/admin"
                className="rounded-full border border-[#15151A] bg-[#15151A] px-3.5 py-1.5 text-[#9AA0B5] hover:text-[#F3EADF] hover:border-[#0053FA] transition-colors"
              >
                Admin Portal
              </Link>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#9AA0B5]">
          <p>© {new Date().getFullYear()} Urban Tribe. Lagos, Nigeria.</p>
          <p>Urban Tribe is the company; every event is an experience we create.</p>
        </div>
      </div>
    </footer>
  );
}
