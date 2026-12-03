import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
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
  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>eafly E-Ticket - ${booking.booking_reference}</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; color: #0f172a; max-width: 680px; margin: 40px auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px; }
    .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #0284c7; padding-bottom: 16px; margin-bottom: 24px; }
    .brand { font-size: 24px; font-weight: 800; color: #0284c7; }
    .ref { font-family: monospace; font-size: 18px; font-weight: 700; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 20px; }
    .label { font-size: 12px; color: #64748b; text-transform: uppercase; }
    .val { font-size: 16px; font-weight: 600; margin-top: 4px; }
  </style>
</head>
<body>
  <div class="header">
    <div class="brand">eafly E-Ticket</div>
    <div class="ref">REF: ${booking.booking_reference}</div>
  </div>
  <div class="grid">
    <div><div class="label">Passenger</div><div class="val">${booking.passenger_name}</div></div>
    <div><div class="label">Email</div><div class="val">${booking.passenger_email}</div></div>
    <div><div class="label">Airline &amp; Flight</div><div class="val">${flight.airline?.name || "Airline"} (${flight.flight_number})</div></div>
    <div><div class="label">Status</div><div class="val">${booking.status.toUpperCase()} (${booking.payment_status.toUpperCase()})</div></div>
    <div><div class="label">Origin</div><div class="val">${flight.origin}</div></div>
    <div><div class="label">Destination</div><div class="val">${flight.destination}</div></div>
    <div><div class="label">Departure</div><div class="val">${new Date(flight.departure_time).toUTCString()}</div></div>
    <div><div class="label">Total Paid</div><div class="val">$${Number(booking.price_paid).toFixed(2)}</div></div>
  </div>
</body>
</html>`

  return new NextResponse(html, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Content-Disposition": `attachment; filename="eafly-ticket-${booking.booking_reference}.html"`,
    },
  })
}
