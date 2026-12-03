import { createClient } from "@/lib/supabase/server"
import { getFlightById } from "@/lib/flights/search"
import { notFound, redirect } from "next/navigation"
import Link from "next/link"
import { BookingForm } from "@/components/booking-form"
import { SiteHeader } from "@/components/site-header"
import { SiteFooter } from "@/components/site-footer"

export default async function BookingPage({ params }: { params: Promise<{ flightId: string }> }) {
  const { flightId } = await params
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  const { flight } = await getFlightById(flightId)

  if (!flight) {
    notFound()
  }

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader active="flights" />

      {/* Content */}
      <main className="flex-1 bg-slate-50 py-8">
        <div className="container mx-auto px-4 max-w-4xl">
          <div className="mb-6">
            <Link href={`/flights/${flight.id}`} className="text-sm text-sky-600 hover:text-sky-700 mb-4 inline-block">
              ← Back to flight details
            </Link>
            <h1 className="text-3xl font-bold text-slate-900 mb-2">Complete Your Booking</h1>
            <p className="text-slate-600">Review your flight details and enter passenger information</p>
          </div>

          <BookingForm flight={flight} defaultEmail={user.email ?? ""} />
        </div>
      </main>

      <SiteFooter className="border-t bg-white py-8" />
    </div>
  )
}
