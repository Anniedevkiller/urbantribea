import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";

const updateAppSchema = z.object({
  type: z.enum(["VENDOR", "PARTICIPANT", "SPONSORSHIP"]),
  id: z.string().min(1),
  status: z.string().min(1),
  adminNotes: z.string().max(500).optional(),
});

export async function PATCH(request: Request) {
  const admin = await requireRole(["ADMIN"]);
  if (!admin) {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  try {
    const body = await request.json();
    const parsed = updateAppSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid update payload." },
        { status: 400 }
      );
    }

    const { type, id, status, adminNotes } = parsed.data;

    if (type === "VENDOR") {
      if (!["PENDING", "APPROVED", "REJECTED"].includes(status)) {
        return NextResponse.json({ error: "Invalid vendor status." }, { status: 400 });
      }
      const updated = await prisma.vendorApplication.update({
        where: { id },
        data: { status, ...(adminNotes !== undefined ? { adminNotes } : {}) },
      });
      return NextResponse.json({ record: updated });
    }

    if (type === "PARTICIPANT") {
      if (!["PENDING", "APPROVED", "REJECTED"].includes(status)) {
        return NextResponse.json(
          { error: "Invalid participant status." },
          { status: 400 }
        );
      }
      const updated = await prisma.participantApplication.update({
        where: { id },
        data: { status, ...(adminNotes !== undefined ? { adminNotes } : {}) },
      });
      return NextResponse.json({ record: updated });
    }

    if (!["NEW", "REVIEWED", "APPROVED", "DECLINED"].includes(status)) {
      return NextResponse.json(
        { error: "Invalid sponsorship status." },
        { status: 400 }
      );
    }

    const updated = await prisma.sponsorshipEnquiry.update({
      where: { id },
      data: { status },
    });
    return NextResponse.json({ record: updated });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to update status." },
      { status: 500 }
    );
  }
}
