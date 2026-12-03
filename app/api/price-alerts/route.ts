import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

export async function GET() {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 })
    }

    const { data, error } = await supabase
      .from("price_alerts")
      .select("*, flight:flights(*, airline:airlines(*))")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })

    if (error) {
      return NextResponse.json({ error: "Failed to fetch price alerts" }, { status: 500 })
    }

    return NextResponse.json({ alerts: data ?? [] })
  } catch (error) {
    console.error("Get price alerts error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get("id")
    if (!id) {
      return NextResponse.json({ error: "Alert ID is required" }, { status: 400 })
    }

    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 })
    }

    const { error } = await supabase
      .from("price_alerts")
      .delete()
      .eq("id", id)
      .eq("user_id", user.id)

    if (error) {
      return NextResponse.json({ error: "Failed to delete price alert" }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Delete price alert error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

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

    if (String(flightId).startsWith("sample-") || String(flightId).startsWith("duffel-")) {
      return NextResponse.json(
        {
          success: true,
          demo: true,
          alert: {
            id: `demo-alert-${Date.now()}`,
            flight_id: flightId,
            email,
            target_price: parsedTarget,
            is_active: true,
          },
        },
        { status: 201 },
      )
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
