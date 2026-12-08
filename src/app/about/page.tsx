import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Globe2, Layers, Sparkles } from "lucide-react";
import { COMPANY_INFO, WHAT_WE_DO } from "@/lib/constants";
import { Reveal } from "@/components/Reveal";

export const metadata: Metadata = {
  title: "About Urban Tribe",
  description:
    "Learn about Urban Tribe, our vision across Nigeria, Africa, and internationally, and the events and experiences we create.",
};

export default function AboutPage() {
  return (
    <div className="pt-20">
      <section className="bg-[#000000] text-[#F3EADF] py-20 sm:py-28 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#0053FA]">
              About Urban Tribe
            </p>
            <h1 className="font-display text-4xl sm:text-6xl font-extrabold tracking-tight leading-tight text-[#F3EADF]">
              The Company Behind Every Experience.
            </h1>
            <p className="text-base sm:text-xl leading-relaxed text-[#9AA0B5]">
              {COMPANY_INFO.shortIntro}
            </p>
            <div className="inline-block rounded-2xl bg-[#15151A] border-l-4 border-[#0053FA] px-5 py-4 text-sm sm:text-base font-medium text-[#F3EADF]">
              {COMPANY_INFO.simpleTerms}
            </div>
          </div>

          <div className="lg:col-span-5 flex justify-center">
            <div className="rounded-3xl bg-[#000000] border border-[#15151A] p-10 shadow-2xl">
              <Image
                src="/images/urban-tribe-logo.jpg"
                alt="Urban Tribe Official Logo"
                width={320}
                height={220}
                className="w-64 h-auto object-contain"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[#F3EADF] text-[#000000] py-20 sm:py-24 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl grid grid-cols-1 md:grid-cols-3 gap-6">
          <Reveal>
            <div className="h-full rounded-3xl bg-[#000000] text-[#F3EADF] p-8 space-y-4">
              <div className="h-11 w-11 rounded-2xl bg-[#15151A] border border-[#0053FA]/40 flex items-center justify-center text-[#0053FA]">
                <Globe2 className="h-5 w-5" />
              </div>
              <h2 className="font-display text-2xl font-bold">Our Vision</h2>
              <p className="text-sm leading-relaxed text-[#9AA0B5]">
                {COMPANY_INFO.vision}
              </p>
            </div>
          </Reveal>

          <Reveal delayMs={60}>
            <div className="h-full rounded-3xl bg-[#15151A] text-[#F3EADF] p-8 space-y-4">
              <div className="h-11 w-11 rounded-2xl bg-[#000000] border border-[#0053FA]/40 flex items-center justify-center text-[#0053FA]">
                <Layers className="h-5 w-5" />
              </div>
              <h2 className="font-display text-2xl font-bold">How We Operate</h2>
              <p className="text-sm leading-relaxed text-[#9AA0B5]">
                We handle end-to-end event architecture—concept development,
                brand promotion, talent curation, ticketing, vendor ecosystems,
                sponsorship integration, and on-ground guest management.
              </p>
            </div>
          </Reveal>

          <Reveal delayMs={120}>
            <div className="h-full rounded-3xl bg-[#000000] text-[#F3EADF] p-8 space-y-4">
              <div className="h-11 w-11 rounded-2xl bg-[#15151A] border border-[#0053FA]/40 flex items-center justify-center text-[#0053FA]">
                <Sparkles className="h-5 w-5" />
              </div>
              <h2 className="font-display text-2xl font-bold">First Flagship</h2>
              <p className="text-sm leading-relaxed text-[#9AA0B5]">
                AFRIFEST 2027 in Lagos, Nigeria is our inaugural flagship event,
                setting the standard for every cultural and entertainment
                property Urban Tribe will launch next.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="bg-[#000000] text-[#F3EADF] py-20 sm:py-24 px-4 sm:px-6 lg:px-8 border-t border-[#15151A]">
        <div className="mx-auto max-w-7xl">
          <h2 className="font-display text-3xl sm:text-4xl font-bold mb-10">
            What Urban Tribe Produces
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {WHAT_WE_DO.map((item) => (
              <div
                key={item.title}
                className="rounded-3xl bg-[#15151A] border border-[#9AA0B5]/15 p-7"
              >
                <h3 className="font-display text-xl font-bold text-[#F3EADF] mb-2">
                  {item.title}
                </h3>
                <p className="text-sm leading-relaxed text-[#9AA0B5]">
                  {item.description}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-12 flex flex-wrap gap-4">
            <Link
              href="/events/afrifest-2027"
              className="ut-lift inline-flex items-center gap-2 rounded-full bg-[#0053FA] px-7 py-3.5 text-sm font-semibold text-[#F3EADF]"
            >
              Explore AFRIFEST 2027
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/partners"
              className="ut-lift inline-flex items-center gap-2 rounded-full border border-[#9AA0B5]/30 bg-[#15151A] px-7 py-3.5 text-sm font-semibold text-[#F3EADF] hover:border-[#0053FA]"
            >
              Partner With Urban Tribe
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
