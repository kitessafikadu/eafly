"use client"

import type React from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { POPULAR_AIRPORTS } from "@/lib/data/airports"
import { ArrowLeftRight, Search, X } from "lucide-react"
import { useRouter } from "next/navigation"
import { useState } from "react"

interface FlightSearchProps {
  initialOrigin?: string
  initialDestination?: string
  initialDate?: string
  initialReturnDate?: string
  initialPassengers?: string
  initialCabin?: string
}

export function FlightSearch({
  initialOrigin = "",
  initialDestination = "",
  initialDate = "",
  initialReturnDate = "",
  initialPassengers = "1",
  initialCabin = "economy",
}: FlightSearchProps) {
  const [tripType, setTripType] = useState<"one_way" | "round_trip">(initialReturnDate ? "round_trip" : "one_way")
  const [origin, setOrigin] = useState(initialOrigin)
  const [destination, setDestination] = useState(initialDestination)
  const [date, setDate] = useState(initialDate)
  const [returnDate, setReturnDate] = useState(initialReturnDate)
  const [passengers, setPassengers] = useState(initialPassengers || "1")
  const [cabin, setCabin] = useState(initialCabin || "economy")
  const router = useRouter()

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()

    const params = new URLSearchParams()
    if (origin.trim()) params.set("origin", origin.trim())
    if (destination.trim()) params.set("destination", destination.trim())
    if (date) params.set("date", date)
    if (tripType === "round_trip" && returnDate) params.set("returnDate", returnDate)
    if (passengers !== "1") params.set("passengers", passengers)
    if (cabin !== "economy") params.set("cabin", cabin)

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
    setReturnDate("")
    setPassengers("1")
    setCabin("economy")
    setTripType("one_way")
    router.push("/flights")
  }

  const hasFilters = Boolean(origin || destination || date || returnDate || passengers !== "1" || cabin !== "economy")
  const today = new Date().toISOString().slice(0, 10)

  return (
    <form onSubmit={handleSearch} className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 md:p-6 space-y-4">
      <datalist id="eafly-airports">
        {POPULAR_AIRPORTS.map((airport) => (
          <option key={airport.code} value={airport.label}>
            {airport.name} ({airport.country})
          </option>
        ))}
      </datalist>

      {/* Top row: Trip type, Passengers, Cabin */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5">
          <button
            type="button"
            onClick={() => {
              setTripType("one_way")
              setReturnDate("")
            }}
            className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
              tripType === "one_way" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            One-way
          </button>
          <button
            type="button"
            onClick={() => setTripType("round_trip")}
            className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
              tripType === "round_trip" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Round-trip
          </button>
        </div>

        <Select value={passengers} onValueChange={setPassengers}>
          <SelectTrigger className="w-[135px] h-8 text-xs">
            <SelectValue placeholder="Passengers" />
          </SelectTrigger>
          <SelectContent>
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <SelectItem key={n} value={String(n)}>
                {n} {n === 1 ? "Passenger" : "Passengers"}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={cabin} onValueChange={setCabin}>
          <SelectTrigger className="w-[160px] h-8 text-xs">
            <SelectValue placeholder="Cabin class" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="economy">Economy</SelectItem>
            <SelectItem value="premium_economy">Premium Economy</SelectItem>
            <SelectItem value="business">Business</SelectItem>
            <SelectItem value="first">First Class</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Main search inputs */}
      <div
        className={`grid gap-4 items-end sm:grid-cols-2 ${
          tripType === "round_trip"
            ? "lg:grid-cols-[1fr_auto_1fr_1fr_1fr_auto]"
            : "lg:grid-cols-[1fr_auto_1fr_1fr_auto]"
        }`}
      >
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

        <div className="flex justify-center sm:col-span-2 lg:col-span-1 lg:pb-0.5">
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
            min={today}
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>

        {tripType === "round_trip" && (
          <div className="grid gap-2">
            <Label htmlFor="returnDate">Return Date</Label>
            <Input
              id="returnDate"
              type="date"
              min={date || today}
              value={returnDate}
              onChange={(e) => setReturnDate(e.target.value)}
            />
          </div>
        )}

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
