import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const origin = searchParams.get("origin")
    const destination = searchParams.get("destination")
    const maxPrice = searchParams.get("maxPrice")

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
    if (maxPrice && !Number.isNaN(Number(maxPrice))) {
      query = query.lte("current_price", Number(maxPrice))
    }

    const { data, error } = await query
    if (error) {
      return NextResponse.json({ error: "Failed to fetch flights" }, { status: 500 })
    }

    return NextResponse.json({ flights: data ?? [] })
  } catch (error) {
    console.error("Flights API error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
