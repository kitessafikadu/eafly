-- Marketplace enhancements: assignment tracking, messaging, tightened RLS, and rating trigger

ALTER TABLE public.delivery_requests
  ADD COLUMN IF NOT EXISTS accepted_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS accepted_at TIMESTAMP WITH TIME ZONE;

ALTER TABLE public.traveler_offers
  ADD COLUMN IF NOT EXISTS committed_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS committed_at TIMESTAMP WITH TIME ZONE;

-- Marketplace messages table (for coordination between requester and traveler)
CREATE TABLE IF NOT EXISTS public.marketplace_messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  request_id UUID REFERENCES public.delivery_requests(id) ON DELETE CASCADE,
  offer_id UUID REFERENCES public.traveler_offers(id) ON DELETE CASCADE,
  sender_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  body TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  CHECK (request_id IS NOT NULL OR offer_id IS NOT NULL)
);

CREATE INDEX IF NOT EXISTS idx_marketplace_messages_request_id ON public.marketplace_messages(request_id);
CREATE INDEX IF NOT EXISTS idx_marketplace_messages_offer_id ON public.marketplace_messages(offer_id);

ALTER TABLE public.marketplace_messages ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Participants can view marketplace messages" ON public.marketplace_messages;
CREATE POLICY "Participants can view marketplace messages"
  ON public.marketplace_messages FOR SELECT
  USING (
    auth.uid() = sender_id
    OR EXISTS (
      SELECT 1 FROM public.delivery_requests r
      WHERE r.id = request_id AND (r.requester_id = auth.uid() OR r.accepted_by = auth.uid())
    )
    OR EXISTS (
      SELECT 1 FROM public.traveler_offers o
      WHERE o.id = offer_id AND (o.traveler_id = auth.uid() OR o.committed_by = auth.uid())
    )
  );

DROP POLICY IF EXISTS "Authenticated users can send marketplace messages" ON public.marketplace_messages;
CREATE POLICY "Authenticated users can send marketplace messages"
  ON public.marketplace_messages FOR INSERT
  WITH CHECK (auth.uid() = sender_id);

-- Tighten delivery_requests update policies
DROP POLICY IF EXISTS "Authenticated users can accept open delivery requests" ON public.delivery_requests;
CREATE POLICY "Authenticated users can accept open delivery requests"
  ON public.delivery_requests FOR UPDATE
  USING (auth.uid() IS NOT NULL AND status = 'open' AND auth.uid() <> requester_id)
  WITH CHECK (status = 'accepted' AND accepted_by = auth.uid());

DROP POLICY IF EXISTS "Assigned participants can advance delivery status" ON public.delivery_requests;
CREATE POLICY "Assigned participants can advance delivery status"
  ON public.delivery_requests FOR UPDATE
  USING (auth.uid() = requester_id OR auth.uid() = accepted_by)
  WITH CHECK (status IN ('in_transit', 'delivered', 'cancelled'));

-- Tighten traveler_offers update policies
DROP POLICY IF EXISTS "Authenticated users can commit to available traveler offers" ON public.traveler_offers;
CREATE POLICY "Authenticated users can commit to available traveler offers"
  ON public.traveler_offers FOR UPDATE
  USING (auth.uid() IS NOT NULL AND status = 'available' AND auth.uid() <> traveler_id)
  WITH CHECK (status = 'committed' AND committed_by = auth.uid());

DROP POLICY IF EXISTS "Offer participants can complete traveler offers" ON public.traveler_offers;
CREATE POLICY "Offer participants can complete traveler offers"
  ON public.traveler_offers FOR UPDATE
  USING (auth.uid() = traveler_id OR auth.uid() = committed_by)
  WITH CHECK (status IN ('completed', 'available'));

-- Automatically recalculate traveler_rating when reviews change
CREATE OR REPLACE FUNCTION public.update_traveler_rating()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  target_traveler UUID;
BEGIN
  target_traveler := COALESCE(NEW.traveler_id, OLD.traveler_id);
  UPDATE public.profiles
  SET traveler_rating = COALESCE(
    (SELECT ROUND(AVG(rating)::numeric, 2) FROM public.reviews WHERE traveler_id = target_traveler),
    0
  )
  WHERE id = target_traveler;
  RETURN COALESCE(NEW, OLD);
END;
$$;

DROP TRIGGER IF EXISTS on_review_changed ON public.reviews;
CREATE TRIGGER on_review_changed
  AFTER INSERT OR UPDATE OR DELETE ON public.reviews
  FOR EACH ROW
  EXECUTE FUNCTION public.update_traveler_rating();

-- Enable Supabase Realtime on marketplace_messages (idempotent)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime'
      AND schemaname = 'public'
      AND tablename = 'marketplace_messages'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.marketplace_messages;
  END IF;
END $$;
