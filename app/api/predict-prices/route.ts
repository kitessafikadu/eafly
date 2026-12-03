import { createClient } from "@/lib/supabase/server"
import {
  estimateRouteBaseline,
  generatePredictionsForFlight,
  predictForSpecificDate,
} from "@/lib/ai/price-predictor"
import { searchFlights } from "@/lib/flights/search"
import { checkRateLimit } from "@/lib/rate-limit"
import { NextResponse } from "next/server"

export async function POST(request: Request) {
  try {
    const ip = request.headers.get("x-forwarded-for") || "local"
    if (!checkRateLimit(`predict:${ip}`, 30, 60_000).allowed) {
      return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 })
    }
    const body = await request.json()
    const { flightId, origin, destination, targetDate } = body

    // Specific-date route prediction mode
    if (origin && destination && targetDate) {
      const parsedDate = new Date(`${targetDate}T12:00:00Z`)
      if (Number.isNaN(parsedDate.getTime())) {
        return NextResponse.json({ error: "Invalid target date" }, { status: 400 })
      }

      const searchResult = await searchFlights({
        origin,
        destination,
        date: targetDate,
      })

      const matchingRouteFlights = searchResult.exactMatch ? searchResult.flights : []
      const baselinePrice =
        matchingRouteFlights.length > 0
          ? Math.round(
              matchingRouteFlights.reduce((sum, f) => sum + f.current_price, 0) / matchingRouteFlights.length,
            )
          : estimateRouteBaseline(origin, destination)

      const avgSeats =
        matchingRouteFlights.length > 0
          ? Math.round(
              matchingRouteFlights.reduce((sum, f) => sum + f.available_seats, 0) / matchingRouteFlights.length,
            )
          : undefined

      const forecast = await predictForSpecificDate({
        origin,
        destination,
        targetDate,
        baselinePrice,
        availableSeats: avgSeats,
      })

      return NextResponse.json({
        success: true,
        origin,
        destination,
        targetDate,
        baselinePrice,
        source: matchingRouteFlights.length > 0 ? searchResult.source : "estimated",
        matchedFlightCount: matchingRouteFlights.length,
        ...forecast,
      })
    }

    // Existing flightId prediction mode
    if (!flightId) {
      return NextResponse.json(
        { error: "Provide either flightId, or origin, destination, and targetDate" },
        { status: 400 },
      )
    }

    const supabase = await createClient()

    const { data: flight, error: flightError } = await supabase
      .from("flights")
      .select("id, current_price, departure_time, available_seats")
      .eq("id", flightId)
      .single()

    if (flightError || !flight) {
      return NextResponse.json({ error: "Flight not found" }, { status: 404 })
    }

    const predictions = await generatePredictionsForFlight(
      flight.id,
      flight.current_price,
      flight.departure_time,
      flight.available_seats,
    )

    const { error: insertError } = await supabase.from("price_predictions").insert(predictions)

    if (insertError) {
      console.error("Error inserting predictions:", insertError)
      return NextResponse.json({ error: "Failed to store predictions" }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      predictions,
    })
  } catch (error) {
    console.error("Error generating predictions:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
