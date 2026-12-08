"use client";

import { useState } from "react";
import { CheckCircle2, Loader2, Search, Store } from "lucide-react";
import { VENDOR_CATEGORIES, VENDOR_SPACES } from "@/lib/constants";
import { formatNaira } from "@/lib/format";

interface VendorApplicationSectionProps {
  eventId: string;
  eventTitle: string;
}

interface LookupResult {
  applicationRef: string;
  businessName: string;
  category: string;
  spaceTier: string;
  spacePriceNgn: number;
  status: string;
  adminNotes: string | null;
}

export function VendorApplicationSection({
  eventId,
  eventTitle,
}: VendorApplicationSectionProps) {
  const [businessName, setBusinessName] = useState("");
  const [contactName, setContactName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [category, setCategory] = useState<string>(VENDOR_CATEGORIES[0]);
  const [spaceTier, setSpaceTier] = useState<"STANDARD" | "PREMIUM">(
    "STANDARD"
  );
  const [instagramOrWebsite, setInstagramOrWebsite] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<{
    applicationRef: string;
    spaceTier: string;
    spacePriceNgn: number;
  } | null>(null);

  // Status checker
  const [lookupRef, setLookupRef] = useState("");
  const [lookupEmail, setLookupEmail] = useState("");
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [lookupResult, setLookupResult] = useState<LookupResult | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/vendors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventId,
          businessName,
          contactName,
          email,
          phone,
          category,
          spaceTier,
          instagramOrWebsite,
          description,
        }),
      });
      const json = (await res.json()) as {
        error?: string;
        application?: {
          applicationRef: string;
          spaceTier: string;
          spacePriceNgn: number;
        };
      };
      if (!res.ok || !json.application) {
        throw new Error(json.error || "Failed to submit vendor application.");
      }
      setSubmitted(json.application);
      setBusinessName("");
      setContactName("");
      setEmail("");
      setPhone("");
      setInstagramOrWebsite("");
      setDescription("");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to submit application."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleLookup(e: React.FormEvent) {
    e.preventDefault();
    setLookupError(null);
    setLookupResult(null);
    setLookupLoading(true);
    try {
      const res = await fetch(
        `/api/vendors?ref=${encodeURIComponent(
          lookupRef
        )}&email=${encodeURIComponent(lookupEmail)}`
      );
      const json = (await res.json()) as {
        error?: string;
        application?: LookupResult;
      };
      if (!res.ok || !json.application) {
        throw new Error(json.error || "Application not found.");
      }
      setLookupResult(json.application);
    } catch (err) {
      setLookupError(
        err instanceof Error ? err.message : "Failed to check status."
      );
    } finally {
      setLookupLoading(false);
    }
  }

  return (
    <div className="space-y-8">
      {/* Space tiers */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {VENDOR_SPACES.map((space) => {
          const selected = spaceTier === space.tier;
          return (
            <button
              key={space.tier}
              type="button"
              onClick={() =>
                setSpaceTier(space.tier === "PREMIUM" ? "PREMIUM" : "STANDARD")
              }
              className={`text-left rounded-3xl p-7 border transition-colors ${
                selected
                  ? "bg-[#000000] text-[#F3EADF] border-[#0053FA]"
                  : "bg-[#15151A] text-[#F3EADF] border-[#9AA0B5]/20 hover:border-[#0053FA]/60"
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <span className="font-display text-xl font-bold">
                  {space.label}
                </span>
                <span className="font-display text-2xl font-extrabold text-[#0053FA]">
                  {formatNaira(space.priceNgn)}
                </span>
              </div>
              <p className="text-sm text-[#9AA0B5] leading-relaxed">
                {space.description}
              </p>
              <p className="mt-4 text-xs font-bold uppercase tracking-widest text-[#0053FA]">
                {selected ? "Selected Space Tier" : "Click to Select"}
              </p>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7">
          {submitted ? (
            <div className="rounded-3xl bg-[#000000] text-[#F3EADF] border border-[#0053FA] p-8 space-y-5">
              <CheckCircle2 className="h-10 w-10 text-[#0053FA]" />
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-[#0053FA]">
                  Status: Pending Review
                </p>
                <h3 className="font-display text-2xl font-bold mt-1">
                  Vendor Application Received
                </h3>
              </div>
              <p className="text-sm text-[#9AA0B5] leading-relaxed">
                Your application reference is{" "}
                <strong className="text-[#F3EADF]">
                  {submitted.applicationRef}
                </strong>
                . Keep this reference to check your approval status anytime.
              </p>
              <div className="rounded-2xl bg-[#15151A] p-5 border border-[#9AA0B5]/20 space-y-2 text-sm">
                <p className="font-bold text-[#F3EADF]">Payment Instructions</p>
                <p className="text-[#9AA0B5] leading-relaxed">
                  Selected tier:{" "}
                  <strong className="text-[#F3EADF]">
                    {submitted.spaceTier} ({formatNaira(submitted.spacePriceNgn)})
                  </strong>
                  . Vendor space fees are payable only after your application is
                  reviewed and marked{" "}
                  <strong className="text-[#F3EADF]">APPROVED</strong> by the
                  Urban Tribe team, at which point official payment instructions
                  will be issued.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSubmitted(null)}
                className="rounded-full bg-[#0053FA] px-6 py-2.5 text-sm font-semibold text-[#F3EADF]"
              >
                Submit Another Vendor Application
              </button>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="rounded-3xl bg-[#000000] text-[#F3EADF] p-7 sm:p-9 border border-[#15151A] space-y-5"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-display text-2xl font-bold">
                    Vendor Application — {eventTitle}
                  </h3>
                  <p className="text-xs text-[#9AA0B5] mt-1">
                    Categories: {VENDOR_CATEGORIES.join(" · ")}
                  </p>
                </div>
                <Store className="h-6 w-6 text-[#0053FA] shrink-0" />
              </div>

              {error && (
                <div className="rounded-2xl bg-[#15151A] border border-[#0053FA] px-4 py-3 text-sm text-[#F3EADF]">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#9AA0B5] mb-1.5">
                    Brand / Business Name
                  </label>
                  <input
                    type="text"
                    required
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    placeholder="Business name"
                    className="w-full rounded-xl bg-[#15151A] border border-[#9AA0B5]/25 px-4 py-3 text-sm text-[#F3EADF] placeholder:text-[#9AA0B5]/60 focus:border-[#0053FA] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#9AA0B5] mb-1.5">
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
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#9AA0B5] mb-1.5">
                    Email
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="vendor@brand.com"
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
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#9AA0B5] mb-1.5">
                    Vendor Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full rounded-xl bg-[#15151A] border border-[#9AA0B5]/25 px-4 py-3 text-sm text-[#F3EADF] focus:border-[#0053FA] focus:outline-none"
                  >
                    {VENDOR_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#9AA0B5] mb-1.5">
                    Instagram / Website (Optional)
                  </label>
                  <input
                    type="text"
                    value={instagramOrWebsite}
                    onChange={(e) => setInstagramOrWebsite(e.target.value)}
                    placeholder="@brandhandle"
                    className="w-full rounded-xl bg-[#15151A] border border-[#9AA0B5]/25 px-4 py-3 text-sm text-[#F3EADF] placeholder:text-[#9AA0B5]/60 focus:border-[#0053FA] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#9AA0B5] mb-1.5">
                  Product / Menu Description
                </label>
                <textarea
                  required
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe what you sell and any power/setup requirements..."
                  className="w-full rounded-xl bg-[#15151A] border border-[#9AA0B5]/25 px-4 py-3 text-sm text-[#F3EADF] placeholder:text-[#9AA0B5]/60 focus:border-[#0053FA] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="ut-lift inline-flex items-center gap-2 rounded-full bg-[#0053FA] px-7 py-3.5 text-sm font-semibold text-[#F3EADF] disabled:opacity-60"
              >
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                Submit Vendor Application (
                {spaceTier === "PREMIUM" ? "₦15,000" : "₦10,000"})
              </button>
            </form>
          )}
        </div>

        {/* Payment instructions & application status checker */}
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-3xl bg-[#15151A] text-[#F3EADF] p-7 border border-[#9AA0B5]/15 space-y-3">
            <p className="text-xs font-bold uppercase tracking-widest text-[#0053FA]">
              Payment Instructions
            </p>
            <h4 className="font-display text-xl font-bold">
              Approval Before Payment
            </h4>
            <p className="text-sm text-[#9AA0B5] leading-relaxed">
              Submit your vendor application first. Our curation team reviews
              every booth to keep a balanced mix across Food, Drinks, African
              Fashion, Arts and Crafts, Beauty, and Lifestyle Products. Once
              approved, payment details for your ₦10,000 Standard or ₦15,000
              Premium space will be confirmed directly.
            </p>
          </div>

          <form
            onSubmit={handleLookup}
            className="rounded-3xl bg-[#000000] text-[#F3EADF] p-7 border border-[#15151A] space-y-4"
          >
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#0053FA]">
              <Search className="h-4 w-4" />
              Check Vendor Application Status
            </div>
            <input
              type="text"
              required
              value={lookupRef}
              onChange={(e) => setLookupRef(e.target.value)}
              placeholder="Reference e.g. UT-VND-XXXX"
              className="w-full rounded-xl bg-[#15151A] border border-[#9AA0B5]/25 px-4 py-2.5 text-sm text-[#F3EADF] placeholder:text-[#9AA0B5]/60 focus:border-[#0053FA] focus:outline-none"
            />
            <input
              type="email"
              required
              value={lookupEmail}
              onChange={(e) => setLookupEmail(e.target.value)}
              placeholder="Application email"
              className="w-full rounded-xl bg-[#15151A] border border-[#9AA0B5]/25 px-4 py-2.5 text-sm text-[#F3EADF] placeholder:text-[#9AA0B5]/60 focus:border-[#0053FA] focus:outline-none"
            />
            <button
              type="submit"
              disabled={lookupLoading}
              className="w-full rounded-full border border-[#0053FA] bg-[#15151A] px-5 py-2.5 text-sm font-semibold text-[#F3EADF] hover:bg-[#0053FA] transition-colors"
            >
              {lookupLoading ? "Checking..." : "Check Status"}
            </button>

            {lookupError && (
              <p className="text-xs text-[#9AA0B5]">{lookupError}</p>
            )}

            {lookupResult && (
              <div className="rounded-2xl bg-[#15151A] border border-[#0053FA]/50 p-4 space-y-1 text-sm">
                <p className="font-bold text-[#F3EADF]">
                  {lookupResult.businessName} ({lookupResult.applicationRef})
                </p>
                <p className="text-xs text-[#9AA0B5]">
                  {lookupResult.category} · {lookupResult.spaceTier} (
                  {formatNaira(lookupResult.spacePriceNgn)})
                </p>
                <p className="pt-1 text-xs font-bold uppercase tracking-widest text-[#0053FA]">
                  Status: {lookupResult.status}
                </p>
                {lookupResult.adminNotes && (
                  <p className="text-xs text-[#9AA0B5] pt-1">
                    Note: {lookupResult.adminNotes}
                  </p>
                )}
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
