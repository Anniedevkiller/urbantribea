import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";

export async function GET(request: Request) {
  const admin = await requireRole(["ADMIN"]);
  if (!admin) {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const requestedEventId = searchParams.get("eventId");

  const events = await prisma.event.findMany({
    orderBy: [{ isFeatured: "desc" }, { eventDate: "asc" }],
    include: {
      ticketTypes: { orderBy: { sortOrder: "asc" } },
    },
  });

  if (events.length === 0) {
    return NextResponse.json({ events: [], selectedEvent: null, metrics: null });
  }

  const selectedEvent =
    (requestedEventId
      ? events.find((e) => e.id === requestedEventId)
      : undefined) || events[0];

  const [
    paidOrders,
    tickets,
    payments,
    vendorApplications,
    participantApplications,
    sponsorshipEnquiries,
    contactMessages,
  ] = await Promise.all([
    prisma.ticketOrder.findMany({
      where: { eventId: selectedEvent.id, status: "PAID" },
      include: { items: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.ticket.findMany({
      where: { eventId: selectedEvent.id },
      orderBy: { createdAt: "desc" },
      include: {
        order: { select: { orderReference: true, status: true } },
        redeemedByUser: { select: { name: true } },
      },
    }),
    prisma.payment.findMany({
      where: { eventId: selectedEvent.id },
      orderBy: { createdAt: "desc" },
      include: {
        order: {
          select: { orderReference: true, buyerName: true, buyerEmail: true },
        },
      },
    }),
    prisma.vendorApplication.findMany({
      where: { eventId: selectedEvent.id },
      orderBy: { createdAt: "desc" },
    }),
    prisma.participantApplication.findMany({
      where: { eventId: selectedEvent.id },
      orderBy: { createdAt: "desc" },
    }),
    prisma.sponsorshipEnquiry.findMany({
      where: {
        OR: [{ eventId: selectedEvent.id }, { eventId: null }],
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.contactMessage.findMany({
      orderBy: { createdAt: "desc" },
      take: 50,
    }),
  ]);

  const totalRevenueNgn = paidOrders.reduce(
    (sum, o) => sum + o.totalAmountNgn,
    0
  );
  const totalTicketsSold = tickets.filter(
    (t) => t.order.status === "PAID"
  ).length;
  const redeemedTicketsCount = tickets.filter(
    (t) => t.status === "REDEEMED"
  ).length;

  const ticketTypeCounts = selectedEvent.ticketTypes.map((tt) => {
    const count = tickets.filter(
      (t) => t.ticketTypeId === tt.id && t.order.status === "PAID"
    ).length;
    return {
      id: tt.id,
      name: tt.name,
      priceNgn: tt.priceNgn,
      soldCount: count,
      revenueNgn: count * tt.priceNgn,
    };
  });

  return NextResponse.json({
    events,
    selectedEvent,
    metrics: {
      totalRevenueNgn,
      totalTicketsSold,
      paidOrdersCount: paidOrders.length,
      redeemedTicketsCount,
      vendorCount: vendorApplications.length,
      participantCount: participantApplications.length,
      sponsorshipCount: sponsorshipEnquiries.length,
      ticketTypeCounts,
    },
    tickets,
    payments,
    vendorApplications,
    participantApplications,
    sponsorshipEnquiries,
    contactMessages,
  });
}
