import { createClient } from "@/lib/supabase/server"
import { notFound, redirect } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Plane, CheckCircle2, Mail, Download, Calendar, MapPin, Clock } from "lucide-react"

export default async function BookingConfirmationPage({ params }: { params: Promise<{ bookingId: string }> }) {
  const { bookingId } = await params
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  const { data: booking } = await supabase
    .from("bookings")
    .select(
      `
      *,
      flight:flights(*, airline:airlines(*))
    `,
    )
    .eq("id", bookingId)
    .eq("user_id", user.id)
    .single()

  if (!booking) {
    notFound()
  }

  const flight = booking.flight
  const departureDate = new Date(flight.departure_time)
  const arrivalDate = new Date(flight.arrival_time)
  const duration = Math.floor((arrivalDate.getTime() - departureDate.getTime()) / (1000 * 60 * 60))
  const minutes = Math.floor(((arrivalDate.getTime() - departureDate.getTime()) / (1000 * 60)) % 60)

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
        <div className="container mx-auto px-4 max-w-4xl">
          {/* Success Message */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-emerald-100 mb-4">
              <CheckCircle2 className="h-8 w-8 text-emerald-600" />
            </div>
            <h1 className="text-3xl font-bold text-slate-900 mb-2">Booking Confirmed!</h1>
            <p className="text-slate-600">
              Your booking reference is <span className="font-mono font-semibold">{booking.booking_reference}</span>
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            {/* Flight Details */}
            <div className="lg:col-span-2 space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Flight Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Airline */}
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-slate-600">Airline</p>
                      <p className="font-semibold text-slate-900">{flight.airline?.name || "Unknown"}</p>
                    </div>
                    <Badge variant="secondary">{flight.flight_number}</Badge>
                  </div>

                  {/* Route */}
                  <div className="grid grid-cols-[1fr_auto_1fr] gap-4 items-center pt-4 border-t">
                    <div>
                      <p className="text-2xl font-bold text-slate-900">
                        {departureDate.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}
                      </p>
                      <p className="text-sm text-slate-600 mt-1">{flight.origin}</p>
                      <p className="text-xs text-slate-500 mt-1">
                        {departureDate.toLocaleDateString("en-US", {
                          weekday: "short",
                          month: "short",
                          day: "numeric",
                        })}
                      </p>
                    </div>

                    <div className="flex flex-col items-center gap-2 px-4">
                      <div className="text-xs text-slate-500 flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {duration}h {minutes}m
                      </div>
                      <div className="relative w-20">
                        <div className="border-t-2 border-slate-300"></div>
                        <Plane className="absolute -top-2 left-1/2 -translate-x-1/2 h-4 w-4 text-sky-600" />
                      </div>
                    </div>

                    <div className="text-right">
                      <p className="text-2xl font-bold text-slate-900">
                        {arrivalDate.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}
                      </p>
                      <p className="text-sm text-slate-600 mt-1">{flight.destination}</p>
                      <p className="text-xs text-slate-500 mt-1">
                        {arrivalDate.toLocaleDateString("en-US", {
                          weekday: "short",
                          month: "short",
                          day: "numeric",
                        })}
                      </p>
                    </div>
                  </div>

                  {/* Passenger Info */}
                  <div className="pt-4 border-t">
                    <p className="text-sm font-medium text-slate-600 mb-3">Passenger Information</p>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-slate-600">Name</span>
                        <span className="font-medium text-slate-900">{booking.passenger_name}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-slate-600">Email</span>
                        <span className="font-medium text-slate-900">{booking.passenger_email}</span>
                      </div>
                      {booking.passenger_phone && (
                        <div className="flex justify-between text-sm">
                          <span className="text-slate-600">Phone</span>
                          <span className="font-medium text-slate-900">{booking.passenger_phone}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Next Steps */}
              <Card>
                <CardHeader>
                  <CardTitle>Next Steps</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex gap-3">
                      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-sky-100 flex items-center justify-center">
                        <Mail className="h-4 w-4 text-sky-600" />
                      </div>
                      <div>
                        <p className="font-medium text-slate-900 mb-1">Check your email</p>
                        <p className="text-sm text-slate-600">
                          A confirmation email has been sent to {booking.passenger_email}
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-3">
                      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-violet-100 flex items-center justify-center">
                        <Calendar className="h-4 w-4 text-violet-600" />
                      </div>
                      <div>
                        <p className="font-medium text-slate-900 mb-1">Add to calendar</p>
                        <p className="text-sm text-slate-600">
                          Don&apos;t forget to arrive at the airport at least 2 hours early
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-3">
                      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center">
                        <MapPin className="h-4 w-4 text-emerald-600" />
                      </div>
                      <div>
                        <p className="font-medium text-slate-900 mb-1">Check-in online</p>
                        <p className="text-sm text-slate-600">
                          Online check-in usually opens 24 hours before departure
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Sidebar - Actions */}
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Booking Reference</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="p-4 bg-slate-50 rounded-lg text-center">
                    <p className="text-3xl font-bold font-mono text-slate-900">{booking.booking_reference}</p>
                  </div>

                  <div className="space-y-2">
                    <Button className="w-full bg-transparent" variant="outline">
                      <Download className="h-4 w-4 mr-2" />
                      Download Ticket
                    </Button>
                    <Button className="w-full bg-transparent" variant="outline">
                      <Mail className="h-4 w-4 mr-2" />
                      Email Ticket
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Payment Summary</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-600">Amount paid</span>
                      <span className="font-semibold text-slate-900">${booking.price_paid.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-600">Payment status</span>
                      <Badge variant="default" className="bg-emerald-600">
                        {booking.payment_status}
                      </Badge>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-600">Booking status</span>
                      <Badge variant="secondary">{booking.status}</Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Link href="/dashboard">
                <Button className="w-full bg-transparent" variant="outline">
                  View All Bookings
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t bg-white py-8 mt-8">
        <div className="container mx-auto px-4 text-center text-sm text-slate-600">
          <p>&copy; 2025 eafly. Making flights affordable for everyone.</p>
        </div>
      </footer>
    </div>
  )
}
