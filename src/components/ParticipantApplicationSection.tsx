"use client";

import { useState } from "react";
import { CheckCircle2, Loader2, Mic2 } from "lucide-react";
import { PARTICIPANT_CATEGORIES } from "@/lib/constants";

interface ParticipantApplicationSectionProps {
  eventId: string;
  eventTitle: string;
}

export function ParticipantApplicationSection({
  eventId,
  eventTitle,
}: ParticipantApplicationSectionProps) {
  const [category, setCategory] = useState<string>(PARTICIPANT_CATEGORIES[0]);
  const [applicantName, setApplicantName] = useState("");
  const [groupOrStageName, setGroupOrStageName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [socialLink, setSocialLink] = useState("");
  const [bioOrPitch, setBioOrPitch] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/participants", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventId,
          category,
          applicantName,
          groupOrStageName,
          email,
          phone,
          socialLink,
          bioOrPitch,
        }),
      });
      const json = (await res.json()) as {
        error?: string;
        application?: { applicationRef: string };
      };
      if (!res.ok || !json.application) {
        throw new Error(json.error || "Failed to submit entry.");
      }
      setSubmittedRef(json.application.applicationRef);
      setApplicantName("");
      setGroupOrStageName("");
      setEmail("");
      setPhone("");
      setSocialLink("");
      setBioOrPitch("");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to submit participation form."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Category quick selector */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {PARTICIPANT_CATEGORIES.map((cat) => {
          const active = category === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-2xl px-4 py-3 text-left text-xs font-bold leading-snug border transition-colors ${
                active
                  ? "bg-[#0053FA] border-[#0053FA] text-[#F3EADF]"
                  : "bg-[#15151A] border-[#9AA0B5]/20 text-[#9AA0B5] hover:text-[#F3EADF]"
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {submittedRef ? (
        <div className="rounded-3xl bg-[#000000] text-[#F3EADF] border border-[#0053FA] p-8 space-y-4">
          <CheckCircle2 className="h-10 w-10 text-[#0053FA]" />
          <h3 className="font-display text-2xl font-bold">
            Participation Entry Submitted
          </h3>
          <p className="text-sm text-[#9AA0B5]">
            Your application for <strong className="text-[#F3EADF]">{category}</strong>{" "}
            at {eventTitle} has been recorded with reference{" "}
            <strong className="text-[#F3EADF]">{submittedRef}</strong>. Our
            programming team will review and contact shortlisted participants.
          </p>
          <button
            type="button"
            onClick={() => setSubmittedRef(null)}
            className="rounded-full bg-[#0053FA] px-6 py-2.5 text-sm font-semibold text-[#F3EADF]"
          >
            Submit Another Entry
          </button>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="rounded-3xl bg-[#000000] text-[#F3EADF] p-7 sm:p-9 border border-[#15151A] space-y-5"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[#0053FA]">
                Selected Category: {category}
              </p>
              <h3 className="font-display text-2xl font-bold mt-1">
                Participate in {eventTitle}
              </h3>
            </div>
            <Mic2 className="h-6 w-6 text-[#0053FA] shrink-0" />
          </div>

          {error && (
            <div className="rounded-2xl bg-[#15151A] border border-[#0053FA] px-4 py-3 text-sm text-[#F3EADF]">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#9AA0B5] mb-1.5">
                Full Name (Lead Applicant)
              </label>
              <input
                type="text"
                required
                value={applicantName}
                onChange={(e) => setApplicantName(e.target.value)}
                placeholder="Your full name"
                className="w-full rounded-xl bg-[#15151A] border border-[#9AA0B5]/25 px-4 py-3 text-sm text-[#F3EADF] placeholder:text-[#9AA0B5]/60 focus:border-[#0053FA] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#9AA0B5] mb-1.5">
                Stage / Group / Brand Name (Optional)
              </label>
              <input
                type="text"
                value={groupOrStageName}
                onChange={(e) => setGroupOrStageName(e.target.value)}
                placeholder="Stage name or troupe name"
                className="w-full rounded-xl bg-[#15151A] border border-[#9AA0B5]/25 px-4 py-3 text-sm text-[#F3EADF] placeholder:text-[#9AA0B5]/60 focus:border-[#0053FA] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#9AA0B5] mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl bg-[#15151A] border border-[#9AA0B5]/25 px-4 py-3 text-sm text-[#F3EADF] placeholder:text-[#9AA0B5]/60 focus:border-[#0053FA] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#9AA0B5] mb-1.5">
                Phone / WhatsApp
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
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#9AA0B5] mb-1.5">
                Portfolio / Social Link (Optional)
              </label>
              <input
                type="text"
                value={socialLink}
                onChange={(e) => setSocialLink(e.target.value)}
                placeholder="Instagram, TikTok, or YouTube"
                className="w-full rounded-xl bg-[#15151A] border border-[#9AA0B5]/25 px-4 py-3 text-sm text-[#F3EADF] placeholder:text-[#9AA0B5]/60 focus:border-[#0053FA] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#9AA0B5] mb-1.5">
              About Your Entry / Performance / Concept
            </label>
            <textarea
              required
              rows={3}
              value={bioOrPitch}
              onChange={(e) => setBioOrPitch(e.target.value)}
              placeholder="Tell us about your act, group size, style, or competition entry..."
              className="w-full rounded-xl bg-[#15151A] border border-[#9AA0B5]/25 px-4 py-3 text-sm text-[#F3EADF] placeholder:text-[#9AA0B5]/60 focus:border-[#0053FA] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="ut-lift inline-flex items-center gap-2 rounded-full bg-[#0053FA] px-7 py-3.5 text-sm font-semibold text-[#F3EADF] disabled:opacity-60"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            Submit {category} Application
          </button>
        </form>
      )}
    </div>
  );
}
