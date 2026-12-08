import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, Clock, Ticket } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatNaira } from "@/lib/format";
import { generateQrDataUrl } from "@/lib/qr";

export const dynamic = "force-dynamic";

export default async function OrderTicketPage({
  params,
}: {
  params: Promise<{ reference: string }>;
}) {
  const { reference } = await params;

  const order = await prisma.ticketOrder.findUnique({
    where: { orderReference: reference },
    include: {
      event: true,
      tickets: true,
      payment: true,
    },
  });

  if (!order) {
    notFound();
  }

  const ticketsWithQr =
    order.status === "PAID"
      ? await Promise.all(
          order.tickets.map(async (ticket) => ({
            ...ticket,
            qrDataUrl: await generateQrDataUrl(ticket.qrToken),
          }))
        )
      : [];

  return (
    <div className="pt-20">
      <section className="bg-[#F3EADF] text-[#000000] py-16 sm:py-24 px-4 sm:px-6 lg:px-8 min-h-[75vh]">
        <div className="mx-auto max-w-5xl space-y-8">
          <div className="rounded-3xl bg-[#000000] text-[#F3EADF] border border-[#15151A] p-8 sm:p-10 space-y-4">
            <div className="flex items-center gap-3">
              {order.status === "PAID" ? (
                <CheckCircle2 className="h-8 w-8 text-[#0053FA]" />
              ) : (
                <Clock className="h-8 w-8 text-[#9AA0B5]" />
              )}
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-[#0053FA]">
                  Booking {order.status}
                </p>
                <h1 className="font-display text-2xl sm:text-4xl font-bold">
                  {order.event.title}
                </h1>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 text-sm">
              <div className="rounded-2xl bg-[#15151A] p-4">
                <p className="text-xs text-[#9AA0B5] uppercase">Order Ref</p>
                <p className="font-bold mt-1">{order.orderReference}</p>
              </div>
              <div className="rounded-2xl bg-[#15151A] p-4">
                <p className="text-xs text-[#9AA0B5] uppercase">Buyer</p>
                <p className="font-bold mt-1">{order.buyerName}</p>
              </div>
              <div className="rounded-2xl bg-[#15151A] p-4">
                <p className="text-xs text-[#9AA0B5] uppercase">Total</p>
                <p className="font-bold text-[#0053FA] mt-1">
                  {formatNaira(order.totalAmountNgn)}
                </p>
              </div>
            </div>
          </div>

          {order.status !== "PAID" ? (
            <div className="rounded-3xl bg-[#000000] text-[#F3EADF] p-8 text-center space-y-4">
              <p className="text-sm text-[#9AA0B5]">
                This booking does not have a verified payment yet (status:{" "}
                <strong className="text-[#F3EADF]">{order.status}</strong>).
                Tickets are only issued after verified payment.
              </p>
              <Link
                href="/tickets"
                className="inline-block rounded-full bg-[#0053FA] px-6 py-3 text-sm font-semibold text-[#F3EADF]"
              >
                Buy Tickets
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {ticketsWithQr.map((t, idx) => (
                <div
                  key={t.id}
                  className="rounded-3xl bg-[#000000] text-[#F3EADF] border border-[#15151A] p-6 space-y-4 flex flex-col items-center text-center"
                >
                  <div className="w-full flex items-center justify-between text-xs uppercase tracking-widest text-[#9AA0B5]">
                    <span className="inline-flex items-center gap-1.5 text-[#0053FA] font-bold">
                      <Ticket className="h-4 w-4" />
                      Pass {idx + 1}
                    </span>
                    <span>{t.status}</span>
                  </div>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={t.qrDataUrl}
                    alt={`QR pass ${t.bookingReference}`}
                    className="w-48 h-48 rounded-2xl bg-[#F3EADF] p-2"
                  />
                  <div>
                    <p className="font-display text-lg font-bold">
                      {t.bookingReference}
                    </p>
                    <p className="text-xs text-[#0053FA] font-semibold mt-0.5">
                      {t.ticketTypeName}
                    </p>
                    <p className="text-xs text-[#9AA0B5] mt-1">
                      {order.event.dateDisplay} · {order.event.location}
                    </p>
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
