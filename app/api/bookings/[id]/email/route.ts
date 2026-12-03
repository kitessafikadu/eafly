import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 })
  }

  const { data: booking } = await supabase
    .from("bookings")
    .select("*, flight:flights(*, airline:airlines(*))")
    .eq("id", id)
    .eq("user_id", user.id)
    .single()

  const flight = booking?.flight || booking?.flight_snapshot
  if (!booking || !flight) {
    return NextResponse.json({ error: "Booking not found" }, { status: 404 })
  }

  const resendKey = process.env.RESEND_API_KEY
  if (!resendKey) {
    return NextResponse.json({
      sent: false,
      message: "Add RESEND_API_KEY in .env to enable automated ticket emails.",
    })
  }

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${resendKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: process.env.RESEND_FROM_EMAIL || "eafly <onboarding@resend.dev>",
      to: [booking.passenger_email],
      subject: `Your eafly E-Ticket (${booking.booking_reference})`,
      html: `<p>Hi ${booking.passenger_name},</p>
<p>Your booking <strong>${booking.booking_reference}</strong> is confirmed for <strong>${flight.origin} → ${flight.destination}</strong> (${flight.flight_number}).</p>
<p>Departure: ${new Date(flight.departure_time).toUTCString()}<br/>Total Paid: $${Number(booking.price_paid).toFixed(2)}</p>`,
    }),
  })

  if (!res.ok) {
    return NextResponse.json({ error: "Failed to send ticket email" }, { status: 502 })
  }

  return NextResponse.json({ sent: true, message: `Ticket emailed to ${booking.passenger_email}` })
}
