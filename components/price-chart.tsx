"use client"

import type { PricePrediction } from "@/lib/types/database"
import { TrendingDown, TrendingUp } from "lucide-react"

interface PriceChartProps {
  predictions: PricePrediction[]
  currentPrice: number
}

export function PriceChart({ predictions, currentPrice }: PriceChartProps) {
  if (!predictions || predictions.length === 0) {
    return <p className="text-sm text-slate-600">No price predictions available</p>
  }

  const prices = [currentPrice, ...predictions.map((p) => p.predicted_price)]
  const maxPrice = Math.max(...prices)
  const minPrice = Math.min(...prices)
  const priceRange = maxPrice - minPrice

  const trend = predictions[predictions.length - 1].predicted_price > currentPrice ? "up" : "down"
  const avgConfidence = predictions.reduce((acc, p) => acc + (p.confidence_score || 0), 0) / predictions.length

  return (
    <div className="space-y-4">
      {/* Trend Summary */}
      <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
        <div>
          <p className="text-sm text-slate-600">Price Trend</p>
          <p className="text-lg font-semibold text-slate-900 flex items-center gap-2">
            {trend === "down" ? (
              <>
                <TrendingDown className="h-5 w-5 text-emerald-600" />
                <span className="text-emerald-600">Decreasing</span>
              </>
            ) : (
              <>
                <TrendingUp className="h-5 w-5 text-orange-600" />
                <span className="text-orange-600">Increasing</span>
              </>
            )}
          </p>
        </div>
        <div className="text-right">
          <p className="text-sm text-slate-600">Confidence</p>
          <p className="text-lg font-semibold text-slate-900">{Math.round(avgConfidence * 100)}%</p>
        </div>
      </div>

      {/* Simple Chart Visualization */}
      <div className="space-y-2">
        <div className="flex justify-between text-xs text-slate-500 mb-1">
          <span>Today</span>
          <span>Next {predictions.length} days</span>
        </div>
        <div className="relative h-32 flex items-end gap-1">
          {/* Current Price Bar */}
          <div className="flex-1 flex flex-col items-center gap-1">
            <div
              className="w-full bg-sky-600 rounded-t transition-all"
              style={{
                height: `${((currentPrice - minPrice) / priceRange) * 100}%`,
                minHeight: "20%",
              }}
            />
            <span className="text-xs font-medium text-slate-900">${currentPrice.toFixed(0)}</span>
          </div>

          {/* Prediction Bars */}
          {predictions.slice(0, 7).map((prediction, index) => {
            const height = ((prediction.predicted_price - minPrice) / priceRange) * 100
            const isLower = prediction.predicted_price < currentPrice

            return (
              <div key={prediction.id} className="flex-1 flex flex-col items-center gap-1">
                <div
                  className={`w-full rounded-t transition-all ${isLower ? "bg-emerald-500" : "bg-orange-500"}`}
                  style={{
                    height: `${height}%`,
                    minHeight: "20%",
                  }}
                />
                <span className="text-xs font-medium text-slate-700">${prediction.predicted_price.toFixed(0)}</span>
              </div>
            )
          })}
        </div>
      </div>

      {/* Recommendation */}
      <div className="p-4 bg-sky-50 rounded-lg border border-sky-200">
        <p className="text-sm font-medium text-sky-900 mb-1">Our Recommendation</p>
        <p className="text-sm text-sky-800">
          {trend === "down"
            ? "Prices are expected to drop. Consider waiting a few days before booking."
            : "Prices are expected to rise. We recommend booking soon to lock in this price."}
        </p>
      </div>
    </div>
  )
}
