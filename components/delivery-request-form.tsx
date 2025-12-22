"use client"

import type React from "react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"

interface DeliveryRequestFormProps {
  userId: string
}

export function DeliveryRequestForm({ userId }: DeliveryRequestFormProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  const [formData, setFormData] = useState({
    origin: "",
    destination: "",
    itemDescription: "",
    itemWeight: "",
    compensation: "",
    deliveryType: "paid" as "paid" | "voluntary",
    preferredDate: "",
    specialInstructions: "",
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)

    try {
      const supabase = createClient()

      const { error: insertError } = await supabase.from("delivery_requests").insert({
        requester_id: userId,
        origin: formData.origin,
        destination: formData.destination,
        item_description: formData.itemDescription,
        item_weight: formData.itemWeight ? Number.parseFloat(formData.itemWeight) : null,
        compensation_amount: formData.compensation ? Number.parseFloat(formData.compensation) : null,
        delivery_type: formData.deliveryType,
        preferred_date: formData.preferredDate || null,
        special_instructions: formData.specialInstructions || null,
        status: "open",
      })

      if (insertError) throw insertError

      router.push("/marketplace?success=request")
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "An error occurred")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Delivery Details</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Route */}
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="origin">From (Origin)</Label>
              <Input
                id="origin"
                required
                placeholder="New York (JFK)"
                value={formData.origin}
                onChange={(e) => setFormData({ ...formData, origin: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="destination">To (Destination)</Label>
              <Input
                id="destination"
                required
                placeholder="Los Angeles (LAX)"
                value={formData.destination}
                onChange={(e) => setFormData({ ...formData, destination: e.target.value })}
              />
            </div>
          </div>

          {/* Item Description */}
          <div className="space-y-2">
            <Label htmlFor="itemDescription">Item Description</Label>
            <Textarea
              id="itemDescription"
              required
              placeholder="Describe the item(s) you need delivered. Must be legal items only."
              value={formData.itemDescription}
              onChange={(e) => setFormData({ ...formData, itemDescription: e.target.value })}
              rows={3}
            />
          </div>

          {/* Item Weight */}
          <div className="space-y-2">
            <Label htmlFor="itemWeight">Item Weight (kg)</Label>
            <Input
              id="itemWeight"
              type="number"
              step="0.1"
              placeholder="5.0"
              value={formData.itemWeight}
              onChange={(e) => setFormData({ ...formData, itemWeight: e.target.value })}
            />
          </div>

          {/* Delivery Type */}
          <div className="space-y-3">
            <Label>Delivery Type</Label>
            <RadioGroup
              value={formData.deliveryType}
              onValueChange={(value) => setFormData({ ...formData, deliveryType: value as "paid" | "voluntary" })}
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="paid" id="paid" />
                <Label htmlFor="paid" className="font-normal cursor-pointer">
                  Paid - Offer compensation to the traveler
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="voluntary" id="voluntary" />
                <Label htmlFor="voluntary" className="font-normal cursor-pointer">
                  Voluntary - Request as a favor (no payment)
                </Label>
              </div>
            </RadioGroup>
          </div>

          {/* Compensation Amount */}
          {formData.deliveryType === "paid" && (
            <div className="space-y-2">
              <Label htmlFor="compensation">Compensation Amount ($)</Label>
              <Input
                id="compensation"
                type="number"
                step="1"
                placeholder="50"
                value={formData.compensation}
                onChange={(e) => setFormData({ ...formData, compensation: e.target.value })}
              />
            </div>
          )}

          {/* Preferred Date */}
          <div className="space-y-2">
            <Label htmlFor="preferredDate">Preferred Delivery Date (Optional)</Label>
            <Input
              id="preferredDate"
              type="date"
              value={formData.preferredDate}
              onChange={(e) => setFormData({ ...formData, preferredDate: e.target.value })}
            />
          </div>

          {/* Special Instructions */}
          <div className="space-y-2">
            <Label htmlFor="specialInstructions">Special Instructions (Optional)</Label>
            <Textarea
              id="specialInstructions"
              placeholder="Any special handling or delivery instructions..."
              value={formData.specialInstructions}
              onChange={(e) => setFormData({ ...formData, specialInstructions: e.target.value })}
              rows={2}
            />
          </div>

          {error && <p className="text-sm text-red-600 bg-red-50 p-3 rounded-md">{error}</p>}

          <div className="flex gap-4">
            <Button type="submit" disabled={isLoading} className="flex-1">
              {isLoading ? "Creating..." : "Create Request"}
            </Button>
            <Button type="button" variant="outline" onClick={() => router.push("/marketplace")} disabled={isLoading}>
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
