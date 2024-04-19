import { createClient } from "@/lib/supabase/server"
import { notFound, redirect } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Plane } from "lucide-react"
import { BookingForm } from "@/components/booking-form"

export default async function BookingPage({ params }: { params: Promise<{ flightId: string }> }) {
  const { flightId } = await params
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  const { data: flight } = await supabase
    .from("flights")
    .select(
      `
      *,
      airline:airlines(*)
    `,
    )
    .eq("id", flightId)
    .single()

  if (!flight) {
    notFound()
  }

  return (
    <div className="flex min-h-screen flex-col">
      {/* Header */}
      <header className="border-b bg-white sticky top-0 z-50">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <Link href="/" className="flex items-center gap-2">
            <Plane className="h-6 w-6 text-sky-600" />
            <span className="text-xl font-bold text-slate-900">eafly</span>
          </Link>
          <nav className="flex items-center gap-4">
            <Link href="/dashboard">
              <Button variant="outline" size="sm">
                Dashboard
              </Button>
            </Link>
          </nav>
        </div>
      </header>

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

          <BookingForm flight={flight} userId={user.id} />
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t bg-white py-8">
        <div className="container mx-auto px-4 text-center text-sm text-slate-600">
          <p>&copy; 2025 eafly. Making flights affordable for everyone.</p>
        </div>
      </footer>
    </div>
  )
}
