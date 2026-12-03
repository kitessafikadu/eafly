import { createClient } from "@/lib/supabase/server"
import { notFound } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Plane, MapPin, Calendar, Star, Package } from "lucide-react"
import { MarketplaceStatusAction } from "@/components/marketplace-status-action"
import { MarketplaceMessages } from "@/components/marketplace-messages"
import { SiteHeader } from "@/components/site-header"
import { SiteFooter } from "@/components/site-footer"

export default async function TravelerOfferDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { data: offer } = await supabase
    .from("traveler_offers")
    .select(
      `
      *,
      traveler:profiles!traveler_offers_traveler_id_fkey(*),
      flight:flights(*, airline:airlines(*))
    `,
    )
    .eq("id", id)
    .single()

  if (!offer) {
    notFound()
  }

  // Find matching open delivery requests on the same route
  const { data: matchingRequests } = await supabase
    .from("delivery_requests")
    .select("id, origin, destination, item_description, compensation_amount, delivery_type")
    .eq("status", "open")
    .ilike("origin", `%${offer.origin.split("(")[0].trim()}%`)
    .ilike("destination", `%${offer.destination.split("(")[0].trim()}%`)
    .limit(3)

  const isOwn = user?.id === offer.traveler_id
  const isCommittedUser = Boolean(user && offer.committed_by === user.id)
  const isParticipant = isOwn || isCommittedUser
  const travelDate = new Date(offer.travel_date)

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader active="marketplace" />

      <main className="flex-1 bg-slate-50 py-8">
        <div className="container mx-auto px-4 max-w-3xl space-y-6">
          <Link href="/marketplace" className="text-sm text-sky-600 hover:text-sky-700 inline-block">
            ← Back to marketplace
          </Link>

          <Card>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <Avatar>
                    <AvatarFallback className="bg-sky-100 text-sky-700">
                      {offer.traveler?.full_name?.[0] || "T"}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <CardTitle className="text-2xl">{offer.traveler?.full_name || "Traveler"}</CardTitle>
                    <div className="flex items-center gap-1 mt-1">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      <span className="text-xs text-slate-600">
                        {offer.traveler?.traveler_rating?.toFixed(1) || "New"}
                      </span>
                    </div>
                  </div>
                </div>
                <Badge className="capitalize">{offer.status}</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center gap-2 text-base">
                <MapPin className="h-5 w-5 text-slate-400" />
                <span className="font-semibold text-slate-900">{offer.origin}</span>
                <span className="text-slate-400">→</span>
                <span className="font-semibold text-slate-900">{offer.destination}</span>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="p-3 bg-slate-50 rounded-lg border">
                  <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
                    <Calendar className="h-3.5 w-3.5" />
                    Travel Date
                  </div>
                  <p className="font-semibold text-slate-900">{travelDate.toLocaleDateString()}</p>
                </div>

                {offer.available_capacity && (
                  <div className="p-3 bg-slate-50 rounded-lg border">
                    <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
                      <Package className="h-3.5 w-3.5" />
                      Available Capacity
                    </div>
                    <p className="font-semibold text-slate-900">{offer.available_capacity} kg</p>
                  </div>
                )}
              </div>

              {offer.flight && (
                <div className="p-3 bg-slate-50 rounded-lg border flex items-center gap-2 text-sm">
                  <Plane className="h-4 w-4 text-slate-400" />
                  <span>
                    {offer.flight.airline?.name || "Airline"} {offer.flight.flight_number}
                  </span>
                </div>
              )}

              {offer.notes && (
                <div className="space-y-1">
                  <p className="text-sm font-medium text-slate-700">Traveler Notes</p>
                  <p className="text-sm text-slate-600 bg-slate-50 p-4 rounded-lg border italic">
                    &quot;{offer.notes}&quot;
                  </p>
                </div>
              )}

              <div className="pt-4 border-t">
                {!user ? (
                  <Link href={`/auth/login?next=/marketplace/offer/${offer.id}`}>
                    <Button className="w-full">Sign in to Request Delivery</Button>
                  </Link>
                ) : isOwn ? (
                  offer.status !== "completed" ? (
                    <MarketplaceStatusAction
                      table="traveler_offers"
                      recordId={offer.id}
                      nextStatus="completed"
                      label="Mark Offer Completed"
                      variant="outline"
                    />
                  ) : (
                    <p className="text-sm text-slate-600 text-center">This offer is marked as completed.</p>
                  )
                ) : offer.status === "available" ? (
                  <MarketplaceStatusAction
                    table="traveler_offers"
                    recordId={offer.id}
                    nextStatus="committed"
                    label="Request Delivery Space"
                    extraFields={{
                      committed_by: user.id,
                      committed_at: new Date().toISOString(),
                    }}
                  />
                ) : (
                  <p className="text-sm text-slate-600 text-center">
                    This offer is currently <span className="font-medium capitalize">{offer.status}</span>.
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* In-App Coordination Messages */}
          {user && isParticipant && (
            <MarketplaceMessages
              offerId={offer.id}
              currentUserId={user.id}
              participantNames={{
                ...(offer.traveler?.full_name ? { [offer.traveler_id]: offer.traveler.full_name } : {}),
              }}
            />
          )}

          {/* Matching Open Delivery Requests */}
          {matchingRequests && matchingRequests.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Package className="h-5 w-5 text-emerald-600" />
                  Open Delivery Requests on This Route
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {matchingRequests.map((req) => (
                  <Link
                    key={req.id}
                    href={`/marketplace/request/${req.id}`}
                    className="flex items-center justify-between rounded-lg border p-3 hover:bg-slate-50 transition-colors"
                  >
                    <div className="min-w-0 pr-3">
                      <p className="text-sm font-medium text-slate-900 truncate">
                        {req.origin} → {req.destination}
                      </p>
                      <p className="text-xs text-slate-500 truncate">{req.item_description}</p>
                    </div>
                    <Badge variant="secondary">
                      {req.delivery_type === "voluntary"
                        ? "Voluntary"
                        : req.compensation_amount
                          ? `$${req.compensation_amount}`
                          : "Negotiable"}
                    </Badge>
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
