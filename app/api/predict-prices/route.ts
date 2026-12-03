import { createClient } from "@/lib/supabase/server"
import { generatePredictionsForFlight } from "@/lib/ai/price-predictor"
import { NextResponse } from "next/server"

export async function POST(request: Request) {
  try {
    const { flightId } = await request.json()

    if (!flightId) {
      return NextResponse.json({ error: "Flight ID is required" }, { status: 400 })
    }

    const supabase = await createClient()

    // Get flight details
    const { data: flight, error: flightError } = await supabase
      .from("flights")
      .select("id, current_price, departure_time, available_seats")
      .eq("id", flightId)
      .single()

    if (flightError || !flight) {
      return NextResponse.json({ error: "Flight not found" }, { status: 404 })
    }

    // Generate predictions using AI
    const predictions = await generatePredictionsForFlight(
      flight.id,
      flight.current_price,
      flight.departure_time,
      flight.available_seats,
    )

    // Store predictions in database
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
