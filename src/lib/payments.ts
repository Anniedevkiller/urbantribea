import crypto from "crypto";
import { prisma } from "./prisma";
import { generateReference } from "./format";
import { createSignedQrToken } from "./qr";
import { sendTicketConfirmationEmail } from "./mailer";

export interface CheckoutInput {
  eventId: string;
  buyerName: string;
  buyerEmail: string;
  buyerPhone: string;
  provider: "PAYSTACK" | "FLUTTERWAVE";
  items: Array<{ ticketTypeId: string; quantity: number }>;
}

export async function initializeTicketCheckout(input: CheckoutInput) {
  const event = await prisma.event.findUnique({
    where: { id: input.eventId },
    include: { ticketTypes: true },
  });

  if (!event || event.status !== "PUBLISHED") {
    throw new Error("Selected event is not available for ticket sales.");
  }

  // Consolidate duplicate ticketTypeId selections
  const requestedMap = new Map<string, number>();
  for (const item of input.items) {
    requestedMap.set(
      item.ticketTypeId,
      (requestedMap.get(item.ticketTypeId) ?? 0) + item.quantity
    );
  }

  const lineItems: Array<{
    ticketTypeId: string;
    ticketTypeName: string;
    unitPriceNgn: number;
    quantity: number;
    subtotalNgn: number;
  }> = [];

  let totalAmountNgn = 0;

  for (const [ticketTypeId, quantity] of requestedMap.entries()) {
    const tier = event.ticketTypes.find((t) => t.id === ticketTypeId && t.isActive);
    if (!tier) {
      throw new Error("One or more selected ticket types are no longer available.");
    }
    if (tier.capacity !== null && tier.soldCount + quantity > tier.capacity) {
      throw new Error(`Not enough ${tier.name} tickets remaining.`);
    }
    const subtotalNgn = tier.priceNgn * quantity;
    totalAmountNgn += subtotalNgn;
    lineItems.push({
      ticketTypeId: tier.id,
      ticketTypeName: tier.name,
      unitPriceNgn: tier.priceNgn,
      quantity,
      subtotalNgn,
    });
  }

  if (totalAmountNgn <= 0) {
    throw new Error("Order total must be greater than zero.");
  }

  const orderReference = generateReference("UT-ORD");
  const providerReference = generateReference(
    input.provider === "PAYSTACK" ? "UT-PSK" : "UT-FLW"
  );

  // Create pending order and payment record in DB first
  const order = await prisma.ticketOrder.create({
    data: {
      orderReference,
      eventId: event.id,
      buyerName: input.buyerName,
      buyerEmail: input.buyerEmail,
      buyerPhone: input.buyerPhone,
      totalAmountNgn,
      status: "PENDING",
      items: {
        create: lineItems,
      },
      payment: {
        create: {
          eventId: event.id,
          provider: input.provider,
          providerReference,
          amountNgn: totalAmountNgn,
          currency: "NGN",
          status: "PENDING",
        },
      },
    },
    include: { payment: true },
  });

  const appUrl = (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000").replace(
    /\/+$/,
    ""
  );
  const callbackUrl = `${appUrl}/tickets/callback?reference=${encodeURIComponent(
    providerReference
  )}&provider=${input.provider}`;

  if (input.provider === "PAYSTACK") {
    const secretKey = process.env.PAYSTACK_SECRET_KEY;
    if (!secretKey) {
      await markPaymentFailed(
        order.id,
        providerReference,
        "PAYSTACK_SECRET_KEY is not configured on the server."
      );
      throw new Error(
        "Paystack is not configured yet. Please add PAYSTACK_SECRET_KEY to environment variables."
      );
    }

    const res = await fetch("https://api.paystack.co/transaction/initialize", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${secretKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: input.buyerEmail,
        amount: totalAmountNgn * 100, // Paystack expects kobo
        currency: "NGN",
        reference: providerReference,
        callback_url: callbackUrl,
        metadata: {
          orderId: order.id,
          orderReference,
          eventId: event.id,
          eventTitle: event.title,
          buyerName: input.buyerName,
          buyerPhone: input.buyerPhone,
        },
      }),
    });

    const json = (await res.json().catch(() => null)) as {
      status?: boolean;
      message?: string;
      data?: { authorization_url?: string; reference?: string };
    } | null;

    if (!res.ok || !json?.status || !json.data?.authorization_url) {
      const msg = json?.message || "Paystack initialization failed.";
      await markPaymentFailed(order.id, providerReference, msg);
      throw new Error(msg);
    }

    return {
      authorizationUrl: json.data.authorization_url,
      reference: providerReference,
      orderReference,
    };
  }

  // Flutterwave flow
  const flwSecret = process.env.FLUTTERWAVE_SECRET_KEY;
  if (!flwSecret) {
    await markPaymentFailed(
      order.id,
      providerReference,
      "FLUTTERWAVE_SECRET_KEY is not configured on the server."
    );
    throw new Error(
      "Flutterwave is not configured yet. Please add FLUTTERWAVE_SECRET_KEY to environment variables."
    );
  }

  const flwRes = await fetch("https://api.flutterwave.com/v3/payments", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${flwSecret}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      tx_ref: providerReference,
      amount: totalAmountNgn,
      currency: "NGN",
      redirect_url: callbackUrl,
      customer: {
        email: input.buyerEmail,
        phonenumber: input.buyerPhone,
        name: input.buyerName,
      },
      customizations: {
        title: `Urban Tribe — ${event.title}`,
        description: `Ticket order ${orderReference}`,
      },
      meta: {
        orderId: order.id,
        orderReference,
        eventId: event.id,
      },
    }),
  });

  const flwJson = (await flwRes.json().catch(() => null)) as {
    status?: string;
    message?: string;
    data?: { link?: string };
  } | null;

  if (!flwRes.ok || flwJson?.status !== "success" || !flwJson.data?.link) {
    const msg = flwJson?.message || "Flutterwave initialization failed.";
    await markPaymentFailed(order.id, providerReference, msg);
    throw new Error(msg);
  }

  return {
    authorizationUrl: flwJson.data.link,
    reference: providerReference,
    orderReference,
  };
}

async function markPaymentFailed(
  orderId: string,
  providerReference: string,
  reason: string
) {
  await prisma.$transaction([
    prisma.payment.updateMany({
      where: { providerReference, status: "PENDING" },
      data: { status: "FAILED", gatewayResponse: reason },
    }),
    prisma.ticketOrder.updateMany({
      where: { id: orderId, status: "PENDING" },
      data: { status: "FAILED" },
    }),
  ]);
}

export async function verifyAndFulfillPayment(providerReference: string) {
  const payment = await prisma.payment.findUnique({
    where: { providerReference },
    include: {
      event: true,
      order: {
        include: {
          items: true,
          tickets: true,
        },
      },
    },
  });

  if (!payment) {
    throw new Error("Payment reference not found.");
  }

  // Idempotent return if already verified and paid
  if (payment.status === "SUCCESS" && payment.order.status === "PAID") {
    return {
      verified: true,
      order: payment.order,
      event: payment.event,
      tickets: payment.order.tickets,
      alreadyProcessed: true,
    };
  }

  let gatewayVerified = false;
  let gatewayMessage = "";
  let rawPayload = "";

  if (payment.provider === "PAYSTACK") {
    const secretKey = process.env.PAYSTACK_SECRET_KEY;
    if (!secretKey) {
      throw new Error("PAYSTACK_SECRET_KEY is missing on the server.");
    }

    const res = await fetch(
      `https://api.paystack.co/transaction/verify/${encodeURIComponent(
        providerReference
      )}`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${secretKey}`,
        },
        cache: "no-store",
      }
    );

    const json = (await res.json().catch(() => null)) as {
      status?: boolean;
      message?: string;
      data?: {
        status?: string;
        amount?: number;
        currency?: string;
        reference?: string;
        gateway_response?: string;
      };
    } | null;

    rawPayload = JSON.stringify(json ?? {});
    const data = json?.data;

    const expectedKobo = payment.amountNgn * 100;
    if (
      res.ok &&
      json?.status === true &&
      data?.status === "success" &&
      data?.reference === providerReference &&
      data?.currency === "NGN" &&
      typeof data?.amount === "number" &&
      data.amount >= expectedKobo
    ) {
      gatewayVerified = true;
      gatewayMessage = data.gateway_response || "Approved";
    } else {
      gatewayMessage =
        data?.gateway_response ||
        json?.message ||
        `Payment verification failed (status: ${data?.status ?? "unknown"})`;
    }
  } else {
    const flwSecret = process.env.FLUTTERWAVE_SECRET_KEY;
    if (!flwSecret) {
      throw new Error("FLUTTERWAVE_SECRET_KEY is missing on the server.");
    }

    const res = await fetch(
      `https://api.flutterwave.com/v3/transactions/verify_by_reference?tx_ref=${encodeURIComponent(
        providerReference
      )}`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${flwSecret}`,
        },
        cache: "no-store",
      }
    );

    const json = (await res.json().catch(() => null)) as {
      status?: string;
      message?: string;
      data?: {
        status?: string;
        amount?: number;
        currency?: string;
        tx_ref?: string;
        processor_response?: string;
      };
    } | null;

    rawPayload = JSON.stringify(json ?? {});
    const data = json?.data;

    if (
      res.ok &&
      json?.status === "success" &&
      data?.status === "successful" &&
      data?.tx_ref === providerReference &&
      data?.currency === "NGN" &&
      typeof data?.amount === "number" &&
      data.amount >= payment.amountNgn
    ) {
      gatewayVerified = true;
      gatewayMessage = data.processor_response || "Successful";
    } else {
      gatewayMessage =
        data?.processor_response ||
        json?.message ||
        `Flutterwave verification failed (status: ${data?.status ?? "unknown"})`;
    }
  }

  if (!gatewayVerified) {
    await prisma.$transaction([
      prisma.payment.update({
        where: { id: payment.id },
        data: {
          status: "FAILED",
          gatewayResponse: gatewayMessage,
          rawPayloadJson: rawPayload,
        },
      }),
      prisma.ticketOrder.update({
        where: { id: payment.orderId },
        data: { status: "FAILED" },
      }),
    ]);

    return {
      verified: false,
      reason: gatewayMessage,
      order: payment.order,
      event: payment.event,
      tickets: [],
      alreadyProcessed: false,
    };
  }

  // Atomically issue tickets and finalize payment
  const result = await prisma.$transaction(async (tx) => {
    const freshOrder = await tx.ticketOrder.findUnique({
      where: { id: payment.orderId },
      include: { items: true, tickets: true },
    });

    if (!freshOrder) {
      throw new Error("Order record not found.");
    }

    if (freshOrder.status === "PAID" && freshOrder.tickets.length > 0) {
      return { order: freshOrder, tickets: freshOrder.tickets, newlyIssued: false };
    }

    await tx.payment.update({
      where: { id: payment.id },
      data: {
        status: "SUCCESS",
        gatewayResponse: gatewayMessage,
        rawPayloadJson: rawPayload,
        verifiedAt: new Date(),
      },
    });

    await tx.ticketOrder.update({
      where: { id: freshOrder.id },
      data: { status: "PAID" },
    });

    const createdTickets = [];
    for (const item of freshOrder.items) {
      await tx.ticketType.update({
        where: { id: item.ticketTypeId },
        data: { soldCount: { increment: item.quantity } },
      });

      for (let i = 0; i < item.quantity; i++) {
        const bookingReference = generateReference("UT-TKT");
        const qrToken = createSignedQrToken(bookingReference, payment.eventId);
        const ticket = await tx.ticket.create({
          data: {
            bookingReference,
            qrToken,
            orderId: freshOrder.id,
            eventId: payment.eventId,
            ticketTypeId: item.ticketTypeId,
            ticketTypeName: item.ticketTypeName,
            holderName: freshOrder.buyerName,
            holderEmail: freshOrder.buyerEmail,
            holderPhone: freshOrder.buyerPhone,
            status: "VALID",
          },
        });
        createdTickets.push(ticket);
      }
    }

    const updatedOrder = await tx.ticketOrder.findUniqueOrThrow({
      where: { id: freshOrder.id },
      include: { items: true, tickets: true },
    });

    return { order: updatedOrder, tickets: createdTickets, newlyIssued: true };
  });

  if (result.newlyIssued && !result.order.emailSent) {
    const emailRes = await sendTicketConfirmationEmail({
      buyerName: result.order.buyerName,
      buyerEmail: result.order.buyerEmail,
      orderReference: result.order.orderReference,
      eventTitle: payment.event.title,
      eventDateDisplay: payment.event.dateDisplay,
      eventLocation: payment.event.location,
      totalAmountNgn: result.order.totalAmountNgn,
      tickets: result.tickets.map((t) => ({
        bookingReference: t.bookingReference,
        qrToken: t.qrToken,
        ticketTypeName: t.ticketTypeName,
      })),
    });

    if (emailRes.sent) {
      await prisma.ticketOrder.update({
        where: { id: result.order.id },
        data: { emailSent: true },
      });
    }
  }

  return {
    verified: true,
    order: result.order,
    event: payment.event,
    tickets: result.tickets,
    alreadyProcessed: !result.newlyIssued,
  };
}

export function verifyPaystackWebhookSignature(
  rawBody: string,
  signature: string | null
): boolean {
  const secretKey = process.env.PAYSTACK_SECRET_KEY;
  if (!secretKey || !signature) return false;
  const hash = crypto
    .createHmac("sha512", secretKey)
    .update(rawBody)
    .digest("hex");
  const hashBuf = Buffer.from(hash, "utf8");
  const sigBuf = Buffer.from(signature, "utf8");
  if (hashBuf.length !== sigBuf.length) return false;
  return crypto.timingSafeEqual(hashBuf, sigBuf);
}
