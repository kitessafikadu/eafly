// AI-powered price prediction logic
// In production, this would connect to a real ML model

interface PredictionFactors {
  seasonality: number
  dayOfWeek: number
  daysUntilDeparture: number
  historicalTrend: string
  demandLevel: string
  competitionLevel: number
}

export async function generatePricePrediction(
  flightId: string,
  currentPrice: number,
  departureTime: string,
  daysAhead: number,
): Promise<{
  predictedPrice: number
  confidence: number
  factors: PredictionFactors
}> {
  // Simulate AI prediction with realistic factors
  const daysUntilDeparture = Math.floor(
    (new Date(departureTime).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24),
  )

  const predictionDate = new Date()
  predictionDate.setDate(predictionDate.getDate() + daysAhead)

  // Calculate prediction factors
  const seasonality = calculateSeasonality(new Date(departureTime))
  const dayOfWeek = new Date(departureTime).getDay()
  const demandLevel = calculateDemandLevel(daysUntilDeparture)
  const historicalTrend = calculateTrend(daysUntilDeparture, daysAhead)
  const competitionLevel = Math.random() * 0.3 + 0.7 // 0.7-1.0

  // Base prediction on current price with adjustments
  let predictedPrice = currentPrice

  // Adjust for seasonality (±15%)
  predictedPrice *= 1 + seasonality * 0.15

  // Adjust for booking window (prices typically rise closer to departure)
  const bookingWindowFactor = Math.max(0.85, 1 - (daysUntilDeparture - daysAhead) * 0.01)
  predictedPrice *= bookingWindowFactor

  // Adjust for day of week (weekends slightly higher)
  if (dayOfWeek === 5 || dayOfWeek === 6) {
    predictedPrice *= 1.05
  }

  // Adjust for competition
  predictedPrice *= competitionLevel

  // Add some randomness (±5%)
  predictedPrice *= 1 + (Math.random() - 0.5) * 0.1

  // Calculate confidence (higher for near-term predictions)
  const confidence = Math.max(0.6, 0.95 - daysAhead * 0.05)

  const factors: PredictionFactors = {
    seasonality,
    dayOfWeek,
    daysUntilDeparture: daysUntilDeparture - daysAhead,
    historicalTrend,
    demandLevel,
    competitionLevel,
  }

  return {
    predictedPrice: Math.round(predictedPrice * 100) / 100,
    confidence: Math.round(confidence * 100) / 100,
    factors,
  }
}

function calculateSeasonality(date: Date): number {
  const month = date.getMonth()
  // Summer (June-Aug) and holidays (Dec) are high season
  if (month >= 5 && month <= 7) return 0.3 // Summer
  if (month === 11) return 0.4 // December holidays
  if (month === 0) return 0.2 // January (winter break tail)
  return -0.1 // Low season
}

function calculateDemandLevel(daysUntilDeparture: number): string {
  if (daysUntilDeparture < 7) return "high"
  if (daysUntilDeparture < 30) return "medium"
  return "low"
}

function calculateTrend(daysUntilDeparture: number, daysAhead: number): string {
  const futureBookingWindow = daysUntilDeparture - daysAhead
  if (futureBookingWindow < 14) return "increasing"
  if (futureBookingWindow < 45) return "stable"
  return "decreasing"
}

export async function generatePredictionsForFlight(flightId: string, currentPrice: number, departureTime: string) {
  const predictions = []

  // Generate predictions for next 7-10 days
  for (let i = 1; i <= 10; i++) {
    const prediction = await generatePricePrediction(flightId, currentPrice, departureTime, i)
    predictions.push({
      flight_id: flightId,
      predicted_price: prediction.predictedPrice,
      prediction_date: new Date(Date.now() + i * 24 * 60 * 60 * 1000).toISOString(),
      confidence_score: prediction.confidence,
      factors: prediction.factors,
    })
  }

  return predictions
}
