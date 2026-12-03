import type { Flight, PricePrediction } from "@/lib/types/database"

const HOUR_MS = 60 * 60 * 1000
const DAY_MS = 24 * HOUR_MS

function futureIso(daysFromNow: number, hoursOffset: number): string {
  const base = new Date()
  base.setMinutes(0, 0, 0)
  return new Date(base.getTime() + daysFromNow * DAY_MS + hoursOffset * HOUR_MS).toISOString()
}

export function getSampleFlights(): Flight[] {
  const nowIso = new Date().toISOString()

  return [
    {
      id: "sample-aa-1001",
      airline_id: "airline-aa",
      flight_number: "AA1001",
      origin: "New York (JFK)",
      destination: "Los Angeles (LAX)",
      departure_time: futureIso(2, 8),
      arrival_time: futureIso(2, 14),
      base_price: 450,
      current_price: 365,
      available_seats: 42,
      aircraft_type: "Boeing 737 MAX 8",
      created_at: nowIso,
      updated_at: nowIso,
      airline: {
        id: "airline-aa",
        name: "American Airlines",
        code: "AA",
        logo_url: null,
        created_at: nowIso,
      },
    },
    {
      id: "sample-dl-2004",
      airline_id: "airline-dl",
      flight_number: "DL2004",
      origin: "Los Angeles (LAX)",
      destination: "Miami (MIA)",
      departure_time: futureIso(3, 10),
      arrival_time: futureIso(3, 15.5),
      base_price: 380,
      current_price: 310,
      available_seats: 28,
      aircraft_type: "Airbus A321neo",
      created_at: nowIso,
      updated_at: nowIso,
      airline: {
        id: "airline-dl",
        name: "Delta Air Lines",
        code: "DL",
        logo_url: null,
        created_at: nowIso,
      },
    },
    {
      id: "sample-ua-3012",
      airline_id: "airline-ua",
      flight_number: "UA3012",
      origin: "Chicago (ORD)",
      destination: "San Francisco (SFO)",
      departure_time: futureIso(4, 7),
      arrival_time: futureIso(4, 11.5),
      base_price: 340,
      current_price: 279,
      available_seats: 64,
      aircraft_type: "Boeing 787-9",
      created_at: nowIso,
      updated_at: nowIso,
      airline: {
        id: "airline-ua",
        name: "United Airlines",
        code: "UA",
        logo_url: null,
        created_at: nowIso,
      },
    },
    {
      id: "sample-ba-0178",
      airline_id: "airline-ba",
      flight_number: "BA178",
      origin: "New York (JFK)",
      destination: "London (LHR)",
      departure_time: futureIso(5, 19),
      arrival_time: futureIso(6, 2),
      base_price: 780,
      current_price: 645,
      available_seats: 19,
      aircraft_type: "Boeing 777-300ER",
      created_at: nowIso,
      updated_at: nowIso,
      airline: {
        id: "airline-ba",
        name: "British Airways",
        code: "BA",
        logo_url: null,
        created_at: nowIso,
      },
    },
    {
      id: "sample-af-0007",
      airline_id: "airline-af",
      flight_number: "AF007",
      origin: "New York (JFK)",
      destination: "Paris (CDG)",
      departure_time: futureIso(6, 17),
      arrival_time: futureIso(7, 0.5),
      base_price: 740,
      current_price: 690,
      available_seats: 33,
      aircraft_type: "Airbus A350-900",
      created_at: nowIso,
      updated_at: nowIso,
      airline: {
        id: "airline-af",
        name: "Air France",
        code: "AF",
        logo_url: null,
        created_at: nowIso,
      },
    },
    {
      id: "sample-ek-0202",
      airline_id: "airline-ek",
      flight_number: "EK202",
      origin: "New York (JFK)",
      destination: "Dubai (DXB)",
      departure_time: futureIso(7, 23),
      arrival_time: futureIso(8, 11.5),
      base_price: 1120,
      current_price: 950,
      available_seats: 14,
      aircraft_type: "Airbus A380",
      created_at: nowIso,
      updated_at: nowIso,
      airline: {
        id: "airline-ek",
        name: "Emirates",
        code: "EK",
        logo_url: null,
        created_at: nowIso,
      },
    },
    {
      id: "sample-nh-0109",
      airline_id: "airline-nh",
      flight_number: "NH109",
      origin: "San Francisco (SFO)",
      destination: "Tokyo (HND)",
      departure_time: futureIso(8, 12),
      arrival_time: futureIso(8, 23),
      base_price: 980,
      current_price: 840,
      available_seats: 27,
      aircraft_type: "Boeing 787-8",
      created_at: nowIso,
      updated_at: nowIso,
      airline: {
        id: "airline-nh",
        name: "ANA",
        code: "NH",
        logo_url: null,
        created_at: nowIso,
      },
    },
    {
      id: "sample-sw-1420",
      airline_id: "airline-wn",
      flight_number: "WN1420",
      origin: "Austin (AUS)",
      destination: "Denver (DEN)",
      departure_time: futureIso(3, 14),
      arrival_time: futureIso(3, 16.5),
      base_price: 210,
      current_price: 168,
      available_seats: 51,
      aircraft_type: "Boeing 737-800",
      created_at: nowIso,
      updated_at: nowIso,
      airline: {
        id: "airline-wn",
        name: "Southwest Airlines",
        code: "WN",
        logo_url: null,
        created_at: nowIso,
      },
    },
    {
      id: "sample-et-0500",
      airline_id: "airline-et",
      flight_number: "ET500",
      origin: "Addis Ababa (ADD)",
      destination: "Washington (IAD)",
      departure_time: futureIso(5, 22),
      arrival_time: futureIso(6, 12.5),
      base_price: 960,
      current_price: 815,
      available_seats: 36,
      aircraft_type: "Boeing 787-9",
      created_at: nowIso,
      updated_at: nowIso,
      airline: {
        id: "airline-et",
        name: "Ethiopian Airlines",
        code: "ET",
        logo_url: null,
        created_at: nowIso,
      },
    },
  ]
}

export function filterSampleFlights(
  flights: Flight[],
  filters: { origin?: string | null; destination?: string | null; date?: string | null; maxPrice?: number | null },
): Flight[] {
  return flights.filter((flight) => {
    if (filters.origin && !flight.origin.toLowerCase().includes(filters.origin.toLowerCase())) {
      return false
    }
    if (filters.destination && !flight.destination.toLowerCase().includes(filters.destination.toLowerCase())) {
      return false
    }
    if (filters.date) {
      const flightDate = flight.departure_time.slice(0, 10)
      if (flightDate !== filters.date) {
        return false
      }
    }
    if (typeof filters.maxPrice === "number" && !Number.isNaN(filters.maxPrice) && flight.current_price > filters.maxPrice) {
      return false
    }
    return true
  })
}

export function getSampleFlightById(id: string): Flight | undefined {
  return getSampleFlights().find((flight) => flight.id === id)
}

export function getSamplePredictionsForFlight(flight: Flight): PricePrediction[] {
  const offsets = [-0.04, -0.02, -0.05, -0.03, 0.01, 0.03, 0.05]
  return offsets.map((offset, index) => ({
    id: `${flight.id}-pred-${index + 1}`,
    flight_id: flight.id,
    predicted_price: Math.round(flight.current_price * (1 + offset) * 100) / 100,
    prediction_date: futureIso(index + 1, 9),
    confidence_score: Math.round((0.92 - index * 0.04) * 100) / 100,
    factors: {
      demandLevel: index < 3 ? "medium" : "high",
      historicalTrend: offset < 0 ? "decreasing" : "increasing",
    },
    created_at: new Date().toISOString(),
  }))
}
