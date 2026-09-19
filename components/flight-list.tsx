"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import type { Flight } from "@/lib/types/database"
import { Plane, Clock, TrendingDown, TrendingUp } from "lucide-react"
import Link from "next/link"

interface FlightListProps {
  flights: Flight[]
}

export function FlightList({ flights }: FlightListProps) {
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
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold text-slate-900">
          {flights.length} {flights.length === 1 ? "flight" : "flights"} found
        </h2>
      </div>

      <div className="grid gap-4">
        {flights.map((flight) => {
          const departureDate = new Date(flight.departure_time)
          const arrivalDate = new Date(flight.arrival_time)
          const duration = Math.floor((arrivalDate.getTime() - departureDate.getTime()) / (1000 * 60 * 60))
          const priceDifference = flight.base_price - flight.current_price
          const percentageSave = Math.round((priceDifference / flight.base_price) * 100)

          return (
            <Card key={flight.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="grid gap-4 md:grid-cols-[1fr_auto_1fr_auto] items-center">
                  {/* Departure */}
                  <div>
                    <div className="text-2xl font-bold text-slate-900">
                      {departureDate.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}
                    </div>
                    <div className="text-sm text-slate-600">{flight.origin}</div>
                    <div className="text-xs text-slate-500 mt-1">
                      {departureDate.toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                    </div>
                  </div>

                  {/* Flight Info */}
                  <div className="flex flex-col items-center gap-2 px-4">
                    <div className="text-xs text-slate-500 flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {duration}h {Math.floor(((arrivalDate.getTime() - departureDate.getTime()) / (1000 * 60)) % 60)}m
                    </div>
                    <div className="relative w-24">
                      <div className="border-t-2 border-slate-300"></div>
                      <Plane className="absolute -top-2 left-1/2 -translate-x-1/2 h-4 w-4 text-sky-600" />
                    </div>
                    <div className="text-xs font-medium text-slate-600">
                      {flight.airline?.name || "Unknown"} {flight.flight_number}
                    </div>
                  </div>

                  {/* Arrival */}
                  <div>
                    <div className="text-2xl font-bold text-slate-900">
                      {arrivalDate.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}
                    </div>
                    <div className="text-sm text-slate-600">{flight.destination}</div>
                    <div className="text-xs text-slate-500 mt-1">
                      {arrivalDate.toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                    </div>
                  </div>

                  {/* Price and Action */}
                  <div className="flex flex-col items-end gap-3 md:pl-6 md:border-l">
                    <div className="text-right">
                      <div className="text-3xl font-bold text-slate-900">${flight.current_price.toFixed(0)}</div>
                      {priceDifference > 0 && (
                        <div className="flex items-center gap-1 text-xs text-emerald-600 mt-1">
                          <TrendingDown className="h-3 w-3" />
                          Save {percentageSave}% (${priceDifference.toFixed(0)})
                        </div>
                      )}
                      {priceDifference < 0 && (
                        <div className="flex items-center gap-1 text-xs text-orange-600 mt-1">
                          <TrendingUp className="h-3 w-3" />
                          Price increased ${Math.abs(priceDifference).toFixed(0)}
                        </div>
                      )}
                    </div>
                    <div className="flex flex-col gap-2 w-full">
                      <Link href={`/flights/${flight.id}`}>
                        <Button className="w-full">View Details</Button>
                      </Link>
                      <Badge variant="secondary" className="justify-center">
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
    </div>
  )
}
