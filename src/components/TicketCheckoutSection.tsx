"use client";

import { useMemo, useState } from "react";
import { Loader2, Minus, Plus, ShieldCheck, Ticket } from "lucide-react";
import { formatNaira } from "@/lib/format";

export interface PublicTicketType {
  id: string;
  name: string;
  description: string;
  priceNgn: number;
  capacity: number | null;
  soldCount: number;
  isActive: boolean;
}

interface TicketCheckoutSectionProps {
  eventId: string;
  eventTitle: string;
  ticketTypes: PublicTicketType[];
}

export function TicketCheckoutSection({
  eventId,
  eventTitle,
  ticketTypes,
}: TicketCheckoutSectionProps) {
  const activeTiers = useMemo(
    () => ticketTypes.filter((t) => t.isActive),
    [ticketTypes]
  );

  const [quantities, setQuantities] = useState<Record<string, number>>(() => {
    const initial: Record<string, number> = {};
    if (activeTiers[0]) {
      initial[activeTiers[0].id] = 1;
    }
    return initial;
  });

  const [buyerName, setBuyerName] = useState("");
  const [buyerEmail, setBuyerEmail] = useState("");
  const [buyerPhone, setBuyerPhone] = useState("");
  const [provider, setProvider] = useState<"PAYSTACK" | "FLUTTERWAVE">(
    "PAYSTACK"
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const totalCount = useMemo(
    () =>
      activeTiers.reduce((sum, t) => sum + (quantities[t.id] ?? 0), 0),
    [activeTiers, quantities]
  );

  const totalAmountNgn = useMemo(
    () =>
      activeTiers.reduce(
        (sum, t) => sum + (quantities[t.id] ?? 0) * t.priceNgn,
        0
      ),
    [activeTiers, quantities]
  );

  function adjustQty(id: string, delta: number, remaining: number | null) {
    setQuantities((prev) => {
      const current = prev[id] ?? 0;
      const next = Math.max(0, Math.min(20, current + delta));
      if (remaining !== null && next > remaining) return prev;
      return { ...prev, [id]: next };
    });
  }

  async function handleCheckout(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const items = activeTiers
      .map((t) => ({
        ticketTypeId: t.id,
        quantity: quantities[t.id] ?? 0,
      }))
      .filter((item) => item.quantity > 0);

    if (items.length === 0) {
      setError("Select at least one ticket before continuing to payment.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/payments/initialize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventId,
          buyerName,
          buyerEmail,
          buyerPhone,
          provider,
          items,
        }),
      });

      const json = (await res.json()) as {
        error?: string;
        authorizationUrl?: string;
      };

      if (!res.ok || !json.authorizationUrl) {
        throw new Error(
          json.error || "Unable to initialize secure payment session."
        );
      }

      window.location.href = json.authorizationUrl;
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Payment initialization failed."
      );
      setLoading(false);
    }
  }

  if (activeTiers.length === 0) {
    return (
      <div className="rounded-3xl bg-[#15151A] border border-[#9AA0B5]/20 p-8 text-center text-[#9AA0B5]">
        Tickets for {eventTitle} are not currently on sale.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Ticket tier selector */}
      <div className="lg:col-span-7 space-y-4">
        {activeTiers.map((tier) => {
          const qty = quantities[tier.id] ?? 0;
          const remaining =
            tier.capacity !== null
              ? Math.max(0, tier.capacity - tier.soldCount)
              : null;
          const soldOut = remaining !== null && remaining === 0;

          return (
            <div
              key={tier.id}
              className={`rounded-3xl p-6 sm:p-7 border transition-colors ${
                qty > 0
                  ? "bg-[#000000] text-[#F3EADF] border-[#0053FA]"
                  : "bg-[#15151A] text-[#F3EADF] border-[#9AA0B5]/20"
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-3">
                    <h3 className="font-display text-xl sm:text-2xl font-bold">
                      {tier.name}
                    </h3>
                    {soldOut && (
                      <span className="rounded-full bg-[#15151A] border border-[#9AA0B5]/30 px-3 py-0.5 text-xs font-semibold text-[#9AA0B5]">
                        Sold Out
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-[#9AA0B5] leading-relaxed max-w-md">
                    {tier.description}
                  </p>
                  <p className="font-display text-2xl font-extrabold text-[#0053FA] pt-1">
                    {formatNaira(tier.priceNgn)}
                  </p>
                </div>

                <div className="flex items-center gap-3 self-start sm:self-center">
                  <button
                    type="button"
                    disabled={qty <= 0}
                    onClick={() => adjustQty(tier.id, -1, remaining)}
                    aria-label={`Decrease ${tier.name} quantity`}
                    className="h-10 w-10 rounded-full bg-[#15151A] border border-[#9AA0B5]/25 flex items-center justify-center text-[#F3EADF] hover:border-[#0053FA] disabled:opacity-35"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="w-8 text-center font-display text-lg font-bold tabular-nums">
                    {qty}
                  </span>
                  <button
                    type="button"
                    disabled={soldOut || (remaining !== null && qty >= remaining)}
                    onClick={() => adjustQty(tier.id, 1, remaining)}
                    aria-label={`Increase ${tier.name} quantity`}
                    className="h-10 w-10 rounded-full bg-[#0053FA] flex items-center justify-center text-[#F3EADF] hover:bg-[#0053FA]/90 disabled:opacity-35"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Checkout summary & attendee details */}
      <form
        onSubmit={handleCheckout}
        className="lg:col-span-5 rounded-3xl bg-[#000000] text-[#F3EADF] border border-[#15151A] p-7 sm:p-8 space-y-5 shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-[#15151A] pb-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#0053FA]">
              Order Summary
            </p>
            <h3 className="font-display text-xl font-bold mt-1">
              {eventTitle}
            </h3>
          </div>
          <Ticket className="h-6 w-6 text-[#0053FA]" />
        </div>

        <div className="space-y-2 text-sm">
          {activeTiers
            .filter((t) => (quantities[t.id] ?? 0) > 0)
            .map((t) => {
              const qty = quantities[t.id] ?? 0;
              return (
                <div
                  key={t.id}
                  className="flex items-center justify-between text-[#9AA0B5]"
                >
                  <span>
                    {t.name} × {qty}
                  </span>
                  <span className="font-semibold text-[#F3EADF]">
                    {formatNaira(t.priceNgn * qty)}
                  </span>
                </div>
              );
            })}
          {totalCount === 0 && (
            <p className="text-[#9AA0B5]">No tickets selected yet.</p>
          )}
          <div className="pt-3 border-t border-[#15151A] flex items-center justify-between">
            <span className="font-semibold text-[#F3EADF]">
              Total ({totalCount} {totalCount === 1 ? "ticket" : "tickets"})
            </span>
            <span className="font-display text-2xl font-extrabold text-[#0053FA]">
              {formatNaira(totalAmountNgn)}
            </span>
          </div>
        </div>

        {error && (
          <div className="rounded-2xl bg-[#15151A] border border-[#0053FA] px-4 py-3 text-xs sm:text-sm text-[#F3EADF]">
            {error}
          </div>
        )}

        <div className="space-y-3.5">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#9AA0B5] mb-1.5">
              Full Name
            </label>
            <input
              type="text"
              required
              value={buyerName}
              onChange={(e) => setBuyerName(e.target.value)}
              placeholder="Attendee full name"
              className="w-full rounded-xl bg-[#15151A] border border-[#9AA0B5]/25 px-4 py-3 text-sm text-[#F3EADF] placeholder:text-[#9AA0B5]/60 focus:border-[#0053FA] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#9AA0B5] mb-1.5">
              Email Address (QR Ticket Delivery)
            </label>
            <input
              type="email"
              required
              value={buyerEmail}
              onChange={(e) => setBuyerEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl bg-[#15151A] border border-[#9AA0B5]/25 px-4 py-3 text-sm text-[#F3EADF] placeholder:text-[#9AA0B5]/60 focus:border-[#0053FA] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#9AA0B5] mb-1.5">
              Phone Number
            </label>
            <input
              type="tel"
              required
              value={buyerPhone}
              onChange={(e) => setBuyerPhone(e.target.value)}
              placeholder="+234 ..."
              className="w-full rounded-xl bg-[#15151A] border border-[#9AA0B5]/25 px-4 py-3 text-sm text-[#F3EADF] placeholder:text-[#9AA0B5]/60 focus:border-[#0053FA] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#9AA0B5] mb-1.5">
              Payment Gateway
            </label>
            <div className="grid grid-cols-2 gap-2">
              {(["PAYSTACK", "FLUTTERWAVE"] as const).map((gw) => (
                <button
                  key={gw}
                  type="button"
                  onClick={() => setProvider(gw)}
                  className={`rounded-xl px-3 py-2.5 text-xs font-bold uppercase tracking-wider border transition-colors ${
                    provider === gw
                      ? "bg-[#0053FA] border-[#0053FA] text-[#F3EADF]"
                      : "bg-[#15151A] border-[#9AA0B5]/20 text-[#9AA0B5] hover:text-[#F3EADF]"
                  }`}
                >
                  {gw}
                </button>
              ))}
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading || totalCount === 0}
          className="ut-lift w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#0053FA] px-6 py-4 text-sm font-bold text-[#F3EADF] disabled:opacity-50"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Connecting to {provider}...
            </>
          ) : (
            `Proceed to Payment (${formatNaira(totalAmountNgn)})`
          )}
        </button>

        <p className="flex items-center justify-center gap-2 text-[11px] text-[#9AA0B5] text-center">
          <ShieldCheck className="h-4 w-4 text-[#0053FA] shrink-0" />
          Every payment is verified server-side before QR tickets are issued.
        </p>
      </form>
    </div>
  );
}
