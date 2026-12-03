import { createClient } from "@/lib/supabase/server"
import { getFlightById } from "@/lib/flights/search"
import { generatePredictionsForFlight } from "@/lib/ai/price-predictor"
import type { PricePrediction } from "@/lib/types/database"
import { notFound } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Plane, Clock, TrendingDown, Users, Package } from "lucide-react"
import { PriceChart } from "@/components/price-chart"
import { PriceAlertForm } from "@/components/price-alert-form"
import { SiteHeader } from "@/components/site-header"
import { SiteFooter } from "@/components/site-footer"

export default async function FlightDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const { flight, source } = await getFlightById(id)

  if (!flight) {
    notFound()
  }

  let predictions: PricePrediction[] = []
  if (source === "database") {
    try {
      const supabase = await createClient()
      const { data: predictionRows } = await supabase
        .from("price_predictions")
        .select("*")
        .eq("flight_id", flight.id)
        .order("prediction_date", { ascending: true })
        .limit(10)
      predictions = (predictionRows as PricePrediction[]) || []
    } catch {
      predictions = []
    }
  }

  if (predictions.length === 0) {
    const generated = await generatePredictionsForFlight(
      flight.id,
      flight.current_price,
      flight.departure_time,
      flight.available_seats,
    )
    predictions = generated.map((p, idx) => ({
      id: `${flight.id}-pred-${idx + 1}`,
      created_at: new Date().toISOString(),
      ...p,
    }))
  }

  const departureDate = new Date(flight.departure_time)
  const arrivalDate = new Date(flight.arrival_time)
  const duration = Math.floor((arrivalDate.getTime() - departureDate.getTime()) / (1000 * 60 * 60))
  const minutes = Math.floor(((arrivalDate.getTime() - departureDate.getTime()) / (1000 * 60)) % 60)
  const priceDifference = flight.base_price - flight.current_price
  const percentageSave = Math.round((priceDifference / flight.base_price) * 100)

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader active="flights" />

      {/* Content */}
      <main className="flex-1 bg-slate-50 py-8">
        <div className="container mx-auto px-4 max-w-6xl">
          {/* Back Button */}
          <Link href="/flights" className="text-sm text-sky-600 hover:text-sky-700 mb-6 inline-block">
            ← Back to search results
          </Link>

          <div className="grid gap-6 lg:grid-cols-3">
            {/* Main Flight Info */}
            <div className="lg:col-span-2 space-y-6">
              <Card>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-2xl">{flight.origin}</CardTitle>
                      <p className="text-slate-600">to {flight.destination}</p>
                    </div>
                    <Badge variant="secondary" className="text-base px-3 py-1">
                      {flight.airline?.name || "Unknown Airline"}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Flight Timeline */}
                  <div className="grid grid-cols-[1fr_auto_1fr] gap-2 sm:gap-4 items-center">
                    <div className="min-w-0">
                      <div className="text-xl sm:text-3xl font-bold text-slate-900">
                        {departureDate.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}
                      </div>
                      <div className="text-xs sm:text-sm text-slate-600 mt-1 truncate">{flight.origin}</div>
                      <div className="text-[11px] sm:text-xs text-slate-500 mt-1">
                        {departureDate.toLocaleDateString("en-US", {
                          weekday: "short",
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </div>
                    </div>

                    <div className="flex flex-col items-center gap-1.5 sm:gap-2 px-2 sm:px-6">
                      <div className="text-xs sm:text-sm text-slate-500 flex items-center gap-1 whitespace-nowrap">
                        <Clock className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                        {duration}h {minutes}m
                      </div>
                      <div className="relative w-16 sm:w-32">
                        <div className="border-t-2 border-slate-300"></div>
                        <Plane className="absolute -top-2 left-1/2 -translate-x-1/2 h-4 w-4 sm:h-5 sm:w-5 text-sky-600" />
                      </div>
                      <div className="text-xs sm:text-sm font-medium text-slate-600">{flight.flight_number}</div>
                    </div>

                    <div className="text-right min-w-0">
                      <div className="text-xl sm:text-3xl font-bold text-slate-900">
                        {arrivalDate.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}
                      </div>
                      <div className="text-xs sm:text-sm text-slate-600 mt-1 truncate">{flight.destination}</div>
                      <div className="text-[11px] sm:text-xs text-slate-500 mt-1">
                        {arrivalDate.toLocaleDateString("en-US", {
                          weekday: "short",
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Additional Info */}
                  <div className="grid grid-cols-2 gap-4 pt-4 border-t">
                    <div className="flex items-center gap-3">
                      <Users className="h-5 w-5 text-slate-400" />
                      <div>
                        <div className="text-sm font-medium text-slate-900">{flight.available_seats} seats</div>
                        <div className="text-xs text-slate-500">Available</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Plane className="h-5 w-5 text-slate-400" />
                      <div>
                        <div className="text-sm font-medium text-slate-900">{flight.aircraft_type || "N/A"}</div>
                        <div className="text-xs text-slate-500">Aircraft</div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Price Prediction Chart */}
              {predictions && predictions.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <TrendingDown className="h-5 w-5 text-sky-600" />
                      AI Price Prediction
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <PriceChart predictions={predictions} currentPrice={flight.current_price} />
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Sidebar - Booking */}
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Book This Flight</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <div className="text-4xl font-bold text-slate-900">${flight.current_price.toFixed(0)}</div>
                    {priceDifference > 0 && (
                      <div className="flex items-center gap-1 text-sm text-emerald-600 mt-2">
                        <TrendingDown className="h-4 w-4" />
                        Save {percentageSave}% (${priceDifference.toFixed(0)} off)
                      </div>
                    )}
                    <div className="text-xs text-slate-500 mt-1">Base price: ${flight.base_price.toFixed(0)}</div>
                  </div>

                  <Link href={`/booking/${flight.id}`} className="block">
                    <Button className="w-full" size="lg">
                      Book Now
                    </Button>
                  </Link>

                  <div className="pt-4 border-t space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-600">Flight fare</span>
                      <span className="font-medium">${flight.current_price.toFixed(0)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-600">Taxes & fees</span>
                      <span className="font-medium">Included</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Price Alert Form */}
              <PriceAlertForm flightId={flight.id} currentPrice={flight.current_price} />

              {/* Delivery Marketplace Teaser */}
              <Card className="bg-gradient-to-br from-emerald-50 to-teal-50 border-emerald-200">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-emerald-900">
                    <Package className="h-5 w-5" />
                    Deliver & Earn
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-emerald-800 mb-4">
                    Traveling this route? Check our marketplace for delivery requests and earn extra income!
                  </p>
                  <Link href="/marketplace">
                    <Button
                      variant="outline"
                      className="w-full border-emerald-600 text-emerald-700 hover:bg-emerald-100 bg-transparent"
                    >
                      View Delivery Requests
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>

      <SiteFooter className="border-t bg-white py-8" />
    </div>
  )
}
