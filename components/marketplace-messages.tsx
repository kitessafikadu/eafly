"use client"

import type React from "react"
import { useEffect, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { createClient } from "@/lib/supabase/client"
import type { MarketplaceMessage } from "@/lib/types/database"
import { MessageSquare, Send } from "lucide-react"

interface MarketplaceMessagesProps {
  requestId?: string
  offerId?: string
  currentUserId: string
  participantNames?: Record<string, string>
}

export function MarketplaceMessages({
  requestId,
  offerId,
  currentUserId,
  participantNames = {},
}: MarketplaceMessagesProps) {
  const [messages, setMessages] = useState<MarketplaceMessage[]>([])
  const [body, setBody] = useState("")
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const bottomRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    let active = true
    const qs = requestId ? `requestId=${encodeURIComponent(requestId)}` : `offerId=${encodeURIComponent(offerId || "")}`

    fetch(`/api/marketplace/messages?${qs}`)
      .then((res) => res.json())
      .then((data) => {
        if (active && Array.isArray(data.messages)) {
          setMessages(data.messages)
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false)
      })

    // Subscribe to live inserts via Supabase Realtime
    const supabase = createClient()
    const filterColumn = requestId ? "request_id" : "offer_id"
    const filterValue = requestId || offerId || ""
    const channel = supabase
      .channel(`marketplace-messages-${filterColumn}-${filterValue}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "marketplace_messages",
          filter: `${filterColumn}=eq.${filterValue}`,
        },
        (payload) => {
          const incoming = payload.new as MarketplaceMessage
          setMessages((prev) => {
            if (prev.some((m) => m.id === incoming.id)) return prev
            return [...prev, incoming]
          })
        },
      )
      .subscribe()

    return () => {
      active = false
      supabase.removeChannel(channel)
    }
  }, [requestId, offerId])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages.length])

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!body.trim()) return
    setSending(true)
    setError(null)

    try {
      const res = await fetch("/api/marketplace/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          requestId: requestId ?? null,
          offerId: offerId ?? null,
          body: body.trim(),
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Failed to send message")
      setMessages((prev) => {
        if (prev.some((m) => m.id === data.message.id)) return prev
        return [...prev, data.message]
      })
      setBody("")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send message")
    } finally {
      setSending(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between text-lg">
          <span className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5 text-emerald-600" />
            Coordination Messages
          </span>
          <span className="flex items-center gap-1.5 text-xs font-normal text-emerald-700">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            Live
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="max-h-64 overflow-y-auto space-y-2 rounded-lg border bg-slate-50 p-3">
          {loading ? (
            <p className="text-xs text-slate-500 text-center py-4">Loading messages...</p>
          ) : messages.length === 0 ? (
            <p className="text-xs text-slate-500 text-center py-4">
              No messages yet. Start the conversation to coordinate pickup and delivery.
            </p>
          ) : (
            messages.map((msg) => {
              const isMine = msg.sender_id === currentUserId
              return (
                <div key={msg.id} className={`flex flex-col ${isMine ? "items-end" : "items-start"}`}>
                  <div
                    className={`max-w-[80%] rounded-lg px-3 py-2 text-sm ${
                      isMine ? "bg-emerald-600 text-white" : "bg-white border border-slate-200 text-slate-900"
                    }`}
                  >
                    <p>{msg.body}</p>
                  </div>
                  <span className="text-[10px] text-slate-400 mt-0.5">
                    {isMine
                      ? "You"
                      : msg.sender?.full_name || participantNames[msg.sender_id] || "Participant"}{" "}
                    ·{" "}
                    {new Date(msg.created_at).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}
                  </span>
                </div>
              )
            })
          )}
          <div ref={bottomRef} />
        </div>

        <form onSubmit={handleSend} className="flex gap-2">
          <Input
            placeholder="Write a message about pickup, timing, or item details..."
            value={body}
            onChange={(e) => setBody(e.target.value)}
            disabled={sending}
          />
          <Button type="submit" size="icon" disabled={sending || !body.trim()} className="bg-emerald-600 hover:bg-emerald-700">
            <Send className="h-4 w-4" />
          </Button>
        </form>
        {error && <p className="text-xs text-red-600">{error}</p>}
      </CardContent>
    </Card>
  )
}
