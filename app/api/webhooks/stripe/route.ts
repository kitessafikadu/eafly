import { createHmac, timingSafeEqual } from "node:crypto"
import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

function verifyStripeSignature(payload: string, sigHeader: string, secret: string): boolean {
  const parts = Object.fromEntries(sigHeader.split(",").map((p) => p.split("=")))
  const timestamp = parts.t
  const v1 = parts.v1
  if (!timestamp || !v1) return false

  const expected = createHmac("sha256", secret).update(`${timestamp}.${payload}`).digest("hex")
  try {
    return timingSafeEqual(Buffer.from(v1, "hex"), Buffer.from(expected, "hex"))
  } catch {
    return false
  }
}

export async function POST(request: Request) {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET
  const sigHeader = request.headers.get("stripe-signature")
  const rawBody = await request.text()

  if (webhookSecret) {
    if (!sigHeader || !verifyStripeSignature(rawBody, sigHeader, webhookSecret)) {
      return NextResponse.json({ error: "Invalid Stripe signature" }, { status: 400 })
    }
  }

  try {
    const event = JSON.parse(rawBody) as {
      type?: string
      data?: { object?: { id?: string; metadata?: { booking_id?: string } } }
    }

    if (event.type === "checkout.session.completed") {
      const bookingId = event.data?.object?.metadata?.booking_id
      if (bookingId) {
        const supabase = await createClient()
        await supabase
          .from("bookings")
          .update({
            status: "confirmed",
            payment_status: "paid",
            updated_at: new Date().toISOString(),
          })
          .eq("id", bookingId)
      }
    }

    return NextResponse.json({ received: true })
  } catch {
    return NextResponse.json({ error: "Invalid webhook payload" }, { status: 400 })
  }
}
