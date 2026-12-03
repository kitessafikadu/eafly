import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { ProfileForm } from "@/components/profile-form"

export default async function ProfilePage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login?next=/dashboard/profile")
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single()

  return (
    <main className="py-8">
      <div className="container mx-auto px-4 max-w-4xl space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Profile &amp; Settings</h1>
          <p className="text-slate-600 mt-1">Manage your identity, contact details, and traveler status.</p>
        </div>

        <ProfileForm
          userId={user.id}
          email={user.email ?? ""}
          initialFullName={profile?.full_name ?? user.user_metadata?.full_name ?? ""}
          initialPhone={profile?.phone ?? ""}
          initialAvatarUrl={profile?.avatar_url ?? user.user_metadata?.avatar_url ?? ""}
          initialIsTraveler={Boolean(profile?.is_traveler)}
          travelerRating={Number(profile?.traveler_rating ?? 0)}
        />
      </div>
    </main>
  )
}
