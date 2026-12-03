"use client"

import type React from "react"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { POPULAR_AIRPORTS } from "@/lib/data/airports"
import { Search, X } from "lucide-react"

interface MarketplaceFiltersProps {
  initialOrigin?: string
  initialDestination?: string
  initialType?: string
}

export function MarketplaceFilters({
  initialOrigin = "",
  initialDestination = "",
  initialType = "all",
}: MarketplaceFiltersProps) {
  const [origin, setOrigin] = useState(initialOrigin)
  const [destination, setDestination] = useState(initialDestination)
  const [deliveryType, setDeliveryType] = useState(initialType || "all")
  const router = useRouter()

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const params = new URLSearchParams()
    if (origin.trim()) params.set("origin", origin.trim())
    if (destination.trim()) params.set("destination", destination.trim())
    if (deliveryType && deliveryType !== "all") params.set("type", deliveryType)

    const qs = params.toString()
    router.push(qs ? `/marketplace?${qs}` : "/marketplace")
  }

  const handleClear = () => {
    setOrigin("")
    setDestination("")
    setDeliveryType("all")
    router.push("/marketplace")
  }

  const hasFilters = Boolean(origin || destination || (deliveryType && deliveryType !== "all"))

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white rounded-xl border border-slate-200 p-4 mb-6 shadow-sm"
    >
      <datalist id="marketplace-airports">
        {POPULAR_AIRPORTS.map((a) => (
          <option key={a.code} value={a.label} />
        ))}
      </datalist>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_180px_auto] items-end">
        <div className="grid gap-1.5">
          <Label htmlFor="mp-origin">Origin</Label>
          <Input
            id="mp-origin"
            list="marketplace-airports"
            placeholder="Any origin (e.g. JFK)"
            value={origin}
            onChange={(e) => setOrigin(e.target.value)}
          />
        </div>

        <div className="grid gap-1.5">
          <Label htmlFor="mp-destination">Destination</Label>
          <Input
            id="mp-destination"
            list="marketplace-airports"
            placeholder="Any destination (e.g. ADD)"
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
          />
        </div>

        <div className="grid gap-1.5">
          <Label>Delivery Type</Label>
          <Select value={deliveryType} onValueChange={setDeliveryType}>
            <SelectTrigger>
              <SelectValue placeholder="All types" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All types</SelectItem>
              <SelectItem value="paid">Paid only</SelectItem>
              <SelectItem value="voluntary">Voluntary only</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center gap-2">
          <Button type="submit" className="gap-2 bg-emerald-600 hover:bg-emerald-700">
            <Search className="h-4 w-4" />
            Filter
          </Button>
          {hasFilters && (
            <Button type="button" variant="ghost" size="icon" onClick={handleClear} title="Clear filters">
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>
    </form>
  )
}
