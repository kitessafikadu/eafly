import { createClient } from "@/lib/supabase/server"
import { getSampleFlights, getSamplePredictionsForFlight } from "@/lib/data/sample-flights"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Plane, TrendingDown, TrendingUp, Calendar } from "lucide-react"
import { Badge } from "@/components/ui/badge"

export default async function PredictionsPage() {
  let flightsWithPredictions: any[] | null = null

  try {
    const supabase = await createClient()

    // Get flights with recent predictions
    const { data } = await supabase
      .from("flights")
      .select(
        `
        id,
        flight_number,
        origin,
        destination,
        departure_time,
        current_price,
        base_price,
        airline:airlines(name, code)
      `,
      )
      .gte("departure_time", new Date().toISOString())
      .order("departure_time", { ascending: true })
      .limit(12)

    if (data && data.length > 0) {
      flightsWithPredictions = await Promise.all(
        data.map(async (flight) => {
          const { data: latestPrediction } = await supabase
            .from("price_predictions")
            .select("*")
            .eq("flight_id", flight.id)
            .order("prediction_date", { ascending: false })
            .limit(1)
            .single()

          return {
            ...flight,
            latestPrediction,
          }
        }),
      )
    }
  } catch {
    // Fall back to sample flights below
  }

  const flightsWithLatestPrediction =
    flightsWithPredictions && flightsWithPredictions.length > 0
      ? flightsWithPredictions
      : getSampleFlights().map((flight) => {
          const preds = getSamplePredictionsForFlight(flight)
          return {
            ...flight,
            latestPrediction: preds[0] ?? null,
          }
        })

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
            <Link href="/marketplace" className="text-sm font-medium text-slate-600 hover:text-slate-900">
              Marketplace
            </Link>
            <Link href="/dashboard">
              <Button variant="outline" size="sm">
                Dashboard
              </Button>
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-violet-50 to-purple-50 py-12">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl">
            <h1 className="text-4xl font-bold text-slate-900 mb-4 text-balance">AI Price Predictions</h1>
            <p className="text-lg text-slate-700 mb-6 text-pretty">
              Our AI analyzes historical data, seasonality, demand patterns, and market trends to predict future ticket
              prices. Book at the right time and save money.
            </p>
          </div>
        </div>
      </section>

      {/* Content */}
      <section className="flex-1 bg-white py-8">
        <div className="container mx-auto px-4">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-slate-900 mb-2">Upcoming Flights with Predictions</h2>
            <p className="text-slate-600">See how prices are expected to change for popular routes</p>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {flightsWithLatestPrediction.map((flight) => {
              const departureDate = new Date(flight.departure_time)
              const prediction = flight.latestPrediction
              const priceTrend = prediction
                ? prediction.predicted_price > flight.current_price
                  ? "up"
                  : "down"
                : "stable"
              const priceChange = prediction ? Math.abs(prediction.predicted_price - flight.current_price) : 0
              const percentageChange = prediction ? Math.round((priceChange / flight.current_price) * 100) : 0

              return (
                <Card key={flight.id} className="hover:shadow-md transition-shadow">
                  <CardHeader>
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <CardTitle className="text-lg">{flight.origin}</CardTitle>
                        <p className="text-sm text-slate-600">to {flight.destination}</p>
                      </div>
                      <Badge variant="secondary">
                        {(Array.isArray(flight.airline)
                          ? flight.airline[0]?.code
                          : (flight.airline as { code?: string } | null)?.code) || "N/A"}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <Calendar className="h-3 w-3" />
                      {departureDate.toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Current Price */}
                    <div>
                      <p className="text-xs text-slate-500 mb-1">Current Price</p>
                      <p className="text-2xl font-bold text-slate-900">${flight.current_price.toFixed(0)}</p>
                    </div>

                    {/* Prediction */}
                    {prediction ? (
                      <>
                        <div className="pt-3 border-t">
                          <p className="text-xs text-slate-500 mb-2">AI Prediction (Next 24-48h)</p>
                          <div className="flex items-center justify-between">
                            <p className="text-xl font-bold text-slate-900">${prediction.predicted_price.toFixed(0)}</p>
                            <div
                              className={`flex items-center gap-1 text-sm font-medium ${priceTrend === "up" ? "text-orange-600" : "text-emerald-600"}`}
                            >
                              {priceTrend === "up" ? (
                                <>
                                  <TrendingUp className="h-4 w-4" />+{percentageChange}%
                                </>
                              ) : (
                                <>
                                  <TrendingDown className="h-4 w-4" />-{percentageChange}%
                                </>
                              )}
                            </div>
                          </div>
                          <div className="mt-2 flex items-center justify-between">
                            <p className="text-xs text-slate-500">Confidence</p>
                            <p className="text-xs font-medium text-slate-700">
                              {Math.round((prediction.confidence_score || 0) * 100)}%
                            </p>
                          </div>
                        </div>

                        {/* Recommendation */}
                        <div
                          className={`p-3 rounded-lg text-sm ${priceTrend === "up" ? "bg-orange-50 text-orange-800" : "bg-emerald-50 text-emerald-800"}`}
                        >
                          <p className="font-medium mb-1">{priceTrend === "up" ? "Book Soon" : "Consider Waiting"}</p>
                          <p className="text-xs">
                            {priceTrend === "up"
                              ? "Prices expected to rise. Lock in this rate."
                              : "Prices may drop. Check back in a day or two."}
                          </p>
                        </div>
                      </>
                    ) : (
                      <div className="pt-3 border-t">
                        <p className="text-sm text-slate-500 text-center py-4">No predictions available yet</p>
                      </div>
                    )}

                    <Link href={`/flights/${flight.id}`}>
                      <Button className="w-full" size="sm">
                        View Flight Details
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="bg-slate-50 py-12 border-t">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-2xl font-bold text-slate-900 mb-6 text-center">How Our AI Predictions Work</h2>
            <div className="grid md:grid-cols-3 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Data Analysis</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-slate-600">
                    We analyze millions of historical flight prices, booking patterns, and seasonal trends to understand
                    pricing behavior.
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">AI Modeling</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-slate-600">
                    Our machine learning models consider factors like demand, competition, day of week, and booking
                    window to predict prices.
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Smart Recommendations</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-slate-600">
                    Get actionable advice on whether to book now or wait, helping you make informed decisions and save
                    money.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t bg-white py-8">
        <div className="container mx-auto px-4 text-center text-sm text-slate-600">
          <p>&copy; 2025 eafly. Making flights affordable for everyone.</p>
        </div>
      </footer>
    </div>
  )
}
