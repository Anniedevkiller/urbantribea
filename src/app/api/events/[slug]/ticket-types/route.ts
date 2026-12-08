import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";

const ticketTypeUpdateSchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(1).max(80),
  description: z.string().trim().min(3).max(400),
  priceNgn: z.number().int().min(0),
  capacity: z.number().int().positive().nullable().optional(),
  isActive: z.boolean().default(true),
});

export async function POST(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const admin = await requireRole(["ADMIN"]);
  if (!admin) {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  const { slug } = await context.params;
  const event = await prisma.event.findFirst({
    where: { OR: [{ slug }, { id: slug }] },
    include: { ticketTypes: true },
  });

  if (!event) {
    return NextResponse.json({ error: "Event not found." }, { status: 404 });
  }

  try {
    const body = await request.json();
    const parsed = ticketTypeUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid ticket type." },
        { status: 400 }
      );
    }

    if (parsed.data.id) {
      const updated = await prisma.ticketType.update({
        where: { id: parsed.data.id },
        data: {
          name: parsed.data.name,
          description: parsed.data.description,
          priceNgn: parsed.data.priceNgn,
          capacity: parsed.data.capacity ?? null,
          isActive: parsed.data.isActive,
        },
      });
      return NextResponse.json({ ticketType: updated });
    }

    const created = await prisma.ticketType.create({
      data: {
        eventId: event.id,
        name: parsed.data.name,
        description: parsed.data.description,
        priceNgn: parsed.data.priceNgn,
        capacity: parsed.data.capacity ?? null,
        isActive: parsed.data.isActive,
        sortOrder: event.ticketTypes.length + 1,
      },
    });
    return NextResponse.json({ ticketType: created }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Failed to save ticket type.",
      },
      { status: 500 }
    );
  }
}
