# Eafly - Making Flights Affordable for Everyone

Eafly is a modern flight optimization and travel marketplace platform designed to help users find the best flight deals, predict price trends, and connect with fellow travelers for delivery requests and offers.

## 🚀 Features

- **Flight Search & Booking**: Search for flights across multiple airlines with real-time pricing and availability.
- **Price Predictions**: Stay ahead of the market with intelligent ticket price predictions and interactive price charts.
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
   Create a `.env` file in the root directory and add your Supabase credentials:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

4. Run the development server:
   ```bash
   pnpm dev
   ```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## 📂 Project Structure

- `app/`: Next.js App Router pages and layouts.
- `components/`: Reusable UI components.
  - `ui/`: Base UI components (Radix + Tailwind).
- `lib/`: Utility functions and shared logic.
- `hooks/`: Custom React hooks.
- `public/`: Static assets (logos, icons).
- `styles/`: Global CSS and styling configurations.

## 📄 License

This project is private and all rights are reserved.
