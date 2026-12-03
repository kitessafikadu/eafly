# Eafly - Making Flights Affordable for Everyone

Eafly is a modern flight optimization and travel marketplace platform designed to help users find the best flight deals, predict price trends, and connect with fellow travelers for delivery requests and offers.

## 🚀 Features

- **Flight Search & Listing**: Browse featured sample flights out of the box or search live Supabase-backed flights across multiple airlines (including Ethiopian Airlines, American, Delta, United, Emirates, British Airways, and more).
- **Price Predictions**: Stay ahead of the market with ticket price predictions and interactive price charts.
- **Traveler Marketplace**:
  - **Traveler Offers**: Find travelers willing to carry items or provide services during their trips.
  - **Delivery Requests**: Request item deliveries from travelers on specific routes.
- **Price Alerts**: Set up custom notifications to get alerted when flight prices drop.
- **Modern UI**: A sleek, responsive dashboard built with user experience in mind.

## 🛠️ Tech Stack

- **Frontend**: [Next.js 16](https://nextjs.org/) (App Router), [React 19](https://react.dev/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **UI Components**: [Radix UI](https://www.radix-ui.com/), [Lucide React](https://lucide.dev/)
- **Data Visualization**: [Recharts](https://recharts.org/)
- **Form Management**: [React Hook Form](https://react-hook-form.com/) & [Zod](https://zod.dev/)
- **Backend & Auth**: [Supabase](https://supabase.com/)
- **Analytics**: [Vercel Analytics](https://vercel.com/analytics)

## 📦 Getting Started

### Prerequisites

- Node.js (Latest LTS recommended)
- pnpm (Recommended package manager)

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/kitessafikadu/eafly.git
   cd eafly
   ```

2. Install dependencies:
   ```bash
   pnpm install
   ```

3. Set up environment variables:
   Copy `.env.example` to `.env` in the root directory and add your Supabase credentials:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

4. Set up the Supabase database (optional for browsing sample flights, required for auth, bookings, alerts, and marketplace):
   Run the SQL scripts in `scripts/` in order in the Supabase SQL Editor (`001` and `006` are idempotent and safe to re-run):
   - `scripts/001_create_schema.sql`
   - `scripts/002_create_profile_trigger.sql`
   - `scripts/003_seed_airlines.sql`
   - `scripts/004_seed_sample_flights.sql`
   - `scripts/005_seed_price_predictions.sql`
   - `scripts/006_create_price_alerts.sql`

   > **Note**: When the `flights` table is empty or Supabase is not configured yet, `/flights`, `/flights/[id]`, `/predictions`, and `/api/flights` automatically fall back to built-in sample flights from `lib/data/sample-flights.ts`.

5. Run the development server:
   ```bash
   pnpm dev
   ```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## 📂 Project Structure

- `app/`: Next.js App Router pages, layouts, and API routes.
- `components/`: Reusable UI components (`site-header.tsx`, `site-footer.tsx`, `flight-list.tsx`, etc.).
  - `ui/`: Base UI components (Radix + Tailwind).
- `lib/`: Utility functions, Supabase clients, types, and sample flight fallback data (`lib/data/sample-flights.ts`).
- `scripts/`: Idempotent SQL schema and seed scripts for Supabase (`001`–`006`).
- `hooks/`: Custom React hooks.
- `public/`: Static assets (logos, icons).
- `styles/`: Global CSS and styling configurations.

## 📄 License

This project is licensed under the [MIT License](./LICENSE).
