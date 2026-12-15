# Andrea — Kapper Reservering

Mobile-first booking web app for Andrea's barbershop, built with **React + TypeScript + Tailwind CSS v4 (Vite)**, **Supabase** (PostgreSQL, Auth, RLS, Edge Functions), **ntfy** push notifications, and **Vercel** hosting.

## Features

- **Landing page (`/`)**: Apple-inspired minimalist hero with quick booking CTA, Horizontal Snap Carousel haircut gallery with tap-to-enlarge lightbox, automatic OS Light/Dark mode + manual toggle, and `NL` / `EN` language switch.
- **Client booking (`/book`)**: Horizontal date strip, visible open & anonymized booked slots (encouraging back-to-back bookings without leaking any customer PII), slide-up booking sheet (first name, last name, private phone number, optional note), and confirmation screen with `.ics` calendar download.
- **Barber dashboard (`/admin`)**: Protected by Supabase Auth (public signups disabled). Includes Upcoming/Past & Booked/Open filters, multi-date batch timeslot creation with an optional quick-fill range generator, 1-tap `Call` / `WhatsApp` links to clients, **"Vrijmaken"** (free up cancelled slot), and **"Verwijderen"** (delete slot with booked warning).
- **Push notifications**: Supabase Database Webhook → `notify-booking` Edge Function → private `ntfy.sh` push alert that opens `/admin` on tap.

## Local Development

```bash
npm install
npm run dev
```

Without a `.env.local` file, `npm run dev` runs in local preview mode with realistic demo data so every screen can be tested immediately.

## Adding Andrea's Haircut Photos

1. Drop optimized 4:5 portrait photos into `public/gallery/` (for example `public/gallery/cut-1.jpg`).
2. Set `imageSrc: '/gallery/cut-1.jpg'` on each item in `src/data/gallery.ts`.

## Production Setup (Supabase + ntfy + Vercel)

1. **Supabase Database**: Apply `supabase/migrations/001_init.sql`.
2. **Supabase Auth**: Disable public signups in **Authentication → Providers → Email** and manually create Andrea's barber login user.
3. **Edge Function & `ntfy`**:
   - Deploy `supabase/functions/notify-booking/index.ts` (`verify_jwt = false`).
   - Set Edge Function secrets: `NTFY_TOPIC` (random secret topic Andrea subscribes to in the ntfy app), `APP_ADMIN_URL` (`https://<your-domain>/admin`), and `WEBHOOK_SECRET`.
   - Create a Database Webhook on `public.reservations` (`INSERT`) calling `notify-booking` with header `x-webhook-secret`.
4. **Vercel**: Connect this repository, set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` (and optionally `VITE_SHOP_LOCATION` / `VITE_SHOP_MAPS_URL`), and deploy.
5. **Keep-Alive**: Add GitHub repository secrets `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` so `.github/workflows/supabase-keepalive.yml` keeps the free tier awake.

*(Previous Deno + MS SQL Server prototype is archived on the `backend-setup` branch.)*
