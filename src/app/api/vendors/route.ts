import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { vendorApplicationSchema } from "@/lib/validation";
import { generateReference } from "@/lib/format";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = vendorApplicationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid vendor application." },
        { status: 400 }
      );
    }

    const event = await prisma.event.findUnique({
      where: { id: parsed.data.eventId },
    });

    if (!event || event.status !== "PUBLISHED") {
      return NextResponse.json(
        { error: "Selected event is not accepting vendor applications." },
        { status: 404 }
      );
    }

    const spacePriceNgn = parsed.data.spaceTier === "PREMIUM" ? 15000 : 10000;
    const applicationRef = generateReference("UT-VND");

    const application = await prisma.vendorApplication.create({
      data: {
        applicationRef,
        eventId: event.id,
        businessName: parsed.data.businessName,
        contactName: parsed.data.contactName,
        email: parsed.data.email.toLowerCase(),
        phone: parsed.data.phone,
        category: parsed.data.category,
        spaceTier: parsed.data.spaceTier,
        spacePriceNgn,
        description: parsed.data.description,
        instagramOrWebsite: parsed.data.instagramOrWebsite || null,
        status: "PENDING",
      },
    });

    return NextResponse.json(
      {
        application: {
          id: application.id,
          applicationRef: application.applicationRef,
          businessName: application.businessName,
          category: application.category,
          spaceTier: application.spaceTier,
          spacePriceNgn: application.spacePriceNgn,
          status: application.status,
          createdAt: application.createdAt,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to submit vendor application.",
      },
      { status: 500 }
    );
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const ref = (searchParams.get("ref") || "").trim().toUpperCase();
  const email = (searchParams.get("email") || "").trim().toLowerCase();

  if (!ref || !email) {
    return NextResponse.json(
      { error: "Provide both your application reference and email address." },
      { status: 400 }
    );
  }

  const application = await prisma.vendorApplication.findFirst({
    where: {
      applicationRef: ref,
      email,
    },
    include: {
      event: { select: { title: true, dateDisplay: true, location: true } },
    },
  });

  if (!application) {
    return NextResponse.json(
      { error: "No vendor application matched those details." },
      { status: 404 }
    );
  }

  return NextResponse.json({
    application: {
      applicationRef: application.applicationRef,
      businessName: application.businessName,
      category: application.category,
      spaceTier: application.spaceTier,
      spacePriceNgn: application.spacePriceNgn,
      status: application.status,
      adminNotes: application.adminNotes,
      createdAt: application.createdAt,
      event: application.event,
    },
  });
}
