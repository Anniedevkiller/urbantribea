import type { Metadata } from "next";
import { Handshake, Megaphone, Sparkles, Users } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { SponsorshipForm } from "@/components/SponsorshipForm";
import { Reveal } from "@/components/Reveal";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Partners & Sponsorship",
  description:
    "Partner with Urban Tribe to reach live entertainment audiences and cultural communities in Nigeria.",
};

const BENEFITS = [
  {
    icon: Users,
    title: "High-Intent Cultural Audiences",
    description:
      "Connect directly with engaged youth, creative communities, and cultural enthusiasts at flagship experiences like AFRIFEST 2027.",
  },
  {
    icon: Sparkles,
    title: "Experiential Brand Activations",
    description:
      "Create interactive touchpoints, product sampling, hospitality lounges, and curated brand moments on the ground.",
  },
  {
    icon: Megaphone,
    title: "Integrated Campaign Visibility",
    description:
      "Position your brand across pre-event digital promotion, stage announcements, ticketing touchpoints, and event media.",
  },
  {
    icon: Handshake,
    title: "Long-Term Multi-Event Alignment",
    description:
      "Grow alongside Urban Tribe as we expand our calendar across Nigeria, Africa, and international stages.",
  },
];

export default async function PartnersPage() {
  const events = await prisma.event.findMany({
    where: { status: "PUBLISHED" },
    orderBy: { eventDate: "asc" },
    select: { id: true, title: true },
  });

  return (
    <div className="pt-20">
      <section className="bg-[#000000] text-[#F3EADF] py-20 sm:py-24 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#0053FA] mb-3">
            Partners &amp; Sponsorship
          </p>
          <h1 className="font-display text-4xl sm:text-6xl font-extrabold tracking-tight max-w-4xl">
            Build Culture Together With Urban Tribe.
          </h1>
          <p className="mt-5 text-base sm:text-xl text-[#9AA0B5] max-w-2xl leading-relaxed">
            We collaborate with forward-thinking brands, media houses, and
            cultural institutions to power memorable live experiences.
          </p>
        </div>
      </section>

      <section className="bg-[#F3EADF] text-[#000000] py-20 sm:py-24 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-5 space-y-6">
            <h2 className="font-display text-3xl font-bold">
              Why Partner With Us
            </h2>
            <p className="text-sm sm:text-base text-[#15151A]/85 leading-relaxed">
              Partnership packages are tailored around brand alignment and real
              audience engagement. Reach out to receive our official sponsorship
              deck when ready.
            </p>
            <div className="space-y-4">
              {BENEFITS.map((b) => {
                const Icon = b.icon;
                return (
                  <Reveal key={b.title}>
                    <div className="rounded-2xl bg-[#000000] text-[#F3EADF] p-5 flex items-start gap-4">
                      <div className="h-10 w-10 rounded-xl bg-[#15151A] border border-[#0053FA]/40 flex items-center justify-center text-[#0053FA] shrink-0">
                        <Icon className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="font-display text-base font-bold">
                          {b.title}
                        </h3>
                        <p className="mt-1 text-xs sm:text-sm text-[#9AA0B5] leading-relaxed">
                          {b.description}
                        </p>
                      </div>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-7">
            <SponsorshipForm events={events} />
          </div>
        </div>
      </section>
    </div>
  );
}
