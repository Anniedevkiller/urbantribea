"use client";

import { useState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { PARTNERSHIP_TYPES } from "@/lib/constants";

interface SponsorshipFormProps {
  events: Array<{ id: string; title: string }>;
}

export function SponsorshipForm({ events }: SponsorshipFormProps) {
  const [companyName, setCompanyName] = useState("");
  const [contactName, setContactName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [partnershipType, setPartnershipType] = useState<string>(
    PARTNERSHIP_TYPES[0]
  );
  const [eventId, setEventId] = useState<string>(events[0]?.id ?? "");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/sponsorship", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          companyName,
          contactName,
          email,
          phone,
          partnershipType,
          eventId: eventId || null,
          message,
        }),
      });
      const json = (await res.json()) as {
        error?: string;
        enquiry?: { enquiryRef: string };
      };
      if (!res.ok) {
        throw new Error(json.error || "Failed to submit enquiry.");
      }
      setSubmittedRef(json.enquiry?.enquiryRef ?? "SUBMITTED");
      setCompanyName("");
      setContactName("");
      setEmail("");
      setPhone("");
      setMessage("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  if (submittedRef) {
    return (
      <div className="rounded-3xl bg-[#15151A] border border-[#0053FA] p-8 text-[#F3EADF] space-y-4">
        <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0053FA]/20 text-[#0053FA]">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <h3 className="font-display text-2xl font-bold">
          Partnership Enquiry Received
        </h3>
        <p className="text-sm text-[#9AA0B5] leading-relaxed">
          Thank you for reaching out to Urban Tribe. Our partnerships team has
          recorded your enquiry under reference{" "}
          <span className="font-bold text-[#F3EADF]">{submittedRef}</span>.
        </p>
        <button
          type="button"
          onClick={() => setSubmittedRef(null)}
          className="rounded-full bg-[#0053FA] px-6 py-2.5 text-sm font-semibold text-[#F3EADF]"
        >
          Send Another Enquiry
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-3xl bg-[#000000] text-[#F3EADF] p-7 sm:p-10 border border-[#15151A] space-y-5"
    >
      <h3 className="font-display text-2xl font-bold">
        Sponsorship &amp; Partnership Enquiry
      </h3>

      {error && (
        <div className="rounded-2xl bg-[#15151A] border border-[#0053FA] px-4 py-3 text-sm text-[#F3EADF]">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#9AA0B5] mb-2">
            Organisation / Brand Name
          </label>
          <input
            type="text"
            required
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
            placeholder="Your company or brand"
            className="w-full rounded-xl bg-[#15151A] border border-[#9AA0B5]/25 px-4 py-3 text-sm text-[#F3EADF] placeholder:text-[#9AA0B5]/60 focus:border-[#0053FA] focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#9AA0B5] mb-2">
            Contact Person
          </label>
          <input
            type="text"
            required
            value={contactName}
            onChange={(e) => setContactName(e.target.value)}
            placeholder="Full name"
            className="w-full rounded-xl bg-[#15151A] border border-[#9AA0B5]/25 px-4 py-3 text-sm text-[#F3EADF] placeholder:text-[#9AA0B5]/60 focus:border-[#0053FA] focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#9AA0B5] mb-2">
            Email Address
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@company.com"
            className="w-full rounded-xl bg-[#15151A] border border-[#9AA0B5]/25 px-4 py-3 text-sm text-[#F3EADF] placeholder:text-[#9AA0B5]/60 focus:border-[#0053FA] focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#9AA0B5] mb-2">
            Phone Number
          </label>
          <input
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+234 ..."
            className="w-full rounded-xl bg-[#15151A] border border-[#9AA0B5]/25 px-4 py-3 text-sm text-[#F3EADF] placeholder:text-[#9AA0B5]/60 focus:border-[#0053FA] focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#9AA0B5] mb-2">
            Partnership Type
          </label>
          <select
            value={partnershipType}
            onChange={(e) => setPartnershipType(e.target.value)}
            className="w-full rounded-xl bg-[#15151A] border border-[#9AA0B5]/25 px-4 py-3 text-sm text-[#F3EADF] focus:border-[#0053FA] focus:outline-none"
          >
            {PARTNERSHIP_TYPES.map((pt) => (
              <option key={pt} value={pt}>
                {pt}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#9AA0B5] mb-2">
            Target Event (Optional)
          </label>
          <select
            value={eventId}
            onChange={(e) => setEventId(e.target.value)}
            className="w-full rounded-xl bg-[#15151A] border border-[#9AA0B5]/25 px-4 py-3 text-sm text-[#F3EADF] focus:border-[#0053FA] focus:outline-none"
          >
            <option value="">General Urban Tribe Partnership</option>
            {events.map((ev) => (
              <option key={ev.id} value={ev.id}>
                {ev.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-[#9AA0B5] mb-2">
          Partnership Goals &amp; Message
        </label>
        <textarea
          required
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell us about your brand objectives, activation ideas, or sponsorship interest..."
          className="w-full rounded-xl bg-[#15151A] border border-[#9AA0B5]/25 px-4 py-3 text-sm text-[#F3EADF] placeholder:text-[#9AA0B5]/60 focus:border-[#0053FA] focus:outline-none"
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="ut-lift w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-[#0053FA] px-8 py-3.5 text-sm font-semibold text-[#F3EADF] disabled:opacity-60"
      >
        {loading && <Loader2 className="h-4 w-4 animate-spin" />}
        Submit Partnership Enquiry
      </button>
    </form>
  );
}
