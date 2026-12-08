import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { updateEventContentSchema } from "@/lib/validation";

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const admin = await requireRole(["ADMIN"]);

  const event = await prisma.event.findUnique({
    where: { slug },
    include: {
      ticketTypes: {
        orderBy: { sortOrder: "asc" },
      },
    },
  });

  if (!event || (event.status !== "PUBLISHED" && !admin)) {
    return NextResponse.json({ error: "Event not found." }, { status: 404 });
  }

  return NextResponse.json({ event });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const admin = await requireRole(["ADMIN"]);
  if (!admin) {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  const { slug } = await context.params;

  try {
    const body = await request.json();
    const parsed = updateEventContentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid update payload." },
        { status: 400 }
      );
    }

    const existing = await prisma.event.findFirst({
      where: { OR: [{ slug }, { id: slug }] },
    });

    if (!existing) {
      return NextResponse.json({ error: "Event not found." }, { status: 404 });
    }

    const data = parsed.data;
    const updated = await prisma.event.update({
      where: { id: existing.id },
      data: {
        ...(data.title !== undefined ? { title: data.title } : {}),
        ...(data.subtitle !== undefined ? { subtitle: data.subtitle } : {}),
        ...(data.description !== undefined ? { description: data.description } : {}),
        ...(data.dateDisplay !== undefined ? { dateDisplay: data.dateDisplay } : {}),
        ...(data.location !== undefined ? { location: data.location } : {}),
        ...(data.status !== undefined ? { status: data.status } : {}),
        ...(data.isFeatured !== undefined ? { isFeatured: data.isFeatured } : {}),
        ...(data.activities !== undefined
          ? { activitiesJson: JSON.stringify(data.activities) }
          : {}),
        ...(data.programmeStatus !== undefined
          ? { programmeStatus: data.programmeStatus }
          : {}),
        ...(data.programme !== undefined
          ? { programmeJson: JSON.stringify(data.programme) }
          : {}),
        ...(data.gallery !== undefined
          ? { galleryJson: JSON.stringify(data.gallery) }
          : {}),
      },
      include: { ticketTypes: { orderBy: { sortOrder: "asc" } } },
    });

    return NextResponse.json({ event: updated });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to update event." },
      { status: 500 }
    );
  }
}
