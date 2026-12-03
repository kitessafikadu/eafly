-- Production upgrades: historical price snapshots, alert tracking, atomic booking RPC, and predictions join

-- 1. Historical fare snapshots for model training & baseline tracking
CREATE TABLE IF NOT EXISTS public.price_snapshots (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  route_key TEXT NOT NULL,
  airline_code TEXT,
  departure_date DATE NOT NULL,
  days_until_departure INTEGER NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  captured_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_price_snapshots_route_date
  ON public.price_snapshots(route_key, departure_date);

ALTER TABLE public.price_snapshots ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can view price snapshots" ON public.price_snapshots;
CREATE POLICY "Anyone can view price snapshots"
  ON public.price_snapshots FOR SELECT
  USING (true);

-- 2. Track when a price alert notification was sent
ALTER TABLE public.price_alerts
  ADD COLUMN IF NOT EXISTS notified_at TIMESTAMP WITH TIME ZONE;

-- 3. Atomic booking RPC (locks flight row, checks seats, decrements, inserts booking)
CREATE OR REPLACE FUNCTION public.create_booking_atomic(
  p_user_id UUID,
  p_flight_id UUID,
  p_booking_reference TEXT,
  p_passenger_name TEXT,
  p_passenger_email TEXT,
  p_passenger_phone TEXT DEFAULT NULL
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_flight RECORD;
  v_booking_id UUID;
BEGIN
  IF auth.uid() IS DISTINCT FROM p_user_id THEN
    RAISE EXCEPTION 'Unauthorized booking attempt';
  END IF;

  SELECT id, current_price, available_seats
  INTO v_flight
  FROM public.flights
  WHERE id = p_flight_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Flight not found';
  END IF;

  IF v_flight.available_seats <= 0 THEN
    RAISE EXCEPTION 'No seats remaining on this flight';
  END IF;

  UPDATE public.flights
  SET available_seats = available_seats - 1,
      updated_at = NOW()
  WHERE id = p_flight_id;

  INSERT INTO public.bookings (
    user_id,
    flight_id,
    booking_reference,
    passenger_name,
    passenger_email,
    passenger_phone,
    price_paid,
    status,
    payment_status
  )
  VALUES (
    p_user_id,
    p_flight_id,
    p_booking_reference,
    p_passenger_name,
    p_passenger_email,
    p_passenger_phone,
    v_flight.current_price,
    'confirmed',
    'paid'
  )
  RETURNING id INTO v_booking_id;

  RETURN v_booking_id;
END;
$$;
