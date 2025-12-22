"use client"

import type React from "react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"

interface TravelerOfferFormProps {
  userId: string
}

export function TravelerOfferForm({ userId }: TravelerOfferFormProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  const [formData, setFormData] = useState({
    origin: "",
    destination: "",
    travelDate: "",
    availableCapacity: "",
    willingToDeliver: true,
    notes: "",
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)

    try {
      const supabase = createClient()

      const { error: insertError } = await supabase.from("traveler_offers").insert({
        traveler_id: userId,
        origin: formData.origin,
        destination: formData.destination,
        travel_date: formData.travelDate,
        available_capacity: formData.availableCapacity ? Number.parseFloat(formData.availableCapacity) : null,
        willing_to_deliver: formData.willingToDeliver,
        notes: formData.notes || null,
        status: "available",
      })

      if (insertError) throw insertError

      router.push("/marketplace?success=offer")
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "An error occurred")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Travel Details</CardTitle>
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

          {/* Travel Date */}
          <div className="space-y-2">
            <Label htmlFor="travelDate">Travel Date</Label>
            <Input
              id="travelDate"
              type="date"
              required
              value={formData.travelDate}
              onChange={(e) => setFormData({ ...formData, travelDate: e.target.value })}
            />
          </div>

          {/* Available Capacity */}
          <div className="space-y-2">
            <Label htmlFor="availableCapacity">Available Capacity (kg)</Label>
            <Input
              id="availableCapacity"
              type="number"
              step="0.1"
              placeholder="10.0"
              value={formData.availableCapacity}
              onChange={(e) => setFormData({ ...formData, availableCapacity: e.target.value })}
            />
            <p className="text-xs text-slate-500">How much weight can you carry for others?</p>
          </div>

          {/* Willing to Deliver */}
          <div className="flex items-center space-x-2">
            <Checkbox
              id="willingToDeliver"
              checked={formData.willingToDeliver}
              onCheckedChange={(checked) => setFormData({ ...formData, willingToDeliver: checked as boolean })}
            />
            <Label htmlFor="willingToDeliver" className="font-normal cursor-pointer">
              I&apos;m willing to deliver legal items on this route
            </Label>
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <Label htmlFor="notes">Additional Notes (Optional)</Label>
            <Textarea
              id="notes"
              placeholder="Any preferences or conditions for delivery..."
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              rows={3}
            />
          </div>

          {error && <p className="text-sm text-red-600 bg-red-50 p-3 rounded-md">{error}</p>}

          <div className="flex gap-4">
            <Button type="submit" disabled={isLoading} className="flex-1">
              {isLoading ? "Creating..." : "Create Offer"}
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
