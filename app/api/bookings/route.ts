import { createClient } from "@/lib/supabase/server"
import { getFlightById } from "@/lib/flights/search"
import { NextResponse } from "next/server"
import { z } from "zod"

const BookingSchema = z.object({
  flightId: z.string().min(1),
  passengerName: z.string().trim().min(2, "Passenger name is required"),
  passengerEmail: z.string().trim().email("Valid email is required"),
  passengerPhone: z.string().trim().optional().nullable(),
})

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const parsed = BookingSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid booking payload" },
        { status: 400 },
      )
    }

    const { flightId, passengerName, passengerEmail, passengerPhone } = parsed.data
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 })
    }

    const { flight, source } = await getFlightById(flightId)
    if (!flight) {
      return NextResponse.json({ error: "Flight not found" }, { status: 404 })
    }

    if (flight.available_seats <= 0) {
      return NextResponse.json({ error: "No seats remaining on this flight" }, { status: 409 })
    }

    const bookingReference = `EA${Date.now().toString(36).toUpperCase()}`

    // Database-backed flight: prefer atomic RPC, fall back to direct insert if RPC not yet deployed
    if (source === "database") {
      const { data: rpcBookingId, error: rpcError } = await supabase.rpc("create_booking_atomic", {
        p_user_id: user.id,
        p_flight_id: flight.id,
        p_booking_reference: bookingReference,
        p_passenger_name: passengerName,
        p_passenger_email: passengerEmail,
        p_passenger_phone: passengerPhone || null,
      })

      if (!rpcError && rpcBookingId) {
        return NextResponse.json({ bookingId: rpcBookingId, bookingReference }, { status: 201 })
      }

      if (rpcError && rpcError.message?.includes("No seats remaining")) {
        return NextResponse.json({ error: "No seats remaining on this flight" }, { status: 409 })
      }

      const { data: booking, error: bookingError } = await supabase
        .from("bookings")
        .insert({
          user_id: user.id,
          flight_id: flight.id,
          booking_reference: bookingReference,
          passenger_name: passengerName,
          passenger_email: passengerEmail,
          passenger_phone: passengerPhone || null,
          price_paid: flight.current_price,
          status: "confirmed",
          payment_status: "paid",
        })
        .select()
        .single()

      if (bookingError || !booking) {
        return NextResponse.json({ error: "Failed to create booking" }, { status: 500 })
      }

      await supabase
        .from("flights")
        .update({ available_seats: Math.max(0, flight.available_seats - 1) })
        .eq("id", flight.id)

      return NextResponse.json({ bookingId: booking.id, bookingReference }, { status: 201 })
    }

    // Sample / live-offer demo checkout
    return NextResponse.json(
      {
        bookingId: `demo-${bookingReference}`,
        bookingReference,
        demo: true,
        flightId: flight.id,
      },
      { status: 201 },
    )
  } catch (error) {
    console.error("Booking API error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
