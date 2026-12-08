import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sponsorshipEnquirySchema } from "@/lib/validation";
import { generateReference } from "@/lib/format";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = sponsorshipEnquirySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ||
            "Invalid sponsorship enquiry.",
        },
        { status: 400 }
      );
    }

    let validEventId: string | null = null;
    if (parsed.data.eventId) {
      const event = await prisma.event.findUnique({
        where: { id: parsed.data.eventId },
        select: { id: true },
      });
      validEventId = event?.id ?? null;
    }

    const enquiryRef = generateReference("UT-SPN");
    const enquiry = await prisma.sponsorshipEnquiry.create({
      data: {
        enquiryRef,
        eventId: validEventId,
        companyName: parsed.data.companyName,
        contactName: parsed.data.contactName,
        email: parsed.data.email.toLowerCase(),
        phone: parsed.data.phone,
        partnershipType: parsed.data.partnershipType,
        message: parsed.data.message,
        status: "NEW",
      },
    });

    return NextResponse.json(
      {
        enquiry: {
          enquiryRef: enquiry.enquiryRef,
          companyName: enquiry.companyName,
          status: enquiry.status,
          createdAt: enquiry.createdAt,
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
            : "Failed to submit partnership enquiry.",
      },
      { status: 500 }
    );
  }
}
