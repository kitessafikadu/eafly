"use client"

import type React from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { POPULAR_AIRPORTS } from "@/lib/data/airports"
import { ArrowLeftRight, Search, X } from "lucide-react"
import { useRouter } from "next/navigation"
import { useState } from "react"

interface FlightSearchProps {
  initialOrigin?: string
  initialDestination?: string
  initialDate?: string
}

export function FlightSearch({ initialOrigin = "", initialDestination = "", initialDate = "" }: FlightSearchProps) {
  const [origin, setOrigin] = useState(initialOrigin)
  const [destination, setDestination] = useState(initialDestination)
  const [date, setDate] = useState(initialDate)
  const router = useRouter()

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()

    const params = new URLSearchParams()
    if (origin.trim()) params.set("origin", origin.trim())
    if (destination.trim()) params.set("destination", destination.trim())
    if (date) params.set("date", date)

    const qs = params.toString()
    router.push(qs ? `/flights?${qs}` : "/flights")
  }

  const handleSwap = () => {
    setOrigin(destination)
    setDestination(origin)
  }

  const handleClear = () => {
    setOrigin("")
    setDestination("")
    setDate("")
    router.push("/flights")
  }

  const hasFilters = Boolean(origin || destination || date)

  return (
    <form onSubmit={handleSearch} className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 md:p-6">
      <datalist id="eafly-airports">
        {POPULAR_AIRPORTS.map((airport) => (
          <option key={airport.code} value={airport.label}>
            {airport.name} ({airport.country})
          </option>
        ))}
      </datalist>

      <div className="grid gap-4 md:grid-cols-[1fr_auto_1fr_1fr_auto] items-end">
        <div className="grid gap-2">
          <Label htmlFor="origin">From</Label>
          <Input
            id="origin"
            list="eafly-airports"
            placeholder="New York (JFK)"
            value={origin}
            onChange={(e) => setOrigin(e.target.value)}
          />
        </div>

        <div className="flex justify-center md:pb-0.5">
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={handleSwap}
            title="Swap origin and destination"
            aria-label="Swap origin and destination"
          >
            <ArrowLeftRight className="h-4 w-4" />
          </Button>
        </div>

        <div className="grid gap-2">
          <Label htmlFor="destination">To</Label>
          <Input
            id="destination"
            list="eafly-airports"
            placeholder="Los Angeles (LAX)"
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
          />
        </div>

        <div className="grid gap-2">
          <Label htmlFor="date">Departure Date</Label>
          <Input
            id="date"
            type="date"
            min={new Date().toISOString().slice(0, 10)}
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>

        <div className="flex items-center gap-2">
          <Button type="submit" className="flex-1 md:flex-initial gap-2">
            <Search className="h-4 w-4" />
            Search
          </Button>
          {hasFilters && (
            <Button type="button" variant="ghost" size="icon" onClick={handleClear} title="Clear search">
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>
    </form>
  )
}
