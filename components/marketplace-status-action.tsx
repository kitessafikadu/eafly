"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { createClient } from "@/lib/supabase/client"

interface MarketplaceStatusActionProps {
  table: "delivery_requests" | "traveler_offers"
  recordId: string
  nextStatus: string
  label: string
  variant?: "default" | "outline" | "destructive"
  extraFields?: Record<string, string | null>
}

export function MarketplaceStatusAction({
  table,
  recordId,
  nextStatus,
  label,
  variant = "default",
  extraFields,
}: MarketplaceStatusActionProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleAction = async () => {
    setLoading(true)
    setError(null)
    try {
      const supabase = createClient()
      const { error: updateError } = await supabase
        .from(table)
        .update({
          status: nextStatus,
          updated_at: new Date().toISOString(),
          ...(extraFields ?? {}),
        })
        .eq("id", recordId)

      if (updateError) throw updateError
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update status")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-2">
      <Button variant={variant} onClick={handleAction} disabled={loading} className="w-full">
        {loading ? "Updating..." : label}
      </Button>
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  )
}
