import { createClient } from "@/lib/supabase/server"
import { notFound } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Plane, MapPin, Package, Calendar, DollarSign, Scale } from "lucide-react"
import { MarketplaceStatusAction } from "@/components/marketplace-status-action"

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

  const isOwn = user?.id === request.requester_id
  const preferredDate = request.preferred_date ? new Date(request.preferred_date) : null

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
          <Link href="/marketplace" className="text-sm text-emerald-600 hover:text-emerald-700 mb-6 inline-block">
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
                <Badge className="capitalize">{request.status}</Badge>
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

              <div className="pt-4 border-t">
                {!user ? (
                  <Link href="/auth/login">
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
                  ) : (
                    <p className="text-sm text-slate-600 text-center">
                      This request is currently <span className="font-medium capitalize">{request.status}</span>.
                    </p>
                  )
                ) : request.status === "open" ? (
                  <MarketplaceStatusAction
                    table="delivery_requests"
                    recordId={request.id}
                    nextStatus="accepted"
                    label="Accept & Offer to Deliver"
                  />
                ) : (
                  <p className="text-sm text-slate-600 text-center">
                    This request has already been <span className="font-medium capitalize">{request.status}</span>.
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
