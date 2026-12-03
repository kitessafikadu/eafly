import type { Flight } from "@/lib/types/database"
import { extractIataCode } from "@/lib/data/airports"

interface DuffelSegment {
  departing_at: string
  arriving_at: string
  operating_carrier_flight_number?: string
  marketing_carrier_flight_number?: string
  origin?: { iata_code?: string; city_name?: string; name?: string }
  destination?: { iata_code?: string; city_name?: string; name?: string }
  aircraft?: { name?: string } | null
  operating_carrier?: { name?: string; iata_code?: string; logo_symbol_url?: string | null }
  marketing_carrier?: { name?: string; iata_code?: string; logo_symbol_url?: string | null }
}

interface DuffelOffer {
  id: string
  total_amount: string
  base_amount?: string
  total_currency?: string
  slices: Array<{
    segments: DuffelSegment[]
  }>
  owner?: { name?: string; iata_code?: string; logo_symbol_url?: string | null }
}

export interface FlightSearchQuery {
  origin?: string | null
  destination?: string | null
  date?: string | null
  returnDate?: string | null
  maxPrice?: number | null
  passengers?: number
  cabinClass?: "economy" | "premium_economy" | "business" | "first"
}

function defaultDepartureDate(): string {
  const d = new Date()
  d.setDate(d.getDate() + 3)
  return d.toISOString().slice(0, 10)
}

/**
 * Search live flight offers via Duffel's Offer Requests API when DUFFEL_ACCESS_TOKEN is set.
 * Returns null if the token is missing or the request fails so callers can fall back cleanly.
 */
export async function searchDuffelFlights(query: FlightSearchQuery): Promise<Flight[] | null> {
  const token = process.env.DUFFEL_ACCESS_TOKEN
  if (!token) return null

  const originCode = extractIataCode(query.origin)
  const destinationCode = extractIataCode(query.destination)
  if (!originCode || !destinationCode || originCode === destinationCode) {
    return null
  }

  const departureDate = query.date && /^\d{4}-\d{2}-\d{2}$/.test(query.date) ? query.date : defaultDepartureDate()
  const passengerCount = Math.max(1, Math.min(9, query.passengers ?? 1))
  const cabinClass = query.cabinClass ?? "economy"
  const slices = [
    {
      origin: originCode,
      destination: destinationCode,
      departure_date: departureDate,
    },
    ...(query.returnDate && /^\d{4}-\d{2}-\d{2}$/.test(query.returnDate)
      ? [
          {
            origin: destinationCode,
            destination: originCode,
            departure_date: query.returnDate,
          },
        ]
      : []),
  ]

  try {
    const response = await fetch("https://api.duffel.com/air/offer_requests?return_offers=true", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Duffel-Version": "v2",
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        data: {
          slices,
          passengers: Array.from({ length: passengerCount }, () => ({ type: "adult" })),
          cabin_class: cabinClass,
          max_connections: 1,
        },
      }),
      next: { revalidate: 300 },
    })

    if (!response.ok) {
      console.warn(`Duffel API returned ${response.status}`)
      return null
    }

    const payload = (await response.json()) as { data?: { offers?: DuffelOffer[] } }
    const offers = payload?.data?.offers ?? []
    if (offers.length === 0) return null

    const nowIso = new Date().toISOString()

    const normalized: Flight[] = offers
      .slice(0, 25)
      .map((offer): Flight | null => {
        const firstSlice = offer.slices?.[0]
        const firstSeg = firstSlice?.segments?.[0]
        const lastSeg = firstSlice?.segments?.[firstSlice.segments.length - 1]
        if (!firstSeg || !lastSeg) return null

        const carrier = firstSeg.marketing_carrier || firstSeg.operating_carrier || offer.owner
        const carrierCode = carrier?.iata_code || "XX"
        const carrierName = carrier?.name || "Partner Airline"
        const flightNum = firstSeg.marketing_carrier_flight_number || firstSeg.operating_carrier_flight_number || "100"

        const currentPrice = Number(offer.total_amount)
        if (Number.isNaN(currentPrice) || currentPrice <= 0) return null
        if (typeof query.maxPrice === "number" && !Number.isNaN(query.maxPrice) && currentPrice > query.maxPrice) {
          return null
        }

        const baseAmount = offer.base_amount ? Number(offer.base_amount) : NaN
        const basePrice = !Number.isNaN(baseAmount) && baseAmount > currentPrice ? baseAmount : Math.round(currentPrice * 1.15)

        const originLabel = firstSeg.origin?.city_name
          ? `${firstSeg.origin.city_name} (${firstSeg.origin.iata_code || originCode})`
          : originCode
        const destLabel = lastSeg.destination?.city_name
          ? `${lastSeg.destination.city_name} (${lastSeg.destination.iata_code || destinationCode})`
          : destinationCode

        return {
          id: `duffel-${offer.id}`,
          airline_id: `duffel-airline-${carrierCode.toLowerCase()}`,
          flight_number: `${carrierCode}${flightNum}`,
          origin: originLabel,
          destination: destLabel,
          departure_time: firstSeg.departing_at,
          arrival_time: lastSeg.arriving_at,
          base_price: basePrice,
          current_price: currentPrice,
          available_seats: 9,
          aircraft_type: firstSeg.aircraft?.name || (firstSlice.segments.length > 1 ? `${firstSlice.segments.length - 1} stop` : "Nonstop"),
          created_at: nowIso,
          updated_at: nowIso,
          airline: {
            id: `duffel-airline-${carrierCode.toLowerCase()}`,
            name: carrierName,
            code: carrierCode,
            logo_url: carrier?.logo_symbol_url ?? null,
            created_at: nowIso,
          },
        }
      })
      .filter((f): f is Flight => f !== null)
      .sort((a, b) => a.current_price - b.current_price)

    return normalized.length > 0 ? normalized : null
  } catch (error) {
    console.warn("Duffel search failed, falling back:", error)
    return null
  }
}

/** Fetch a single live Duffel offer by its prefixed (`duffel-...`) or raw offer ID. */
export async function getDuffelOfferById(id: string): Promise<Flight | null> {
  const token = process.env.DUFFEL_ACCESS_TOKEN
  if (!token) return null

  const offerId = id.startsWith("duffel-") ? id.slice("duffel-".length) : id
  if (!offerId) return null

  try {
    const response = await fetch(`https://api.duffel.com/air/offers/${encodeURIComponent(offerId)}`, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Duffel-Version": "v2",
        Accept: "application/json",
      },
      next: { revalidate: 120 },
    })
    if (!response.ok) return null

    const payload = (await response.json()) as { data?: DuffelOffer }
    const offer = payload?.data
    const firstSlice = offer?.slices?.[0]
    const firstSeg = firstSlice?.segments?.[0]
    const lastSeg = firstSlice?.segments?.[firstSlice.segments.length - 1]
    if (!offer || !firstSeg || !lastSeg) return null

    const nowIso = new Date().toISOString()
    const carrier = firstSeg.marketing_carrier || firstSeg.operating_carrier || offer.owner
    const carrierCode = carrier?.iata_code || "XX"
    const carrierName = carrier?.name || "Partner Airline"
    const flightNum = firstSeg.marketing_carrier_flight_number || firstSeg.operating_carrier_flight_number || "100"
    const currentPrice = Number(offer.total_amount)
    const baseAmount = offer.base_amount ? Number(offer.base_amount) : NaN
    const basePrice = !Number.isNaN(baseAmount) && baseAmount > currentPrice ? baseAmount : Math.round(currentPrice * 1.15)

    return {
      id: `duffel-${offer.id}`,
      airline_id: `duffel-airline-${carrierCode.toLowerCase()}`,
      flight_number: `${carrierCode}${flightNum}`,
      origin: firstSeg.origin?.city_name
        ? `${firstSeg.origin.city_name} (${firstSeg.origin.iata_code || ""})`
        : firstSeg.origin?.iata_code || "",
      destination: lastSeg.destination?.city_name
        ? `${lastSeg.destination.city_name} (${lastSeg.destination.iata_code || ""})`
        : lastSeg.destination?.iata_code || "",
      departure_time: firstSeg.departing_at,
      arrival_time: lastSeg.arriving_at,
      base_price: basePrice,
      current_price: currentPrice,
      available_seats: 9,
      aircraft_type:
        firstSeg.aircraft?.name || (firstSlice.segments.length > 1 ? `${firstSlice.segments.length - 1} stop` : "Nonstop"),
      created_at: nowIso,
      updated_at: nowIso,
      airline: {
        id: `duffel-airline-${carrierCode.toLowerCase()}`,
        name: carrierName,
        code: carrierCode,
        logo_url: carrier?.logo_symbol_url ?? null,
        created_at: nowIso,
      },
    }
  } catch {
    return null
  }
}
