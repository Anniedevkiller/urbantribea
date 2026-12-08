# Urban Tribe — Events, Entertainment & Experiences Platform

Official multi-event web platform for **Urban Tribe** (Nigeria), featuring its inaugural flagship event **AFRIFEST 2027** (`Saturday, 14 August 2027 · Lagos, Nigeria`).

## Stack
- **Next.js (App Router, TypeScript)** + **Tailwind CSS**
- **Prisma ORM** (SQLite for zero-config local dev; switchable to PostgreSQL/Supabase in `prisma/schema.prisma`)
- **Paystack & Flutterwave** server-side payment initialization, verification, and Paystack webhook signature verification
- **Signed QR Ticketing** (`qrcode` + HMAC-SHA256) with staff check-in & duplicate-redemption blocking (`/verify` with `jsqr` camera scanning)
- **Nodemailer SMTP** ticket confirmation email delivery
- **Role-Based Admin Console** (`/admin`) with multi-event selector, revenue/ticket analytics, vendor/participant/sponsorship approvals, content & ticket-tier editing, event publishing, and CSV exports

## Local Setup

1. Copy environment variables:
   ```bash
   cp .env.example .env
   ```
2. Configure `.env`:
   - Set `AUTH_SECRET` and `QR_SIGNING_SECRET` to strong random secrets.
   - Add `PAYSTACK_SECRET_KEY` (and/or `FLUTTERWAVE_SECRET_KEY`) for live/test checkout verification.
   - Add `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_FROM` for confirmation emails.
3. Push database schema & seed AFRIFEST 2027 + Admin/Staff users:
   ```bash
   npm run db:push
   npm run db:seed
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```

## Default Seed Accounts (Local Dev)
Defined in `.env` (`SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` and `SEED_STAFF_EMAIL` / `SEED_STAFF_PASSWORD`). Change these before seeding production!

- **Admin Dashboard:** `/admin` (login at `/admin/login`)
- **Staff QR Scanner / Verification:** `/verify`

## PostgreSQL / Supabase Migration
To run on PostgreSQL / Supabase:
1. Update `provider = "postgresql"` in `prisma/schema.prisma`.
2. Set `DATABASE_URL` in `.env` to your PostgreSQL connection string.
3. Run `npx prisma db push` and `npm run db:seed`.
