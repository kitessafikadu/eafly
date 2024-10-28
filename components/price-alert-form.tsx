"use client"

import type React from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Bell } from "lucide-react"
import { useState } from "react"

interface PriceAlertFormProps {
  flightId: string
  currentPrice: number
}

export function PriceAlertForm({ flightId, currentPrice }: PriceAlertFormProps) {
  const [targetPrice, setTargetPrice] = useState("")
  const [email, setEmail] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)

    try {
      const response = await fetch("/api/price-alerts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          flightId,
          targetPrice: Number(targetPrice),
          email,
        }),
      })

      if (!response.ok) {
        const data = await response.json().catch(() => ({}))
        throw new Error(data.error || "Failed to set price alert")
      }

      setSuccess(true)
      setTargetPrice("")
      setTimeout(() => {
        setSuccess(false)
      }, 3000)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to set price alert")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bell className="h-5 w-5 text-sky-600" />
          Set Price Alert
        </CardTitle>
      </CardHeader>
      <CardContent>
        {success ? (
          <div className="text-center py-6">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-emerald-100 mb-3">
              <Bell className="h-6 w-6 text-emerald-600" />
            </div>
            <p className="text-sm font-medium text-emerald-900">Alert set successfully!</p>
            <p className="text-xs text-slate-600 mt-1">We&apos;ll notify you when the price drops.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <p className="text-sm text-slate-600">
              Get notified when the price drops below your target. Current price: ${currentPrice.toFixed(0)}
            </p>

            <div className="space-y-2">
              <Label htmlFor="targetPrice">Target Price ($)</Label>
              <Input
                id="targetPrice"
                type="number"
                required
                placeholder={Math.floor(currentPrice * 0.9).toString()}
                value={targetPrice}
                onChange={(e) => setTargetPrice(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                required
                placeholder="your@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            {error && <p className="text-sm text-red-600">{error}</p>}

            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? "Setting alert..." : "Set Alert"}
            </Button>
          </form>
        )}
      </CardContent>
    </Card>
  )
}
