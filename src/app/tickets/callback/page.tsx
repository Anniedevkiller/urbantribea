"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Printer,
  Ticket,
} from "lucide-react";
import { formatNaira } from "@/lib/format";

interface VerifiedPayload {
  verified: boolean;
  reason?: string;
  error?: string;
  order?: {
    orderReference: string;
    buyerName: string;
    buyerEmail: string;
    totalAmountNgn: number;
    status: string;
    emailSent: boolean;
  };
  event?: {
    slug: string;
    title: string;
    dateDisplay: string;
    location: string;
  };
  tickets?: Array<{
    id: string;
    bookingReference: string;
    ticketTypeName: string;
    holderName: string;
    status: string;
    qrDataUrl: string;
  }>;
}

function CallbackContent() {
  const searchParams = useSearchParams();
  const reference =
    searchParams.get("reference") ||
    searchParams.get("trxref") ||
    searchParams.get("tx_ref") ||
    "";

  const [state, setState] = useState<{
    loading: boolean;
    data: VerifiedPayload | null;
    error: string | null;
  }>({
    loading: Boolean(reference),
    data: null,
    error: reference ? null : "Missing payment reference in callback URL.",
  });

  useEffect(() => {
    if (!reference) {
      return;
    }

    let active = true;
    fetch(`/api/payments/verify?reference=${encodeURIComponent(reference)}`)
      .then(async (res) => {
        const json = (await res.json()) as VerifiedPayload;
        if (!active) return;
        if (!res.ok || !json.verified) {
          setState({
            loading: false,
            data: json,
            error:
              json.reason ||
              json.error ||
              "Payment was not confirmed by the payment gateway.",
          });
          return;
        }
        setState({ loading: false, data: json, error: null });
      })
      .catch((err) => {
        if (!active) return;
        setState({
          loading: false,
          data: null,
          error:
            err instanceof Error
              ? err.message
              : "Network error while verifying payment.",
        });
      });

    return () => {
      active = false;
    };
  }, [reference]);

  if (state.loading) {
    return (
      <div className="rounded-3xl bg-[#000000] text-[#F3EADF] border border-[#15151A] p-12 text-center space-y-4">
        <Loader2 className="h-10 w-10 text-[#0053FA] animate-spin mx-auto" />
        <h2 className="font-display text-2xl font-bold">
          Verifying Payment Securely
        </h2>
        <p className="text-sm text-[#9AA0B5]">
          Confirming transaction reference{" "}
          <span className="text-[#F3EADF] font-mono">{reference}</span> with
          the payment provider...
        </p>
      </div>
    );
  }

  if (state.error || !state.data?.verified || !state.data.order) {
    return (
      <div className="rounded-3xl bg-[#000000] text-[#F3EADF] border border-[#0053FA] p-10 text-center space-y-5">
        <AlertCircle className="h-12 w-12 text-[#0053FA] mx-auto" />
        <h2 className="font-display text-2xl sm:text-3xl font-bold">
          Payment Not Confirmed
        </h2>
        <p className="text-sm sm:text-base text-[#9AA0B5] max-w-lg mx-auto">
          {state.error} No tickets were issued because the payment could not be
          verified on the server.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link
            href="/tickets"
            className="rounded-full bg-[#0053FA] px-7 py-3 text-sm font-semibold text-[#F3EADF]"
          >
            Return to Tickets
          </Link>
        </div>
      </div>
    );
  }

  const { order, event, tickets = [] } = state.data;

  return (
    <div className="space-y-8">
      <div className="rounded-3xl bg-[#000000] text-[#F3EADF] border border-[#0053FA] p-8 sm:p-10 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="h-9 w-9 text-[#0053FA] shrink-0" />
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[#0053FA]">
                Payment Verified
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold">
                Your {event?.title} Tickets Are Ready
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-full bg-[#15151A] border border-[#9AA0B5]/25 px-5 py-2.5 text-sm font-semibold text-[#F3EADF] hover:border-[#0053FA]"
          >
            <Printer className="h-4 w-4" />
            Print / Save PDF
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3 text-sm">
          <div className="rounded-2xl bg-[#15151A] p-4">
            <p className="text-xs uppercase tracking-wider text-[#9AA0B5]">
              Order Reference
            </p>
            <p className="font-bold text-[#F3EADF] mt-1">
              {order.orderReference}
            </p>
          </div>
          <div className="rounded-2xl bg-[#15151A] p-4">
            <p className="text-xs uppercase tracking-wider text-[#9AA0B5]">
              Attendee
            </p>
            <p className="font-bold text-[#F3EADF] mt-1">{order.buyerName}</p>
          </div>
          <div className="rounded-2xl bg-[#15151A] p-4">
            <p className="text-xs uppercase tracking-wider text-[#9AA0B5]">
              Amount Paid
            </p>
            <p className="font-bold text-[#0053FA] mt-1">
              {formatNaira(order.totalAmountNgn)}
            </p>
          </div>
        </div>

        <p className="text-xs text-[#9AA0B5]">
          {order.emailSent
            ? `Confirmation and QR passes have been emailed to ${order.buyerEmail}.`
            : `Save or bookmark this page (${order.orderReference}) to access your QR passes anytime.`}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {tickets.map((t, index) => (
          <div
            key={t.id}
            className="rounded-3xl bg-[#000000] text-[#F3EADF] border border-[#15151A] p-6 space-y-4 flex flex-col items-center text-center"
          >
            <div className="w-full flex items-center justify-between text-xs uppercase tracking-widest text-[#9AA0B5]">
              <span className="inline-flex items-center gap-1.5 text-[#0053FA] font-bold">
                <Ticket className="h-4 w-4" />
                Pass {index + 1}
              </span>
              <span>{t.ticketTypeName}</span>
            </div>

            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={t.qrDataUrl}
              alt={`QR code for ${t.bookingReference}`}
              className="w-48 h-48 rounded-2xl bg-[#F3EADF] p-2"
            />

            <div>
              <p className="font-display text-lg font-bold">
                {t.bookingReference}
              </p>
              <p className="text-xs text-[#9AA0B5] mt-1">{t.holderName}</p>
              <p className="text-xs text-[#9AA0B5]">
                {event?.dateDisplay} · {event?.location}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function TicketCallbackPage() {
  return (
    <div className="pt-20">
      <section className="bg-[#F3EADF] text-[#000000] py-16 sm:py-24 px-4 sm:px-6 lg:px-8 min-h-[75vh]">
        <div className="mx-auto max-w-5xl">
          <Suspense
            fallback={
              <div className="rounded-3xl bg-[#000000] text-[#F3EADF] p-12 text-center">
                Loading verification status...
              </div>
            }
          >
            <CallbackContent />
          </Suspense>
        </div>
      </section>
    </div>
  );
}
