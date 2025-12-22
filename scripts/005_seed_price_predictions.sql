-- Generate sample price predictions for existing flights
-- This script uses the AI prediction logic via a server action

-- Note: In production, this would be handled by a background job that runs the AI model
-- For now, we'll insert sample predictions manually

DO $$
DECLARE
  flight_record RECORD;
  base_price DECIMAL;
  days_ahead INTEGER;
  predicted_price DECIMAL;
  confidence DECIMAL;
BEGIN
  -- Loop through all flights
  FOR flight_record IN 
    SELECT id, current_price, departure_time 
    FROM public.flights 
    WHERE departure_time > NOW()
    LIMIT 20
  LOOP
    base_price := flight_record.current_price;
    
    -- Generate predictions for next 10 days
    FOR days_ahead IN 1..10 LOOP
      -- Simulate price prediction with some variance
      predicted_price := base_price * (1 + (RANDOM() - 0.5) * 0.2);
      confidence := 0.95 - (days_ahead * 0.03);
      
      INSERT INTO public.price_predictions (
        flight_id,
        predicted_price,
        prediction_date,
        confidence_score,
        factors
      ) VALUES (
        flight_record.id,
        predicted_price,
        NOW() + (days_ahead || ' days')::INTERVAL,
        confidence,
        jsonb_build_object(
          'seasonality', (RANDOM() * 0.4 - 0.1)::NUMERIC(3,2),
          'dayOfWeek', EXTRACT(DOW FROM flight_record.departure_time),
          'daysUntilDeparture', EXTRACT(DAY FROM (flight_record.departure_time - NOW())),
          'historicalTrend', CASE 
            WHEN RANDOM() < 0.33 THEN 'increasing'
            WHEN RANDOM() < 0.66 THEN 'stable'
            ELSE 'decreasing'
          END,
          'demandLevel', CASE 
            WHEN EXTRACT(DAY FROM (flight_record.departure_time - NOW())) < 7 THEN 'high'
            WHEN EXTRACT(DAY FROM (flight_record.departure_time - NOW())) < 30 THEN 'medium'
            ELSE 'low'
          END,
          'competitionLevel', (RANDOM() * 0.3 + 0.7)::NUMERIC(3,2)
        )
      );
    END LOOP;
  END LOOP;
END $$;
