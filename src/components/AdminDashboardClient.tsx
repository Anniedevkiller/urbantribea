"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CalendarPlus,
  Check,
  Download,
  ExternalLink,
  Loader2,
  LogOut,
  Plus,
  QrCode,
  RefreshCw,
  Trash2,
  X,
} from "lucide-react";
import { formatNaira, safeJsonParse } from "@/lib/format";
import type { SessionPayload } from "@/lib/auth";

interface TicketTypeRow {
  id: string;
  name: string;
  description: string;
  priceNgn: number;
  capacity: number | null;
  soldCount: number;
  isActive: boolean;
}

interface EventRow {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  description: string;
  eventDate: string;
  dateDisplay: string;
  location: string;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  isFeatured: boolean;
  activitiesJson: string;
  programmeStatus: "COMING_SOON" | "PUBLISHED";
  programmeJson: string;
  galleryJson: string;
  ticketTypes: TicketTypeRow[];
}

interface OverviewResponse {
  events: EventRow[];
  selectedEvent: EventRow | null;
  metrics: {
    totalRevenueNgn: number;
    totalTicketsSold: number;
    paidOrdersCount: number;
    redeemedTicketsCount: number;
    vendorCount: number;
    participantCount: number;
    sponsorshipCount: number;
    ticketTypeCounts: Array<{
      id: string;
      name: string;
      priceNgn: number;
      soldCount: number;
      revenueNgn: number;
    }>;
  } | null;
  tickets: Array<{
    id: string;
    bookingReference: string;
    ticketTypeName: string;
    holderName: string;
    holderEmail: string;
    holderPhone: string;
    status: string;
    redeemedAt: string | null;
    createdAt: string;
    order: { orderReference: string; status: string };
  }>;
  payments: Array<{
    id: string;
    provider: string;
    providerReference: string;
    amountNgn: number;
    status: string;
    gatewayResponse: string | null;
    verifiedAt: string | null;
    createdAt: string;
    order: { orderReference: string; buyerName: string; buyerEmail: string };
  }>;
  vendorApplications: Array<{
    id: string;
    applicationRef: string;
    businessName: string;
    contactName: string;
    email: string;
    phone: string;
    category: string;
    spaceTier: string;
    spacePriceNgn: number;
    description: string;
    status: string;
    createdAt: string;
  }>;
  participantApplications: Array<{
    id: string;
    applicationRef: string;
    category: string;
    applicantName: string;
    groupOrStageName: string | null;
    email: string;
    phone: string;
    socialLink: string | null;
    bioOrPitch: string;
    status: string;
    createdAt: string;
  }>;
  sponsorshipEnquiries: Array<{
    id: string;
    enquiryRef: string;
    companyName: string;
    contactName: string;
    email: string;
    phone: string;
    partnershipType: string;
    message: string;
    status: string;
    createdAt: string;
  }>;
}

type AdminTab =
  | "overview"
  | "tickets"
  | "vendors"
  | "participants"
  | "sponsorships"
  | "payments"
  | "content";

export function AdminDashboardClient({
  adminUser,
}: {
  adminUser: SessionPayload;
}) {
  const router = useRouter();
  const [selectedEventId, setSelectedEventId] = useState<string>("");
  const [data, setData] = useState<OverviewResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<AdminTab>("overview");
  const [searchTerm, setSearchTerm] = useState("");
  const [toast, setToast] = useState<string | null>(null);

  // Create New Event Modal
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newEventTitle, setNewEventTitle] = useState("");
  const [newEventSubtitle, setNewEventSubtitle] = useState("");
  const [newEventDate, setNewEventDate] = useState("2027-12-18");
  const [newEventDateDisplay, setNewEventDateDisplay] = useState("");
  const [newEventLocation, setNewEventLocation] = useState("Lagos, Nigeria");
  const [newEventDesc, setNewEventDesc] = useState("");
  const [newEventStatus, setNewEventStatus] = useState<"DRAFT" | "PUBLISHED">(
    "PUBLISHED"
  );
  const [newEventTiers, setNewEventTiers] = useState([
    { name: "Regular", description: "General admission pass.", priceNgn: 10000 },
  ]);
  const [creatingEvent, setCreatingEvent] = useState(false);

  // Content editor states
  const [editTitle, setEditTitle] = useState("");
  const [editSubtitle, setEditSubtitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editDateDisplay, setEditDateDisplay] = useState("");
  const [editLocation, setEditLocation] = useState("");
  const [editStatus, setEditStatus] = useState<"DRAFT" | "PUBLISHED" | "ARCHIVED">("PUBLISHED");
  const [editProgrammeStatus, setEditProgrammeStatus] = useState<
    "COMING_SOON" | "PUBLISHED"
  >("COMING_SOON");
  const [editActivities, setEditActivities] = useState("");
  const [editProgramme, setEditProgramme] = useState<
    Array<{ time: string; title: string; description: string }>
  >([]);
  const [editGallery, setEditGallery] = useState<
    Array<{
      title: string;
      mediaType: "IMAGE" | "VIDEO";
      mediaUrl: string;
      caption: string;
    }>
  >([]);
  const [savingContent, setSavingContent] = useState(false);

  // New Ticket Tier form
  const [newTierName, setNewTierName] = useState("");
  const [newTierDesc, setNewTierDesc] = useState("");
  const [newTierPrice, setNewTierPrice] = useState("");
  const [savingTier, setSavingTier] = useState(false);

  const loadOverview = useCallback(async (eventId?: string) => {
    setLoading(true);
    try {
      const qs = eventId ? `?eventId=${encodeURIComponent(eventId)}` : "";
      const res = await fetch(`/api/admin/overview${qs}`, {
        cache: "no-store",
      });
      if (res.status === 401 || res.status === 403) {
        router.push("/admin/login");
        return;
      }
      const json = (await res.json()) as OverviewResponse;
      setData(json);
      if (json.selectedEvent) {
        setSelectedEventId(json.selectedEvent.id);
        setEditTitle(json.selectedEvent.title);
        setEditSubtitle(json.selectedEvent.subtitle || "");
        setEditDescription(json.selectedEvent.description);
        setEditDateDisplay(json.selectedEvent.dateDisplay);
        setEditLocation(json.selectedEvent.location);
        setEditStatus(json.selectedEvent.status);
        setEditProgrammeStatus(json.selectedEvent.programmeStatus);
        setEditActivities(
          safeJsonParse<string[]>(json.selectedEvent.activitiesJson, []).join(
            "\n"
          )
        );
        setEditProgramme(
          safeJsonParse<Array<{ time: string; title: string; description: string }>>(
            json.selectedEvent.programmeJson,
            []
          )
        );
        setEditGallery(
          safeJsonParse<
            Array<{
              title: string;
              mediaType: "IMAGE" | "VIDEO";
              mediaUrl: string;
              caption: string;
            }>
          >(json.selectedEvent.galleryJson, [])
        );
      }
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadOverview();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadOverview]);

  function notify(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
  }

  async function updateAppStatus(
    type: "VENDOR" | "PARTICIPANT" | "SPONSORSHIP",
    id: string,
    status: string
  ) {
    const res = await fetch("/api/admin/applications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type, id, status }),
    });
    if (res.ok) {
      notify(`Updated ${type.toLowerCase()} status to ${status}.`);
      await loadOverview(selectedEventId);
    }
  }

  async function handleSaveContent(e: React.FormEvent) {
    e.preventDefault();
    if (!data?.selectedEvent) return;
    setSavingContent(true);
    try {
      const activities = editActivities
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean);

      const res = await fetch(`/api/events/${data.selectedEvent.slug}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: editTitle,
          subtitle: editSubtitle || null,
          description: editDescription,
          dateDisplay: editDateDisplay,
          location: editLocation,
          status: editStatus,
          activities,
          programmeStatus: editProgrammeStatus,
          programme: editProgramme,
          gallery: editGallery,
        }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(json.error || "Failed to save event content.");
      }
      notify("Event content updated.");
      await loadOverview(selectedEventId);
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to save content.");
    } finally {
      setSavingContent(false);
    }
  }

  async function handleAddTicketTier(e: React.FormEvent) {
    e.preventDefault();
    if (!data?.selectedEvent) return;
    setSavingTier(true);
    try {
      const res = await fetch(
        `/api/events/${data.selectedEvent.slug}/ticket-types`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: newTierName,
            description: newTierDesc,
            priceNgn: Number(newTierPrice),
            isActive: true,
          }),
        }
      );
      const json = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(json.error || "Failed to add ticket tier.");
      setNewTierName("");
      setNewTierDesc("");
      setNewTierPrice("");
      notify("Ticket tier added.");
      await loadOverview(selectedEventId);
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to add tier.");
    } finally {
      setSavingTier(false);
    }
  }

  async function handleCreateEvent(e: React.FormEvent) {
    e.preventDefault();
    setCreatingEvent(true);
    try {
      const res = await fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newEventTitle,
          subtitle: newEventSubtitle,
          description: newEventDesc,
          eventDate: new Date(newEventDate).toISOString(),
          dateDisplay: newEventDateDisplay || newEventDate,
          location: newEventLocation,
          status: newEventStatus,
          isFeatured: false,
          activities: [],
          ticketTypes: newEventTiers.map((t) => ({
            name: t.name,
            description: t.description,
            priceNgn: Number(t.priceNgn),
          })),
        }),
      });
      const json = (await res.json()) as {
        error?: string;
        event?: { id: string };
      };
      if (!res.ok || !json.event) {
        throw new Error(json.error || "Failed to create event.");
      }
      setShowCreateModal(false);
      setNewEventTitle("");
      setNewEventSubtitle("");
      setNewEventDesc("");
      notify("New event created.");
      await loadOverview(json.event.id);
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to create event.");
    } finally {
      setCreatingEvent(false);
    }
  }

  const selectedEvent = data?.selectedEvent ?? null;
  const metrics = data?.metrics ?? null;
  const query = searchTerm.trim().toLowerCase();

  const filteredTickets = (data?.tickets ?? []).filter(
    (t) =>
      !query ||
      t.bookingReference.toLowerCase().includes(query) ||
      t.holderName.toLowerCase().includes(query) ||
      t.holderEmail.toLowerCase().includes(query)
  );

  return (
    <div className="pt-20 min-h-screen bg-[#000000] text-[#F3EADF]">
      {/* Top Admin Control Bar */}
      <div className="border-b border-[#15151A] bg-[#000000]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#0053FA]">
              Admin Dashboard · {adminUser.name}
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold mt-1">
              Multi-Event Operations
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {data?.events && data.events.length > 0 && (
              <select
                aria-label="Select event"
                value={selectedEventId}
                onChange={(e) => void loadOverview(e.target.value)}
                className="rounded-full bg-[#15151A] border border-[#0053FA] px-4 py-2.5 text-sm font-semibold text-[#F3EADF] focus:outline-none"
              >
                {data.events.map((ev) => (
                  <option key={ev.id} value={ev.id}>
                    {ev.title} ({ev.status})
                  </option>
                ))}
              </select>
            )}

            <button
              type="button"
              onClick={() => setShowCreateModal(true)}
              className="inline-flex items-center gap-2 rounded-full bg-[#0053FA] px-5 py-2.5 text-sm font-semibold text-[#F3EADF]"
            >
              <CalendarPlus className="h-4 w-4" />
              New Event
            </button>

            <Link
              href="/verify"
              className="inline-flex items-center gap-2 rounded-full bg-[#15151A] border border-[#9AA0B5]/25 px-4 py-2.5 text-sm font-semibold text-[#F3EADF] hover:border-[#0053FA]"
            >
              <QrCode className="h-4 w-4 text-[#0053FA]" />
              QR Scanner
            </Link>

            <button
              type="button"
              onClick={() => void loadOverview(selectedEventId)}
              aria-label="Refresh dashboard"
              className="rounded-full bg-[#15151A] p-2.5 text-[#9AA0B5] hover:text-[#F3EADF]"
            >
              <RefreshCw className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#15151A] px-4 py-2.5 text-xs font-semibold text-[#9AA0B5] hover:text-[#F3EADF]"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex gap-2 overflow-x-auto pb-3">
          {(
            [
              ["overview", "Overview & Exports"],
              ["tickets", `Tickets (${data?.tickets.length ?? 0})`],
              ["vendors", `Vendors (${data?.vendorApplications.length ?? 0})`],
              [
                "participants",
                `Participants (${data?.participantApplications.length ?? 0})`,
              ],
              [
                "sponsorships",
                `Sponsorships (${data?.sponsorshipEnquiries.length ?? 0})`,
              ],
              ["payments", `Payments (${data?.payments.length ?? 0})`],
              ["content", "Content & Ticket Tiers"],
            ] as Array<[AdminTab, string]>
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`rounded-full px-4 py-2 text-xs font-bold uppercase tracking-wider whitespace-nowrap transition-colors ${
                tab === id
                  ? "bg-[#0053FA] text-[#F3EADF]"
                  : "bg-[#15151A] text-[#9AA0B5] hover:text-[#F3EADF]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {toast && (
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-4">
          <div className="rounded-2xl bg-[#15151A] border border-[#0053FA] px-4 py-3 text-sm text-[#F3EADF]">
            {toast}
          </div>
        </div>
      )}

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        {loading || !selectedEvent || !metrics ? (
          <div className="rounded-3xl bg-[#15151A] p-16 text-center">
            <Loader2 className="h-8 w-8 text-[#0053FA] animate-spin mx-auto" />
          </div>
        ) : (
          <>
            {/* OVERVIEW TAB */}
            {tab === "overview" && (
              <div className="space-y-8">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                  <div className="rounded-3xl bg-[#15151A] border border-[#9AA0B5]/15 p-6">
                    <p className="text-xs uppercase tracking-widest text-[#9AA0B5]">
                      Total Revenue
                    </p>
                    <p className="font-display text-3xl font-extrabold text-[#0053FA] mt-2">
                      {formatNaira(metrics.totalRevenueNgn)}
                    </p>
                    <p className="text-xs text-[#9AA0B5] mt-1">
                      {metrics.paidOrdersCount} verified paid orders
                    </p>
                  </div>

                  <div className="rounded-3xl bg-[#15151A] border border-[#9AA0B5]/15 p-6">
                    <p className="text-xs uppercase tracking-widest text-[#9AA0B5]">
                      Tickets Sold
                    </p>
                    <p className="font-display text-3xl font-extrabold text-[#F3EADF] mt-2">
                      {metrics.totalTicketsSold}
                    </p>
                    <p className="text-xs text-[#9AA0B5] mt-1">
                      {metrics.redeemedTicketsCount} checked in at gate
                    </p>
                  </div>

                  <div className="rounded-3xl bg-[#15151A] border border-[#9AA0B5]/15 p-6">
                    <p className="text-xs uppercase tracking-widest text-[#9AA0B5]">
                      Vendors &amp; Participants
                    </p>
                    <p className="font-display text-3xl font-extrabold text-[#F3EADF] mt-2">
                      {metrics.vendorCount + metrics.participantCount}
                    </p>
                    <p className="text-xs text-[#9AA0B5] mt-1">
                      {metrics.vendorCount} vendors · {metrics.participantCount}{" "}
                      participants
                    </p>
                  </div>

                  <div className="rounded-3xl bg-[#15151A] border border-[#9AA0B5]/15 p-6">
                    <p className="text-xs uppercase tracking-widest text-[#9AA0B5]">
                      Sponsorship Enquiries
                    </p>
                    <p className="font-display text-3xl font-extrabold text-[#F3EADF] mt-2">
                      {metrics.sponsorshipCount}
                    </p>
                    <Link
                      href={`/events/${selectedEvent.slug}`}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#0053FA] mt-1 hover:underline"
                    >
                      View Live Event Page
                      <ExternalLink className="h-3 w-3" />
                    </Link>
                  </div>
                </div>

                {/* Ticket tier breakdown */}
                <div className="rounded-3xl bg-[#15151A] border border-[#9AA0B5]/15 p-7">
                  <h2 className="font-display text-xl font-bold mb-5">
                    Sales Breakdown by Ticket Tier
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {metrics.ticketTypeCounts.map((tier) => (
                      <div
                        key={tier.id}
                        className="rounded-2xl bg-[#000000] border border-[#9AA0B5]/15 p-5"
                      >
                        <p className="text-sm font-bold text-[#F3EADF]">
                          {tier.name} ({formatNaira(tier.priceNgn)})
                        </p>
                        <p className="font-display text-2xl font-bold text-[#0053FA] mt-2">
                          {tier.soldCount} sold
                        </p>
                        <p className="text-xs text-[#9AA0B5] mt-1">
                          Revenue: {formatNaira(tier.revenueNgn)}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* CSV Export Center */}
                <div className="rounded-3xl bg-[#15151A] border border-[#9AA0B5]/15 p-7">
                  <h2 className="font-display text-xl font-bold mb-4">
                    CSV Data Exports — {selectedEvent.title}
                  </h2>
                  <div className="flex flex-wrap gap-3">
                    {(
                      [
                        ["tickets", "Export Attendees & Tickets"],
                        ["vendors", "Export Vendor Applications"],
                        ["participants", "Export Participant Entries"],
                        ["payments", "Export Payment Records"],
                        ["sponsorships", "Export Sponsorship Enquiries"],
                      ] as const
                    ).map(([type, label]) => (
                      <a
                        key={type}
                        href={`/api/admin/export?type=${type}&eventId=${encodeURIComponent(
                          selectedEvent.id
                        )}`}
                        className="inline-flex items-center gap-2 rounded-full bg-[#000000] border border-[#9AA0B5]/25 px-5 py-2.5 text-xs font-semibold text-[#F3EADF] hover:border-[#0053FA]"
                      >
                        <Download className="h-3.5 w-3.5 text-[#0053FA]" />
                        {label}
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TICKETS TAB */}
            {tab === "tickets" && (
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row justify-between gap-3">
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search booking ref, attendee name, or email..."
                    className="w-full sm:max-w-md rounded-xl bg-[#15151A] border border-[#9AA0B5]/25 px-4 py-2.5 text-sm text-[#F3EADF] focus:border-[#0053FA] focus:outline-none"
                  />
                  <a
                    href={`/api/admin/export?type=tickets&eventId=${encodeURIComponent(
                      selectedEvent.id
                    )}`}
                    className="inline-flex items-center gap-2 rounded-full bg-[#15151A] border border-[#0053FA] px-5 py-2.5 text-xs font-semibold text-[#F3EADF]"
                  >
                    <Download className="h-4 w-4 text-[#0053FA]" />
                    Export CSV
                  </a>
                </div>

                <div className="overflow-x-auto rounded-3xl bg-[#15151A] border border-[#9AA0B5]/15">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-[#9AA0B5]/15 text-xs uppercase text-[#9AA0B5]">
                      <tr>
                        <th className="p-4">Booking Ref</th>
                        <th className="p-4">Attendee</th>
                        <th className="p-4">Tier</th>
                        <th className="p-4">Order Status</th>
                        <th className="p-4">Ticket Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#9AA0B5]/10">
                      {filteredTickets.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="p-8 text-center text-[#9AA0B5]">
                            No tickets issued for this event yet.
                          </td>
                        </tr>
                      ) : (
                        filteredTickets.map((t) => (
                          <tr key={t.id}>
                            <td className="p-4 font-mono text-xs font-bold">
                              {t.bookingReference}
                            </td>
                            <td className="p-4">
                              <p className="font-semibold">{t.holderName}</p>
                              <p className="text-xs text-[#9AA0B5]">
                                {t.holderEmail} · {t.holderPhone}
                              </p>
                            </td>
                            <td className="p-4 text-[#0053FA] font-semibold">
                              {t.ticketTypeName}
                            </td>
                            <td className="p-4">{t.order.status}</td>
                            <td className="p-4">
                              <span className="rounded-full bg-[#000000] px-3 py-1 text-xs font-bold">
                                {t.status}
                              </span>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* VENDORS TAB */}
            {tab === "vendors" && (
              <div className="space-y-4">
                <div className="flex justify-end">
                  <a
                    href={`/api/admin/export?type=vendors&eventId=${encodeURIComponent(
                      selectedEvent.id
                    )}`}
                    className="inline-flex items-center gap-2 rounded-full bg-[#15151A] border border-[#0053FA] px-5 py-2.5 text-xs font-semibold text-[#F3EADF]"
                  >
                    <Download className="h-4 w-4 text-[#0053FA]" />
                    Export CSV
                  </a>
                </div>
                <div className="space-y-3">
                  {data?.vendorApplications.length === 0 ? (
                    <div className="rounded-3xl bg-[#15151A] p-10 text-center text-[#9AA0B5]">
                      No vendor applications yet.
                    </div>
                  ) : (
                    data?.vendorApplications.map((v) => (
                      <div
                        key={v.id}
                        className="rounded-3xl bg-[#15151A] border border-[#9AA0B5]/15 p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                      >
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-xs text-[#0053FA] font-bold">
                              {v.applicationRef}
                            </span>
                            <span className="rounded-full bg-[#000000] px-3 py-0.5 text-xs font-bold">
                              {v.status}
                            </span>
                          </div>
                          <h3 className="font-display text-lg font-bold">
                            {v.businessName} — {v.category}
                          </h3>
                          <p className="text-xs text-[#9AA0B5]">
                            {v.contactName} · {v.email} · {v.phone} ·{" "}
                            {v.spaceTier} ({formatNaira(v.spacePriceNgn)})
                          </p>
                          <p className="text-sm text-[#F3EADF]/90 pt-1">
                            {v.description}
                          </p>
                        </div>

                        <div className="flex gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() =>
                              void updateAppStatus("VENDOR", v.id, "APPROVED")
                            }
                            className="inline-flex items-center gap-1.5 rounded-full bg-[#0053FA] px-4 py-2 text-xs font-semibold text-[#F3EADF]"
                          >
                            <Check className="h-3.5 w-3.5" />
                            Approve
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              void updateAppStatus("VENDOR", v.id, "REJECTED")
                            }
                            className="inline-flex items-center gap-1.5 rounded-full bg-[#000000] border border-[#9AA0B5]/30 px-4 py-2 text-xs font-semibold text-[#9AA0B5] hover:text-[#F3EADF]"
                          >
                            <X className="h-3.5 w-3.5" />
                            Reject
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* PARTICIPANTS TAB */}
            {tab === "participants" && (
              <div className="space-y-4">
                <div className="flex justify-end">
                  <a
                    href={`/api/admin/export?type=participants&eventId=${encodeURIComponent(
                      selectedEvent.id
                    )}`}
                    className="inline-flex items-center gap-2 rounded-full bg-[#15151A] border border-[#0053FA] px-5 py-2.5 text-xs font-semibold text-[#F3EADF]"
                  >
                    <Download className="h-4 w-4 text-[#0053FA]" />
                    Export CSV
                  </a>
                </div>
                <div className="space-y-3">
                  {data?.participantApplications.length === 0 ? (
                    <div className="rounded-3xl bg-[#15151A] p-10 text-center text-[#9AA0B5]">
                      No participant applications yet.
                    </div>
                  ) : (
                    data?.participantApplications.map((p) => (
                      <div
                        key={p.id}
                        className="rounded-3xl bg-[#15151A] border border-[#9AA0B5]/15 p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                      >
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-xs text-[#0053FA] font-bold">
                              {p.applicationRef}
                            </span>
                            <span className="rounded-full bg-[#000000] px-3 py-0.5 text-xs font-bold">
                              {p.status}
                            </span>
                            <span className="text-xs text-[#9AA0B5]">
                              {p.category}
                            </span>
                          </div>
                          <h3 className="font-display text-lg font-bold">
                            {p.applicantName}
                            {p.groupOrStageName ? ` (${p.groupOrStageName})` : ""}
                          </h3>
                          <p className="text-xs text-[#9AA0B5]">
                            {p.email} · {p.phone}
                            {p.socialLink ? ` · ${p.socialLink}` : ""}
                          </p>
                          <p className="text-sm text-[#F3EADF]/90 pt-1">
                            {p.bioOrPitch}
                          </p>
                        </div>

                        <div className="flex gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() =>
                              void updateAppStatus(
                                "PARTICIPANT",
                                p.id,
                                "APPROVED"
                              )
                            }
                            className="inline-flex items-center gap-1.5 rounded-full bg-[#0053FA] px-4 py-2 text-xs font-semibold text-[#F3EADF]"
                          >
                            <Check className="h-3.5 w-3.5" />
                            Approve
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              void updateAppStatus(
                                "PARTICIPANT",
                                p.id,
                                "REJECTED"
                              )
                            }
                            className="inline-flex items-center gap-1.5 rounded-full bg-[#000000] border border-[#9AA0B5]/30 px-4 py-2 text-xs font-semibold text-[#9AA0B5] hover:text-[#F3EADF]"
                          >
                            <X className="h-3.5 w-3.5" />
                            Reject
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* SPONSORSHIPS TAB */}
            {tab === "sponsorships" && (
              <div className="space-y-4">
                <div className="flex justify-end">
                  <a
                    href={`/api/admin/export?type=sponsorships&eventId=${encodeURIComponent(
                      selectedEvent.id
                    )}`}
                    className="inline-flex items-center gap-2 rounded-full bg-[#15151A] border border-[#0053FA] px-5 py-2.5 text-xs font-semibold text-[#F3EADF]"
                  >
                    <Download className="h-4 w-4 text-[#0053FA]" />
                    Export CSV
                  </a>
                </div>
                <div className="space-y-3">
                  {data?.sponsorshipEnquiries.length === 0 ? (
                    <div className="rounded-3xl bg-[#15151A] p-10 text-center text-[#9AA0B5]">
                      No sponsorship enquiries yet.
                    </div>
                  ) : (
                    data?.sponsorshipEnquiries.map((s) => (
                      <div
                        key={s.id}
                        className="rounded-3xl bg-[#15151A] border border-[#9AA0B5]/15 p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs text-[#0053FA] font-bold">
                              {s.enquiryRef}
                            </span>
                            <span className="rounded-full bg-[#000000] px-3 py-0.5 text-xs font-bold">
                              {s.status}
                            </span>
                            <span className="text-xs text-[#9AA0B5]">
                              {s.partnershipType}
                            </span>
                          </div>
                          <h3 className="font-display text-lg font-bold">
                            {s.companyName}
                          </h3>
                          <p className="text-xs text-[#9AA0B5]">
                            {s.contactName} · {s.email} · {s.phone}
                          </p>
                          <p className="text-sm text-[#F3EADF]/90 pt-1">
                            {s.message}
                          </p>
                        </div>

                        <div className="flex flex-wrap gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() =>
                              void updateAppStatus(
                                "SPONSORSHIP",
                                s.id,
                                "REVIEWED"
                              )
                            }
                            className="rounded-full bg-[#000000] border border-[#0053FA] px-4 py-2 text-xs font-semibold text-[#F3EADF]"
                          >
                            Mark Reviewed
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              void updateAppStatus(
                                "SPONSORSHIP",
                                s.id,
                                "APPROVED"
                              )
                            }
                            className="rounded-full bg-[#0053FA] px-4 py-2 text-xs font-semibold text-[#F3EADF]"
                          >
                            Approve
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* PAYMENTS TAB */}
            {tab === "payments" && (
              <div className="space-y-4">
                <div className="flex justify-end">
                  <a
                    href={`/api/admin/export?type=payments&eventId=${encodeURIComponent(
                      selectedEvent.id
                    )}`}
                    className="inline-flex items-center gap-2 rounded-full bg-[#15151A] border border-[#0053FA] px-5 py-2.5 text-xs font-semibold text-[#F3EADF]"
                  >
                    <Download className="h-4 w-4 text-[#0053FA]" />
                    Export CSV
                  </a>
                </div>
                <div className="overflow-x-auto rounded-3xl bg-[#15151A] border border-[#9AA0B5]/15">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-[#9AA0B5]/15 text-xs uppercase text-[#9AA0B5]">
                      <tr>
                        <th className="p-4">Provider Ref</th>
                        <th className="p-4">Order Ref</th>
                        <th className="p-4">Buyer</th>
                        <th className="p-4">Gateway</th>
                        <th className="p-4">Amount</th>
                        <th className="p-4">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#9AA0B5]/10">
                      {data?.payments.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="p-8 text-center text-[#9AA0B5]">
                            No payment transactions recorded yet.
                          </td>
                        </tr>
                      ) : (
                        data?.payments.map((p) => (
                          <tr key={p.id}>
                            <td className="p-4 font-mono text-xs">
                              {p.providerReference}
                            </td>
                            <td className="p-4 font-mono text-xs">
                              {p.order.orderReference}
                            </td>
                            <td className="p-4">
                              <p className="font-semibold">
                                {p.order.buyerName}
                              </p>
                              <p className="text-xs text-[#9AA0B5]">
                                {p.order.buyerEmail}
                              </p>
                            </td>
                            <td className="p-4">{p.provider}</td>
                            <td className="p-4 font-bold text-[#0053FA]">
                              {formatNaira(p.amountNgn)}
                            </td>
                            <td className="p-4">
                              <span className="rounded-full bg-[#000000] px-3 py-1 text-xs font-bold">
                                {p.status}
                              </span>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* CONTENT & TICKET TIERS TAB */}
            {tab === "content" && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                <form
                  onSubmit={handleSaveContent}
                  className="lg:col-span-8 rounded-3xl bg-[#15151A] border border-[#9AA0B5]/15 p-7 space-y-5"
                >
                  <h2 className="font-display text-2xl font-bold">
                    Edit Event Content — {selectedEvent.title}
                  </h2>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs uppercase text-[#9AA0B5] mb-1.5">
                        Event Title
                      </label>
                      <input
                        type="text"
                        required
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        className="w-full rounded-xl bg-[#000000] border border-[#9AA0B5]/25 px-4 py-2.5 text-sm text-[#F3EADF]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs uppercase text-[#9AA0B5] mb-1.5">
                        Publish Status
                      </label>
                      <select
                        value={editStatus}
                        onChange={(e) =>
                          setEditStatus(
                            e.target.value as "DRAFT" | "PUBLISHED" | "ARCHIVED"
                          )
                        }
                        className="w-full rounded-xl bg-[#000000] border border-[#9AA0B5]/25 px-4 py-2.5 text-sm text-[#F3EADF]"
                      >
                        <option value="PUBLISHED">PUBLISHED</option>
                        <option value="DRAFT">DRAFT</option>
                        <option value="ARCHIVED">ARCHIVED</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs uppercase text-[#9AA0B5] mb-1.5">
                        Date Display
                      </label>
                      <input
                        type="text"
                        required
                        value={editDateDisplay}
                        onChange={(e) => setEditDateDisplay(e.target.value)}
                        className="w-full rounded-xl bg-[#000000] border border-[#9AA0B5]/25 px-4 py-2.5 text-sm text-[#F3EADF]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs uppercase text-[#9AA0B5] mb-1.5">
                        Location
                      </label>
                      <input
                        type="text"
                        required
                        value={editLocation}
                        onChange={(e) => setEditLocation(e.target.value)}
                        className="w-full rounded-xl bg-[#000000] border border-[#9AA0B5]/25 px-4 py-2.5 text-sm text-[#F3EADF]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs uppercase text-[#9AA0B5] mb-1.5">
                      Subtitle
                    </label>
                    <input
                      type="text"
                      value={editSubtitle}
                      onChange={(e) => setEditSubtitle(e.target.value)}
                      className="w-full rounded-xl bg-[#000000] border border-[#9AA0B5]/25 px-4 py-2.5 text-sm text-[#F3EADF]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs uppercase text-[#9AA0B5] mb-1.5">
                      Event Description
                    </label>
                    <textarea
                      rows={4}
                      required
                      value={editDescription}
                      onChange={(e) => setEditDescription(e.target.value)}
                      className="w-full rounded-xl bg-[#000000] border border-[#9AA0B5]/25 px-4 py-2.5 text-sm text-[#F3EADF]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs uppercase text-[#9AA0B5] mb-1.5">
                      Activities (One per line)
                    </label>
                    <textarea
                      rows={5}
                      value={editActivities}
                      onChange={(e) => setEditActivities(e.target.value)}
                      className="w-full rounded-xl bg-[#000000] border border-[#9AA0B5]/25 px-4 py-2.5 text-sm text-[#F3EADF]"
                    />
                  </div>

                  {/* Programme Editor */}
                  <div className="rounded-2xl bg-[#000000] p-5 space-y-4 border border-[#9AA0B5]/15">
                    <div className="flex items-center justify-between">
                      <span className="font-display font-bold">Programme</span>
                      <select
                        value={editProgrammeStatus}
                        onChange={(e) =>
                          setEditProgrammeStatus(
                            e.target.value as "COMING_SOON" | "PUBLISHED"
                          )
                        }
                        className="rounded-lg bg-[#15151A] border border-[#9AA0B5]/25 px-3 py-1.5 text-xs text-[#F3EADF]"
                      >
                        <option value="COMING_SOON">Coming Soon</option>
                        <option value="PUBLISHED">Published</option>
                      </select>
                    </div>
                    {editProgramme.map((slot, idx) => (
                      <div key={idx} className="grid grid-cols-12 gap-2">
                        <input
                          type="text"
                          value={slot.time}
                          onChange={(e) => {
                            const copy = [...editProgramme];
                            copy[idx] = { ...copy[idx], time: e.target.value };
                            setEditProgramme(copy);
                          }}
                          placeholder="Time"
                          className="col-span-3 rounded-lg bg-[#15151A] px-3 py-2 text-xs text-[#F3EADF]"
                        />
                        <input
                          type="text"
                          value={slot.title}
                          onChange={(e) => {
                            const copy = [...editProgramme];
                            copy[idx] = { ...copy[idx], title: e.target.value };
                            setEditProgramme(copy);
                          }}
                          placeholder="Activity title"
                          className="col-span-8 rounded-lg bg-[#15151A] px-3 py-2 text-xs text-[#F3EADF]"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setEditProgramme(
                              editProgramme.filter((_, i) => i !== idx)
                            )
                          }
                          className="col-span-1 flex items-center justify-center text-[#9AA0B5] hover:text-[#F3EADF]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() =>
                        setEditProgramme([
                          ...editProgramme,
                          { time: "", title: "", description: "" },
                        ])
                      }
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0053FA]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add Programme Slot
                    </button>
                  </div>

                  {/* Gallery Editor */}
                  <div className="rounded-2xl bg-[#000000] p-5 space-y-4 border border-[#9AA0B5]/15">
                    <span className="font-display font-bold block">
                      Gallery Items (Leave empty for &quot;Coming Soon&quot;)
                    </span>
                    {editGallery.map((item, idx) => (
                      <div key={idx} className="grid grid-cols-12 gap-2">
                        <input
                          type="text"
                          value={item.title}
                          onChange={(e) => {
                            const copy = [...editGallery];
                            copy[idx] = { ...copy[idx], title: e.target.value };
                            setEditGallery(copy);
                          }}
                          placeholder="Title"
                          className="col-span-4 rounded-lg bg-[#15151A] px-3 py-2 text-xs text-[#F3EADF]"
                        />
                        <input
                          type="url"
                          value={item.mediaUrl}
                          onChange={(e) => {
                            const copy = [...editGallery];
                            copy[idx] = {
                              ...copy[idx],
                              mediaUrl: e.target.value,
                            };
                            setEditGallery(copy);
                          }}
                          placeholder="https://..."
                          className="col-span-7 rounded-lg bg-[#15151A] px-3 py-2 text-xs text-[#F3EADF]"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setEditGallery(
                              editGallery.filter((_, i) => i !== idx)
                            )
                          }
                          className="col-span-1 flex items-center justify-center text-[#9AA0B5] hover:text-[#F3EADF]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() =>
                        setEditGallery([
                          ...editGallery,
                          {
                            title: "",
                            mediaType: "IMAGE",
                            mediaUrl: "",
                            caption: "",
                          },
                        ])
                      }
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0053FA]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add Gallery Media
                    </button>
                  </div>

                  <button
                    type="submit"
                    disabled={savingContent}
                    className="rounded-full bg-[#0053FA] px-8 py-3 text-sm font-semibold text-[#F3EADF]"
                  >
                    {savingContent ? "Saving..." : "Save Event Content"}
                  </button>
                </form>

                {/* Ticket Tiers Manager */}
                <div className="lg:col-span-4 space-y-6">
                  <div className="rounded-3xl bg-[#15151A] border border-[#9AA0B5]/15 p-6 space-y-4">
                    <h3 className="font-display text-xl font-bold">
                      Ticket Tiers
                    </h3>
                    {selectedEvent.ticketTypes.map((tt) => (
                      <div
                        key={tt.id}
                        className="rounded-2xl bg-[#000000] p-4 border border-[#9AA0B5]/15"
                      >
                        <div className="flex justify-between">
                          <span className="font-bold">{tt.name}</span>
                          <span className="font-bold text-[#0053FA]">
                            {formatNaira(tt.priceNgn)}
                          </span>
                        </div>
                        <p className="text-xs text-[#9AA0B5] mt-1">
                          {tt.description}
                        </p>
                        <p className="text-xs text-[#9AA0B5] mt-2">
                          Sold: {tt.soldCount}
                        </p>
                      </div>
                    ))}
                  </div>

                  <form
                    onSubmit={handleAddTicketTier}
                    className="rounded-3xl bg-[#15151A] border border-[#9AA0B5]/15 p-6 space-y-4"
                  >
                    <h3 className="font-display text-lg font-bold">
                      Add Ticket Tier
                    </h3>
                    <input
                      type="text"
                      required
                      value={newTierName}
                      onChange={(e) => setNewTierName(e.target.value)}
                      placeholder="Tier name (e.g. Table of 5)"
                      className="w-full rounded-xl bg-[#000000] border border-[#9AA0B5]/25 px-4 py-2.5 text-sm text-[#F3EADF]"
                    />
                    <input
                      type="number"
                      required
                      min={0}
                      value={newTierPrice}
                      onChange={(e) => setNewTierPrice(e.target.value)}
                      placeholder="Price in NGN (e.g. 25000)"
                      className="w-full rounded-xl bg-[#000000] border border-[#9AA0B5]/25 px-4 py-2.5 text-sm text-[#F3EADF]"
                    />
                    <textarea
                      required
                      rows={2}
                      value={newTierDesc}
                      onChange={(e) => setNewTierDesc(e.target.value)}
                      placeholder="Tier benefits description"
                      className="w-full rounded-xl bg-[#000000] border border-[#9AA0B5]/25 px-4 py-2.5 text-sm text-[#F3EADF]"
                    />
                    <button
                      type="submit"
                      disabled={savingTier}
                      className="w-full rounded-full bg-[#0053FA] py-2.5 text-sm font-semibold text-[#F3EADF]"
                    >
                      {savingTier ? "Adding..." : "Add Ticket Tier"}
                    </button>
                  </form>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* CREATE NEW EVENT MODAL */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-[#000000]/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={handleCreateEvent}
            className="w-full max-w-2xl rounded-3xl bg-[#15151A] border border-[#0053FA] p-7 sm:p-8 space-y-5 my-8"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-bold">
                Create New Urban Tribe Event
              </h2>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="text-[#9AA0B5] hover:text-[#F3EADF]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input
                type="text"
                required
                value={newEventTitle}
                onChange={(e) => setNewEventTitle(e.target.value)}
                placeholder="Event Title"
                className="rounded-xl bg-[#000000] border border-[#9AA0B5]/25 px-4 py-2.5 text-sm text-[#F3EADF]"
              />
              <input
                type="text"
                value={newEventSubtitle}
                onChange={(e) => setNewEventSubtitle(e.target.value)}
                placeholder="Subtitle (optional)"
                className="rounded-xl bg-[#000000] border border-[#9AA0B5]/25 px-4 py-2.5 text-sm text-[#F3EADF]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <input
                type="date"
                required
                value={newEventDate}
                onChange={(e) => setNewEventDate(e.target.value)}
                className="rounded-xl bg-[#000000] border border-[#9AA0B5]/25 px-4 py-2.5 text-sm text-[#F3EADF]"
              />
              <input
                type="text"
                required
                value={newEventDateDisplay}
                onChange={(e) => setNewEventDateDisplay(e.target.value)}
                placeholder="Display Date (e.g. Sat, 18 Dec 2027)"
                className="rounded-xl bg-[#000000] border border-[#9AA0B5]/25 px-4 py-2.5 text-sm text-[#F3EADF]"
              />
              <input
                type="text"
                required
                value={newEventLocation}
                onChange={(e) => setNewEventLocation(e.target.value)}
                placeholder="Location"
                className="rounded-xl bg-[#000000] border border-[#9AA0B5]/25 px-4 py-2.5 text-sm text-[#F3EADF]"
              />
            </div>

            <textarea
              required
              rows={3}
              value={newEventDesc}
              onChange={(e) => setNewEventDesc(e.target.value)}
              placeholder="Event overview & description (min 20 characters)"
              className="w-full rounded-xl bg-[#000000] border border-[#9AA0B5]/25 px-4 py-2.5 text-sm text-[#F3EADF]"
            />

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-[#9AA0B5]">
                  Initial Ticket Tiers
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setNewEventTiers([
                      ...newEventTiers,
                      {
                        name: "",
                        description: "Admission pass",
                        priceNgn: 15000,
                      },
                    ])
                  }
                  className="text-xs font-semibold text-[#0053FA]"
                >
                  + Add Tier
                </button>
              </div>
              {newEventTiers.map((tier, idx) => (
                <div key={idx} className="grid grid-cols-12 gap-2">
                  <input
                    type="text"
                    required
                    value={tier.name}
                    onChange={(e) => {
                      const copy = [...newEventTiers];
                      copy[idx] = { ...copy[idx], name: e.target.value };
                      setNewEventTiers(copy);
                    }}
                    placeholder="Tier name"
                    className="col-span-4 rounded-lg bg-[#000000] px-3 py-2 text-xs text-[#F3EADF]"
                  />
                  <input
                    type="number"
                    required
                    min={0}
                    value={tier.priceNgn}
                    onChange={(e) => {
                      const copy = [...newEventTiers];
                      copy[idx] = {
                        ...copy[idx],
                        priceNgn: Number(e.target.value),
                      };
                      setNewEventTiers(copy);
                    }}
                    placeholder="NGN"
                    className="col-span-3 rounded-lg bg-[#000000] px-3 py-2 text-xs text-[#F3EADF]"
                  />
                  <input
                    type="text"
                    required
                    value={tier.description}
                    onChange={(e) => {
                      const copy = [...newEventTiers];
                      copy[idx] = { ...copy[idx], description: e.target.value };
                      setNewEventTiers(copy);
                    }}
                    placeholder="Description"
                    className="col-span-5 rounded-lg bg-[#000000] px-3 py-2 text-xs text-[#F3EADF]"
                  />
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between pt-2">
              <select
                value={newEventStatus}
                onChange={(e) =>
                  setNewEventStatus(e.target.value as "DRAFT" | "PUBLISHED")
                }
                className="rounded-xl bg-[#000000] border border-[#9AA0B5]/25 px-4 py-2.5 text-sm text-[#F3EADF]"
              >
                <option value="PUBLISHED">Publish Immediately</option>
                <option value="DRAFT">Save as Draft</option>
              </select>
              <button
                type="submit"
                disabled={creatingEvent}
                className="rounded-full bg-[#0053FA] px-7 py-3 text-sm font-semibold text-[#F3EADF]"
              >
                {creatingEvent ? "Creating..." : "Create Event"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
