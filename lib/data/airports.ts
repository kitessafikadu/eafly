export interface AirportOption {
  code: string
  city: string
  name: string
  country: string
  label: string
}

export const POPULAR_AIRPORTS: AirportOption[] = [
  { code: "JFK", city: "New York", name: "John F. Kennedy International", country: "United States", label: "New York (JFK)" },
  { code: "LAX", city: "Los Angeles", name: "Los Angeles International", country: "United States", label: "Los Angeles (LAX)" },
  { code: "ORD", city: "Chicago", name: "O'Hare International", country: "United States", label: "Chicago (ORD)" },
  { code: "SFO", city: "San Francisco", name: "San Francisco International", country: "United States", label: "San Francisco (SFO)" },
  { code: "MIA", city: "Miami", name: "Miami International", country: "United States", label: "Miami (MIA)" },
  { code: "AUS", city: "Austin", name: "Austin-Bergstrom International", country: "United States", label: "Austin (AUS)" },
  { code: "DEN", city: "Denver", name: "Denver International", country: "United States", label: "Denver (DEN)" },
  { code: "IAD", city: "Washington", name: "Washington Dulles International", country: "United States", label: "Washington (IAD)" },
  { code: "ATL", city: "Atlanta", name: "Hartsfield-Jackson Atlanta", country: "United States", label: "Atlanta (ATL)" },
  { code: "LHR", city: "London", name: "Heathrow Airport", country: "United Kingdom", label: "London (LHR)" },
  { code: "CDG", city: "Paris", name: "Charles de Gaulle Airport", country: "France", label: "Paris (CDG)" },
  { code: "FRA", city: "Frankfurt", name: "Frankfurt Airport", country: "Germany", label: "Frankfurt (FRA)" },
  { code: "DXB", city: "Dubai", name: "Dubai International", country: "UAE", label: "Dubai (DXB)" },
  { code: "ADD", city: "Addis Ababa", name: "Bole International", country: "Ethiopia", label: "Addis Ababa (ADD)" },
  { code: "HND", city: "Tokyo", name: "Haneda Airport", country: "Japan", label: "Tokyo (HND)" },
  { code: "SIN", city: "Singapore", name: "Changi Airport", country: "Singapore", label: "Singapore (SIN)" },
]

/** Extract a 3-letter IATA code from user input like "New York (JFK)" or "jfk". */
export function extractIataCode(input?: string | null): string | null {
  if (!input) return null
  const trimmed = input.trim()
  const parenMatch = trimmed.match(/\(([A-Za-z]{3})\)/)
  if (parenMatch) return parenMatch[1].toUpperCase()
  if (/^[A-Za-z]{3}$/.test(trimmed)) return trimmed.toUpperCase()

  const lower = trimmed.toLowerCase()
  const matched = POPULAR_AIRPORTS.find(
    (a) => a.city.toLowerCase().includes(lower) || a.name.toLowerCase().includes(lower),
  )
  return matched ? matched.code : null
}
