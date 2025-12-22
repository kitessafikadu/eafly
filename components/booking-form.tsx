"use client"

import type React from "react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import type { Flight } from "@/lib/types/database"
import { Plane, Clock, CreditCard, Lock } from "lucide-react"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"

interface BookingFormProps {
  flight: Flight
  userId: string
}

export function BookingForm({ flight, userId }: BookingFormProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  const [formData, setFormData] = useState({
    passengerName: "",
    passengerEmail: "",
    passengerPhone: "",
    cardNumber: "",
    cardExpiry: "",
    cardCvv: "",
    billingZip: "",
  })

  const departureDate = new Date(flight.departure_time)
  const arrivalDate = new Date(flight.arrival_time)
  const duration = Math.floor((arrivalDate.getTime() - departureDate.getTime()) / (1000 * 60 * 60))
  const minutes = Math.floor(((arrivalDate.getTime() - departureDate.getTime()) / (1000 * 60)) % 60)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)

    try {
      const supabase = createClient()

      // Generate booking reference
      const bookingReference = `EA${Date.now().toString(36).toUpperCase()}`

      // Create booking
      const { data: booking, error: bookingError } = await supabase
        .from("bookings")
        .insert({
          user_id: userId,
          flight_id: flight.id,
          booking_reference: bookingReference,
          passenger_name: formData.passengerName,
          passenger_email: formData.passengerEmail,
          passenger_phone: formData.passengerPhone || null,
          price_paid: flight.current_price,
          status: "confirmed",
          payment_status: "paid",
        })
        .select()
        .single()

      if (bookingError) throw bookingError

      // Update available seats
      const { error: updateError } = await supabase
        .from("flights")
        .update({ available_seats: flight.available_seats - 1 })
        .eq("id", flight.id)

      if (updateError) {
        console.error("Failed to update seats:", updateError)
      }

      // Redirect to confirmation
      router.push(`/booking/confirmation/${booking.id}`)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "An error occurred")
    } finally {
      setIsLoading(false)
    }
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

              <div className="space-y-4">
                <div className="flex items-center gap-2 mb-4">
                  <CreditCard className="h-5 w-5 text-slate-600" />
                  <h3 className="text-lg font-semibold text-slate-900">Payment Information</h3>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="cardNumber">Card Number</Label>
                  <Input
                    id="cardNumber"
                    required
                    placeholder="1234 5678 9012 3456"
                    maxLength={19}
                    value={formData.cardNumber}
                    onChange={(e) => setFormData({ ...formData, cardNumber: e.target.value })}
                  />
                </div>

                <div className="grid gap-4 md:grid-cols-3">
                  <div className="space-y-2">
                    <Label htmlFor="cardExpiry">Expiry</Label>
                    <Input
                      id="cardExpiry"
                      required
                      placeholder="MM/YY"
                      maxLength={5}
                      value={formData.cardExpiry}
                      onChange={(e) => setFormData({ ...formData, cardExpiry: e.target.value })}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="cardCvv">CVV</Label>
                    <Input
                      id="cardCvv"
                      required
                      placeholder="123"
                      maxLength={4}
                      type="password"
                      value={formData.cardCvv}
                      onChange={(e) => setFormData({ ...formData, cardCvv: e.target.value })}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="billingZip">Billing ZIP</Label>
                    <Input
                      id="billingZip"
                      required
                      placeholder="12345"
                      value={formData.billingZip}
                      onChange={(e) => setFormData({ ...formData, billingZip: e.target.value })}
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2 text-sm text-slate-600 bg-slate-50 p-3 rounded-md">
                  <Lock className="h-4 w-4" />
                  <span>Your payment information is secure and encrypted</span>
                </div>
              </div>

              {error && <p className="text-sm text-red-600 bg-red-50 p-3 rounded-md">{error}</p>}

              <Button type="submit" size="lg" className="w-full" disabled={isLoading}>
                {isLoading ? "Processing..." : `Pay $${flight.current_price.toFixed(2)}`}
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
            {/* Airline */}
            <div>
              <p className="text-sm text-slate-600 mb-1">Airline</p>
              <p className="font-medium text-slate-900">{flight.airline?.name || "Unknown"}</p>
              <p className="text-sm text-slate-600">{flight.flight_number}</p>
            </div>

            <Separator />

            {/* Route */}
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

            {/* Price Breakdown */}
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
