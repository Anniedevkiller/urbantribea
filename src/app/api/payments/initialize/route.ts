import { NextResponse } from "next/server";
import { ticketCheckoutSchema } from "@/lib/validation";
import { initializeTicketCheckout } from "@/lib/payments";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = ticketCheckoutSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid ticket checkout request." },
        { status: 400 }
      );
    }

    const checkout = await initializeTicketCheckout(parsed.data);
    return NextResponse.json(checkout, { status: 201 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to initialize payment.";
    const status = message.includes("not configured") ? 503 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}
