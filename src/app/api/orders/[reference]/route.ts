import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generateQrDataUrl } from "@/lib/qr";

export async function GET(
  _request: Request,
  context: { params: Promise<{ reference: string }> }
) {
  const { reference } = await context.params;

  const order = await prisma.ticketOrder.findUnique({
    where: { orderReference: reference },
    include: {
      event: {
        select: {
          id: true,
          slug: true,
          title: true,
          dateDisplay: true,
          location: true,
        },
      },
      items: true,
      tickets: true,
      payment: {
        select: {
          provider: true,
          providerReference: true,
          status: true,
          verifiedAt: true,
        },
      },
    },
  });

  if (!order) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  // Only expose QR passes when payment has been verified and order is PAID
  const ticketsWithQr =
    order.status === "PAID"
      ? await Promise.all(
          order.tickets.map(async (ticket) => ({
            id: ticket.id,
            bookingReference: ticket.bookingReference,
            ticketTypeName: ticket.ticketTypeName,
            holderName: ticket.holderName,
            status: ticket.status,
            redeemedAt: ticket.redeemedAt,
            qrDataUrl: await generateQrDataUrl(ticket.qrToken),
          }))
        )
      : [];

  return NextResponse.json({
    order: {
      orderReference: order.orderReference,
      buyerName: order.buyerName,
      totalAmountNgn: order.totalAmountNgn,
      status: order.status,
      emailSent: order.emailSent,
      createdAt: order.createdAt,
      items: order.items,
      payment: order.payment,
    },
    event: order.event,
    tickets: ticketsWithQr,
  });
}
