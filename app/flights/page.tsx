import { FlightSearch } from "@/components/flight-search"
import { FlightList } from "@/components/flight-list"
import { SiteHeader } from "@/components/site-header"
import { SiteFooter } from "@/components/site-footer"
import { searchFlights } from "@/lib/flights/search"

export default async function FlightsPage({
  searchParams,
}: {
  searchParams: Promise<{
    origin?: string
    destination?: string
    date?: string
    returnDate?: string
    passengers?: string
    cabin?: string
  }>
}) {
  const resolvedParams = await searchParams
  const parsedPassengers = resolvedParams.passengers ? Number(resolvedParams.passengers) : 1
  const cabinClass = (["economy", "premium_economy", "business", "first"].includes(resolvedParams.cabin || "")
    ? resolvedParams.cabin
    : "economy") as "economy" | "premium_economy" | "business" | "first"

  const { flights, source, exactMatch } = await searchFlights({
    origin: resolvedParams.origin,
    destination: resolvedParams.destination,
    date: resolvedParams.date,
    returnDate: resolvedParams.returnDate,
    passengers: Number.isNaN(parsedPassengers) ? 1 : parsedPassengers,
    cabinClass,
  })

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader active="flights" />

      {/* Search Section */}
      <section className="bg-gradient-to-br from-sky-50 to-slate-100 py-8">
        <div className="container mx-auto px-4">
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Find Your Perfect Flight</h1>
          <p className="text-slate-600 mb-6">
            Compare fares, inspect AI price forecasts, and set drop alerts in one place.
          </p>
          <FlightSearch
            initialOrigin={resolvedParams.origin}
            initialDestination={resolvedParams.destination}
            initialDate={resolvedParams.date}
            initialReturnDate={resolvedParams.returnDate}
            initialPassengers={resolvedParams.passengers}
            initialCabin={resolvedParams.cabin}
          />
        </div>
      </section>

      {/* Results Section */}
      <section className="py-8 bg-white flex-1">
        <div className="container mx-auto px-4">
          {source === "duffel" && (
            <div className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
              Showing live airline offers via Duffel API.
            </div>
          )}
          {source === "sample" && (
            <div className="mb-4 rounded-lg border border-sky-200 bg-sky-50 px-4 py-3 text-sm text-sky-800">
              {exactMatch
                ? "Showing featured sample flights. Add DUFFEL_ACCESS_TOKEN in .env to query live airline inventory."
                : "No exact route match found — showing all featured flights so you can keep exploring."}
            </div>
          )}
          <FlightList flights={flights} />
        </div>
      </section>

      <SiteFooter />
    </div>
  )
}
