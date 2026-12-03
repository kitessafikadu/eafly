"use client"

import type React from "react"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { CheckCircle2 } from "lucide-react"

interface ProfileFormProps {
  userId: string
  email: string
  initialFullName: string
  initialPhone: string
  initialAvatarUrl: string
  initialIsTraveler: boolean
  travelerRating: number
}

export function ProfileForm({
  userId,
  email,
  initialFullName,
  initialPhone,
  initialAvatarUrl,
  initialIsTraveler,
  travelerRating,
}: ProfileFormProps) {
  const [fullName, setFullName] = useState(initialFullName)
  const [phone, setPhone] = useState(initialPhone)
  const [avatarUrl, setAvatarUrl] = useState(initialAvatarUrl)
  const [isTraveler, setIsTraveler] = useState(initialIsTraveler)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setSaved(false)
    setError(null)

    try {
      const supabase = createClient()
      const { error: upsertError } = await supabase.from("profiles").upsert({
        id: userId,
        full_name: fullName.trim() || null,
        phone: phone.trim() || null,
        avatar_url: avatarUrl.trim() || null,
        is_traveler: isTraveler,
        updated_at: new Date().toISOString(),
      })

      if (upsertError) throw upsertError
      setSaved(true)
      router.refresh()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to update profile")
    } finally {
      setSaving(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Personal &amp; Traveler Profile</CardTitle>
        <CardDescription>
          Update your contact information and traveler delivery preferences. Current rating:{" "}
          <span className="font-semibold text-slate-900">{travelerRating.toFixed(1)} / 5.0</span>
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSave} className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="email">Account Email</Label>
              <Input id="email" value={email} disabled className="bg-slate-50" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="fullName">Full Name</Label>
              <Input
                id="fullName"
                placeholder="Jane Doe"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">Phone Number</Label>
              <Input
                id="phone"
                type="tel"
                placeholder="+1 (555) 123-4567"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="avatarUrl">Avatar URL (Optional)</Label>
              <Input
                id="avatarUrl"
                type="url"
                placeholder="https://example.com/avatar.jpg"
                value={avatarUrl}
                onChange={(e) => setAvatarUrl(e.target.value)}
              />
            </div>
          </div>

          <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 p-4">
            <div className="space-y-0.5 pr-4">
              <Label htmlFor="isTraveler" className="text-base font-medium">
                Verified Traveler Mode
              </Label>
              <p className="text-xs text-slate-600">
                Enable this to appear as a traveler willing to carry legal packages on your flights.
              </p>
            </div>
            <Switch id="isTraveler" checked={isTraveler} onCheckedChange={setIsTraveler} />
          </div>

          {error && <p className="text-sm text-red-600 bg-red-50 p-3 rounded-md">{error}</p>}
          {saved && (
            <div className="flex items-center gap-2 text-sm text-emerald-700 bg-emerald-50 border border-emerald-200 p-3 rounded-md">
              <CheckCircle2 className="h-4 w-4" />
              Profile saved successfully.
            </div>
          )}

          <Button type="submit" disabled={saving}>
            {saving ? "Saving..." : "Save Changes"}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
