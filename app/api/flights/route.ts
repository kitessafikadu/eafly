import { createClient } from "@/lib/supabase/server"
import { filterSampleFlights, getSampleFlights } from "@/lib/data/sample-flights"
import { NextResponse } from "next/server"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const origin = searchParams.get("origin")
    const destination = searchParams.get("destination")
    const maxPrice = searchParams.get("maxPrice")
    const parsedMaxPrice = maxPrice && !Number.isNaN(Number(maxPrice)) ? Number(maxPrice) : null

    try {
      const supabase = await createClient()
      let query = supabase
        .from("flights")
        .select("*, airline:airlines(*)")
        .order("departure_time", { ascending: true })

      if (origin) {
        query = query.ilike("origin", `%${origin}%`)
      }
      if (destination) {
        query = query.ilike("destination", `%${destination}%`)
      }
      if (parsedMaxPrice !== null) {
        query = query.lte("current_price", parsedMaxPrice)
      }

      const { data, error } = await query
      if (!error && data && data.length > 0) {
        return NextResponse.json({ flights: data })
      }
    } catch {
      // Fall back to sample flights below
    }

    const sampleFlights = getSampleFlights()
    const filtered = filterSampleFlights(sampleFlights, {
      origin,
      destination,
      maxPrice: parsedMaxPrice,
    })

    return NextResponse.json({
      flights: filtered.length > 0 ? filtered : sampleFlights,
      source: "sample",
    })
  } catch (error) {
    console.error("Flights API error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
