import type React from "react"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { DashboardSidebar } from "@/components/dashboard-sidebar"
import { SiteFooter } from "@/components/site-footer"

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login?next=/dashboard")
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, is_traveler")
    .eq("id", user.id)
    .single()

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-slate-50">
      <DashboardSidebar
        userEmail={user.email ?? ""}
        fullName={profile?.full_name ?? user.user_metadata?.full_name ?? null}
        isTraveler={Boolean(profile?.is_traveler)}
      />
      <div className="flex-1 flex flex-col min-w-0">
        <div className="flex-1">{children}</div>
        <SiteFooter className="border-t bg-white py-6" />
      </div>
    </div>
  )
}
