import { createClient } from "@/lib/supabase/server"
import { FlightSearch } from "@/components/flight-search"
import { FlightList } from "@/components/flight-list"
import { SiteHeader } from "@/components/site-header"
import { SiteFooter } from "@/components/site-footer"
import { filterSampleFlights, getSampleFlights } from "@/lib/data/sample-flights"
import type { Flight } from "@/lib/types/database"

export default async function FlightsPage({
  searchParams,
}: {
  searchParams: Promise<{ origin?: string; destination?: string; date?: string }>
}) {
  const resolvedParams = await searchParams
  let flights: Flight[] = []
  let isSampleData = false

  try {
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
    if (resolvedParams.origin) {
      query = query.ilike("origin", `%${resolvedParams.origin}%`)
    }
    if (resolvedParams.destination) {
      query = query.ilike("destination", `%${resolvedParams.destination}%`)
    }
    if (resolvedParams.date) {
      const startOfDay = new Date(resolvedParams.date)
      const endOfDay = new Date(resolvedParams.date)
      endOfDay.setDate(endOfDay.getDate() + 1)

      query = query.gte("departure_time", startOfDay.toISOString()).lt("departure_time", endOfDay.toISOString())
    }

    const { data, error } = await query
    if (!error && data && data.length > 0) {
      flights = data as Flight[]
    }
  } catch {
    // Fall back to sample flights when Supabase is unavailable or unconfigured
  }

  if (flights.length === 0) {
    const sampleFlights = getSampleFlights()
    const filtered = filterSampleFlights(sampleFlights, {
      origin: resolvedParams.origin,
      destination: resolvedParams.destination,
      date: resolvedParams.date,
    })
    flights = filtered.length > 0 ? filtered : sampleFlights
    isSampleData = true
  }

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader active="flights" />

      {/* Search Section */}
      <section className="bg-gradient-to-br from-sky-50 to-slate-100 py-8">
        <div className="container mx-auto px-4">
          <h1 className="text-3xl font-bold text-slate-900 mb-6">Find Your Perfect Flight</h1>
          <FlightSearch
            initialOrigin={resolvedParams.origin}
            initialDestination={resolvedParams.destination}
            initialDate={resolvedParams.date}
          />
        </div>
      </section>

      {/* Results Section */}
      <section className="py-8 bg-white flex-1">
        <div className="container mx-auto px-4">
          {isSampleData && (
            <div className="mb-4 rounded-lg border border-sky-200 bg-sky-50 px-4 py-3 text-sm text-sky-800">
              Showing featured sample flights so you can browse routes, prices, and AI predictions right away.
            </div>
          )}
          <FlightList flights={flights} />
        </div>
      </section>

      <SiteFooter />
    </div>
  )
}
