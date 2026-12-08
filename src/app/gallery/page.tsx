import type { Metadata } from "next";
import Link from "next/link";
import { Camera, Film, ArrowRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { safeJsonParse } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Gallery",
  description:
    "Photos and video highlights from Urban Tribe events and experiences.",
};

interface GalleryItem {
  title: string;
  mediaType: "IMAGE" | "VIDEO";
  mediaUrl: string;
  caption?: string;
}

export default async function GalleryPage() {
  const events = await prisma.event.findMany({
    where: { status: "PUBLISHED" },
    orderBy: { eventDate: "asc" },
  });

  const publishedMedia = events.flatMap((event) => {
    const items = safeJsonParse<GalleryItem[]>(event.galleryJson, []);
    return items.map((item) => ({ ...item, eventTitle: event.title }));
  });

  return (
    <div className="pt-20">
      <section className="bg-[#000000] text-[#F3EADF] py-20 sm:py-24 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#0053FA] mb-3">
            Media Archive
          </p>
          <h1 className="font-display text-4xl sm:text-6xl font-extrabold tracking-tight">
            Gallery
          </h1>
          <p className="mt-4 text-base sm:text-lg text-[#9AA0B5] max-w-2xl">
            Official photography and highlight reels from Urban Tribe events
            will be archived here.
          </p>
        </div>
      </section>

      <section className="bg-[#F3EADF] text-[#000000] py-20 sm:py-24 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          {publishedMedia.length === 0 ? (
            <div className="rounded-[2rem] bg-[#000000] text-[#F3EADF] p-10 sm:p-16 text-center border border-[#15151A]">
              <div className="mx-auto flex items-center justify-center gap-3 mb-6">
                <div className="h-12 w-12 rounded-2xl bg-[#15151A] border border-[#0053FA]/40 flex items-center justify-center text-[#0053FA]">
                  <Camera className="h-6 w-6" />
                </div>
                <div className="h-12 w-12 rounded-2xl bg-[#15151A] border border-[#0053FA]/40 flex items-center justify-center text-[#0053FA]">
                  <Film className="h-6 w-6" />
                </div>
              </div>
              <span className="inline-block rounded-full bg-[#15151A] border border-[#0053FA]/40 px-4 py-1 text-xs font-bold uppercase tracking-widest text-[#0053FA] mb-4">
                Coming Soon
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-bold">
                Photos &amp; Videos Coming Soon
              </h2>
              <p className="mt-4 text-sm sm:text-base text-[#9AA0B5] max-w-xl mx-auto leading-relaxed">
                Media highlights will go live following Urban Tribe&apos;s
                inaugural production, AFRIFEST 2027 in Lagos, Nigeria.
              </p>
              <div className="mt-8">
                <Link
                  href="/events/afrifest-2027"
                  className="ut-lift inline-flex items-center gap-2 rounded-full bg-[#0053FA] px-7 py-3.5 text-sm font-semibold text-[#F3EADF]"
                >
                  Explore AFRIFEST 2027
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {publishedMedia.map((item, index) => (
                <div
                  key={`${item.title}-${index}`}
                  className="rounded-3xl bg-[#000000] text-[#F3EADF] overflow-hidden border border-[#15151A]"
                >
                  {item.mediaType === "IMAGE" ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.mediaUrl}
                      alt={item.title}
                      className="h-64 w-full object-cover"
                      loading="lazy"
                    />
                  ) : (
                    <video
                      src={item.mediaUrl}
                      controls
                      className="h-64 w-full object-cover bg-[#000000]"
                    />
                  )}
                  <div className="p-6">
                    <p className="text-xs font-bold uppercase tracking-widest text-[#0053FA]">
                      {item.eventTitle}
                    </p>
                    <h3 className="mt-1 font-display text-xl font-bold">
                      {item.title}
                    </h3>
                    {item.caption && (
                      <p className="mt-2 text-sm text-[#9AA0B5]">
                        {item.caption}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
