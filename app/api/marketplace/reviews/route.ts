import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"
import { z } from "zod"

const ReviewSchema = z.object({
  deliveryRequestId: z.string().uuid(),
  travelerId: z.string().uuid(),
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().max(500).optional().nullable(),
})

export async function POST(request: Request) {
  try {
    const json = await request.json()
    const parsed = ReviewSchema.safeParse(json)
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid review" },
        { status: 400 },
      )
    }

    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 })
    }

    // Prevent duplicate review for the same delivery request by the same reviewer
    const { data: existing } = await supabase
      .from("reviews")
      .select("id")
      .eq("delivery_request_id", parsed.data.deliveryRequestId)
      .eq("reviewer_id", user.id)
      .maybeSingle()

    if (existing) {
      return NextResponse.json({ error: "You already reviewed this delivery" }, { status: 409 })
    }

    const { data, error } = await supabase
      .from("reviews")
      .insert({
        reviewer_id: user.id,
        traveler_id: parsed.data.travelerId,
        delivery_request_id: parsed.data.deliveryRequestId,
        rating: parsed.data.rating,
        comment: parsed.data.comment || null,
      })
      .select()
      .single()

    if (error) {
      return NextResponse.json({ error: "Failed to submit review" }, { status: 500 })
    }

    return NextResponse.json({ review: data }, { status: 201 })
  } catch (error) {
    console.error("Marketplace review POST error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
