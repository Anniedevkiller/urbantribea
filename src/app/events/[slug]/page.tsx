import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Calendar,
  Camera,
  Clock,
  MapPin,
  Sparkles,
  Ticket,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { safeJsonParse } from "@/lib/format";
import { Countdown } from "@/components/Countdown";
import { Reveal } from "@/components/Reveal";
import { TicketCheckoutSection } from "@/components/TicketCheckoutSection";
import { VendorApplicationSection } from "@/components/VendorApplicationSection";
import { ParticipantApplicationSection } from "@/components/ParticipantApplicationSection";

export const dynamic = "force-dynamic";

interface ProgrammeItem {
  time: string;
  title: string;
  description?: string;
}

interface GalleryItem {
  title: string;
  mediaType: "IMAGE" | "VIDEO";
  mediaUrl: string;
  caption?: string;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const event = await prisma.event.findUnique({ where: { slug } });
  if (!event) return { title: "Event Not Found" };

  return {
    title: event.title,
    description: event.description,
    openGraph: {
      title: `${event.title} | Urban Tribe`,
      description: `${event.dateDisplay} — ${event.location}. ${event.description}`,
      images: [event.logoUrl || "/images/urban-tribe-logo.jpg"],
    },
  };
}

export default async function EventDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const event = await prisma.event.findUnique({
    where: { slug },
    include: {
      ticketTypes: {
        orderBy: { sortOrder: "asc" },
      },
    },
  });

  if (!event || event.status !== "PUBLISHED") {
    notFound();
  }

  const activities = safeJsonParse<string[]>(event.activitiesJson, []);
  const programmeItems = safeJsonParse<ProgrammeItem[]>(
    event.programmeJson,
    []
  );
  const galleryItems = safeJsonParse<GalleryItem[]>(event.galleryJson, []);

  return (
    <div className="pt-20">
      {/* EVENT HERO */}
      <section className="bg-[#000000] text-[#F3EADF] py-16 sm:py-24 px-4 sm:px-6 lg:px-8 border-b border-[#15151A]">
        <div className="mx-auto max-w-7xl grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#15151A] border border-[#0053FA]/40 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.2em] text-[#0053FA]">
              Urban Tribe Experience
            </div>
            <h1 className="font-display text-4xl sm:text-6xl font-extrabold tracking-tight text-[#F3EADF]">
              {event.title}
            </h1>
            {event.subtitle && (
              <p className="text-lg sm:text-xl font-medium text-[#0053FA]">
                {event.subtitle}
              </p>
            )}
            <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm sm:text-base text-[#9AA0B5]">
              <span className="inline-flex items-center gap-2">
                <Calendar className="h-4 w-4 text-[#0053FA]" />
                {event.dateDisplay}
              </span>
              <span className="inline-flex items-center gap-2">
                <MapPin className="h-4 w-4 text-[#0053FA]" />
                {event.location}
              </span>
            </div>

            <div className="max-w-lg pt-2">
              <Countdown targetIso={event.eventDate.toISOString()} />
            </div>

            <div className="pt-2 flex flex-wrap gap-3">
              <a
                href="#tickets"
                className="ut-lift inline-flex items-center gap-2 rounded-full bg-[#0053FA] px-7 py-3.5 text-sm font-semibold text-[#F3EADF]"
              >
                <Ticket className="h-4 w-4" />
                Get Tickets
              </a>
              <a
                href="#vendor"
                className="ut-lift inline-flex items-center rounded-full border border-[#9AA0B5]/30 bg-[#15151A] px-6 py-3.5 text-sm font-semibold text-[#F3EADF] hover:border-[#0053FA]"
              >
                Become a Vendor
              </a>
              <a
                href="#participate"
                className="ut-lift inline-flex items-center rounded-full border border-[#9AA0B5]/30 bg-[#15151A] px-6 py-3.5 text-sm font-semibold text-[#F3EADF] hover:border-[#0053FA]"
              >
                Participate
              </a>
            </div>
          </div>

          <div className="lg:col-span-5">
            {event.logoUrl ? (
              <div className="rounded-[2rem] bg-[#F3EADF] p-8 sm:p-10 flex flex-col items-center justify-center shadow-2xl">
                <Image
                  src={event.logoUrl}
                  alt={`${event.title} logo`}
                  width={480}
                  height={220}
                  className="w-full max-w-sm h-auto object-contain"
                  priority
                />
              </div>
            ) : (
              <div className="rounded-[2rem] bg-[#15151A] border border-[#9AA0B5]/20 p-12 text-center">
                <p className="font-display text-3xl font-bold text-[#F3EADF]">
                  {event.title}
                </p>
                <p className="mt-2 text-sm text-[#9AA0B5]">{event.location}</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* OVERVIEW */}
      <section className="bg-[#F3EADF] text-[#000000] py-16 sm:py-24 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-4">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#0053FA] mb-2">
              Overview
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold">
              About {event.title}
            </h2>
          </div>
          <div className="lg:col-span-8 space-y-4">
            <p className="text-base sm:text-lg leading-relaxed text-[#15151A]">
              {event.description}
            </p>
            <p className="text-sm text-[#15151A]/75">
              Location: <strong>{event.location}</strong> (specific venue
              details remain private until official release).
            </p>
          </div>
        </div>
      </section>

      {/* ACTIVITIES */}
      {activities.length > 0 && (
        <section className="bg-[#000000] text-[#F3EADF] py-16 sm:py-24 px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <Reveal>
              <div className="mb-10">
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#0053FA] mb-2">
                  Experience Lineup
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-bold">
                  Activities &amp; Highlights
                </h2>
              </div>
            </Reveal>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              {activities.map((activity, idx) => (
                <Reveal key={activity} delayMs={idx * 30}>
                  <div className="h-full rounded-2xl bg-[#15151A] border border-[#9AA0B5]/15 p-5 flex flex-col justify-between hover:border-[#0053FA]/60 transition-colors">
                    <div className="flex items-center justify-between mb-4">
                      <Sparkles className="h-4 w-4 text-[#0053FA]" />
                      <span className="text-xs font-bold text-[#9AA0B5]">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                    </div>
                    <p className="font-display text-base font-bold text-[#F3EADF]">
                      {activity}
                    </p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* PROGRAMME */}
      <section className="bg-[#F3EADF] text-[#000000] py-16 sm:py-20 px-4 sm:px-6 lg:px-8 border-b border-[#000000]/10">
        <div className="mx-auto max-w-7xl">
          <div className="rounded-3xl bg-[#000000] text-[#F3EADF] p-8 sm:p-12 border border-[#15151A]">
            <div className="flex items-center gap-3 text-xs font-bold uppercase tracking-[0.22em] text-[#0053FA] mb-3">
              <Clock className="h-4 w-4" />
              Event Schedule
            </div>

            {event.programmeStatus === "PUBLISHED" &&
            programmeItems.length > 0 ? (
              <div className="space-y-6">
                <h2 className="font-display text-3xl font-bold">
                  Official Programme
                </h2>
                <div className="divide-y divide-[#15151A]">
                  {programmeItems.map((slot, idx) => (
                    <div
                      key={`${slot.time}-${idx}`}
                      className="py-4 grid grid-cols-1 sm:grid-cols-12 gap-3"
                    >
                      <div className="sm:col-span-3 font-display font-bold text-[#0053FA]">
                        {slot.time}
                      </div>
                      <div className="sm:col-span-9">
                        <p className="font-bold text-[#F3EADF]">{slot.title}</p>
                        {slot.description && (
                          <p className="text-sm text-[#9AA0B5] mt-1">
                            {slot.description}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold">
                  Programme Coming Soon
                </h2>
                <p className="mt-3 text-sm sm:text-base text-[#9AA0B5] max-w-2xl">
                  The official stage timetable and performance schedule for{" "}
                  {event.title} will be published here once finalised.
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* TICKETS */}
      <section
        id="tickets"
        className="scroll-mt-24 bg-[#F3EADF] text-[#000000] py-16 sm:py-24 px-4 sm:px-6 lg:px-8"
      >
        <div className="mx-auto max-w-7xl">
          <div className="mb-10">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#0053FA] mb-2">
              Ticketing
            </p>
            <h2 className="font-display text-3xl sm:text-5xl font-bold">
              Get Your {event.title} Tickets
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#15151A]/80 max-w-2xl">
              Select your ticket tier and quantity below. Your total updates
              automatically, and your unique QR pass is issued only after
              verified server-side payment confirmation.
            </p>
          </div>

          <TicketCheckoutSection
            eventId={event.id}
            eventTitle={event.title}
            ticketTypes={event.ticketTypes}
          />
        </div>
      </section>

      {/* BECOME A VENDOR */}
      <section
        id="vendor"
        className="scroll-mt-24 bg-[#000000] text-[#F3EADF] py-16 sm:py-24 px-4 sm:px-6 lg:px-8 border-t border-[#15151A]"
      >
        <div className="mx-auto max-w-7xl">
          <div className="mb-10">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#0053FA] mb-2">
              Marketplace &amp; Commerce
            </p>
            <h2 className="font-display text-3xl sm:text-5xl font-bold">
              Become a Vendor
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#9AA0B5] max-w-2xl">
              Reserve a Standard space (₦10,000) or Premium space (₦15,000) for
              Food, Drinks, African Fashion, Arts and Crafts, Beauty and
              Accessories, or Lifestyle Products.
            </p>
          </div>

          <VendorApplicationSection
            eventId={event.id}
            eventTitle={event.title}
          />
        </div>
      </section>

      {/* PARTICIPATE */}
      <section
        id="participate"
        className="scroll-mt-24 bg-[#F3EADF] text-[#000000] py-16 sm:py-24 px-4 sm:px-6 lg:px-8"
      >
        <div className="mx-auto max-w-7xl">
          <div className="mb-10">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#0053FA] mb-2">
              Stage &amp; Showcase
            </p>
            <h2 className="font-display text-3xl sm:text-5xl font-bold">
              Participate in {event.title}
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#15151A]/80 max-w-2xl">
              Open calls for Singers &amp; Musicians, Dance Groups, Drama
              Groups, Fashion Parade Participants, King &amp; Queen Contestants,
              and Best Dressed Competition.
            </p>
          </div>

          <ParticipantApplicationSection
            eventId={event.id}
            eventTitle={event.title}
          />
        </div>
      </section>

      {/* GALLERY */}
      <section
        id="gallery"
        className="bg-[#000000] text-[#F3EADF] py-16 sm:py-20 px-4 sm:px-6 lg:px-8 border-t border-[#15151A]"
      >
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#0053FA] mb-2">
                Media
              </p>
              <h2 className="font-display text-3xl font-bold">
                {event.title} Gallery
              </h2>
            </div>
            <Link
              href="/gallery"
              className="text-sm font-semibold text-[#0053FA] hover:underline"
            >
              Open Full Gallery
            </Link>
          </div>

          {galleryItems.length === 0 ? (
            <div className="rounded-3xl bg-[#15151A] border border-[#9AA0B5]/20 p-10 text-center">
              <Camera className="h-8 w-8 text-[#0053FA] mx-auto mb-3" />
              <p className="font-display text-xl font-bold">
                Gallery Coming Soon
              </p>
              <p className="mt-2 text-sm text-[#9AA0B5]">
                Official photos and highlight clips from {event.title} will be
                published here.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {galleryItems.map((item, idx) => (
                <div
                  key={`${item.title}-${idx}`}
                  className="rounded-2xl bg-[#15151A] overflow-hidden border border-[#9AA0B5]/15"
                >
                  {item.mediaType === "IMAGE" ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.mediaUrl}
                      alt={item.title}
                      className="h-56 w-full object-cover"
                      loading="lazy"
                    />
                  ) : (
                    <video
                      src={item.mediaUrl}
                      controls
                      className="h-56 w-full object-cover bg-[#000000]"
                    />
                  )}
                  <div className="p-4">
                    <p className="font-bold text-sm">{item.title}</p>
                    {item.caption && (
                      <p className="text-xs text-[#9AA0B5] mt-1">
                        {item.caption}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
