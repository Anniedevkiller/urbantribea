import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { AFRIFEST_ACTIVITIES, VENDOR_SPACES } from "../src/lib/constants";

const prisma = new PrismaClient();

async function main() {
  const adminEmail =
    process.env.SEED_ADMIN_EMAIL || "admin@urbantribe.example";
  const adminPassword =
    process.env.SEED_ADMIN_PASSWORD || "ChangeMeAdmin2027!";
  const staffEmail =
    process.env.SEED_STAFF_EMAIL || "staff@urbantribe.example";
  const staffPassword =
    process.env.SEED_STAFF_PASSWORD || "ChangeMeStaff2027!";

  const adminHash = await bcrypt.hash(adminPassword, 12);
  const staffHash = await bcrypt.hash(staffPassword, 12);

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: { name: "Urban Tribe Admin", role: "ADMIN" },
    create: {
      name: "Urban Tribe Admin",
      email: adminEmail,
      passwordHash: adminHash,
      role: "ADMIN",
    },
  });

  await prisma.user.upsert({
    where: { email: staffEmail },
    update: { name: "Gate Verification Staff", role: "STAFF" },
    create: {
      name: "Gate Verification Staff",
      email: staffEmail,
      passwordHash: staffHash,
      role: "STAFF",
    },
  });

  const existingAfrifest = await prisma.event.findUnique({
    where: { slug: "afrifest-2027" },
    include: { ticketTypes: true },
  });

  if (!existingAfrifest) {
    await prisma.event.create({
      data: {
        slug: "afrifest-2027",
        title: "AFRIFEST 2027",
        subtitle: "Culture. Music. Fashion. Lagos.",
        description:
          "AFRIFEST 2027 is the inaugural flagship experience created by Urban Tribe—a full-day celebration of African cultural heritage, live performances, fashion, drama, culinary craft, and contemporary lifestyle in Lagos, Nigeria.",
        eventDate: new Date("2027-08-14T10:00:00+01:00"),
        dateDisplay: "Saturday, 14 August 2027",
        location: "Lagos, Nigeria",
        logoUrl: "/images/afrifest-logo.jpg",
        status: "PUBLISHED",
        isFeatured: true,
        activitiesJson: JSON.stringify(AFRIFEST_ACTIVITIES),
        programmeStatus: "COMING_SOON",
        programmeJson: "[]",
        galleryJson: "[]",
        vendorSpacesJson: JSON.stringify(VENDOR_SPACES),
        ticketTypes: {
          create: [
            {
              name: "Early Bird",
              description:
                "Limited early-release admission pass to AFRIFEST 2027 in Lagos, Nigeria.",
              priceNgn: 5000,
              sortOrder: 1,
              isActive: true,
            },
            {
              name: "Regular",
              description:
                "Standard full-day access to all cultural showcases, main stage performances, and vendor zones.",
              priceNgn: 7500,
              sortOrder: 2,
              isActive: true,
            },
            {
              name: "VIP",
              description:
                "Priority fast-track entry, elevated VIP lounge access, and dedicated hospitality experience.",
              priceNgn: 15000,
              sortOrder: 3,
              isActive: true,
            },
          ],
        },
      },
    });
  }

  console.log("Seed completed: Admin, Staff, and AFRIFEST 2027 ready.");
}

main()
  .catch((error) => {
    console.error("Seed error:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
