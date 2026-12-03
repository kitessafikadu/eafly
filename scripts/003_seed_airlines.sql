-- Seed some popular airlines
INSERT INTO public.airlines (name, code, logo_url) VALUES
  ('American Airlines', 'AA', '/airlines/aa.png'),
  ('Delta Air Lines', 'DL', '/airlines/delta.png'),
  ('United Airlines', 'UA', '/airlines/united.png'),
  ('Southwest Airlines', 'WN', '/airlines/southwest.png'),
  ('JetBlue Airways', 'B6', '/airlines/jetblue.png'),
  ('Alaska Airlines', 'AS', '/airlines/alaska.png'),
  ('Spirit Airlines', 'NK', '/airlines/spirit.png'),
  ('Frontier Airlines', 'F9', '/airlines/frontier.png'),
  ('Emirates', 'EK', '/airlines/emirates.png'),
  ('British Airways', 'BA', '/airlines/ba.png'),
  ('Lufthansa', 'LH', '/airlines/lufthansa.png'),
  ('Air France', 'AF', '/airlines/airfrance.png'),
  ('Ethiopian Airlines', 'ET', '/airlines/ethiopian.png')
ON CONFLICT (code) DO NOTHING;
