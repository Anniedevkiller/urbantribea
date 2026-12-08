import nodemailer from "nodemailer";
import { formatNaira } from "./format";
import { generateQrBuffer } from "./qr";

interface TicketEmailPayload {
  buyerName: string;
  buyerEmail: string;
  orderReference: string;
  eventTitle: string;
  eventDateDisplay: string;
  eventLocation: string;
  totalAmountNgn: number;
  tickets: Array<{
    bookingReference: string;
    qrToken: string;
    ticketTypeName: string;
  }>;
}

export async function sendTicketConfirmationEmail(
  payload: TicketEmailPayload
): Promise<{ sent: boolean; reason?: string }> {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!host || !user || !pass) {
    return {
      sent: false,
      reason: "SMTP credentials not configured in environment variables.",
    };
  }

  try {
    const port = Number(process.env.SMTP_PORT || "587");
    const secure = process.env.SMTP_SECURE === "true";
    const from =
      process.env.EMAIL_FROM || "Urban Tribe Tickets <tickets@urbantribe.example>";
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

    const transporter = nodemailer.createTransport({
      host,
      port,
      secure,
      auth: { user, pass },
    });

    const attachments = await Promise.all(
      payload.tickets.map(async (ticket, index) => {
        const buffer = await generateQrBuffer(ticket.qrToken);
        return {
          filename: `${ticket.bookingReference}.png`,
          content: buffer,
          cid: `qr_${index}@urbantribe`,
        };
      })
    );

    const ticketBlocks = payload.tickets
      .map(
        (ticket, index) => `
        <div style="background:#15151A;border:1px solid #2A2A35;border-radius:12px;padding:20px;margin:16px 0;color:#F3EADF;">
          <p style="margin:0 0 6px;font-size:12px;letter-spacing:1.5px;text-transform:uppercase;color:#9AA0B5;">
            Ticket ${index + 1} · ${ticket.ticketTypeName}
          </p>
          <p style="margin:0 0 12px;font-size:18px;font-weight:700;color:#F3EADF;">
            Ref: ${ticket.bookingReference}
          </p>
          <img src="cid:qr_${index}@urbantribe" alt="QR Code for ${ticket.bookingReference}" style="width:180px;height:180px;border-radius:8px;background:#FFFFFF;padding:8px;" />
          <p style="margin:12px 0 0;font-size:12px;color:#9AA0B5;">
            Present this QR code at the entrance for single-use verification.
          </p>
        </div>`
      )
      .join("");

    const html = `
      <div style="background:#000000;color:#F3EADF;font-family:Arial,Helvetica,sans-serif;padding:32px 20px;">
        <div style="max-width:600px;margin:0 auto;">
          <p style="color:#0053FA;font-size:12px;font-weight:700;letter-spacing:2px;text-transform:uppercase;margin:0 0 8px;">
            URBAN TRIBE · CONFIRMED BOOKING
          </p>
          <h1 style="margin:0 0 12px;font-size:28px;color:#F3EADF;">
            Your Tickets for ${payload.eventTitle}
          </h1>
          <p style="margin:0 0 20px;font-size:15px;line-height:1.6;color:#9AA0B5;">
            Hello ${payload.buyerName}, your payment of <strong style="color:#F3EADF;">${formatNaira(payload.totalAmountNgn)}</strong> has been verified.
          </p>
          <div style="background:#15151A;border-left:3px solid #0053FA;padding:16px;border-radius:8px;margin-bottom:24px;">
            <p style="margin:0 0 4px;font-size:14px;"><strong>Event:</strong> ${payload.eventTitle}</p>
            <p style="margin:0 0 4px;font-size:14px;"><strong>Date:</strong> ${payload.eventDateDisplay}</p>
            <p style="margin:0 0 4px;font-size:14px;"><strong>Location:</strong> ${payload.eventLocation}</p>
            <p style="margin:0;font-size:14px;"><strong>Order Reference:</strong> ${payload.orderReference}</p>
          </div>
          ${ticketBlocks}
          <p style="margin-top:24px;font-size:13px;color:#9AA0B5;">
            View your pass online anytime: <a href="${appUrl}/tickets/${payload.orderReference}" style="color:#0053FA;">${appUrl}/tickets/${payload.orderReference}</a>
          </p>
        </div>
      </div>
    `;

    await transporter.sendMail({
      from,
      to: payload.buyerEmail,
      subject: `Your Urban Tribe Tickets — ${payload.eventTitle} (${payload.orderReference})`,
      html,
      attachments,
    });

    return { sent: true };
  } catch (error) {
    return {
      sent: false,
      reason: error instanceof Error ? error.message : "Failed to send email.",
    };
  }
}
