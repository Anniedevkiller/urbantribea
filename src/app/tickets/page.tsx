import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { MultiEventTicketsView } from "@/components/MultiEventTicketsView";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Get Tickets",
  description:
    "Purchase official Urban Tribe event tickets with instant server-verified QR passes.",
};

export default async function TicketsPage() {
  const events = await prisma.event.findMany({
    where: { status: "PUBLISHED" },
    orderBy: [{ isFeatured: "desc" }, { eventDate: "asc" }],
    include: {
      ticketTypes: {
        where: { isActive: true },
        orderBy: { sortOrder: "asc" },
      },
    },
  });

  return (
    <div className="pt-20">
      <section className="bg-[#000000] text-[#F3EADF] py-16 sm:py-20 px-4 sm:px-6 lg:px-8 border-b border-[#15151A]">
        <div className="mx-auto max-w-7xl">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#0053FA] mb-3">
            Official Box Office
          </p>
          <h1 className="font-display text-4xl sm:text-6xl font-extrabold tracking-tight">
            Get Tickets
          </h1>
          <p className="mt-4 text-base sm:text-lg text-[#9AA0B5] max-w-2xl">
            Select your event and ticket tiers below. Unique QR-code tickets are
            generated automatically after server-side payment verification.
          </p>
        </div>
      </section>

      <section className="bg-[#F3EADF] text-[#000000] py-16 sm:py-20 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <MultiEventTicketsView events={events} />
        </div>
      </section>
    </div>
  );
}
