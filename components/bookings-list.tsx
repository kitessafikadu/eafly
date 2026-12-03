"use client"

import { useState } from "react"
import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { PaginationControls } from "@/components/pagination-controls"
import type { Booking } from "@/lib/types/database"
import { Calendar, Download, MapPin, Plane } from "lucide-react"

const PAGE_SIZE = 6

export function BookingsList({ bookings }: { bookings: Booking[] }) {
  const [page, setPage] = useState(1)

  if (!bookings || bookings.length === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <Plane className="h-12 w-12 text-slate-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-slate-900 mb-2">No bookings yet</h3>
          <p className="text-slate-600 mb-6">Start exploring flights and book your next adventure</p>
          <Link href="/flights">
            <Button>Search Flights</Button>
          </Link>
        </CardContent>
      </Card>
    )
  }

  return (
    <div>
      <div className="grid gap-4">
        {bookings.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE).map((booking) => {
          const flight = booking.flight || booking.flight_snapshot
          if (!flight) return null
          const departureDate = new Date(flight.departure_time)
          const arrivalDate = new Date(flight.arrival_time)

          return (
            <Card key={booking.id} className="hover:shadow-md transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <CardTitle className="text-xl">
                      {flight.origin} → {flight.destination}
                    </CardTitle>
                    <p className="text-sm text-slate-600 mt-1">
                      {flight.airline?.name} {flight.flight_number}
                    </p>
                  </div>
                  <Badge variant={booking.status === "confirmed" ? "default" : "secondary"}>
                    {booking.status}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid gap-6 md:grid-cols-[1fr_auto]">
                  <div className="space-y-4">
                    <div className="flex items-center gap-2">
                      <p className="text-sm text-slate-600">Booking Reference:</p>
                      <p className="font-mono font-semibold text-slate-900">{booking.booking_reference}</p>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-4">
                      <div className="flex items-start gap-3">
                        <Calendar className="h-5 w-5 text-slate-400 mt-0.5" />
                        <div>
                          <p className="text-sm text-slate-600">Departure</p>
                          <p className="font-semibold text-slate-900">
                            {departureDate.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}
                          </p>
                          <p className="text-sm text-slate-600">
                            {departureDate.toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            })}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-start gap-3">
                        <MapPin className="h-5 w-5 text-slate-400 mt-0.5" />
                        <div>
                          <p className="text-sm text-slate-600">Arrival</p>
                          <p className="font-semibold text-slate-900">
                            {arrivalDate.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}
                          </p>
                          <p className="text-sm text-slate-600">
                            {arrivalDate.toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            })}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div>
                      <p className="text-sm text-slate-600">Passenger</p>
                      <p className="font-medium text-slate-900">{booking.passenger_name}</p>
                    </div>
                  </div>

                  <div className="flex flex-col gap-3 pt-4 border-t md:pt-0 md:border-t-0 md:border-l md:pl-6">
                    <div className="mb-1">
                      <p className="text-sm text-slate-600">Amount Paid</p>
                      <p className="text-2xl font-bold text-slate-900">${booking.price_paid.toFixed(0)}</p>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-1 gap-2">
                      <Link href={`/booking/confirmation/${booking.id}`}>
                        <Button variant="outline" size="sm" className="w-full bg-transparent">
                          View Details
                        </Button>
                      </Link>
                      <a href={`/api/bookings/${encodeURIComponent(booking.id)}/ticket`}>
                        <Button variant="outline" size="sm" className="w-full bg-transparent">
                          <Download className="h-4 w-4 mr-2" />
                          Download
                        </Button>
                      </a>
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
        totalItems={bookings.length}
        pageSize={PAGE_SIZE}
        onPageChange={setPage}
      />
    </div>
  )
}
