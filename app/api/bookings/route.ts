import { createClient } from "@/lib/supabase/server"
import { getFlightById } from "@/lib/flights/search"
import { checkRateLimit } from "@/lib/rate-limit"
import { NextResponse } from "next/server"
import { z } from "zod"

const BookingSchema = z.object({
  flightId: z.string().min(1),
  passengerName: z.string().trim().min(2, "Passenger name is required"),
  passengerEmail: z.string().trim().email("Valid email is required"),
  passengerPhone: z.string().trim().optional().nullable(),
  passengers: z.number().int().min(1).max(9).optional().default(1),
  cabinClass: z.enum(["economy", "premium_economy", "business", "first"]).optional().default("economy"),
})

export async function POST(request: Request) {
  try {
    const ip = request.headers.get("x-forwarded-for") || "local"
    if (!checkRateLimit(`bookings:${ip}`, 15, 60_000).allowed) {
      return NextResponse.json({ error: "Too many booking requests. Please wait a moment." }, { status: 429 })
    }

    const body = await request.json()
    const parsed = BookingSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid booking payload" },
        { status: 400 },
      )
    }

    const { flightId, passengerName, passengerEmail, passengerPhone, passengers, cabinClass } = parsed.data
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

    if (flight.available_seats < passengers) {
      return NextResponse.json({ error: "Not enough seats remaining on this flight" }, { status: 409 })
    }

    const bookingReference = `EA${Date.now().toString(36).toUpperCase()}`
    const totalAmount = Math.round(flight.current_price * passengers * 100) / 100
    const stripeKey = process.env.STRIPE_SECRET_KEY
    const isStripeEnabled = Boolean(stripeKey)

    let bookingId: string | null = null

    if (source === "database" && !isStripeEnabled) {
      const { data: rpcBookingId, error: rpcError } = await supabase.rpc("create_booking_atomic", {
        p_user_id: user.id,
        p_flight_id: flight.id,
        p_booking_reference: bookingReference,
        p_passenger_name: passengerName,
        p_passenger_email: passengerEmail,
        p_passenger_phone: passengerPhone || null,
      })

      if (!rpcError && rpcBookingId) {
        bookingId = rpcBookingId
      } else if (rpcError?.message?.includes("No seats remaining")) {
        return NextResponse.json({ error: "No seats remaining on this flight" }, { status: 409 })
      }
    }

    if (!bookingId) {
      const { data: booking, error: bookingError } = await supabase
        .from("bookings")
        .insert({
          user_id: user.id,
          flight_id: source === "database" ? flight.id : null,
          flight_snapshot: flight,
          passengers,
          cabin_class: cabinClass,
          booking_reference: bookingReference,
          passenger_name: passengerName,
          passenger_email: passengerEmail,
          passenger_phone: passengerPhone || null,
          price_paid: totalAmount,
          status: isStripeEnabled ? "pending" : "confirmed",
          payment_status: isStripeEnabled ? "pending" : "paid",
        })
        .select("id")
        .single()

      if (bookingError || !booking) {
        // Fallback if 009 migration hasn't been run yet for sample/duffel flights
        if (source !== "database") {
          return NextResponse.json(
            {
              bookingId: `demo-${bookingReference}`,
              bookingReference,
              demo: true,
              flightId: flight.id,
            },
            { status: 201 },
          )
        }
        return NextResponse.json({ error: "Failed to create booking" }, { status: 500 })
      }

      bookingId = booking.id

      if (source === "database" && !isStripeEnabled) {
        await supabase
          .from("flights")
          .update({ available_seats: Math.max(0, flight.available_seats - passengers) })
          .eq("id", flight.id)
      }
    }

    // If STRIPE_SECRET_KEY is configured, create a Stripe Checkout Session
    if (stripeKey && bookingId) {
      const originUrl = new URL(request.url).origin
      const params = new URLSearchParams()
      params.set("mode", "payment")
      params.set("success_url", `${originUrl}/booking/confirmation/${bookingId}?session_id={CHECKOUT_SESSION_ID}`)
      params.set("cancel_url", `${originUrl}/booking/${encodeURIComponent(flight.id)}?cancelled=1`)
      params.set("customer_email", passengerEmail)
      params.set("metadata[booking_id]", bookingId)
      params.set("metadata[flight_id]", flight.id)
      params.set("line_items[0][quantity]", "1")
      params.set("line_items[0][price_data][currency]", "usd")
      params.set("line_items[0][price_data][unit_amount]", String(Math.round(totalAmount * 100)))
      params.set(
        "line_items[0][price_data][product_data][name]",
        `${flight.airline?.name || "Flight"} ${flight.flight_number}: ${flight.origin} → ${flight.destination}`,
      )

      const stripeRes = await fetch("https://api.stripe.com/v1/checkout/sessions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${stripeKey}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: params.toString(),
      })

      if (stripeRes.ok) {
        const session = (await stripeRes.json()) as { id: string; url?: string }
        await supabase.from("bookings").update({ stripe_session_id: session.id }).eq("id", bookingId)
        if (session.url) {
          return NextResponse.json({ bookingId, bookingReference, checkoutUrl: session.url }, { status: 201 })
        }
      }
    }

    return NextResponse.json({ bookingId, bookingReference }, { status: 201 })
  } catch (error) {
    console.error("Booking API error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
