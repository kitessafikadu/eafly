-- Allow persisting sample & live Duffel bookings with flight snapshots, Stripe sessions, and marketplace escrow

ALTER TABLE public.bookings
  ALTER COLUMN flight_id DROP NOT NULL;

ALTER TABLE public.bookings
  ADD COLUMN IF NOT EXISTS flight_snapshot JSONB,
  ADD COLUMN IF NOT EXISTS external_order_id TEXT,
  ADD COLUMN IF NOT EXISTS stripe_session_id TEXT,
  ADD COLUMN IF NOT EXISTS passengers INTEGER DEFAULT 1,
  ADD COLUMN IF NOT EXISTS cabin_class TEXT DEFAULT 'economy';

ALTER TABLE public.delivery_requests
  ADD COLUMN IF NOT EXISTS escrow_status TEXT DEFAULT 'none'
  CHECK (escrow_status IN ('none', 'held', 'released', 'refunded'));
