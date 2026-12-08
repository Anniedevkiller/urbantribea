import { NextResponse } from "next/server";
import { verifyAndFulfillPayment } from "@/lib/payments";
import { generateQrDataUrl } from "@/lib/qr";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const reference = searchParams.get("reference") || searchParams.get("trxref") || searchParams.get("tx_ref");

  if (!reference) {
    return NextResponse.json(
      { error: "Payment reference is required." },
      { status: 400 }
    );
  }

  try {
    const result = await verifyAndFulfillPayment(reference);

    if (!result.verified) {
      return NextResponse.json(
        {
          verified: false,
          reason: result.reason || "Payment could not be verified.",
          orderReference: result.order.orderReference,
        },
        { status: 402 }
      );
    }

    const ticketsWithQr = await Promise.all(
      result.tickets.map(async (ticket) => ({
        id: ticket.id,
        bookingReference: ticket.bookingReference,
        ticketTypeName: ticket.ticketTypeName,
        holderName: ticket.holderName,
        status: ticket.status,
        qrDataUrl: await generateQrDataUrl(ticket.qrToken),
      }))
    );

    return NextResponse.json({
      verified: true,
      order: {
        orderReference: result.order.orderReference,
        buyerName: result.order.buyerName,
        buyerEmail: result.order.buyerEmail,
        totalAmountNgn: result.order.totalAmountNgn,
        status: result.order.status,
        emailSent: result.order.emailSent,
      },
      event: {
        id: result.event.id,
        slug: result.event.slug,
        title: result.event.title,
        dateDisplay: result.event.dateDisplay,
        location: result.event.location,
      },
      tickets: ticketsWithQr,
    });
  } catch (error) {
    return NextResponse.json(
      {
        verified: false,
        error: error instanceof Error ? error.message : "Payment verification failed.",
      },
      { status: 400 }
    );
  }
}
