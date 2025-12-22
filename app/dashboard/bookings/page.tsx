import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Plane, Calendar, MapPin, Download } from "lucide-react"

export default async function BookingsPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  // Fetch all user bookings
  const { data: bookings } = await supabase
    .from("bookings")
    .select("*, flight:flights(*, airline:airlines(*))")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })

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
            <Link href="/dashboard">
              <Button variant="outline" size="sm">
                Dashboard
              </Button>
            </Link>
          </nav>
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 bg-slate-50 py-8">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="mb-6">
            <Link href="/dashboard" className="text-sm text-sky-600 hover:text-sky-700 mb-4 inline-block">
              ← Back to dashboard
            </Link>
            <h1 className="text-3xl font-bold text-slate-900 mb-2">My Bookings</h1>
            <p className="text-slate-600">View and manage all your flight bookings</p>
          </div>

          {bookings && bookings.length > 0 ? (
            <div className="grid gap-4">
              {bookings.map((booking) => {
                const flight = booking.flight
                const departureDate = new Date(flight.departure_time)
                const arrivalDate = new Date(flight.arrival_time)

                return (
                  <Card key={booking.id} className="hover:shadow-md transition-shadow">
                    <CardHeader>
                      <div className="flex items-start justify-between">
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
                          {/* Booking Reference */}
                          <div className="flex items-center gap-2">
                            <p className="text-sm text-slate-600">Booking Reference:</p>
                            <p className="font-mono font-semibold text-slate-900">{booking.booking_reference}</p>
                          </div>

                          {/* Departure and Arrival */}
                          <div className="grid md:grid-cols-2 gap-4">
                            <div className="flex items-start gap-3">
                              <Calendar className="h-5 w-5 text-slate-400 mt-0.5" />
                              <div>
                                <p className="text-sm text-slate-600">Departure</p>
                                <p className="font-semibold text-slate-900">
                                  {departureDate.toLocaleTimeString("en-US", {
                                    hour: "2-digit",
                                    minute: "2-digit",
                                  })}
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

                          {/* Passenger */}
                          <div>
                            <p className="text-sm text-slate-600">Passenger</p>
                            <p className="font-medium text-slate-900">{booking.passenger_name}</p>
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="flex flex-col gap-3 md:border-l md:pl-6">
                          <div className="mb-2">
                            <p className="text-sm text-slate-600">Amount Paid</p>
                            <p className="text-2xl font-bold text-slate-900">${booking.price_paid.toFixed(0)}</p>
                          </div>
                          <Link href={`/booking/confirmation/${booking.id}`}>
                            <Button variant="outline" size="sm" className="w-full bg-transparent">
                              View Details
                            </Button>
                          </Link>
                          <Button variant="outline" size="sm" className="w-full bg-transparent">
                            <Download className="h-4 w-4 mr-2" />
                            Download
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          ) : (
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
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t bg-white py-8">
        <div className="container mx-auto px-4 text-center text-sm text-slate-600">
          <p>&copy; 2025 eafly. Making flights affordable for everyone.</p>
        </div>
      </footer>
    </div>
  )
}
