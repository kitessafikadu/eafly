"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { PaginationControls } from "@/components/pagination-controls"
import type { DeliveryRequest } from "@/lib/types/database"
import { Package, MapPin, Calendar, DollarSign, Scale } from "lucide-react"
import Link from "next/link"

interface DeliveryRequestsListProps {
  requests: DeliveryRequest[]
  currentUserId?: string
}

const PAGE_SIZE = 6

export function DeliveryRequestsList({ requests, currentUserId }: DeliveryRequestsListProps) {
  const [page, setPage] = useState(1)

  if (!requests || requests.length === 0) {
    return (
      <div className="text-center py-12">
        <Package className="h-12 w-12 text-slate-300 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-slate-900 mb-2">No delivery requests yet</h3>
        <p className="text-slate-600 mb-4">Be the first to post a delivery request</p>
        {currentUserId && (
          <Link href="/marketplace/create-request">
            <Button>Create Request</Button>
          </Link>
        )}
      </div>
    )
  }

  return (
    <div>
      <div className="grid gap-4 md:grid-cols-2">
        {requests.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE).map((request) => {
        const isOwn = currentUserId === request.requester_id
        const preferredDate = request.preferred_date ? new Date(request.preferred_date) : null

        return (
          <Card key={request.id} className="hover:shadow-md transition-shadow">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <Avatar>
                    <AvatarFallback className="bg-emerald-100 text-emerald-700">
                      {request.requester?.full_name?.[0] || "U"}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <CardTitle className="text-lg">{request.requester?.full_name || "Anonymous"}</CardTitle>
                    <p className="text-xs text-slate-500">Posted {new Date(request.created_at).toLocaleDateString()}</p>
                  </div>
                </div>
                {isOwn && <Badge variant="secondary">Your request</Badge>}
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Route */}
              <div className="flex items-center gap-2 text-sm">
                <MapPin className="h-4 w-4 text-slate-400 flex-shrink-0" />
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-medium text-slate-900">{request.origin}</span>
                  <span className="text-slate-400">→</span>
                  <span className="font-medium text-slate-900">{request.destination}</span>
                </div>
              </div>

              {/* Item Description */}
              <div className="flex items-start gap-2 text-sm">
                <Package className="h-4 w-4 text-slate-400 flex-shrink-0 mt-0.5" />
                <p className="text-slate-700">{request.item_description}</p>
              </div>

              {/* Item Weight */}
              {request.item_weight && (
                <div className="flex items-center gap-2 text-sm">
                  <Scale className="h-4 w-4 text-slate-400 flex-shrink-0" />
                  <span className="text-slate-600">{request.item_weight} kg</span>
                </div>
              )}

              {/* Preferred Date */}
              {preferredDate && (
                <div className="flex items-center gap-2 text-sm">
                  <Calendar className="h-4 w-4 text-slate-400 flex-shrink-0" />
                  <span className="text-slate-600">
                    Preferred: {preferredDate.toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                  </span>
                </div>
              )}

              {/* Compensation */}
              <div className="flex items-center justify-between pt-3 border-t">
                <div className="flex items-center gap-2">
                  <DollarSign className="h-4 w-4 text-emerald-600" />
                  <span className="text-lg font-bold text-emerald-700">
                    {request.delivery_type === "voluntary" ? (
                      "Voluntary"
                    ) : request.compensation_amount ? (
                      `$${request.compensation_amount.toFixed(0)}`
                    ) : (
                      <Badge variant="secondary">Negotiable</Badge>
                    )}
                  </span>
                </div>
                <Link href={`/marketplace/request/${request.id}`}>
                  <Button size="sm" variant={isOwn ? "outline" : "default"}>
                    {isOwn ? "View" : "Offer to Deliver"}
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
        totalItems={requests.length}
        pageSize={PAGE_SIZE}
        onPageChange={setPage}
        accent="emerald"
      />
    </div>
  )
}
