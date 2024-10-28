import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

export async function POST(request: Request) {
  try {
    const { flightId, targetPrice, email } = await request.json()

    if (!flightId || !targetPrice || !email) {
      return NextResponse.json(
        { error: "Flight ID, target price, and email are required" },
        { status: 400 },
      )
    }

    const parsedTarget = Number(targetPrice)
    if (Number.isNaN(parsedTarget) || parsedTarget <= 0) {
      return NextResponse.json({ error: "Target price must be a positive number" }, { status: 400 })
    }

    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    const { data, error } = await supabase
      .from("price_alerts")
      .insert({
        flight_id: flightId,
        user_id: user?.id ?? null,
        email,
        target_price: parsedTarget,
      })
      .select()
      .single()

    if (error) {
      console.error("Failed to create price alert:", error)
      return NextResponse.json({ error: "Failed to save price alert" }, { status: 500 })
    }

    return NextResponse.json({ success: true, alert: data }, { status: 201 })
  } catch (error) {
    console.error("Price alert API error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
