"use client"

import type React from "react"

import { useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { PriceChart } from "@/components/price-chart"
import { POPULAR_AIRPORTS } from "@/lib/data/airports"
import type { PricePrediction } from "@/lib/types/database"
import { ArrowLeftRight, Calendar, Search, Sparkles } from "lucide-react"

interface PredictionResponse {
  origin: string
  destination: string
  targetDate: string
  baselinePrice: number
  source: string
  matchedFlightCount: number
  daysUntilTarget: number
  targetPrediction: {
    predictedPrice: number
    confidence: number
    factors: {
      seasonality: number
      dayOfWeek: number
      daysUntilDeparture: number
      historicalTrend: string
      demandLevel: string
      lowEstimate: number
      highEstimate: number
      recommendation: string
    }
  }
  series: PricePrediction[]
}

function defaultTargetDate(): string {
  const d = new Date()
  d.setDate(d.getDate() + 14)
  return d.toISOString().slice(0, 10)
}

export function DatePricePredictor() {
  const [origin, setOrigin] = useState("New York (JFK)")
  const [destination, setDestination] = useState("Los Angeles (LAX)")
  const [targetDate, setTargetDate] = useState(defaultTargetDate)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<PredictionResponse | null>(null)

  const handlePredict = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)

    try {
      const response = await fetch("/api/predict-prices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          origin: origin.trim(),
          destination: destination.trim(),
          targetDate,
        }),
      })
      const data = await response.json()
      if (!response.ok) {
        throw new Error(data.error || "Failed to generate prediction")
      }
      setResult(data)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to generate prediction")
    } finally {
      setIsLoading(false)
    }
  }

  const handleSwap = () => {
    setOrigin(destination)
    setDestination(origin)
  }

  return (
    <div className="space-y-6">
      <Card className="border-violet-200 shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-xl">
            <Sparkles className="h-5 w-5 text-violet-600" />
            Predict Price for a Specific Date
          </CardTitle>
        </CardHeader>
        <CardContent>
          <datalist id="predictor-airports">
            {POPULAR_AIRPORTS.map((airport) => (
              <option key={airport.code} value={airport.label}>
                {airport.name} ({airport.country})
              </option>
            ))}
          </datalist>

          <form onSubmit={handlePredict} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[1fr_auto_1fr_1fr_auto] items-end">
            <div className="grid gap-2">
              <Label htmlFor="pred-origin">From</Label>
              <Input
                id="pred-origin"
                list="predictor-airports"
                required
                placeholder="New York (JFK)"
                value={origin}
                onChange={(e) => setOrigin(e.target.value)}
              />
            </div>

            <div className="flex justify-center sm:col-span-2 lg:col-span-1 lg:pb-0.5">
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={handleSwap}
                title="Swap origin and destination"
                aria-label="Swap origin and destination"
              >
                <ArrowLeftRight className="h-4 w-4" />
              </Button>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="pred-destination">To</Label>
              <Input
                id="pred-destination"
                list="predictor-airports"
                required
                placeholder="Los Angeles (LAX)"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="pred-date">Target Departure Date</Label>
              <Input
                id="pred-date"
                type="date"
                required
                min={new Date().toISOString().slice(0, 10)}
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
              />
            </div>

            <Button type="submit" disabled={isLoading} className="gap-2 bg-violet-600 hover:bg-violet-700">
              <Calendar className="h-4 w-4" />
              {isLoading ? "Predicting..." : "Predict Date"}
            </Button>
          </form>

          {error && <p className="mt-4 text-sm text-red-600 bg-red-50 p-3 rounded-md">{error}</p>}
        </CardContent>
      </Card>

      {result && (
        <Card className="border-slate-200">
          <CardHeader>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <CardTitle className="text-xl">
                  {result.origin} → {result.destination}
                </CardTitle>
                <p className="text-sm text-slate-600 mt-1">
                  Target departure:{" "}
                  <span className="font-medium text-slate-900">
                    {new Date(`${result.targetDate}T12:00:00Z`).toLocaleDateString("en-US", {
                      weekday: "short",
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </span>{" "}
                  ({result.daysUntilTarget} {result.daysUntilTarget === 1 ? "day" : "days"} out)
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="secondary" className="capitalize">
                  Demand: {result.targetPrediction.factors.demandLevel}
                </Badge>
                <Badge variant="outline">
                  {result.matchedFlightCount > 0
                    ? `${result.matchedFlightCount} matching ${result.source} offers`
                    : "Route model estimate"}
                </Badge>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
                <p className="text-xs uppercase tracking-wide text-slate-500">Current Baseline</p>
                <p className="text-2xl font-bold text-slate-900 mt-1">${result.baselinePrice.toFixed(0)}</p>
              </div>
              <div className="p-4 rounded-lg bg-violet-50 border border-violet-200">
                <p className="text-xs uppercase tracking-wide text-violet-700">Predicted Fare</p>
                <p className="text-2xl font-bold text-violet-900 mt-1">
                  ${result.targetPrediction.predictedPrice.toFixed(0)}
                </p>
              </div>
              <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
                <p className="text-xs uppercase tracking-wide text-slate-500">Expected Range (p10–p90)</p>
                <p className="text-2xl font-bold text-slate-900 mt-1">
                  ${result.targetPrediction.factors.lowEstimate.toFixed(0)} – $
                  {result.targetPrediction.factors.highEstimate.toFixed(0)}
                </p>
              </div>
            </div>

            <PriceChart predictions={result.series} currentPrice={result.baselinePrice} />

            <div className="flex justify-end">
              <Link
                href={`/flights?origin=${encodeURIComponent(result.origin)}&destination=${encodeURIComponent(result.destination)}&date=${encodeURIComponent(result.targetDate)}`}
              >
                <Button className="gap-2">
                  <Search className="h-4 w-4" />
                  Search Flights for This Date
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
