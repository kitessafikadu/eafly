"use client"

import { useMemo, useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { PaginationControls } from "@/components/pagination-controls"
import type { Flight } from "@/lib/types/database"
import { Plane, Clock, TrendingDown, TrendingUp, SlidersHorizontal } from "lucide-react"
import Link from "next/link"

interface FlightListProps {
  flights: Flight[]
}

type SortOption = "cheapest" | "fastest" | "earliest"

function getDurationMs(flight: Flight): number {
  return Math.max(0, new Date(flight.arrival_time).getTime() - new Date(flight.departure_time).getTime())
}

const PAGE_SIZE = 6

export function FlightList({ flights }: FlightListProps) {
  const [sortBy, setSortBy] = useState<SortOption>("cheapest")
  const [selectedAirline, setSelectedAirline] = useState<string>("all")
  const [stopsFilter, setStopsFilter] = useState<"all" | "nonstop">("all")
  const [page, setPage] = useState(1)

  const airlines = useMemo(() => {
    const names = new Set<string>()
    for (const f of flights) {
      if (f.airline?.name) names.add(f.airline.name)
    }
    return Array.from(names).sort()
  }, [flights])

  const displayedFlights = useMemo(() => {
    const filtered = flights.filter((f) => {
      if (selectedAirline !== "all" && f.airline?.name !== selectedAirline) return false
      if (stopsFilter === "nonstop" && f.aircraft_type?.toLowerCase().includes("stop")) return false
      return true
    })

    return [...filtered].sort((a, b) => {
      if (sortBy === "cheapest") return a.current_price - b.current_price
      if (sortBy === "fastest") return getDurationMs(a) - getDurationMs(b)
      return new Date(a.departure_time).getTime() - new Date(b.departure_time).getTime()
    })
  }, [flights, selectedAirline, stopsFilter, sortBy])

  if (!flights || flights.length === 0) {
    return (
      <div className="text-center py-12">
        <Plane className="h-12 w-12 text-slate-300 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-slate-900 mb-2">No flights found</h3>
        <p className="text-slate-600">Try adjusting your search criteria</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-4">
        <h2 className="text-xl font-semibold text-slate-900">
          {displayedFlights.length} {displayedFlights.length === 1 ? "flight" : "flights"} available
        </h2>

        <div className="flex flex-wrap items-center gap-2 sm:gap-3 w-full sm:w-auto">
          <div className="hidden sm:flex items-center gap-2 text-sm text-slate-600">
            <SlidersHorizontal className="h-4 w-4" />
            <span>Filter:</span>
          </div>
          {airlines.length > 1 && (
            <Select
              value={selectedAirline}
              onValueChange={(v) => {
                setSelectedAirline(v)
                setPage(1)
              }}
            >
              <SelectTrigger className="w-full sm:w-[170px] h-9">
                <SelectValue placeholder="All airlines" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All airlines</SelectItem>
                {airlines.map((name) => (
                  <SelectItem key={name} value={name}>
                    {name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
          <Select
            value={stopsFilter}
            onValueChange={(v) => {
              setStopsFilter(v as "all" | "nonstop")
              setPage(1)
            }}
          >
            <SelectTrigger className="flex-1 sm:flex-none sm:w-[140px] h-9">
              <SelectValue placeholder="Stops" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Any stops</SelectItem>
              <SelectItem value="nonstop">Nonstop only</SelectItem>
            </SelectContent>
          </Select>
          <Select
            value={sortBy}
            onValueChange={(v) => {
              setSortBy(v as SortOption)
              setPage(1)
            }}
          >
            <SelectTrigger className="flex-1 sm:flex-none sm:w-[165px] h-9">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="cheapest">Cheapest first</SelectItem>
              <SelectItem value="fastest">Fastest first</SelectItem>
              <SelectItem value="earliest">Earliest departure</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid gap-4">
        {displayedFlights
          .slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
          .map((flight) => {
          const departureDate = new Date(flight.departure_time)
          const arrivalDate = new Date(flight.arrival_time)
          const durationMs = getDurationMs(flight)
          const durationHours = Math.floor(durationMs / (1000 * 60 * 60))
          const durationMinutes = Math.floor((durationMs / (1000 * 60)) % 60)
          const priceDifference = flight.base_price - flight.current_price
          const percentageSave = flight.base_price > 0 ? Math.round((priceDifference / flight.base_price) * 100) : 0
          const lowSeats = flight.available_seats <= 15

          return (
            <Card key={flight.id} className="hover:shadow-md transition-shadow border-slate-200">
              <CardContent className="p-4 sm:p-6">
                <div className="grid gap-4 md:grid-cols-[1fr_auto_1fr_auto] items-center">
                  {/* Departure */}
                  <div>
                    <div className="text-xl sm:text-2xl font-bold text-slate-900">
                      {departureDate.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}
                    </div>
                    <div className="text-sm font-medium text-slate-700">{flight.origin}</div>
                    <div className="text-xs text-slate-500 mt-1">
                      {departureDate.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}
                    </div>
                  </div>

                  {/* Flight Info */}
                  <div className="flex flex-col items-start md:items-center gap-1.5 md:gap-2 md:px-4">
                    <div className="text-xs text-slate-500 flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {durationHours}h {durationMinutes}m
                    </div>
                    <div className="relative w-full max-w-[140px] md:w-28">
                      <div className="border-t-2 border-slate-300" />
                      <Plane className="absolute -top-2 left-1/2 -translate-x-1/2 h-4 w-4 text-sky-600" />
                    </div>
                    <div className="text-xs font-medium text-slate-600 md:text-center">
                      {flight.airline?.name || "Unknown"} · {flight.flight_number}
                    </div>
                    {flight.aircraft_type && (
                      <div className="text-[11px] text-slate-400">{flight.aircraft_type}</div>
                    )}
                  </div>

                  {/* Arrival */}
                  <div>
                    <div className="text-xl sm:text-2xl font-bold text-slate-900">
                      {arrivalDate.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}
                    </div>
                    <div className="text-sm font-medium text-slate-700">{flight.destination}</div>
                    <div className="text-xs text-slate-500 mt-1">
                      {arrivalDate.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}
                    </div>
                  </div>

                  {/* Price and Action */}
                  <div className="flex flex-row items-center justify-between gap-3 pt-4 border-t md:pt-0 md:border-t-0 md:flex-col md:items-end md:pl-6 md:border-l">
                    <div className="text-left md:text-right">
                      <div className="text-2xl sm:text-3xl font-bold text-slate-900">${flight.current_price.toFixed(0)}</div>
                      {priceDifference > 0 && (
                        <div className="flex items-center md:justify-end gap-1 text-xs text-emerald-600 mt-1">
                          <TrendingDown className="h-3 w-3" />
                          Save {percentageSave}% (${priceDifference.toFixed(0)})
                        </div>
                      )}
                      {priceDifference < 0 && (
                        <div className="flex items-center md:justify-end gap-1 text-xs text-orange-600 mt-1">
                          <TrendingUp className="h-3 w-3" />
                          Price up ${Math.abs(priceDifference).toFixed(0)}
                        </div>
                      )}
                    </div>
                    <div className="flex flex-col gap-2 min-w-[130px] sm:min-w-[140px]">
                      <Link href={`/flights/${flight.id}`}>
                        <Button className="w-full">View Details</Button>
                      </Link>
                      <Badge
                        variant={lowSeats ? "destructive" : "secondary"}
                        className="justify-center font-normal"
                      >
                        {flight.available_seats} seats left
                      </Badge>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <PaginationControls
        currentPage={page}
        totalItems={displayedFlights.length}
        pageSize={PAGE_SIZE}
        onPageChange={setPage}
      />
    </div>
  )
}
