import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { participantApplicationSchema } from "@/lib/validation";
import { generateReference } from "@/lib/format";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = participantApplicationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ||
            "Invalid participation application.",
        },
        { status: 400 }
      );
    }

    const event = await prisma.event.findUnique({
      where: { id: parsed.data.eventId },
    });

    if (!event || event.status !== "PUBLISHED") {
      return NextResponse.json(
        { error: "Selected event is not accepting participation entries." },
        { status: 404 }
      );
    }

    const applicationRef = generateReference("UT-PRT");
    const application = await prisma.participantApplication.create({
      data: {
        applicationRef,
        eventId: event.id,
        category: parsed.data.category,
        applicantName: parsed.data.applicantName,
        groupOrStageName: parsed.data.groupOrStageName || null,
        email: parsed.data.email.toLowerCase(),
        phone: parsed.data.phone,
        socialLink: parsed.data.socialLink || null,
        bioOrPitch: parsed.data.bioOrPitch,
        status: "PENDING",
      },
    });

    return NextResponse.json(
      {
        application: {
          applicationRef: application.applicationRef,
          category: application.category,
          applicantName: application.applicantName,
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
            : "Failed to submit participation application.",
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
      { error: "Provide both your application reference and email." },
      { status: 400 }
    );
  }

  const application = await prisma.participantApplication.findFirst({
    where: { applicationRef: ref, email },
    include: { event: { select: { title: true } } },
  });

  if (!application) {
    return NextResponse.json(
      { error: "No participation entry matched those details." },
      { status: 404 }
    );
  }

  return NextResponse.json({
    application: {
      applicationRef: application.applicationRef,
      category: application.category,
      applicantName: application.applicantName,
      groupOrStageName: application.groupOrStageName,
      status: application.status,
      adminNotes: application.adminNotes,
      createdAt: application.createdAt,
      event: application.event,
    },
  });
}
