import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  MapPin,
  Sparkles,
  Music,
  Crown,
  Award,
  Briefcase,
  Compass,
  Ticket,
  Store,
  Handshake,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { COMPANY_INFO, WHAT_WE_DO } from "@/lib/constants";
import { formatNaira, safeJsonParse } from "@/lib/format";
import { Countdown } from "@/components/Countdown";
import { Reveal } from "@/components/Reveal";

export const dynamic = "force-dynamic";

const PILLAR_ICONS = [Sparkles, Music, Crown, Award, Briefcase, Compass];

export default async function HomePage() {
  const events = await prisma.event.findMany({
    where: { status: "PUBLISHED" },
    orderBy: [{ isFeatured: "desc" }, { eventDate: "asc" }],
    include: {
      ticketTypes: {
        where: { isActive: true },
        orderBy: { priceNgn: "asc" },
      },
    },
  });

  const featuredEvent = events.find((e) => e.isFeatured) ?? events[0] ?? null;
  const featuredActivities = featuredEvent
    ? safeJsonParse<string[]>(featuredEvent.activitiesJson, [])
    : [];
  const lowestPrice =
    featuredEvent && featuredEvent.ticketTypes.length > 0
      ? featuredEvent.ticketTypes[0].priceNgn
      : 5000;

  return (
    <div className="bg-[#000000]">
      {/* HERO SECTION */}
      <section className="relative min-h-screen flex flex-col justify-between pt-28 pb-12 px-4 sm:px-6 lg:px-8 bg-[#000000] text-[#F3EADF] overflow-hidden">
        {/* Subtle Electric Blue ambient glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 h-[520px] w-[780px] rounded-full bg-[#0053FA]/15 blur-[130px]"
        />

        <div className="relative mx-auto max-w-7xl w-full flex-1 flex flex-col justify-center py-10">
          <div className="max-w-4xl">
            <div className="inline-flex items-center gap-4 rounded-2xl bg-[#000000] border border-[#15151A] px-4 py-2.5 mb-8">
              <Image
                src="/images/urban-tribe-logo.jpg"
                alt="Urban Tribe UT Mark"
                width={72}
                height={48}
                className="h-10 w-auto object-contain"
                priority
              />
              <span className="h-5 w-px bg-[#15151A]" />
              <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[#9AA0B5]">
                Nigeria · Live Experiences
              </span>
            </div>

            <h1 className="font-display text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight leading-[1.03] text-[#F3EADF]">
              Events.{" "}
              <span className="text-[#0053FA]">Entertainment.</span>{" "}
              Experiences.
            </h1>

            <p className="mt-6 text-base sm:text-xl text-[#9AA0B5] max-w-2xl leading-relaxed">
              {COMPANY_INFO.shortIntro}
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Link
                href="/tickets"
                className="ut-lift inline-flex items-center gap-2 rounded-full bg-[#0053FA] px-7 py-3.5 text-sm sm:text-base font-semibold text-[#F3EADF] hover:bg-[#0053FA]/90"
              >
                <Ticket className="h-4 w-4" />
                Get Tickets
              </Link>
              <Link
                href="/events"
                className="ut-lift inline-flex items-center gap-2 rounded-full border border-[#9AA0B5]/30 bg-[#15151A] px-7 py-3.5 text-sm sm:text-base font-semibold text-[#F3EADF] hover:border-[#0053FA]"
              >
                Explore Events
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>

        {/* FEATURED EVENT STRIP */}
        {featuredEvent && (
          <div className="relative mx-auto max-w-7xl w-full mt-6">
            <div className="rounded-3xl bg-[#15151A] border border-[#9AA0B5]/20 p-5 sm:p-7 shadow-2xl">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                <div className="lg:col-span-5 space-y-2">
                  <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#0053FA]">
                    <span className="h-2 w-2 rounded-full bg-[#0053FA]" />
                    Featured Event · Inaugural Edition
                  </div>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F3EADF]">
                    {featuredEvent.title}
                  </h2>
                  <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-[#9AA0B5]">
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="h-4 w-4 text-[#0053FA]" />
                      {featuredEvent.dateDisplay}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-4 w-4 text-[#0053FA]" />
                      {featuredEvent.location}
                    </span>
                  </div>
                </div>

                <div className="lg:col-span-4">
                  <Countdown
                    targetIso={featuredEvent.eventDate.toISOString()}
                    compact
                  />
                </div>

                <div className="lg:col-span-3 flex flex-col sm:flex-row lg:flex-col xl:flex-row gap-3 lg:justify-end">
                  <Link
                    href={`/events/${featuredEvent.slug}#tickets`}
                    className="ut-lift inline-flex items-center justify-center gap-2 rounded-full bg-[#0053FA] px-6 py-3 text-sm font-semibold text-[#F3EADF] whitespace-nowrap"
                  >
                    Get Tickets
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href={`/events/${featuredEvent.slug}`}
                    className="ut-lift inline-flex items-center justify-center rounded-full border border-[#9AA0B5]/25 px-5 py-3 text-sm font-semibold text-[#F3EADF] hover:border-[#0053FA] whitespace-nowrap"
                  >
                    View Event
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* WHO WE ARE */}
      <section className="bg-[#F3EADF] text-[#000000] py-20 sm:py-28 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <Reveal>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
              <div className="lg:col-span-5">
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#0053FA] mb-3">
                  Who We Are
                </p>
                <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-tight leading-tight text-[#000000]">
                  Built to stage Nigeria&apos;s boldest live moments.
                </h2>
              </div>
              <div className="lg:col-span-7 space-y-6">
                <p className="text-base sm:text-lg leading-relaxed text-[#15151A]">
                  {COMPANY_INFO.shortIntro}
                </p>
                <p className="text-base sm:text-lg leading-relaxed text-[#15151A]/85">
                  {COMPANY_INFO.simpleTerms} With a growing footprint rooted in
                  Lagos, our mission is to deliver precision production, cultural
                  depth, and unforgettable audience energy across every gathering
                  we produce.
                </p>
                <div className="pt-2">
                  <Link
                    href="/about"
                    className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-[#0053FA] hover:underline"
                  >
                    Discover Our Vision
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* WHAT WE DO */}
      <section className="bg-[#000000] text-[#F3EADF] py-20 sm:py-28 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <Reveal>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#0053FA] mb-3">
                  What We Do
                </p>
                <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-[#F3EADF]">
                  Six Pillars of Live Production
                </h2>
              </div>
              <p className="text-sm sm:text-base text-[#9AA0B5] max-w-md">
                From concept and creative direction to ticketing, vendor curation,
                and stage execution.
              </p>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {WHAT_WE_DO.map((item, idx) => {
              const Icon = PILLAR_ICONS[idx % PILLAR_ICONS.length];
              return (
                <Reveal key={item.title} delayMs={idx * 60}>
                  <div className="h-full rounded-3xl bg-[#15151A] border border-[#9AA0B5]/15 p-7 sm:p-8 flex flex-col justify-between hover:border-[#0053FA]/60 transition-colors">
                    <div>
                      <div className="flex items-center justify-between mb-6">
                        <div className="h-11 w-11 rounded-2xl bg-[#0053FA]/15 border border-[#0053FA]/30 flex items-center justify-center text-[#0053FA]">
                          <Icon className="h-5 w-5" />
                        </div>
                        <span className="font-display text-sm font-bold text-[#9AA0B5]">
                          0{idx + 1}
                        </span>
                      </div>
                      <h3 className="font-display text-xl font-bold text-[#F3EADF] mb-3">
                        {item.title}
                      </h3>
                      <p className="text-sm leading-relaxed text-[#9AA0B5]">
                        {item.description}
                      </p>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* FEATURED EVENT SHOWCASE: AFRIFEST 2027 */}
      {featuredEvent && (
        <section className="bg-[#F3EADF] text-[#000000] py-20 sm:py-28 px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <Reveal>
              <div className="rounded-[2rem] bg-[#000000] text-[#F3EADF] p-8 sm:p-12 lg:p-14 border border-[#15151A] shadow-2xl">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
                  <div className="lg:col-span-5">
                    <div className="rounded-3xl bg-[#F3EADF] p-6 sm:p-8 flex flex-col items-center justify-center shadow-lg">
                      <Image
                        src={featuredEvent.logoUrl || "/images/afrifest-logo.jpg"}
                        alt={`${featuredEvent.title} official logo`}
                        width={520}
                        height={240}
                        className="w-full max-w-sm h-auto object-contain"
                      />
                    </div>
                    <div className="mt-5 grid grid-cols-2 gap-3">
                      <div className="rounded-2xl bg-[#15151A] p-4 border border-[#9AA0B5]/15">
                        <p className="text-[11px] uppercase tracking-widest text-[#9AA0B5]">
                          Date
                        </p>
                        <p className="mt-1 text-sm font-semibold text-[#F3EADF]">
                          {featuredEvent.dateDisplay}
                        </p>
                      </div>
                      <div className="rounded-2xl bg-[#15151A] p-4 border border-[#9AA0B5]/15">
                        <p className="text-[11px] uppercase tracking-widest text-[#9AA0B5]">
                          Location
                        </p>
                        <p className="mt-1 text-sm font-semibold text-[#F3EADF]">
                          {featuredEvent.location}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="lg:col-span-7 space-y-6">
                    <div className="inline-flex items-center gap-2 rounded-full bg-[#15151A] border border-[#0053FA]/40 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-[#0053FA]">
                      Urban Tribe Presents
                    </div>

                    <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-[#F3EADF]">
                      {featuredEvent.title}
                    </h2>

                    <p className="text-base leading-relaxed text-[#9AA0B5]">
                      {featuredEvent.description}
                    </p>

                    {featuredActivities.length > 0 && (
                      <div>
                        <p className="text-xs font-bold uppercase tracking-widest text-[#9AA0B5] mb-3">
                          Featured Experiences
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {featuredActivities.slice(0, 8).map((activity) => (
                            <span
                              key={activity}
                              className="rounded-full bg-[#15151A] border border-[#9AA0B5]/20 px-3.5 py-1.5 text-xs font-medium text-[#F3EADF]"
                            >
                              {activity}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="pt-2 flex flex-wrap items-center gap-4">
                      <Link
                        href={`/events/${featuredEvent.slug}#tickets`}
                        className="ut-lift inline-flex items-center gap-2 rounded-full bg-[#0053FA] px-7 py-3.5 text-sm font-semibold text-[#F3EADF]"
                      >
                        Get Tickets — From {formatNaira(lowestPrice)}
                      </Link>
                      <Link
                        href={`/events/${featuredEvent.slug}`}
                        className="ut-lift inline-flex items-center gap-2 rounded-full border border-[#9AA0B5]/30 bg-[#15151A] px-6 py-3.5 text-sm font-semibold text-[#F3EADF] hover:border-[#0053FA]"
                      >
                        Event Details, Vendors &amp; Participation
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </section>
      )}

      {/* UPCOMING EVENTS */}
      <section className="bg-[#000000] text-[#F3EADF] py-20 sm:py-24 px-4 sm:px-6 lg:px-8 border-t border-[#15151A]">
        <div className="mx-auto max-w-7xl">
          <Reveal>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#0053FA] mb-2">
                  Calendar
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#F3EADF]">
                  Upcoming Events
                </h2>
              </div>
              <Link
                href="/events"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#0053FA] hover:underline"
              >
                View All Events
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {events.map((event) => {
              const minPrice =
                event.ticketTypes.length > 0
                  ? event.ticketTypes[0].priceNgn
                  : null;
              return (
                <Reveal key={event.id}>
                  <div className="h-full rounded-3xl bg-[#15151A] border border-[#9AA0B5]/20 p-7 sm:p-8 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-4 mb-6">
                        <span className="rounded-full bg-[#0053FA]/15 border border-[#0053FA]/40 px-3.5 py-1 text-xs font-bold uppercase tracking-widest text-[#0053FA]">
                          {event.isFeatured ? "Flagship Event" : "Upcoming"}
                        </span>
                        {minPrice !== null && (
                          <span className="text-sm font-semibold text-[#F3EADF]">
                            From {formatNaira(minPrice)}
                          </span>
                        )}
                      </div>
                      {event.logoUrl && (
                        <div className="mb-5 rounded-2xl bg-[#F3EADF] p-4 inline-block">
                          <Image
                            src={event.logoUrl}
                            alt={event.title}
                            width={180}
                            height={72}
                            className="h-12 w-auto object-contain"
                          />
                        </div>
                      )}
                      <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#F3EADF]">
                        {event.title}
                      </h3>
                      <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-[#9AA0B5]">
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="h-4 w-4 text-[#0053FA]" />
                          {event.dateDisplay}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin className="h-4 w-4 text-[#0053FA]" />
                          {event.location}
                        </span>
                      </div>
                      <p className="mt-4 text-sm leading-relaxed text-[#9AA0B5]">
                        {event.description}
                      </p>
                    </div>

                    <div className="mt-8 flex flex-wrap gap-3">
                      <Link
                        href={`/events/${event.slug}#tickets`}
                        className="ut-lift rounded-full bg-[#0053FA] px-6 py-3 text-sm font-semibold text-[#F3EADF]"
                      >
                        Get Tickets
                      </Link>
                      <Link
                        href={`/events/${event.slug}`}
                        className="ut-lift rounded-full border border-[#9AA0B5]/25 px-6 py-3 text-sm font-semibold text-[#F3EADF] hover:border-[#0053FA]"
                      >
                        Full Details
                      </Link>
                    </div>
                  </div>
                </Reveal>
              );
            })}

            {/* More events coming soon card */}
            <Reveal delayMs={80}>
              <div className="h-full rounded-3xl bg-[#15151A]/60 border border-dashed border-[#9AA0B5]/30 p-7 sm:p-8 flex flex-col justify-between">
                <div>
                  <span className="inline-block rounded-full bg-[#000000] border border-[#9AA0B5]/20 px-3.5 py-1 text-xs font-bold uppercase tracking-widest text-[#9AA0B5] mb-6">
                    In Development
                  </span>
                  <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#F3EADF]">
                    More Events Coming Soon
                  </h3>
                  <p className="mt-4 text-sm leading-relaxed text-[#9AA0B5]">
                    Urban Tribe is built as a multi-event powerhouse. New concerts,
                    fashion experiences, galas, and cultural gatherings will be
                    announced here as they are confirmed.
                  </p>
                </div>
                <div className="mt-8">
                  <Link
                    href="/partners"
                    className="inline-flex items-center gap-2 text-sm font-semibold text-[#0053FA] hover:underline"
                  >
                    Partner with us on upcoming experiences
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* VENDOR & PARTNER CALL TO ACTION */}
      <section className="bg-[#F3EADF] text-[#000000] py-20 sm:py-24 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Reveal>
              <div className="h-full rounded-3xl bg-[#000000] text-[#F3EADF] p-8 sm:p-10 flex flex-col justify-between">
                <div>
                  <div className="h-12 w-12 rounded-2xl bg-[#15151A] border border-[#0053FA]/40 flex items-center justify-center text-[#0053FA] mb-6">
                    <Store className="h-6 w-6" />
                  </div>
                  <h3 className="font-display text-2xl sm:text-3xl font-bold">
                    Become a Vendor
                  </h3>
                  <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#9AA0B5]">
                    Showcase your food, drinks, African fashion, arts and crafts,
                    beauty accessories, or lifestyle brand at AFRIFEST 2027.
                    Standard spaces at ₦10,000 and Premium spaces at ₦15,000.
                  </p>
                </div>
                <div className="mt-8">
                  <Link
                    href="/events/afrifest-2027#vendor"
                    className="ut-lift inline-flex items-center gap-2 rounded-full bg-[#0053FA] px-6 py-3.5 text-sm font-semibold text-[#F3EADF]"
                  >
                    Apply as a Vendor
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </Reveal>

            <Reveal delayMs={80}>
              <div className="h-full rounded-3xl bg-[#15151A] text-[#F3EADF] p-8 sm:p-10 flex flex-col justify-between">
                <div>
                  <div className="h-12 w-12 rounded-2xl bg-[#000000] border border-[#0053FA]/40 flex items-center justify-center text-[#0053FA] mb-6">
                    <Handshake className="h-6 w-6" />
                  </div>
                  <h3 className="font-display text-2xl sm:text-3xl font-bold">
                    Partner &amp; Sponsor
                  </h3>
                  <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#9AA0B5]">
                    Align your brand with Urban Tribe&apos;s flagship cultural
                    experiences and live audiences in Lagos and beyond. Explore
                    sponsorship and media partnerships.
                  </p>
                </div>
                <div className="mt-8">
                  <Link
                    href="/partners"
                    className="ut-lift inline-flex items-center gap-2 rounded-full border border-[#9AA0B5]/30 bg-[#000000] px-6 py-3.5 text-sm font-semibold text-[#F3EADF] hover:border-[#0053FA]"
                  >
                    Partner With Us
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </div>
  );
}
