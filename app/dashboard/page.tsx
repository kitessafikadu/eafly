import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Plane, Package, MapPin, Calendar, Bell } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { SiteFooter } from "@/components/site-footer"

export default async function DashboardPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  // Fetch user's delivery requests
  const { data: myRequests } = await supabase
    .from("delivery_requests")
    .select("*")
    .eq("requester_id", user.id)
    .order("created_at", { ascending: false })
    .limit(5)

  // Fetch user's traveler offers
  const { data: myOffers } = await supabase
    .from("traveler_offers")
    .select("*")
    .eq("traveler_id", user.id)
    .order("created_at", { ascending: false })
    .limit(5)

  // Fetch user's bookings
  const { data: myBookings } = await supabase
    .from("bookings")
    .select("*, flight:flights(*, airline:airlines(*))")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(5)

  // Fetch user's price alerts
  const { data: myAlerts } = await supabase
    .from("price_alerts")
    .select("*, flight:flights(*, airline:airlines(*))")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(5)

  const handleSignOut = async () => {
    "use server"
    const supabase = await createClient()
    await supabase.auth.signOut()
    redirect("/")
  }

  return (
    <div className="flex min-h-screen flex-col">
      {/* Header */}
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
            <Link href="/predictions" className="text-sm font-medium text-slate-600 hover:text-slate-900">
              Predictions
            </Link>
            <Link href="/marketplace" className="text-sm font-medium text-slate-600 hover:text-slate-900">
              Marketplace
            </Link>
            <form action={handleSignOut}>
              <Button variant="outline" size="sm" type="submit">
                Sign out
              </Button>
            </form>
          </nav>
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 bg-slate-50 py-8">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-slate-900 mb-2">My Dashboard</h1>
            <p className="text-slate-600">Manage your flights, bookings, and delivery activities</p>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            {/* My Bookings */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Plane className="h-5 w-5 text-sky-600" />
                  My Bookings
                </CardTitle>
              </CardHeader>
              <CardContent>
                {myBookings && myBookings.length > 0 ? (
                  <div className="space-y-3">
                    {myBookings.map((booking) => (
                      <div key={booking.id} className="p-3 border rounded-lg">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <p className="font-medium text-slate-900">{booking.booking_reference}</p>
                            <p className="text-sm text-slate-600">
                              {booking.flight?.origin} → {booking.flight?.destination}
                            </p>
                          </div>
                          <Badge>{booking.status}</Badge>
                        </div>
                        <p className="text-xs text-slate-500">
                          Booked on {new Date(booking.created_at).toLocaleDateString()}
                        </p>
                      </div>
                    ))}
                    <Link href="/dashboard/bookings">
                      <Button variant="outline" size="sm" className="w-full mt-2 bg-transparent">
                        View All
                      </Button>
                    </Link>
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <p className="text-sm text-slate-600 mb-3">No bookings yet</p>
                    <Link href="/flights">
                      <Button size="sm">Search Flights</Button>
                    </Link>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* My Delivery Requests */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Package className="h-5 w-5 text-emerald-600" />
                  My Delivery Requests
                </CardTitle>
              </CardHeader>
              <CardContent>
                {myRequests && myRequests.length > 0 ? (
                  <div className="space-y-3">
                    {myRequests.map((request) => (
                      <div key={request.id} className="p-3 border rounded-lg">
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex items-center gap-2 text-sm">
                            <MapPin className="h-4 w-4 text-slate-400" />
                            <span className="font-medium">{request.origin}</span>
                            <span className="text-slate-400">→</span>
                            <span className="font-medium">{request.destination}</span>
                          </div>
                          <Badge variant="secondary">{request.status}</Badge>
                        </div>
                        <p className="text-xs text-slate-600 line-clamp-1">{request.item_description}</p>
                      </div>
                    ))}
                    <Link href="/marketplace/create-request">
                      <Button variant="outline" size="sm" className="w-full mt-2 bg-transparent">
                        Create New Request
                      </Button>
                    </Link>
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <p className="text-sm text-slate-600 mb-3">No delivery requests yet</p>
                    <Link href="/marketplace/create-request">
                      <Button size="sm">Create Request</Button>
                    </Link>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* My Traveler Offers */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-violet-600" />
                  My Traveler Offers
                </CardTitle>
              </CardHeader>
              <CardContent>
                {myOffers && myOffers.length > 0 ? (
                  <div className="space-y-3">
                    {myOffers.map((offer) => (
                      <div key={offer.id} className="p-3 border rounded-lg">
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex items-center gap-2 text-sm">
                            <MapPin className="h-4 w-4 text-slate-400" />
                            <span className="font-medium">{offer.origin}</span>
                            <span className="text-slate-400">→</span>
                            <span className="font-medium">{offer.destination}</span>
                          </div>
                          <Badge variant="secondary">{offer.status}</Badge>
                        </div>
                        <p className="text-xs text-slate-600">{new Date(offer.travel_date).toLocaleDateString()}</p>
                      </div>
                    ))}
                    <Link href="/marketplace/create-offer">
                      <Button variant="outline" size="sm" className="w-full mt-2 bg-transparent">
                        Create New Offer
                      </Button>
                    </Link>
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <p className="text-sm text-slate-600 mb-3">No traveler offers yet</p>
                    <Link href="/marketplace/create-offer">
                      <Button size="sm">Create Offer</Button>
                    </Link>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* My Price Alerts */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Bell className="h-5 w-5 text-amber-600" />
                  My Price Alerts
                </CardTitle>
              </CardHeader>
              <CardContent>
                {myAlerts && myAlerts.length > 0 ? (
                  <div className="space-y-3">
                    {myAlerts.map((alert) => (
                      <div key={alert.id} className="p-3 border rounded-lg">
                        <div className="flex items-start justify-between mb-1">
                          <p className="text-sm font-medium text-slate-900">
                            {alert.flight?.origin || "Flight"} → {alert.flight?.destination || ""}
                          </p>
                          <Badge variant={alert.is_active ? "default" : "secondary"}>
                            Target: ${Number(alert.target_price).toFixed(0)}
                          </Badge>
                        </div>
                        <p className="text-xs text-slate-500">Alerting {alert.email}</p>
                      </div>
                    ))}
                    <Link href="/flights">
                      <Button variant="outline" size="sm" className="w-full mt-2 bg-transparent">
                        Browse Flights
                      </Button>
                    </Link>
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <p className="text-sm text-slate-600 mb-3">No active price alerts</p>
                    <Link href="/flights">
                      <Button size="sm">Set Price Alert</Button>
                    </Link>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      <SiteFooter className="border-t bg-white py-8" />
    </div>
  )
}
