"use client"

import type React from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Search } from "lucide-react"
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
    if (origin) params.set("origin", origin)
    if (destination) params.set("destination", destination)
    if (date) params.set("date", date)

    router.push(`/flights?${params.toString()}`)
  }

  return (
    <form onSubmit={handleSearch} className="bg-white rounded-lg shadow-sm p-6">
      <div className="grid gap-6 md:grid-cols-4">
        <div className="grid gap-2">
          <Label htmlFor="origin">From</Label>
          <Input id="origin" placeholder="New York (JFK)" value={origin} onChange={(e) => setOrigin(e.target.value)} />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="destination">To</Label>
          <Input
            id="destination"
            placeholder="Los Angeles (LAX)"
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="date">Departure Date</Label>
          <Input id="date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </div>
        <div className="flex items-end">
          <Button type="submit" className="w-full gap-2">
            <Search className="h-4 w-4" />
            Search Flights
          </Button>
        </div>
      </div>
    </form>
  )
}
