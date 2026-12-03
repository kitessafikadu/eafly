"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Download, Mail } from "lucide-react"

export function TicketActions({ bookingId }: { bookingId: string }) {
  const [emailStatus, setEmailStatus] = useState<string | null>(null)
  const [sending, setSending] = useState(false)

  const handleEmailTicket = async () => {
    setSending(true)
    setEmailStatus(null)
    try {
      const res = await fetch(`/api/bookings/${encodeURIComponent(bookingId)}/email`, { method: "POST" })
      const data = await res.json()
      setEmailStatus(data.message || data.error || "Done")
    } catch {
      setEmailStatus("Failed to send ticket email")
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="space-y-2">
      <a href={`/api/bookings/${encodeURIComponent(bookingId)}/ticket`} className="block">
        <Button className="w-full bg-transparent" variant="outline">
          <Download className="h-4 w-4 mr-2" />
          Download Ticket
        </Button>
      </a>
      <Button
        className="w-full bg-transparent"
        variant="outline"
        onClick={handleEmailTicket}
        disabled={sending}
      >
        <Mail className="h-4 w-4 mr-2" />
        {sending ? "Sending..." : "Email Ticket"}
      </Button>
      {emailStatus && <p className="text-xs text-slate-600 text-center pt-1">{emailStatus}</p>}
    </div>
  )
}
