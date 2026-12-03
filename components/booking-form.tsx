"use client"

import type React from "react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import type { Flight } from "@/lib/types/database"
import { Plane, Clock, ShieldCheck, CheckCircle2 } from "lucide-react"
import { useState } from "react"
import { useRouter } from "next/navigation"

interface BookingFormProps {
  flight: Flight
  defaultEmail?: string
}

export function BookingForm({ flight, defaultEmail = "" }: BookingFormProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [demoRef, setDemoRef] = useState<string | null>(null)
  const router = useRouter()

  const [formData, setFormData] = useState({
    passengerName: "",
    passengerEmail: defaultEmail,
    passengerPhone: "",
  })

  const departureDate = new Date(flight.departure_time)
  const arrivalDate = new Date(flight.arrival_time)
  const durationMs = Math.max(0, arrivalDate.getTime() - departureDate.getTime())
  const duration = Math.floor(durationMs / (1000 * 60 * 60))
  const minutes = Math.floor((durationMs / (1000 * 60)) % 60)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)

    try {
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          flightId: flight.id,
          passengerName: formData.passengerName,
          passengerEmail: formData.passengerEmail,
          passengerPhone: formData.passengerPhone || null,
        }),
      })

      const data = await response.json()
      if (!response.ok) {
        throw new Error(data.error || "Failed to complete booking")
      }

      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl
        return
      }

      if (data.demo) {
        setDemoRef(data.bookingReference)
        return
      }

      router.push(`/booking/confirmation/${data.bookingId}`)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "An error occurred")
    } finally {
      setIsLoading(false)
    }
  }

  if (demoRef) {
    return (
      <Card>
        <CardContent className="p-8 text-center space-y-4">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-emerald-100">
            <CheckCircle2 className="h-7 w-7 text-emerald-600" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900">Sample Booking Confirmed!</h2>
          <p className="text-slate-600">
            Reference: <span className="font-mono font-semibold text-slate-900">{demoRef}</span>
          </p>
          <p className="text-sm text-slate-500 max-w-md mx-auto">
            This flight is from the sample catalog. Seed flights in Supabase or connect a live provider to persist
            bookings to your dashboard history.
          </p>
          <div className="pt-2 flex justify-center gap-3">
            <Button variant="outline" onClick={() => router.push("/flights")}>
              Browse More Flights
            </Button>
            <Button onClick={() => router.push("/dashboard")}>Go to Dashboard</Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {/* Main Form */}
      <div className="lg:col-span-2 space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Passenger Information</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="passengerName">Full Name (as on ID)</Label>
                  <Input
                    id="passengerName"
                    required
                    placeholder="John Doe"
                    value={formData.passengerName}
                    onChange={(e) => setFormData({ ...formData, passengerName: e.target.value })}
                  />
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="passengerEmail">Email</Label>
                    <Input
                      id="passengerEmail"
                      type="email"
                      required
                      placeholder="john@example.com"
                      value={formData.passengerEmail}
                      onChange={(e) => setFormData({ ...formData, passengerEmail: e.target.value })}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="passengerPhone">Phone (Optional)</Label>
                    <Input
                      id="passengerPhone"
                      type="tel"
                      placeholder="+1 (555) 123-4567"
                      value={formData.passengerPhone}
                      onChange={(e) => setFormData({ ...formData, passengerPhone: e.target.value })}
                    />
                  </div>
                </div>
              </div>

              <Separator />

              <div className="flex items-start gap-3 text-sm text-slate-600 bg-slate-50 p-4 rounded-lg border border-slate-200">
                <ShieldCheck className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-slate-900">Server-Verified Checkout</p>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Bookings are validated server-side without storing raw card details. Connect Stripe or Duffel
                    Payments for live card processing.
                  </p>
                </div>
              </div>

              {error && <p className="text-sm text-red-600 bg-red-50 p-3 rounded-md">{error}</p>}

              <Button type="submit" size="lg" className="w-full" disabled={isLoading}>
                {isLoading ? "Confirming..." : `Confirm Booking · $${flight.current_price.toFixed(2)}`}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>

      {/* Sidebar - Flight Summary */}
      <div>
        <Card>
          <CardHeader>
            <CardTitle>Flight Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm text-slate-600 mb-1">Airline</p>
              <p className="font-medium text-slate-900">{flight.airline?.name || "Unknown"}</p>
              <p className="text-sm text-slate-600">{flight.flight_number}</p>
            </div>

            <Separator />

            <div>
              <div className="flex items-center gap-2 mb-3">
                <Plane className="h-4 w-4 text-slate-400" />
                <p className="text-sm font-medium text-slate-600">Route</p>
              </div>
              <div className="space-y-2">
                <div>
                  <p className="text-lg font-bold text-slate-900">
                    {departureDate.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}
                  </p>
                  <p className="text-sm text-slate-600">{flight.origin}</p>
                  <p className="text-xs text-slate-500">
                    {departureDate.toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                  </p>
                </div>

                <div className="flex items-center gap-2 text-sm text-slate-500">
                  <Clock className="h-3 w-3" />
                  {duration}h {minutes}m
                </div>

                <div>
                  <p className="text-lg font-bold text-slate-900">
                    {arrivalDate.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}
                  </p>
                  <p className="text-sm text-slate-600">{flight.destination}</p>
                  <p className="text-xs text-slate-500">
                    {arrivalDate.toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                  </p>
                </div>
              </div>
            </div>

            <Separator />

            <div>
              <p className="text-sm font-medium text-slate-600 mb-3">Price Breakdown</p>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-600">Base fare</span>
                  <span className="text-slate-900">${flight.current_price.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-600">Taxes & fees</span>
                  <span className="text-slate-900">Included</span>
                </div>
                <Separator />
                <div className="flex justify-between">
                  <span className="font-semibold text-slate-900">Total</span>
                  <span className="text-xl font-bold text-slate-900">${flight.current_price.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
