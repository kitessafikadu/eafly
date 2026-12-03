import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"
import { z } from "zod"

const MessageSchema = z
  .object({
    requestId: z.string().uuid().optional().nullable(),
    offerId: z.string().uuid().optional().nullable(),
    body: z.string().trim().min(1, "Message cannot be empty").max(1000),
  })
  .refine((d) => Boolean(d.requestId || d.offerId), {
    message: "requestId or offerId is required",
  })

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const requestId = searchParams.get("requestId")
    const offerId = searchParams.get("offerId")

    if (!requestId && !offerId) {
      return NextResponse.json({ error: "requestId or offerId is required" }, { status: 400 })
    }

    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 })
    }

    let query = supabase
      .from("marketplace_messages")
      .select("*, sender:profiles!marketplace_messages_sender_id_fkey(id, full_name)")
      .order("created_at", { ascending: true })
      .limit(50)

    if (requestId) query = query.eq("request_id", requestId)
    if (offerId) query = query.eq("offer_id", offerId)

    const { data, error } = await query
    if (error) {
      return NextResponse.json({ error: "Failed to load messages" }, { status: 500 })
    }

    return NextResponse.json({ messages: data ?? [] })
  } catch (error) {
    console.error("Marketplace messages GET error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const json = await request.json()
    const parsed = MessageSchema.safeParse(json)
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid message" },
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

    const { data, error } = await supabase
      .from("marketplace_messages")
      .insert({
        request_id: parsed.data.requestId ?? null,
        offer_id: parsed.data.offerId ?? null,
        sender_id: user.id,
        body: parsed.data.body,
      })
      .select("*, sender:profiles!marketplace_messages_sender_id_fkey(id, full_name)")
      .single()

    if (error) {
      return NextResponse.json({ error: "Failed to send message" }, { status: 500 })
    }

    return NextResponse.json({ message: data }, { status: 201 })
  } catch (error) {
    console.error("Marketplace messages POST error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
