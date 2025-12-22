-- Seed sample flights (using airline IDs from seed data)
INSERT INTO public.flights (
  airline_id, 
  flight_number, 
  origin, 
  destination, 
  departure_time, 
  arrival_time, 
  base_price, 
  current_price, 
  available_seats,
  aircraft_type
)
SELECT 
  a.id,
  'AA' || (1000 + (ROW_NUMBER() OVER ()))::TEXT,
  'New York (JFK)',
  'Los Angeles (LAX)',
  NOW() + INTERVAL '2 days' + (ROW_NUMBER() OVER ()) * INTERVAL '3 hours',
  NOW() + INTERVAL '2 days' + (ROW_NUMBER() OVER ()) * INTERVAL '3 hours' + INTERVAL '6 hours',
  450.00,
  350.00 + (RANDOM() * 200)::NUMERIC(10,2),
  120 + (RANDOM() * 80)::INTEGER,
  'Boeing 737'
FROM public.airlines a
WHERE a.code = 'AA'
LIMIT 3;

INSERT INTO public.flights (
  airline_id, 
  flight_number, 
  origin, 
  destination, 
  departure_time, 
  arrival_time, 
  base_price, 
  current_price, 
  available_seats,
  aircraft_type
)
SELECT 
  a.id,
  'DL' || (2000 + (ROW_NUMBER() OVER ()))::TEXT,
  'Los Angeles (LAX)',
  'Miami (MIA)',
  NOW() + INTERVAL '3 days' + (ROW_NUMBER() OVER ()) * INTERVAL '4 hours',
  NOW() + INTERVAL '3 days' + (ROW_NUMBER() OVER ()) * INTERVAL '4 hours' + INTERVAL '5 hours',
  380.00,
  280.00 + (RANDOM() * 150)::NUMERIC(10,2),
  100 + (RANDOM() * 60)::INTEGER,
  'Airbus A320'
FROM public.airlines a
WHERE a.code = 'DL'
LIMIT 3;

INSERT INTO public.flights (
  airline_id, 
  flight_number, 
  origin, 
  destination, 
  departure_time, 
  arrival_time, 
  base_price, 
  current_price, 
  available_seats,
  aircraft_type
)
SELECT 
  a.id,
  'UA' || (3000 + (ROW_NUMBER() OVER ()))::TEXT,
  'Chicago (ORD)',
  'San Francisco (SFO)',
  NOW() + INTERVAL '4 days' + (ROW_NUMBER() OVER ()) * INTERVAL '2 hours',
  NOW() + INTERVAL '4 days' + (ROW_NUMBER() OVER ()) * INTERVAL '2 hours' + INTERVAL '4.5 hours',
  320.00,
  250.00 + (RANDOM() * 120)::NUMERIC(10,2),
  140 + (RANDOM() * 70)::INTEGER,
  'Boeing 787'
FROM public.airlines a
WHERE a.code = 'UA'
LIMIT 3;
