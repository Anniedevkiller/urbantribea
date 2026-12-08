import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { toCsv } from "@/lib/format";

export async function GET(request: Request) {
  const admin = await requireRole(["ADMIN"]);
  if (!admin) {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type") || "tickets";
  const eventId = searchParams.get("eventId") || "";

  if (!eventId) {
    return NextResponse.json({ error: "eventId is required." }, { status: 400 });
  }

  let csv = "";
  const filename = `urban-tribe-${type}-${eventId.slice(0, 8)}.csv`;

  if (type === "tickets") {
    const tickets = await prisma.ticket.findMany({
      where: { eventId },
      include: { order: true },
      orderBy: { createdAt: "desc" },
    });
    csv = toCsv(
      [
        "Booking Ref",
        "Order Ref",
        "Ticket Type",
        "Holder Name",
        "Holder Email",
        "Holder Phone",
        "Order Status",
        "Ticket Status",
        "Redeemed At",
        "Created At",
      ],
      tickets.map((t) => [
        t.bookingReference,
        t.order.orderReference,
        t.ticketTypeName,
        t.holderName,
        t.holderEmail,
        t.holderPhone,
        t.order.status,
        t.status,
        t.redeemedAt ? t.redeemedAt.toISOString() : "",
        t.createdAt.toISOString(),
      ])
    );
  } else if (type === "vendors") {
    const rows = await prisma.vendorApplication.findMany({
      where: { eventId },
      orderBy: { createdAt: "desc" },
    });
    csv = toCsv(
      [
        "Ref",
        "Business Name",
        "Contact Name",
        "Email",
        "Phone",
        "Category",
        "Space Tier",
        "Fee (NGN)",
        "Status",
        "Social/Web",
        "Description",
        "Created At",
      ],
      rows.map((r) => [
        r.applicationRef,
        r.businessName,
        r.contactName,
        r.email,
        r.phone,
        r.category,
        r.spaceTier,
        r.spacePriceNgn,
        r.status,
        r.instagramOrWebsite ?? "",
        r.description,
        r.createdAt.toISOString(),
      ])
    );
  } else if (type === "participants") {
    const rows = await prisma.participantApplication.findMany({
      where: { eventId },
      orderBy: { createdAt: "desc" },
    });
    csv = toCsv(
      [
        "Ref",
        "Category",
        "Applicant Name",
        "Group/Stage Name",
        "Email",
        "Phone",
        "Status",
        "Social Link",
        "Pitch",
        "Created At",
      ],
      rows.map((r) => [
        r.applicationRef,
        r.category,
        r.applicantName,
        r.groupOrStageName ?? "",
        r.email,
        r.phone,
        r.status,
        r.socialLink ?? "",
        r.bioOrPitch,
        r.createdAt.toISOString(),
      ])
    );
  } else if (type === "payments") {
    const rows = await prisma.payment.findMany({
      where: { eventId },
      include: { order: true },
      orderBy: { createdAt: "desc" },
    });
    csv = toCsv(
      [
        "Provider Reference",
        "Order Ref",
        "Provider",
        "Buyer Name",
        "Buyer Email",
        "Amount (NGN)",
        "Status",
        "Gateway Response",
        "Verified At",
        "Created At",
      ],
      rows.map((r) => [
        r.providerReference,
        r.order.orderReference,
        r.provider,
        r.order.buyerName,
        r.order.buyerEmail,
        r.amountNgn,
        r.status,
        r.gatewayResponse ?? "",
        r.verifiedAt ? r.verifiedAt.toISOString() : "",
        r.createdAt.toISOString(),
      ])
    );
  } else if (type === "sponsorships") {
    const rows = await prisma.sponsorshipEnquiry.findMany({
      where: { OR: [{ eventId }, { eventId: null }] },
      orderBy: { createdAt: "desc" },
    });
    csv = toCsv(
      [
        "Ref",
        "Company",
        "Contact Name",
        "Email",
        "Phone",
        "Partnership Type",
        "Status",
        "Message",
        "Created At",
      ],
      rows.map((r) => [
        r.enquiryRef,
        r.companyName,
        r.contactName,
        r.email,
        r.phone,
        r.partnershipType,
        r.status,
        r.message,
        r.createdAt.toISOString(),
      ])
    );
  } else {
    return NextResponse.json({ error: "Unsupported export type." }, { status: 400 });
  }

  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}
