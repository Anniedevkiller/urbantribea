import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Calendar, MapPin, Ticket } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatNaira, safeJsonParse } from "@/lib/format";
import { Reveal } from "@/components/Reveal";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Events",
  description:
    "Explore live events created and produced by Urban Tribe, starting with AFRIFEST 2027 in Lagos, Nigeria.",
};

export default async function EventsPage() {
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

  return (
    <div className="pt-20">
      <section className="bg-[#000000] text-[#F3EADF] py-20 sm:py-24 px-4 sm:px-6 lg:px-8 border-b border-[#15151A]">
        <div className="mx-auto max-w-7xl">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#0053FA] mb-3">
            Urban Tribe Events
          </p>
          <h1 className="font-display text-4xl sm:text-6xl font-extrabold tracking-tight text-[#F3EADF]">
            Experiences We Create
          </h1>
          <p className="mt-5 text-base sm:text-lg text-[#9AA0B5] max-w-2xl leading-relaxed">
            Each event is an independent live experience produced by Urban Tribe.
            Explore what is currently announced below.
          </p>
        </div>
      </section>

      <section className="bg-[#F3EADF] text-[#000000] py-16 sm:py-24 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl space-y-8">
          {events.map((event) => {
            const activities = safeJsonParse<string[]>(event.activitiesJson, []);
            const minPrice =
              event.ticketTypes.length > 0 ? event.ticketTypes[0].priceNgn : null;

            return (
              <Reveal key={event.id}>
                <div className="rounded-[2rem] bg-[#000000] text-[#F3EADF] p-8 sm:p-10 lg:p-12 border border-[#15151A] shadow-xl">
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                    <div className="lg:col-span-4">
                      {event.logoUrl ? (
                        <div className="rounded-3xl bg-[#F3EADF] p-6 flex items-center justify-center">
                          <Image
                            src={event.logoUrl}
                            alt={`${event.title} logo`}
                            width={400}
                            height={180}
                            className="w-full max-w-xs h-auto object-contain"
                          />
                        </div>
                      ) : (
                        <div className="rounded-3xl bg-[#15151A] border border-[#9AA0B5]/20 p-10 flex items-center justify-center text-center">
                          <span className="font-display text-2xl font-bold text-[#F3EADF]">
                            {event.title}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="lg:col-span-8 space-y-5">
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="rounded-full bg-[#0053FA] px-3.5 py-1 text-xs font-bold uppercase tracking-widest text-[#F3EADF]">
                          {event.isFeatured ? "Featured Event" : "Published"}
                        </span>
                        {minPrice !== null && (
                          <span className="rounded-full bg-[#15151A] border border-[#9AA0B5]/20 px-3.5 py-1 text-xs font-semibold text-[#F3EADF]">
                            Tickets from {formatNaira(minPrice)}
                          </span>
                        )}
                      </div>

                      <div>
                        <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#F3EADF]">
                          {event.title}
                        </h2>
                        {event.subtitle && (
                          <p className="mt-1 text-sm font-medium text-[#0053FA]">
                            {event.subtitle}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-[#9AA0B5]">
                        <span className="inline-flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-[#0053FA]" />
                          {event.dateDisplay}
                        </span>
                        <span className="inline-flex items-center gap-2">
                          <MapPin className="h-4 w-4 text-[#0053FA]" />
                          {event.location}
                        </span>
                      </div>

                      <p className="text-sm sm:text-base leading-relaxed text-[#9AA0B5]">
                        {event.description}
                      </p>

                      {activities.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {activities.slice(0, 6).map((act) => (
                            <span
                              key={act}
                              className="rounded-full bg-[#15151A] px-3 py-1 text-xs text-[#F3EADF]"
                            >
                              {act}
                            </span>
                          ))}
                          {activities.length > 6 && (
                            <span className="rounded-full bg-[#15151A] px-3 py-1 text-xs text-[#9AA0B5]">
                              +{activities.length - 6} more activities
                            </span>
                          )}
                        </div>
                      )}

                      <div className="pt-2 flex flex-wrap gap-3">
                        <Link
                          href={`/events/${event.slug}#tickets`}
                          className="ut-lift inline-flex items-center gap-2 rounded-full bg-[#0053FA] px-6 py-3 text-sm font-semibold text-[#F3EADF]"
                        >
                          <Ticket className="h-4 w-4" />
                          Get Tickets
                        </Link>
                        <Link
                          href={`/events/${event.slug}`}
                          className="ut-lift inline-flex items-center gap-2 rounded-full border border-[#9AA0B5]/30 bg-[#15151A] px-6 py-3 text-sm font-semibold text-[#F3EADF] hover:border-[#0053FA]"
                        >
                          View Event Page
                          <ArrowRight className="h-4 w-4" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              </Reveal>
            );
          })}

          <Reveal delayMs={80}>
            <div className="rounded-[2rem] bg-[#000000]/5 border-2 border-dashed border-[#15151A]/25 p-8 sm:p-10 text-center">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#0053FA] mb-2">
                Future Lineup
              </p>
              <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#000000]">
                More Events Coming Soon
              </h3>
              <p className="mt-3 text-sm sm:text-base text-[#15151A]/80 max-w-xl mx-auto">
                Additional festivals, concerts, fashion showcases, and lifestyle
                events by Urban Tribe will appear here once officially announced.
              </p>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
