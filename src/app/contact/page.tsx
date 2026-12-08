import type { Metadata } from "next";
import { Mail, MapPin, MessageCircle, Phone, Share2 } from "lucide-react";
import { PLACEHOLDER_CONTACT } from "@/lib/constants";
import { ContactForm } from "@/components/ContactForm";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Contact Urban Tribe in Lagos, Nigeria for event enquiries, partnerships, and general support.",
};

export default function ContactPage() {
  return (
    <div className="pt-20">
      <section className="bg-[#000000] text-[#F3EADF] py-20 sm:py-24 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#0053FA] mb-3">
            Contact Urban Tribe
          </p>
          <h1 className="font-display text-4xl sm:text-6xl font-extrabold tracking-tight">
            Get In Touch
          </h1>
          <p className="mt-4 text-base sm:text-lg text-[#9AA0B5] max-w-2xl">
            Official direct contact details below are currently placeholders and
            will be updated once final team lines are published.
          </p>
        </div>
      </section>

      <section className="bg-[#F3EADF] text-[#000000] py-20 sm:py-24 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5 space-y-5">
            <div className="rounded-3xl bg-[#000000] text-[#F3EADF] p-7 space-y-5 border border-[#15151A]">
              <div className="inline-block rounded-full bg-[#15151A] border border-[#0053FA]/40 px-3.5 py-1 text-[11px] font-bold uppercase tracking-widest text-[#0053FA]">
                Placeholder Channels
              </div>

              <div className="flex items-start gap-4">
                <Mail className="h-5 w-5 text-[#0053FA] mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs uppercase tracking-wider text-[#9AA0B5]">
                    Email
                  </p>
                  <p className="text-sm font-semibold text-[#F3EADF]">
                    {PLACEHOLDER_CONTACT.email}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <Phone className="h-5 w-5 text-[#0053FA] mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs uppercase tracking-wider text-[#9AA0B5]">
                    Phone
                  </p>
                  <p className="text-sm font-semibold text-[#F3EADF]">
                    {PLACEHOLDER_CONTACT.phone}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <MessageCircle className="h-5 w-5 text-[#0053FA] mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs uppercase tracking-wider text-[#9AA0B5]">
                    WhatsApp
                  </p>
                  <p className="text-sm font-semibold text-[#F3EADF]">
                    {PLACEHOLDER_CONTACT.whatsapp}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <MapPin className="h-5 w-5 text-[#0053FA] mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs uppercase tracking-wider text-[#9AA0B5]">
                    Location
                  </p>
                  <p className="text-sm font-semibold text-[#F3EADF]">
                    {PLACEHOLDER_CONTACT.location}
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-3xl bg-[#15151A] text-[#F3EADF] p-7 border border-[#9AA0B5]/15 space-y-4">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#0053FA]">
                <Share2 className="h-4 w-4" />
                Social Links (Placeholders)
              </div>
              <div className="space-y-2.5">
                {PLACEHOLDER_CONTACT.socials.map((s) => (
                  <div
                    key={s.label}
                    className="flex items-center justify-between rounded-xl bg-[#000000] px-4 py-2.5 text-sm"
                  >
                    <span className="font-semibold text-[#F3EADF]">{s.label}</span>
                    <span className="text-[#9AA0B5] text-xs">{s.handle}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <ContactForm />
          </div>
        </div>
      </section>
    </div>
  );
}
