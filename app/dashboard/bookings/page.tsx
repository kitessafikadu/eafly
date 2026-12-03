import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import Link from "next/link"
import { BookingsList } from "@/components/bookings-list"
import type { Booking } from "@/lib/types/database"

export default async function BookingsPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login?next=/dashboard/bookings")
  }

  const { data: bookings } = await supabase
    .from("bookings")
    .select("*, flight:flights(*, airline:airlines(*))")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })

  return (
    <main className="py-8">
      <div className="container mx-auto px-4 max-w-6xl">
        <div className="mb-6">
          <Link href="/dashboard" className="text-sm text-sky-600 hover:text-sky-700 mb-4 inline-block">
            ← Back to dashboard
          </Link>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">My Bookings</h1>
          <p className="text-slate-600">View and manage all your flight bookings</p>
        </div>

        <BookingsList bookings={(bookings as Booking[]) ?? []} />
      </div>
    </main>
  )
}
