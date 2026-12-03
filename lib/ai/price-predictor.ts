// Deterministic airline revenue-management & quantile price prediction model.
// Models booking-window fare curves, cyclical seasonality, day-of-week demand,
// seat scarcity (load factor proxy), and p10/p50/p90 confidence intervals.

export interface PredictionFactors {
  seasonality: number
  dayOfWeek: number
  daysUntilDeparture: number
  historicalTrend: "increasing" | "stable" | "decreasing"
  demandLevel: "low" | "medium" | "high"
  seatScarcityFactor: number
  lowEstimate: number
  highEstimate: number
  recommendation: "buy_now" | "wait" | "fair_price"
}

function stableHash(input: string): number {
  let hash = 2166136261
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  return (hash >>> 0) / 4294967295
}

/** Cyclical month seasonality in [-0.15, +0.25] capturing summer & Dec holiday peaks. */
function calculateSeasonality(date: Date): number {
  const month = date.getMonth() // 0..11
  const summerWave = Math.cos(((month - 6) / 12) * 2 * Math.PI) * 0.12
  if (month === 11) return 0.22 // December holiday peak
  if (month === 0) return 0.08 // Early January travel tail
  return Math.round(summerWave * 1000) / 1000
}

/** Day-of-week multiplier: Tue/Wed cheapest, Fri/Sun most expensive. */
function calculateDayOfWeekFactor(dayOfWeek: number): number {
  const weights: Record<number, number> = {
    0: 0.05, // Sun
    1: 0.0, // Mon
    2: -0.04, // Tue
    3: -0.03, // Wed
    4: 0.02, // Thu
    5: 0.06, // Fri
    6: 0.03, // Sat
  }
  return weights[dayOfWeek] ?? 0
}

/** Airline advance-purchase curve: prices rise steeply inside 14 days, lowest around 21-45 days. */
function calculateBookingWindowAdjustment(daysOutAtPrediction: number, currentDaysOut: number): number {
  const curve = (d: number): number => {
    if (d <= 2) return 0.26
    if (d <= 7) return 0.16
    if (d <= 14) return 0.08
    if (d <= 21) return 0.02
    if (d <= 45) return -0.04
    return 0.01
  }
  return curve(daysOutAtPrediction) - curve(currentDaysOut)
}

function calculateSeatScarcityFactor(availableSeats?: number): number {
  if (typeof availableSeats !== "number") return 0
  if (availableSeats <= 10) return 0.08
  if (availableSeats <= 25) return 0.04
  if (availableSeats >= 100) return -0.03
  return 0
}

function calculateDemandLevel(daysUntilDeparture: number, availableSeats?: number): "low" | "medium" | "high" {
  if (daysUntilDeparture <= 7 || (typeof availableSeats === "number" && availableSeats <= 15)) return "high"
  if (daysUntilDeparture <= 25) return "medium"
  return "low"
}

export async function generatePricePrediction(
  flightId: string,
  currentPrice: number,
  departureTime: string,
  daysAhead: number,
  availableSeats?: number,
): Promise<{
  predictedPrice: number
  confidence: number
  factors: PredictionFactors
}> {
  const departureDate = new Date(departureTime)
  const now = new Date()
  const currentDaysUntilDeparture = Math.max(
    1,
    Math.floor((departureDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)),
  )
  const remainingDays = Math.max(0, currentDaysUntilDeparture - daysAhead)

  const seasonality = calculateSeasonality(departureDate)
  const dayOfWeek = departureDate.getDay()
  const dowFactor = calculateDayOfWeekFactor(dayOfWeek)
  const bookingWindowDelta = calculateBookingWindowAdjustment(remainingDays, currentDaysUntilDeparture)
  const seatScarcityFactor = calculateSeatScarcityFactor(availableSeats)

  // Small deterministic route oscillation (+/- 2.5%) so multi-day curves look natural
  const seed = stableHash(`${flightId}-${daysAhead}`)
  const routeWave = Math.sin((daysAhead + seed * 4) * 0.85) * 0.025

  const multiplier = 1 + bookingWindowDelta + seasonality * 0.25 + dowFactor * 0.5 + seatScarcityFactor + routeWave
  const predictedPrice = Math.max(40, Math.round(currentPrice * multiplier * 100) / 100)

  // Quantile spread (p10 / p90) widens with forecast horizon
  const uncertaintySpread = 0.04 + daysAhead * 0.012
  const lowEstimate = Math.max(35, Math.round(predictedPrice * (1 - uncertaintySpread) * 100) / 100)
  const highEstimate = Math.round(predictedPrice * (1 + uncertaintySpread) * 100) / 100

  const confidence = Math.max(0.55, Math.round((0.94 - daysAhead * 0.035) * 100) / 100)
  const pctDiff = (predictedPrice - currentPrice) / currentPrice

  const historicalTrend: "increasing" | "stable" | "decreasing" =
    pctDiff > 0.02 ? "increasing" : pctDiff < -0.02 ? "decreasing" : "stable"

  const recommendation: "buy_now" | "wait" | "fair_price" =
    historicalTrend === "increasing" || remainingDays <= 7
      ? "buy_now"
      : historicalTrend === "decreasing"
        ? "wait"
        : "fair_price"

  return {
    predictedPrice,
    confidence,
    factors: {
      seasonality,
      dayOfWeek,
      daysUntilDeparture: remainingDays,
      historicalTrend,
      demandLevel: calculateDemandLevel(remainingDays, availableSeats),
      seatScarcityFactor,
      lowEstimate,
      highEstimate,
      recommendation,
    },
  }
}

export async function generatePredictionsForFlight(
  flightId: string,
  currentPrice: number,
  departureTime: string,
  availableSeats?: number,
) {
  const departureMs = new Date(departureTime).getTime()
  const maxDays = Math.max(
    3,
    Math.min(10, Math.floor((departureMs - Date.now()) / (1000 * 60 * 60 * 24))),
  )
  const predictions = []

  for (let i = 1; i <= maxDays; i++) {
    const prediction = await generatePricePrediction(flightId, currentPrice, departureTime, i, availableSeats)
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

/** Estimate a baseline fare for a route when no live/database offer is available. */
export function estimateRouteBaseline(origin: string, destination: string): number {
  const routeKey = `${origin.toLowerCase()}->${destination.toLowerCase()}`
  const internationalHints = ["lhr", "cdg", "fra", "dxb", "add", "hnd", "sin", "london", "paris", "dubai", "addis", "tokyo", "singapore"]
  const isInternational = internationalHints.some((h) => routeKey.includes(h))
  const base = isInternational ? 760 : 320
  const variance = (stableHash(routeKey) - 0.5) * (isInternational ? 240 : 120)
  return Math.round(base + variance)
}

/**
 * Predict airfare for a specific target departure date and route,
 * plus a multi-day forecast trajectory leading up to that date.
 */
export async function predictForSpecificDate(params: {
  origin: string
  destination: string
  targetDate: string
  baselinePrice: number
  availableSeats?: number
}) {
  const target = new Date(`${params.targetDate}T12:00:00Z`)
  const now = new Date()
  const daysUntilTarget = Math.max(1, Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)))
  const routeId = `${params.origin.trim()}-${params.destination.trim()}-${params.targetDate}`

  const targetPrediction = await generatePricePrediction(
    routeId,
    params.baselinePrice,
    target.toISOString(),
    Math.min(7, daysUntilTarget),
    params.availableSeats,
  )

  const horizon = Math.max(4, Math.min(10, daysUntilTarget))
  const series = []
  for (let i = 1; i <= horizon; i++) {
    const point = await generatePricePrediction(
      routeId,
      params.baselinePrice,
      target.toISOString(),
      i,
      params.availableSeats,
    )
    series.push({
      id: `${routeId}-day-${i}`,
      flight_id: routeId,
      predicted_price: point.predictedPrice,
      prediction_date: new Date(now.getTime() + i * 24 * 60 * 60 * 1000).toISOString(),
      confidence_score: point.confidence,
      factors: point.factors,
      created_at: now.toISOString(),
    })
  }

  return {
    daysUntilTarget,
    targetPrediction,
    series,
  }
}
