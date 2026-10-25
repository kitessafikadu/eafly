-- Price alerts table
CREATE TABLE IF NOT EXISTS public.price_alerts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  flight_id UUID REFERENCES public.flights(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  email TEXT NOT NULL,
  target_price DECIMAL(10, 2) NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE public.price_alerts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own price alerts" ON public.price_alerts;
CREATE POLICY "Users can view own price alerts"
  ON public.price_alerts FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Anyone can create price alerts" ON public.price_alerts;
CREATE POLICY "Anyone can create price alerts"
  ON public.price_alerts FOR INSERT
  WITH CHECK (true);

DROP POLICY IF EXISTS "Users can delete own price alerts" ON public.price_alerts;
CREATE POLICY "Users can delete own price alerts"
  ON public.price_alerts FOR DELETE
  USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_price_alerts_flight_id ON public.price_alerts(flight_id);

-- Allow authenticated travelers to accept open delivery requests
DROP POLICY IF EXISTS "Authenticated users can accept open delivery requests" ON public.delivery_requests;
CREATE POLICY "Authenticated users can accept open delivery requests"
  ON public.delivery_requests FOR UPDATE
  USING (auth.uid() IS NOT NULL AND status = 'open')
  WITH CHECK (status IN ('accepted', 'cancelled'));

-- Allow authenticated users to commit to available traveler offers
DROP POLICY IF EXISTS "Authenticated users can commit to available traveler offers" ON public.traveler_offers;
CREATE POLICY "Authenticated users can commit to available traveler offers"
  ON public.traveler_offers FOR UPDATE
  USING (auth.uid() IS NOT NULL AND status = 'available')
  WITH CHECK (status IN ('committed', 'completed'));
