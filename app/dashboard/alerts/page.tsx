import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { AlertsManager } from "@/components/alerts-manager"

export default async function AlertsPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login?next=/dashboard/alerts")
  }

  const { data: alerts } = await supabase
    .from("price_alerts")
    .select("*, flight:flights(*, airline:airlines(*))")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })

  return (
    <main className="py-8">
      <div className="container mx-auto px-4 max-w-5xl space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Price Alerts</h1>
          <p className="text-slate-600 mt-1">Manage your fare drop alerts and target prices.</p>
        </div>

        <AlertsManager initialAlerts={alerts ?? []} />
      </div>
    </main>
  )
}
