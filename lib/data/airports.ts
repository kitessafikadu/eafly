export interface AirportOption {
  code: string
  city: string
  name: string
  country: string
  label: string
}

export const POPULAR_AIRPORTS: AirportOption[] = [
  // North America
  { code: "JFK", city: "New York", name: "John F. Kennedy International", country: "United States", label: "New York (JFK)" },
  { code: "EWR", city: "Newark", name: "Newark Liberty International", country: "United States", label: "Newark (EWR)" },
  { code: "LAX", city: "Los Angeles", name: "Los Angeles International", country: "United States", label: "Los Angeles (LAX)" },
  { code: "ORD", city: "Chicago", name: "O'Hare International", country: "United States", label: "Chicago (ORD)" },
  { code: "SFO", city: "San Francisco", name: "San Francisco International", country: "United States", label: "San Francisco (SFO)" },
  { code: "MIA", city: "Miami", name: "Miami International", country: "United States", label: "Miami (MIA)" },
  { code: "AUS", city: "Austin", name: "Austin-Bergstrom International", country: "United States", label: "Austin (AUS)" },
  { code: "DEN", city: "Denver", name: "Denver International", country: "United States", label: "Denver (DEN)" },
  { code: "IAD", city: "Washington", name: "Washington Dulles International", country: "United States", label: "Washington (IAD)" },
  { code: "ATL", city: "Atlanta", name: "Hartsfield-Jackson Atlanta", country: "United States", label: "Atlanta (ATL)" },
  { code: "DFW", city: "Dallas", name: "Dallas/Fort Worth International", country: "United States", label: "Dallas (DFW)" },
  { code: "SEA", city: "Seattle", name: "Seattle-Tacoma International", country: "United States", label: "Seattle (SEA)" },
  { code: "BOS", city: "Boston", name: "Logan International", country: "United States", label: "Boston (BOS)" },
  { code: "YYZ", city: "Toronto", name: "Toronto Pearson International", country: "Canada", label: "Toronto (YYZ)" },
  { code: "YVR", city: "Vancouver", name: "Vancouver International", country: "Canada", label: "Vancouver (YVR)" },
  { code: "MEX", city: "Mexico City", name: "Benito Juárez International", country: "Mexico", label: "Mexico City (MEX)" },
  // Africa & Middle East
  { code: "ADD", city: "Addis Ababa", name: "Bole International", country: "Ethiopia", label: "Addis Ababa (ADD)" },
  { code: "NBO", city: "Nairobi", name: "Jomo Kenyatta International", country: "Kenya", label: "Nairobi (NBO)" },
  { code: "CAI", city: "Cairo", name: "Cairo International", country: "Egypt", label: "Cairo (CAI)" },
  { code: "JNB", city: "Johannesburg", name: "O.R. Tambo International", country: "South Africa", label: "Johannesburg (JNB)" },
  { code: "LOS", city: "Lagos", name: "Murtala Muhammed International", country: "Nigeria", label: "Lagos (LOS)" },
  { code: "CMN", city: "Casablanca", name: "Mohammed V International", country: "Morocco", label: "Casablanca (CMN)" },
  { code: "DXB", city: "Dubai", name: "Dubai International", country: "UAE", label: "Dubai (DXB)" },
  { code: "DOH", city: "Doha", name: "Hamad International", country: "Qatar", label: "Doha (DOH)" },
  { code: "RUH", city: "Riyadh", name: "King Khalid International", country: "Saudi Arabia", label: "Riyadh (RUH)" },
  { code: "IST", city: "Istanbul", name: "Istanbul Airport", country: "Turkey", label: "Istanbul (IST)" },
  // Europe
  { code: "LHR", city: "London", name: "Heathrow Airport", country: "United Kingdom", label: "London (LHR)" },
  { code: "LGW", city: "London", name: "Gatwick Airport", country: "United Kingdom", label: "London (LGW)" },
  { code: "CDG", city: "Paris", name: "Charles de Gaulle Airport", country: "France", label: "Paris (CDG)" },
  { code: "FRA", city: "Frankfurt", name: "Frankfurt Airport", country: "Germany", label: "Frankfurt (FRA)" },
  { code: "AMS", city: "Amsterdam", name: "Schiphol Airport", country: "Netherlands", label: "Amsterdam (AMS)" },
  { code: "MAD", city: "Madrid", name: "Adolfo Suárez Madrid-Barajas", country: "Spain", label: "Madrid (MAD)" },
  { code: "BCN", city: "Barcelona", name: "Josep Tarradellas Barcelona-El Prat", country: "Spain", label: "Barcelona (BCN)" },
  { code: "FCO", city: "Rome", name: "Leonardo da Vinci-Fiumicino", country: "Italy", label: "Rome (FCO)" },
  { code: "ZRH", city: "Zurich", name: "Zurich Airport", country: "Switzerland", label: "Zurich (ZRH)" },
  // Asia & Oceania
  { code: "HND", city: "Tokyo", name: "Haneda Airport", country: "Japan", label: "Tokyo (HND)" },
  { code: "NRT", city: "Tokyo", name: "Narita International", country: "Japan", label: "Tokyo (NRT)" },
  { code: "ICN", city: "Seoul", name: "Incheon International", country: "South Korea", label: "Seoul (ICN)" },
  { code: "SIN", city: "Singapore", name: "Changi Airport", country: "Singapore", label: "Singapore (SIN)" },
  { code: "HKG", city: "Hong Kong", name: "Hong Kong International", country: "China", label: "Hong Kong (HKG)" },
  { code: "BKK", city: "Bangkok", name: "Suvarnabhumi Airport", country: "Thailand", label: "Bangkok (BKK)" },
  { code: "DEL", city: "Delhi", name: "Indira Gandhi International", country: "India", label: "Delhi (DEL)" },
  { code: "BOM", city: "Mumbai", name: "Chhatrapati Shivaji Maharaj", country: "India", label: "Mumbai (BOM)" },
  { code: "SYD", city: "Sydney", name: "Sydney Kingsford Smith", country: "Australia", label: "Sydney (SYD)" },
  // South America
  { code: "GRU", city: "São Paulo", name: "Guarulhos International", country: "Brazil", label: "São Paulo (GRU)" },
  { code: "BOG", city: "Bogotá", name: "El Dorado International", country: "Colombia", label: "Bogotá (BOG)" },
]

export function searchAirports(query: string, limit = 10): AirportOption[] {
  const q = query.trim().toLowerCase()
  if (!q) return POPULAR_AIRPORTS.slice(0, limit)
  return POPULAR_AIRPORTS.filter(
    (a) =>
      a.code.toLowerCase().includes(q) ||
      a.city.toLowerCase().includes(q) ||
      a.name.toLowerCase().includes(q) ||
      a.country.toLowerCase().includes(q),
  ).slice(0, limit)
}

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
