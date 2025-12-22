import { createClient } from "@/lib/supabase/server"
import { FlightSearch } from "@/components/flight-search"
import { FlightList } from "@/components/flight-list"
import { Plane } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"

export default async function FlightsPage({
  searchParams,
}: {
  searchParams: { origin?: string; destination?: string; date?: string }
}) {
  const supabase = await createClient()

  // Build query based on search params
  let query = supabase
    .from("flights")
    .select(
      `
      *,
      airline:airlines(*)
    `,
    )
    .gte("departure_time", new Date().toISOString())
    .order("departure_time", { ascending: true })
    .limit(50)

  // Apply filters if provided
  if (searchParams.origin) {
    query = query.ilike("origin", `%${searchParams.origin}%`)
  }
  if (searchParams.destination) {
    query = query.ilike("destination", `%${searchParams.destination}%`)
  }
  if (searchParams.date) {
    const startOfDay = new Date(searchParams.date)
    const endOfDay = new Date(searchParams.date)
    endOfDay.setDate(endOfDay.getDate() + 1)

    query = query.gte("departure_time", startOfDay.toISOString()).lt("departure_time", endOfDay.toISOString())
  }

  const { data: flights } = await query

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
            <Link href="/flights" className="text-sm font-medium text-sky-600">
              Flights
            </Link>
            <Link href="/marketplace" className="text-sm font-medium text-slate-600 hover:text-slate-900">
              Marketplace
            </Link>
            <Link href="/dashboard">
              <Button variant="outline" size="sm">
                Dashboard
              </Button>
            </Link>
          </nav>
        </div>
      </header>

      {/* Search Section */}
      <section className="bg-gradient-to-br from-sky-50 to-slate-100 py-8">
        <div className="container mx-auto px-4">
          <h1 className="text-3xl font-bold text-slate-900 mb-6">Find Your Perfect Flight</h1>
          <FlightSearch
            initialOrigin={searchParams.origin}
            initialDestination={searchParams.destination}
            initialDate={searchParams.date}
          />
        </div>
      </section>

      {/* Results Section */}
      <section className="py-8 bg-white flex-1">
        <div className="container mx-auto px-4">
          <FlightList flights={flights || []} />
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t bg-slate-50 py-8">
        <div className="container mx-auto px-4 text-center text-sm text-slate-600">
          <p>&copy; 2025 eafly. Making flights affordable for everyone.</p>
        </div>
      </footer>
    </div>
  )
}
