-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Profiles table (extends auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  phone TEXT,
  avatar_url TEXT,
  is_traveler BOOLEAN DEFAULT false,
  traveler_rating DECIMAL(3, 2) DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Airlines table
CREATE TABLE IF NOT EXISTS public.airlines (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  code TEXT NOT NULL UNIQUE,
  logo_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Flights table
CREATE TABLE IF NOT EXISTS public.flights (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  airline_id UUID REFERENCES public.airlines(id) ON DELETE CASCADE,
  flight_number TEXT NOT NULL,
  origin TEXT NOT NULL,
  destination TEXT NOT NULL,
  departure_time TIMESTAMP WITH TIME ZONE NOT NULL,
  arrival_time TIMESTAMP WITH TIME ZONE NOT NULL,
  base_price DECIMAL(10, 2) NOT NULL,
  current_price DECIMAL(10, 2) NOT NULL,
  available_seats INTEGER NOT NULL,
  aircraft_type TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Price predictions table
CREATE TABLE IF NOT EXISTS public.price_predictions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  flight_id UUID REFERENCES public.flights(id) ON DELETE CASCADE,
  predicted_price DECIMAL(10, 2) NOT NULL,
  prediction_date TIMESTAMP WITH TIME ZONE NOT NULL,
  confidence_score DECIMAL(3, 2),
  factors JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Delivery requests table (goods to be delivered)
CREATE TABLE IF NOT EXISTS public.delivery_requests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  requester_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  origin TEXT NOT NULL,
  destination TEXT NOT NULL,
  item_description TEXT NOT NULL,
  item_weight DECIMAL(5, 2),
  item_dimensions JSONB,
  compensation_amount DECIMAL(10, 2),
  delivery_type TEXT CHECK (delivery_type IN ('paid', 'voluntary')),
  preferred_date TIMESTAMP WITH TIME ZONE,
  status TEXT DEFAULT 'open' CHECK (status IN ('open', 'accepted', 'in_transit', 'delivered', 'cancelled')),
  special_instructions TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Traveler offers table (people willing to deliver)
CREATE TABLE IF NOT EXISTS public.traveler_offers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  traveler_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  flight_id UUID REFERENCES public.flights(id) ON DELETE SET NULL,
  origin TEXT NOT NULL,
  destination TEXT NOT NULL,
  travel_date TIMESTAMP WITH TIME ZONE NOT NULL,
  available_capacity DECIMAL(5, 2),
  willing_to_deliver BOOLEAN DEFAULT true,
  accepted_delivery_id UUID REFERENCES public.delivery_requests(id) ON DELETE SET NULL,
  status TEXT DEFAULT 'available' CHECK (status IN ('available', 'committed', 'completed')),
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Bookings table
CREATE TABLE IF NOT EXISTS public.bookings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  flight_id UUID REFERENCES public.flights(id) ON DELETE CASCADE,
  booking_reference TEXT UNIQUE NOT NULL,
  passenger_name TEXT NOT NULL,
  passenger_email TEXT NOT NULL,
  passenger_phone TEXT,
  seat_number TEXT,
  price_paid DECIMAL(10, 2) NOT NULL,
  status TEXT DEFAULT 'confirmed' CHECK (status IN ('pending', 'confirmed', 'cancelled', 'completed')),
  payment_status TEXT DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'refunded')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Reviews table (for travelers)
CREATE TABLE IF NOT EXISTS public.reviews (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  reviewer_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  traveler_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  delivery_request_id UUID REFERENCES public.delivery_requests(id) ON DELETE CASCADE,
  rating INTEGER CHECK (rating >= 1 AND rating <= 5),
  comment TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.airlines ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.flights ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.price_predictions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.delivery_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.traveler_offers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;

-- RLS Policies for profiles
DROP POLICY IF EXISTS "Users can view all profiles" ON public.profiles;
CREATE POLICY "Users can view all profiles" ON public.profiles FOR SELECT USING (true);
DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);
DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;
CREATE POLICY "Users can insert own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- RLS Policies for airlines (public read)
DROP POLICY IF EXISTS "Anyone can view airlines" ON public.airlines;
CREATE POLICY "Anyone can view airlines" ON public.airlines FOR SELECT USING (true);

-- RLS Policies for flights (public read)
DROP POLICY IF EXISTS "Anyone can view flights" ON public.flights;
CREATE POLICY "Anyone can view flights" ON public.flights FOR SELECT USING (true);

-- RLS Policies for price predictions (public read)
DROP POLICY IF EXISTS "Anyone can view price predictions" ON public.price_predictions;
CREATE POLICY "Anyone can view price predictions" ON public.price_predictions FOR SELECT USING (true);

-- RLS Policies for delivery requests
DROP POLICY IF EXISTS "Anyone can view open delivery requests" ON public.delivery_requests;
CREATE POLICY "Anyone can view open delivery requests" ON public.delivery_requests FOR SELECT USING (true);
DROP POLICY IF EXISTS "Users can create delivery requests" ON public.delivery_requests;
CREATE POLICY "Users can create delivery requests" ON public.delivery_requests FOR INSERT WITH CHECK (auth.uid() = requester_id);
DROP POLICY IF EXISTS "Users can update own delivery requests" ON public.delivery_requests;
CREATE POLICY "Users can update own delivery requests" ON public.delivery_requests FOR UPDATE USING (auth.uid() = requester_id);
DROP POLICY IF EXISTS "Users can delete own delivery requests" ON public.delivery_requests;
CREATE POLICY "Users can delete own delivery requests" ON public.delivery_requests FOR DELETE USING (auth.uid() = requester_id);

-- RLS Policies for traveler offers
DROP POLICY IF EXISTS "Anyone can view traveler offers" ON public.traveler_offers;
CREATE POLICY "Anyone can view traveler offers" ON public.traveler_offers FOR SELECT USING (true);
DROP POLICY IF EXISTS "Users can create traveler offers" ON public.traveler_offers;
CREATE POLICY "Users can create traveler offers" ON public.traveler_offers FOR INSERT WITH CHECK (auth.uid() = traveler_id);
DROP POLICY IF EXISTS "Users can update own traveler offers" ON public.traveler_offers;
CREATE POLICY "Users can update own traveler offers" ON public.traveler_offers FOR UPDATE USING (auth.uid() = traveler_id);
DROP POLICY IF EXISTS "Users can delete own traveler offers" ON public.traveler_offers;
CREATE POLICY "Users can delete own traveler offers" ON public.traveler_offers FOR DELETE USING (auth.uid() = traveler_id);

-- RLS Policies for bookings
DROP POLICY IF EXISTS "Users can view own bookings" ON public.bookings;
CREATE POLICY "Users can view own bookings" ON public.bookings FOR SELECT USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users can create own bookings" ON public.bookings;
CREATE POLICY "Users can create own bookings" ON public.bookings FOR INSERT WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users can update own bookings" ON public.bookings;
CREATE POLICY "Users can update own bookings" ON public.bookings FOR UPDATE USING (auth.uid() = user_id);

-- RLS Policies for reviews
DROP POLICY IF EXISTS "Anyone can view reviews" ON public.reviews;
CREATE POLICY "Anyone can view reviews" ON public.reviews FOR SELECT USING (true);
DROP POLICY IF EXISTS "Users can create reviews" ON public.reviews;
CREATE POLICY "Users can create reviews" ON public.reviews FOR INSERT WITH CHECK (auth.uid() = reviewer_id);
DROP POLICY IF EXISTS "Users can update own reviews" ON public.reviews;
CREATE POLICY "Users can update own reviews" ON public.reviews FOR UPDATE USING (auth.uid() = reviewer_id);
DROP POLICY IF EXISTS "Users can delete own reviews" ON public.reviews;
CREATE POLICY "Users can delete own reviews" ON public.reviews FOR DELETE USING (auth.uid() = reviewer_id);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_flights_origin_destination ON public.flights(origin, destination);
CREATE INDEX IF NOT EXISTS idx_flights_departure_time ON public.flights(departure_time);
CREATE INDEX IF NOT EXISTS idx_delivery_requests_status ON public.delivery_requests(status);
CREATE INDEX IF NOT EXISTS idx_traveler_offers_travel_date ON public.traveler_offers(travel_date);
CREATE INDEX IF NOT EXISTS idx_bookings_user_id ON public.bookings(user_id);
