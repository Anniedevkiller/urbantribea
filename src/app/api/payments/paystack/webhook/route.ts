import { NextResponse } from "next/server";
import {
  verifyAndFulfillPayment,
  verifyPaystackWebhookSignature,
} from "@/lib/payments";

export async function POST(request: Request) {
  const rawBody = await request.text();
  const signature = request.headers.get("x-paystack-signature");

  if (!verifyPaystackWebhookSignature(rawBody, signature)) {
    return NextResponse.json({ error: "Invalid webhook signature." }, { status: 401 });
  }

  try {
    const payload = JSON.parse(rawBody) as {
      event?: string;
      data?: { reference?: string };
    };

    if (payload.event === "charge.success" && payload.data?.reference) {
      await verifyAndFulfillPayment(payload.data.reference);
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Webhook processing error." },
      { status: 500 }
    );
  }
}
