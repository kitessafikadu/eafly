import { createClient } from "@/lib/supabase/server"
import { notFound } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Plane, MapPin, Calendar, Star, Package } from "lucide-react"
import { MarketplaceStatusAction } from "@/components/marketplace-status-action"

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

  const isOwn = user?.id === offer.traveler_id
  const travelDate = new Date(offer.travel_date)

  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b bg-white sticky top-0 z-50">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <Link href="/" className="flex items-center gap-2">
            <Plane className="h-6 w-6 text-sky-600" />
            <span className="text-xl font-bold text-slate-900">eafly</span>
          </Link>
          <nav className="flex items-center gap-4">
            <Link href="/flights" className="text-sm font-medium text-slate-600 hover:text-slate-900">
              Flights
            </Link>
            <Link href="/marketplace" className="text-sm font-medium text-emerald-600">
              Marketplace
            </Link>
            {user ? (
              <Link href="/dashboard">
                <Button variant="outline" size="sm">
                  Dashboard
                </Button>
              </Link>
            ) : (
              <Link href="/auth/login">
                <Button variant="outline" size="sm">
                  Sign in
                </Button>
              </Link>
            )}
          </nav>
        </div>
      </header>

      <main className="flex-1 bg-slate-50 py-8">
        <div className="container mx-auto px-4 max-w-3xl">
          <Link href="/marketplace" className="text-sm text-sky-600 hover:text-sky-700 mb-6 inline-block">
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
                  <Link href="/auth/login">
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
                  />
                ) : (
                  <p className="text-sm text-slate-600 text-center">
                    This offer is currently <span className="font-medium capitalize">{offer.status}</span>.
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
