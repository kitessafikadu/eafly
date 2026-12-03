import { createClient } from "@/lib/supabase/server"
import { filterSampleFlights, getSampleFlightById, getSampleFlights } from "@/lib/data/sample-flights"
import { getDuffelOfferById, searchDuffelFlights, type FlightSearchQuery } from "@/lib/flights/duffel"
import type { Flight } from "@/lib/types/database"

export type FlightDataSource = "duffel" | "database" | "sample"

export interface FlightSearchResult {
  flights: Flight[]
  source: FlightDataSource
  exactMatch: boolean
}

/**
 * Unified flight search:
 * 1. Live Duffel Offer Requests API (if DUFFEL_ACCESS_TOKEN is configured and route is specified)
 * 2. Supabase `flights` table
 * 3. Built-in sample flights fallback
 */
export async function searchFlights(query: FlightSearchQuery): Promise<FlightSearchResult> {
  // 1. Try live Duffel API when route is specified
  if (query.origin && query.destination) {
    const duffelFlights = await searchDuffelFlights(query)
    if (duffelFlights && duffelFlights.length > 0) {
      return { flights: duffelFlights, source: "duffel", exactMatch: true }
    }
  }

  // 2. Try Supabase database
  try {
    const supabase = await createClient()
    let dbQuery = supabase
      .from("flights")
      .select("*, airline:airlines(*)")
      .gte("departure_time", new Date().toISOString())
      .order("departure_time", { ascending: true })
      .limit(50)

    if (query.origin) {
      dbQuery = dbQuery.ilike("origin", `%${query.origin}%`)
    }
    if (query.destination) {
      dbQuery = dbQuery.ilike("destination", `%${query.destination}%`)
    }
    if (query.date) {
      const startOfDay = new Date(query.date)
      if (!Number.isNaN(startOfDay.getTime())) {
        const endOfDay = new Date(startOfDay)
        endOfDay.setDate(endOfDay.getDate() + 1)
        dbQuery = dbQuery.gte("departure_time", startOfDay.toISOString()).lt("departure_time", endOfDay.toISOString())
      }
    }
    if (typeof query.maxPrice === "number" && !Number.isNaN(query.maxPrice)) {
      dbQuery = dbQuery.lte("current_price", query.maxPrice)
    }

    const { data, error } = await dbQuery
    if (!error && data && data.length > 0) {
      return { flights: data as Flight[], source: "database", exactMatch: true }
    }
  } catch {
    // Fall back to sample flights below
  }

  // 3. Fallback to sample flights
  const sampleFlights = getSampleFlights()
  const hasFilters = Boolean(query.origin || query.destination || query.date || query.maxPrice)
  const filtered = filterSampleFlights(sampleFlights, query)

  if (filtered.length > 0) {
    return { flights: filtered, source: "sample", exactMatch: true }
  }

  return {
    flights: sampleFlights,
    source: "sample",
    exactMatch: !hasFilters,
  }
}

export async function getFlightById(id: string): Promise<{ flight: Flight | null; source: FlightDataSource }> {
  if (id.startsWith("duffel-")) {
    const duffelFlight = await getDuffelOfferById(id)
    if (duffelFlight) {
      return { flight: duffelFlight, source: "duffel" }
    }
  }

  if (!id.startsWith("sample-") && !id.startsWith("duffel-")) {
    try {
      const supabase = await createClient()
      const { data, error } = await supabase
        .from("flights")
        .select("*, airline:airlines(*)")
        .eq("id", id)
        .single()

      if (!error && data) {
        return { flight: data as Flight, source: "database" }
      }
    } catch {
      // Fall back below
    }
  }

  const sampleFlight = getSampleFlightById(id)
  if (sampleFlight) {
    return { flight: sampleFlight, source: "sample" }
  }

  return { flight: null, source: "sample" }
}
