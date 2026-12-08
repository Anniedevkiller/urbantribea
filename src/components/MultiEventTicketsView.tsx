"use client";

import { useState } from "react";
import { Calendar, MapPin, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import {
  PublicTicketType,
  TicketCheckoutSection,
} from "@/components/TicketCheckoutSection";

interface EventWithTickets {
  id: string;
  slug: string;
  title: string;
  dateDisplay: string;
  location: string;
  ticketTypes: PublicTicketType[];
}

export function MultiEventTicketsView({
  events,
}: {
  events: EventWithTickets[];
}) {
  const [selectedEventId, setSelectedEventId] = useState(events[0]?.id ?? "");
  const [orderLookup, setOrderLookup] = useState("");
  const router = useRouter();

  const activeEvent =
    events.find((e) => e.id === selectedEventId) ?? events[0] ?? null;

  function handleLookup(e: React.FormEvent) {
    e.preventDefault();
    const cleaned = orderLookup.trim();
    if (cleaned) {
      router.push(`/tickets/${encodeURIComponent(cleaned)}`);
    }
  }

  return (
    <div className="space-y-12">
      {events.length > 1 && (
        <div className="flex flex-wrap gap-3">
          {events.map((ev) => (
            <button
              key={ev.id}
              type="button"
              onClick={() => setSelectedEventId(ev.id)}
              className={`rounded-full px-5 py-2.5 text-sm font-semibold border transition-colors ${
                ev.id === activeEvent?.id
                  ? "bg-[#0053FA] border-[#0053FA] text-[#F3EADF]"
                  : "bg-[#000000] border-[#15151A] text-[#F3EADF] hover:border-[#0053FA]"
              }`}
            >
              {ev.title}
            </button>
          ))}
        </div>
      )}

      {activeEvent ? (
        <div className="space-y-8">
          <div className="rounded-3xl bg-[#000000] text-[#F3EADF] p-6 sm:p-8 border border-[#15151A] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[#0053FA]">
                Selected Event
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold mt-1">
                {activeEvent.title}
              </h2>
              <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-[#9AA0B5]">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-4 w-4 text-[#0053FA]" />
                  {activeEvent.dateDisplay}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-[#0053FA]" />
                  {activeEvent.location}
                </span>
              </div>
            </div>
          </div>

          <TicketCheckoutSection
            key={activeEvent.id}
            eventId={activeEvent.id}
            eventTitle={activeEvent.title}
            ticketTypes={activeEvent.ticketTypes}
          />
        </div>
      ) : (
        <div className="rounded-3xl bg-[#000000] text-[#F3EADF] p-10 text-center">
          No published events are currently open for ticket sales.
        </div>
      )}

      {/* Retrieve existing order */}
      <form
        onSubmit={handleLookup}
        className="rounded-3xl bg-[#000000] text-[#F3EADF] p-7 sm:p-8 border border-[#15151A] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4"
      >
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#0053FA]">
            Already Purchased?
          </p>
          <p className="text-sm text-[#9AA0B5] mt-1">
            Enter your Order Reference (e.g. UT-ORD-...) to retrieve your QR
            passes.
          </p>
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            value={orderLookup}
            onChange={(e) => setOrderLookup(e.target.value)}
            placeholder="UT-ORD-..."
            className="rounded-xl bg-[#15151A] border border-[#9AA0B5]/25 px-4 py-2.5 text-sm text-[#F3EADF] placeholder:text-[#9AA0B5]/60 focus:border-[#0053FA] focus:outline-none"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-[#0053FA] px-5 py-2.5 text-sm font-semibold text-[#F3EADF]"
          >
            <Search className="h-4 w-4" />
            Find Order
          </button>
        </div>
      </form>
    </div>
  );
}
