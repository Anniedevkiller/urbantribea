import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { verifySignedQrToken } from "@/lib/qr";

async function findTicketByCode(code: string) {
  const trimmed = code.trim();
  if (!trimmed) return null;

  if (trimmed.startsWith("UT|")) {
    const parsed = verifySignedQrToken(trimmed);
    if (!parsed.valid || !parsed.bookingReference) {
      return { invalidSignature: true as const, ticket: null };
    }
    const ticket = await prisma.ticket.findUnique({
      where: { bookingReference: parsed.bookingReference },
      include: {
        event: { select: { id: true, title: true, dateDisplay: true, location: true } },
        order: { select: { orderReference: true, status: true } },
        redeemedByUser: { select: { name: true, email: true } },
      },
    });
    return { invalidSignature: false as const, ticket };
  }

  const ticket = await prisma.ticket.findFirst({
    where: {
      OR: [{ bookingReference: trimmed }, { qrToken: trimmed }],
    },
    include: {
      event: { select: { id: true, title: true, dateDisplay: true, location: true } },
      order: { select: { orderReference: true, status: true } },
      redeemedByUser: { select: { name: true, email: true } },
    },
  });

  return { invalidSignature: false as const, ticket };
}

export async function GET(request: Request) {
  const staff = await requireRole(["ADMIN", "STAFF"]);
  if (!staff) {
    return NextResponse.json(
      { error: "Staff or Admin authentication required." },
      { status: 401 }
    );
  }

  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code") || "";
  if (!code.trim()) {
    return NextResponse.json(
      { error: "Enter a booking reference or scan a QR code." },
      { status: 400 }
    );
  }

  const result = await findTicketByCode(code);
  if (!result || result.invalidSignature) {
    return NextResponse.json(
      { valid: false, error: "Invalid or forged QR signature." },
      { status: 400 }
    );
  }

  if (!result.ticket) {
    return NextResponse.json(
      { valid: false, error: "No ticket matches that booking reference." },
      { status: 404 }
    );
  }

  if (result.ticket.order.status !== "PAID") {
    return NextResponse.json(
      { valid: false, error: "Order payment has not been verified." },
      { status: 402 }
    );
  }

  return NextResponse.json({
    valid: result.ticket.status === "VALID",
    ticket: {
      id: result.ticket.id,
      bookingReference: result.ticket.bookingReference,
      ticketTypeName: result.ticket.ticketTypeName,
      holderName: result.ticket.holderName,
      holderEmail: result.ticket.holderEmail,
      status: result.ticket.status,
      redeemedAt: result.ticket.redeemedAt,
      redeemedBy: result.ticket.redeemedByUser?.name || null,
      event: result.ticket.event,
    },
  });
}

export async function POST(request: Request) {
  const staff = await requireRole(["ADMIN", "STAFF"]);
  if (!staff) {
    return NextResponse.json(
      { error: "Staff or Admin authentication required." },
      { status: 401 }
    );
  }

  try {
    const body = (await request.json()) as { code?: string };
    const code = body.code || "";
    if (!code.trim()) {
      return NextResponse.json(
        { error: "Ticket code is required." },
        { status: 400 }
      );
    }

    const result = await findTicketByCode(code);
    if (!result || result.invalidSignature) {
      return NextResponse.json(
        { redeemed: false, error: "Invalid or forged QR signature." },
        { status: 400 }
      );
    }

    if (!result.ticket) {
      return NextResponse.json(
        { redeemed: false, error: "Ticket not found." },
        { status: 404 }
      );
    }

    if (result.ticket.order.status !== "PAID") {
      return NextResponse.json(
        { redeemed: false, error: "Ticket order payment is not verified." },
        { status: 402 }
      );
    }

    // Atomic conditional update to block concurrent duplicate redemption
    const updated = await prisma.ticket.updateMany({
      where: {
        id: result.ticket.id,
        status: "VALID",
      },
      data: {
        status: "REDEEMED",
        redeemedAt: new Date(),
        redeemedByUserId: staff.userId,
      },
    });

    if (updated.count === 0) {
      const fresh = await prisma.ticket.findUnique({
        where: { id: result.ticket.id },
        include: { redeemedByUser: { select: { name: true } } },
      });
      return NextResponse.json(
        {
          redeemed: false,
          duplicateBlocked: true,
          error:
            fresh?.status === "REDEEMED"
              ? `Duplicate blocked: Already redeemed at ${fresh.redeemedAt?.toISOString()}`
              : `Ticket cannot be redeemed (status: ${fresh?.status ?? "UNKNOWN"}).`,
          ticket: fresh,
        },
        { status: 409 }
      );
    }

    const redeemedTicket = await prisma.ticket.findUnique({
      where: { id: result.ticket.id },
      include: {
        event: { select: { id: true, title: true, dateDisplay: true, location: true } },
        redeemedByUser: { select: { name: true } },
      },
    });

    return NextResponse.json({
      redeemed: true,
      message: "Ticket verified and checked in.",
      ticket: redeemedTicket,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Redemption failed." },
      { status: 500 }
    );
  }
}
