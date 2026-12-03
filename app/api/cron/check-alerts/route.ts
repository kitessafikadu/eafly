import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

/**
 * Evaluates active price alerts against current flight fares.
 * Protect in production by setting CRON_SECRET and passing `Authorization: Bearer <CRON_SECRET>`.
 */
export async function POST(request: Request) {
  const cronSecret = process.env.CRON_SECRET
  if (cronSecret) {
    const authHeader = request.headers.get("authorization")
    if (authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }
  }

  const supabase = await createClient()
  const { data: alerts, error } = await supabase
    .from("price_alerts")
    .select("*, flight:flights(origin, destination, flight_number, current_price)")
    .eq("is_active", true)

  if (error) {
    return NextResponse.json({ error: "Failed to load alerts" }, { status: 500 })
  }

  const triggered = (alerts ?? []).filter(
    (a) => a.flight && Number(a.flight.current_price) <= Number(a.target_price),
  )

  const resendKey = process.env.RESEND_API_KEY
  let emailed = 0

  for (const alert of triggered) {
    if (resendKey) {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: process.env.RESEND_FROM_EMAIL || "eafly <onboarding@resend.dev>",
          to: [alert.email],
          subject: `Price Drop Alert: ${alert.flight.origin} → ${alert.flight.destination}`,
          html: `<p>Good news! Flight <strong>${alert.flight.flight_number}</strong> (${alert.flight.origin} → ${alert.flight.destination}) is now <strong>$${Number(alert.flight.current_price).toFixed(0)}</strong>, which is at or below your target of $${Number(alert.target_price).toFixed(0)}.</p>`,
        }),
      })
      if (res.ok) emailed += 1
    }

    await supabase
      .from("price_alerts")
      .update({ is_active: false, notified_at: new Date().toISOString() })
      .eq("id", alert.id)
  }

  return NextResponse.json({
    checked: alerts?.length ?? 0,
    triggered: triggered.length,
    emailed,
  })
}

export async function GET(request: Request) {
  return POST(request)
}
