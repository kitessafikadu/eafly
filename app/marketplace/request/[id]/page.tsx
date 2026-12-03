import { createClient } from "@/lib/supabase/server"
import { notFound } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { MapPin, Package, Calendar, DollarSign, Scale, Plane } from "lucide-react"
import { MarketplaceStatusAction } from "@/components/marketplace-status-action"
import { MarketplaceMessages } from "@/components/marketplace-messages"
import { MarketplaceReviewForm } from "@/components/marketplace-review-form"
import { SiteHeader } from "@/components/site-header"
import { SiteFooter } from "@/components/site-footer"

export default async function DeliveryRequestDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { data: request } = await supabase
    .from("delivery_requests")
    .select(
      `
      *,
      requester:profiles!delivery_requests_requester_id_fkey(*)
    `,
    )
    .eq("id", id)
    .single()

  if (!request) {
    notFound()
  }

  // Find matching available traveler offers on the same route
  const { data: matchingOffers } = await supabase
    .from("traveler_offers")
    .select("id, origin, destination, travel_date, available_capacity, traveler:profiles!traveler_offers_traveler_id_fkey(full_name)")
    .eq("status", "available")
    .ilike("origin", `%${request.origin.split("(")[0].trim()}%`)
    .ilike("destination", `%${request.destination.split("(")[0].trim()}%`)
    .limit(3)

  const isOwn = user?.id === request.requester_id
  const isAssignedTraveler = Boolean(user && request.accepted_by === user.id)
  const isParticipant = isOwn || isAssignedTraveler
  const preferredDate = request.preferred_date ? new Date(request.preferred_date) : null

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader active="marketplace" />

      <main className="flex-1 bg-slate-50 py-8">
        <div className="container mx-auto px-4 max-w-3xl space-y-6">
          <Link href="/marketplace" className="text-sm text-emerald-600 hover:text-emerald-700 inline-block">
            ← Back to marketplace
          </Link>

          <Card>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <Avatar>
                    <AvatarFallback className="bg-emerald-100 text-emerald-700">
                      {request.requester?.full_name?.[0] || "U"}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <CardTitle className="text-2xl">{request.requester?.full_name || "Anonymous"}</CardTitle>
                    <p className="text-sm text-slate-500">
                      Posted {new Date(request.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <Badge className="capitalize">{request.status.replace("_", " ")}</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center gap-2 text-base">
                <MapPin className="h-5 w-5 text-slate-400" />
                <span className="font-semibold text-slate-900">{request.origin}</span>
                <span className="text-slate-400">→</span>
                <span className="font-semibold text-slate-900">{request.destination}</span>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm font-medium text-slate-700">
                  <Package className="h-4 w-4 text-slate-400" />
                  Item Description
                </div>
                <p className="text-slate-700 bg-slate-50 p-4 rounded-lg border">{request.item_description}</p>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                {request.item_weight && (
                  <div className="p-3 bg-slate-50 rounded-lg border">
                    <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
                      <Scale className="h-3.5 w-3.5" />
                      Weight
                    </div>
                    <p className="font-semibold text-slate-900">{request.item_weight} kg</p>
                  </div>
                )}

                {preferredDate && (
                  <div className="p-3 bg-slate-50 rounded-lg border">
                    <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
                      <Calendar className="h-3.5 w-3.5" />
                      Preferred Date
                    </div>
                    <p className="font-semibold text-slate-900">{preferredDate.toLocaleDateString()}</p>
                  </div>
                )}

                <div className="p-3 bg-slate-50 rounded-lg border">
                  <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
                    <DollarSign className="h-3.5 w-3.5" />
                    Compensation
                  </div>
                  <p className="font-semibold text-emerald-700">
                    {request.delivery_type === "voluntary"
                      ? "Voluntary"
                      : request.compensation_amount
                        ? `$${request.compensation_amount.toFixed(0)}`
                        : "Negotiable"}
                  </p>
                </div>
              </div>

              {request.special_instructions && (
                <div className="space-y-1">
                  <p className="text-sm font-medium text-slate-700">Special Instructions</p>
                  <p className="text-sm text-slate-600">{request.special_instructions}</p>
                </div>
              )}

              <div className="pt-4 border-t space-y-3">
                {!user ? (
                  <Link href={`/auth/login?next=/marketplace/request/${request.id}`}>
                    <Button className="w-full">Sign in to Offer Delivery</Button>
                  </Link>
                ) : isOwn ? (
                  request.status === "open" ? (
                    <MarketplaceStatusAction
                      table="delivery_requests"
                      recordId={request.id}
                      nextStatus="cancelled"
                      label="Cancel Delivery Request"
                      variant="destructive"
                    />
                  ) : request.status === "in_transit" ? (
                    <MarketplaceStatusAction
                      table="delivery_requests"
                      recordId={request.id}
                      nextStatus="delivered"
                      label="Confirm Package Delivered"
                    />
                  ) : (
                    <p className="text-sm text-slate-600 text-center">
                      This request is currently{" "}
                      <span className="font-medium capitalize">{request.status.replace("_", " ")}</span>.
                    </p>
                  )
                ) : request.status === "open" ? (
                  <MarketplaceStatusAction
                    table="delivery_requests"
                    recordId={request.id}
                    nextStatus="accepted"
                    label="Accept & Offer to Deliver"
                    extraFields={{
                      accepted_by: user.id,
                      accepted_at: new Date().toISOString(),
                    }}
                  />
                ) : isAssignedTraveler && request.status === "accepted" ? (
                  <MarketplaceStatusAction
                    table="delivery_requests"
                    recordId={request.id}
                    nextStatus="in_transit"
                    label="Mark Package In Transit"
                  />
                ) : isAssignedTraveler && request.status === "in_transit" ? (
                  <MarketplaceStatusAction
                    table="delivery_requests"
                    recordId={request.id}
                    nextStatus="delivered"
                    label="Mark Package Delivered"
                  />
                ) : (
                  <p className="text-sm text-slate-600 text-center">
                    This request is currently{" "}
                    <span className="font-medium capitalize">{request.status.replace("_", " ")}</span>.
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Review Form when Delivered */}
          {isOwn && request.status === "delivered" && request.accepted_by && (
            <MarketplaceReviewForm deliveryRequestId={request.id} travelerId={request.accepted_by} />
          )}

          {/* In-App Coordination Messages */}
          {user && isParticipant && (
            <MarketplaceMessages
              requestId={request.id}
              currentUserId={user.id}
              participantNames={{
                ...(request.requester?.full_name ? { [request.requester_id]: request.requester.full_name } : {}),
              }}
            />
          )}

          {/* Matching Traveler Offers */}
          {matchingOffers && matchingOffers.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Plane className="h-5 w-5 text-sky-600" />
                  Matching Travelers on This Route
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {matchingOffers.map((offer: any) => (
                  <Link
                    key={offer.id}
                    href={`/marketplace/offer/${offer.id}`}
                    className="flex items-center justify-between rounded-lg border p-3 hover:bg-slate-50 transition-colors"
                  >
                    <div>
                      <p className="text-sm font-medium text-slate-900">
                        {offer.traveler?.full_name || "Traveler"} · {offer.origin} → {offer.destination}
                      </p>
                      <p className="text-xs text-slate-500">
                        Traveling {new Date(offer.travel_date).toLocaleDateString()}
                        {offer.available_capacity ? ` · ${offer.available_capacity} kg capacity` : ""}
                      </p>
                    </div>
                    <Button variant="outline" size="sm">
                      View Offer
                    </Button>
                  </Link>
                ))}
              </CardContent>
            </Card>
          )}
        </div>
      </main>

      <SiteFooter className="border-t bg-white py-8" />
    </div>
  )
}
