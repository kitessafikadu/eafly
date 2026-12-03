import { searchFlights } from "@/lib/flights/search"
import { NextResponse } from "next/server"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const origin = searchParams.get("origin")
    const destination = searchParams.get("destination")
    const date = searchParams.get("date")
    const maxPrice = searchParams.get("maxPrice")
    const parsedMaxPrice = maxPrice && !Number.isNaN(Number(maxPrice)) ? Number(maxPrice) : null

    const result = await searchFlights({
      origin,
      destination,
      date,
      maxPrice: parsedMaxPrice,
    })

    return NextResponse.json(result)
  } catch (error) {
    console.error("Flights API error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
