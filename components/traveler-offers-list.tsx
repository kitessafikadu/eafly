"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { PaginationControls } from "@/components/pagination-controls"
import type { TravelerOffer } from "@/lib/types/database"
import { Plane, MapPin, Calendar, Star, Package } from "lucide-react"
import Link from "next/link"

interface TravelerOffersListProps {
  offers: TravelerOffer[]
  currentUserId?: string
}

const PAGE_SIZE = 6

export function TravelerOffersList({ offers, currentUserId }: TravelerOffersListProps) {
  const [page, setPage] = useState(1)

  if (!offers || offers.length === 0) {
    return (
      <div className="text-center py-12">
        <Plane className="h-12 w-12 text-slate-300 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-slate-900 mb-2">No traveler offers yet</h3>
        <p className="text-slate-600 mb-4">Be the first to offer delivery service on your route</p>
        {currentUserId && (
          <Link href="/marketplace/create-offer">
            <Button>Create Offer</Button>
          </Link>
        )}
      </div>
    )
  }

  return (
    <div>
      <div className="grid gap-4 md:grid-cols-2">
        {offers.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE).map((offer) => {
        const isOwn = currentUserId === offer.traveler_id
        const travelDate = new Date(offer.travel_date)

        return (
          <Card key={offer.id} className="hover:shadow-md transition-shadow">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <Avatar>
                    <AvatarFallback className="bg-sky-100 text-sky-700">
                      {offer.traveler?.full_name?.[0] || "T"}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <CardTitle className="text-lg">{offer.traveler?.full_name || "Traveler"}</CardTitle>
                    <div className="flex items-center gap-1 mt-1">
                      <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                      <span className="text-xs text-slate-600">
                        {offer.traveler?.traveler_rating?.toFixed(1) || "New"}
                      </span>
                    </div>
                  </div>
                </div>
                {isOwn && <Badge variant="secondary">Your offer</Badge>}
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Route */}
              <div className="flex items-center gap-2 text-sm">
                <MapPin className="h-4 w-4 text-slate-400 flex-shrink-0" />
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-medium text-slate-900">{offer.origin}</span>
                  <span className="text-slate-400">→</span>
                  <span className="font-medium text-slate-900">{offer.destination}</span>
                </div>
              </div>

              {/* Travel Date */}
              <div className="flex items-center gap-2 text-sm">
                <Calendar className="h-4 w-4 text-slate-400 flex-shrink-0" />
                <span className="text-slate-600">
                  {travelDate.toLocaleDateString("en-US", {
                    weekday: "short",
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </span>
              </div>

              {/* Flight Info */}
              {offer.flight && (
                <div className="flex items-center gap-2 text-sm">
                  <Plane className="h-4 w-4 text-slate-400 flex-shrink-0" />
                  <span className="text-slate-600">
                    {offer.flight.airline?.name || "Airline"} {offer.flight.flight_number}
                  </span>
                </div>
              )}

              {/* Capacity */}
              {offer.available_capacity && (
                <div className="flex items-center gap-2 text-sm">
                  <Package className="h-4 w-4 text-slate-400 flex-shrink-0" />
                  <span className="text-slate-600">Can carry up to {offer.available_capacity} kg</span>
                </div>
              )}

              {/* Notes */}
              {offer.notes && (
                <p className="text-sm text-slate-600 p-3 bg-slate-50 rounded-md italic">&quot;{offer.notes}&quot;</p>
              )}

              {/* Action */}
              <div className="pt-3 border-t">
                <Link href={`/marketplace/offer/${offer.id}`}>
                  <Button size="sm" className="w-full" variant={isOwn ? "outline" : "default"}>
                    {isOwn ? "View Details" : "Request Delivery"}
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        )
      })}
      </div>
      <PaginationControls
        currentPage={page}
        totalItems={offers.length}
        pageSize={PAGE_SIZE}
        onPageChange={setPage}
        accent="emerald"
      />
    </div>
  )
}
