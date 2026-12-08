import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { createEventSchema } from "@/lib/validation";
import { slugify } from "@/lib/format";
import { VENDOR_SPACES } from "@/lib/constants";

export async function GET() {
  try {
    const events = await prisma.event.findMany({
      where: { status: "PUBLISHED" },
      orderBy: [{ isFeatured: "desc" }, { eventDate: "asc" }],
      include: {
        ticketTypes: {
          where: { isActive: true },
          orderBy: { sortOrder: "asc" },
        },
      },
    });
    return NextResponse.json({ events });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to load events." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const admin = await requireRole(["ADMIN"]);
  if (!admin) {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  try {
    const body = await request.json();
    const parsed = createEventSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid event payload." },
        { status: 400 }
      );
    }

    const baseSlug = slugify(parsed.data.slug || parsed.data.title);
    if (!baseSlug) {
      return NextResponse.json({ error: "Invalid event slug." }, { status: 400 });
    }

    const existing = await prisma.event.findUnique({ where: { slug: baseSlug } });
    const finalSlug = existing
      ? `${baseSlug}-${Date.now().toString(36).slice(-4)}`
      : baseSlug;

    const eventDateObj = new Date(parsed.data.eventDate);
    if (Number.isNaN(eventDateObj.getTime())) {
      return NextResponse.json({ error: "Invalid event date." }, { status: 400 });
    }

    const event = await prisma.event.create({
      data: {
        title: parsed.data.title,
        slug: finalSlug,
        subtitle: parsed.data.subtitle || null,
        description: parsed.data.description,
        eventDate: eventDateObj,
        dateDisplay: parsed.data.dateDisplay,
        location: parsed.data.location,
        status: parsed.data.status,
        isFeatured: parsed.data.isFeatured,
        activitiesJson: JSON.stringify(parsed.data.activities),
        programmeStatus: "COMING_SOON",
        programmeJson: "[]",
        galleryJson: "[]",
        vendorSpacesJson: JSON.stringify(VENDOR_SPACES),
        ticketTypes: {
          create: parsed.data.ticketTypes.map((t, idx) => ({
            name: t.name,
            description: t.description,
            priceNgn: t.priceNgn,
            capacity: t.capacity ?? null,
            sortOrder: idx + 1,
            isActive: true,
          })),
        },
      },
      include: { ticketTypes: true },
    });

    return NextResponse.json({ event }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to create event." },
      { status: 500 }
    );
  }
}
