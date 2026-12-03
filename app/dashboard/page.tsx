import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Plane, Package, MapPin, Calendar, Bell, Star, TrendingUp } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { DashboardCharts } from "@/components/dashboard-charts"

export default async function DashboardPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login?next=/dashboard")
  }

  const [
    { data: profile },
    { data: myRequests },
    { data: myOffers },
    { data: myBookings },
    { data: myAlerts },
  ] = await Promise.all([
    supabase.from("profiles").select("full_name, traveler_rating, is_traveler").eq("id", user.id).single(),
    supabase
      .from("delivery_requests")
      .select("*")
      .eq("requester_id", user.id)
      .order("created_at", { ascending: false })
      .limit(5),
    supabase
      .from("traveler_offers")
      .select("*")
      .eq("traveler_id", user.id)
      .order("created_at", { ascending: false })
      .limit(5),
    supabase
      .from("bookings")
      .select("*, flight:flights(*, airline:airlines(*))")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(6),
    supabase
      .from("price_alerts")
      .select("*, flight:flights(*, airline:airlines(*))")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(5),
  ])

  const bookingsList = myBookings ?? []
  const alertsList = myAlerts ?? []
  const requestsList = myRequests ?? []
  const offersList = myOffers ?? []

  const totalSpent = bookingsList.reduce((sum, b) => sum + Number(b.price_paid || 0), 0)
  const spendingSeries = [...bookingsList]
    .reverse()
    .map((b) => {
      const base = Number(b.flight?.base_price || b.price_paid || 0)
      const paid = Number(b.price_paid || 0)
      return {
        label: b.booking_reference,
        paid,
        saved: Math.max(0, Math.round(base - paid)),
      }
    })

  return (
    <main className="py-8">
      <div className="container mx-auto px-4 max-w-6xl space-y-8">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">
              Welcome back{profile?.full_name ? `, ${profile.full_name.split(" ")[0]}` : ""}
            </h1>
            <p className="text-slate-600 mt-1">
              Track your bookings, price alerts, savings, and marketplace deliveries.
            </p>
          </div>
          <div className="flex gap-2">
            <Link href="/flights">
              <Button size="sm" className="gap-2">
                <Plane className="h-4 w-4" />
                Search Flights
              </Button>
            </Link>
            <Link href="/dashboard/profile">
              <Button size="sm" variant="outline" className="bg-white">
                Edit Profile
              </Button>
            </Link>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardContent className="p-5 flex items-center justify-between">
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Bookings</p>
                <p className="text-2xl font-bold text-slate-900 mt-1">{bookingsList.length}</p>
                <p className="text-xs text-slate-500 mt-1">${totalSpent.toFixed(0)} total spent</p>
              </div>
              <div className="rounded-lg bg-sky-100 p-3">
                <Plane className="h-5 w-5 text-sky-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5 flex items-center justify-between">
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Price Alerts</p>
                <p className="text-2xl font-bold text-slate-900 mt-1">{alertsList.length}</p>
                <p className="text-xs text-slate-500 mt-1">Active fare watchers</p>
              </div>
              <div className="rounded-lg bg-amber-100 p-3">
                <Bell className="h-5 w-5 text-amber-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5 flex items-center justify-between">
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Marketplace</p>
                <p className="text-2xl font-bold text-slate-900 mt-1">{requestsList.length + offersList.length}</p>
                <p className="text-xs text-slate-500 mt-1">
                  {requestsList.length} requests · {offersList.length} offers
                </p>
              </div>
              <div className="rounded-lg bg-emerald-100 p-3">
                <TrendingUp className="h-5 w-5 text-emerald-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5 flex items-center justify-between">
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Traveler Rating</p>
                <p className="text-2xl font-bold text-slate-900 mt-1">
                  {Number(profile?.traveler_rating ?? 0).toFixed(1)} / 5
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  {profile?.is_traveler ? "Traveler mode active" : "Standard member"}
                </p>
              </div>
              <div className="rounded-lg bg-violet-100 p-3">
                <Star className="h-5 w-5 text-violet-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Interactive Recharts Analytics */}
        <DashboardCharts
          bookingsCount={bookingsList.length}
          alertsCount={alertsList.length}
          requestsCount={requestsList.length}
          offersCount={offersList.length}
          spendingSeries={spendingSeries}
        />

        {/* Recent Activity Grid */}
        <div className="grid gap-6 lg:grid-cols-2">
          {/* My Bookings */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Plane className="h-5 w-5 text-sky-600" />
                Recent Bookings
              </CardTitle>
            </CardHeader>
            <CardContent>
              {bookingsList.length > 0 ? (
                <div className="space-y-3">
                  {bookingsList.slice(0, 4).map((booking) => {
                    const f = booking.flight || booking.flight_snapshot
                    return (
                      <div key={booking.id} className="p-3 border rounded-lg">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <p className="font-medium text-slate-900">{booking.booking_reference}</p>
                            <p className="text-sm text-slate-600">
                              {f?.origin} → {f?.destination}
                            </p>
                          </div>
                          <Badge>{booking.status}</Badge>
                        </div>
                        <p className="text-xs text-slate-500">
                          Booked on {new Date(booking.created_at).toLocaleDateString()}
                        </p>
                      </div>
                    )
                  })}
                  <Link href="/dashboard/bookings">
                    <Button variant="outline" size="sm" className="w-full mt-2 bg-transparent">
                      View All Bookings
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

          {/* My Price Alerts */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="h-5 w-5 text-amber-600" />
                Price Alerts
              </CardTitle>
            </CardHeader>
            <CardContent>
              {alertsList.length > 0 ? (
                <div className="space-y-3">
                  {alertsList.slice(0, 4).map((alert) => (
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
                  <Link href="/dashboard/alerts">
                    <Button variant="outline" size="sm" className="w-full mt-2 bg-transparent">
                      Manage Alerts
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

          {/* My Delivery Requests */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="h-5 w-5 text-emerald-600" />
                Delivery Requests
              </CardTitle>
            </CardHeader>
            <CardContent>
              {requestsList.length > 0 ? (
                <div className="space-y-3">
                  {requestsList.map((request) => (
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
                Traveler Offers
              </CardTitle>
            </CardHeader>
            <CardContent>
              {offersList.length > 0 ? (
                <div className="space-y-3">
                  {offersList.map((offer) => (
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
        </div>
      </div>
    </main>
  )
}
