"use client"

import type { PricePrediction } from "@/lib/types/database"
import { TrendingDown, TrendingUp, Minus } from "lucide-react"
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"

interface PriceChartProps {
  predictions: PricePrediction[]
  currentPrice: number
}

export function PriceChart({ predictions, currentPrice }: PriceChartProps) {
  if (!predictions || predictions.length === 0) {
    return <p className="text-sm text-slate-600">No price predictions available</p>
  }

  const chartData = [
    {
      label: "Today",
      predicted: currentPrice,
      low: currentPrice,
      high: currentPrice,
      confidence: 100,
    },
    ...predictions.map((p) => {
      const low = typeof p.factors?.lowEstimate === "number" ? p.factors.lowEstimate : Math.round(p.predicted_price * 0.94)
      const high = typeof p.factors?.highEstimate === "number" ? p.factors.highEstimate : Math.round(p.predicted_price * 1.06)
      return {
        label: new Date(p.prediction_date).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
        predicted: p.predicted_price,
        low,
        high,
        confidence: Math.round((p.confidence_score || 0.8) * 100),
      }
    }),
  ]

  const lastPrediction = predictions[predictions.length - 1]
  const diffPct = ((lastPrediction.predicted_price - currentPrice) / currentPrice) * 100
  const trend = diffPct > 2 ? "up" : diffPct < -2 ? "down" : "stable"
  const avgConfidence = predictions.reduce((acc, p) => acc + (p.confidence_score || 0), 0) / predictions.length
  const latestRec = lastPrediction.factors?.recommendation

  return (
    <div className="space-y-4">
      {/* Trend Summary */}
      <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg border border-slate-200">
        <div>
          <p className="text-xs uppercase tracking-wide text-slate-500">Forecast Trend</p>
          <p className="text-lg font-semibold text-slate-900 flex items-center gap-2 mt-0.5">
            {trend === "down" ? (
              <>
                <TrendingDown className="h-5 w-5 text-emerald-600" />
                <span className="text-emerald-600">Expected to Drop ({diffPct.toFixed(1)}%)</span>
              </>
            ) : trend === "up" ? (
              <>
                <TrendingUp className="h-5 w-5 text-orange-600" />
                <span className="text-orange-600">Expected to Rise (+{diffPct.toFixed(1)}%)</span>
              </>
            ) : (
              <>
                <Minus className="h-5 w-5 text-sky-600" />
                <span className="text-sky-700">Stable Fare</span>
              </>
            )}
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs uppercase tracking-wide text-slate-500">Model Confidence</p>
          <p className="text-lg font-semibold text-slate-900 mt-0.5">{Math.round(avgConfidence * 100)}%</p>
        </div>
      </div>

      {/* Interactive Recharts Price Curve */}
      <div className="h-56 sm:h-64 w-full min-w-0">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={chartData} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="priceBand" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#0284c7" stopOpacity={0.22} />
                <stop offset="95%" stopColor="#0284c7" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="label" tick={{ fontSize: 12, fill: "#64748b" }} />
            <YAxis
              domain={["auto", "auto"]}
              tickFormatter={(v) => `$${Math.round(v)}`}
              tick={{ fontSize: 12, fill: "#64748b" }}
              width={52}
            />
            <Tooltip
              formatter={(value: number, name: string) => {
                const labels: Record<string, string> = {
                  predicted: "Predicted (Median)",
                  high: "Upper Bound (p90)",
                  low: "Lower Bound (p10)",
                }
                return [`$${Number(value).toFixed(0)}`, labels[name] || name]
              }}
              contentStyle={{
                borderRadius: "8px",
                border: "1px solid #e2e8f0",
                fontSize: "12px",
              }}
            />
            <ReferenceLine y={currentPrice} stroke="#0f172a" strokeDasharray="4 4" />
            <Area type="monotone" dataKey="high" stroke="none" fill="url(#priceBand)" />
            <Area type="monotone" dataKey="low" stroke="none" fill="#ffffff" />
            <Line
              type="monotone"
              dataKey="predicted"
              stroke="#0284c7"
              strokeWidth={2.5}
              dot={{ r: 3, fill: "#0284c7" }}
              activeDot={{ r: 5 }}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* Recommendation */}
      <div
        className={`p-4 rounded-lg border ${
          trend === "down" || latestRec === "wait"
            ? "bg-emerald-50 border-emerald-200 text-emerald-900"
            : trend === "up" || latestRec === "buy_now"
              ? "bg-orange-50 border-orange-200 text-orange-900"
              : "bg-sky-50 border-sky-200 text-sky-900"
        }`}
      >
        <p className="text-sm font-semibold mb-1">
          {trend === "down" || latestRec === "wait"
            ? "Recommendation: Consider Waiting"
            : trend === "up" || latestRec === "buy_now"
              ? "Recommendation: Book Soon"
              : "Recommendation: Fair Market Price"}
        </p>
        <p className="text-sm opacity-90">
          {trend === "down" || latestRec === "wait"
            ? "Our booking-window model projects softer fares over the next few days. Consider setting a price alert below."
            : trend === "up" || latestRec === "buy_now"
              ? "Fares typically climb from this booking window toward departure. Locking in today's fare is recommended."
              : "Prices are expected to remain steady around current levels."}
        </p>
      </div>
    </div>
  )
}
