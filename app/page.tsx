import Link from "next/link"
import { Button } from "@/components/ui/button"
import { SiteHeader } from "@/components/site-header"
import { SiteFooter } from "@/components/site-footer"
import { FlightSearch } from "@/components/flight-search"
import { Package, Users, Brain, ArrowRight } from "lucide-react"

const POPULAR_ROUTES = [
  { origin: "New York (JFK)", destination: "Los Angeles (LAX)", label: "JFK → LAX" },
  { origin: "Addis Ababa (ADD)", destination: "Washington (IAD)", label: "ADD → IAD" },
  { origin: "New York (JFK)", destination: "London (LHR)", label: "JFK → LHR" },
  { origin: "Chicago (ORD)", destination: "San Francisco (SFO)", label: "ORD → SFO" },
]

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-sky-50 via-slate-50 to-slate-100 py-16 md:py-20">
        <div className="container mx-auto px-4">
          <div className="mx-auto max-w-3xl text-center mb-10">
            <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-5 text-balance">
              Fly Smarter, Pay Less, Connect More
            </h1>
            <p className="text-lg md:text-xl text-slate-600 text-pretty">
              Search live and featured flights, check quantile AI price forecasts, and connect with verified travelers
              for affordable package delivery.
            </p>
          </div>

          <div className="mx-auto max-w-5xl">
            <FlightSearch />

            <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-sm">
              <span className="text-slate-500 mr-1">Popular routes:</span>
              {POPULAR_ROUTES.map((route) => (
                <Link
                  key={route.label}
                  href={`/flights?origin=${encodeURIComponent(route.origin)}&destination=${encodeURIComponent(route.destination)}`}
                  className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-700 hover:border-sky-300 hover:text-sky-700 transition-colors"
                >
                  {route.label}
                  <ArrowRight className="h-3 w-3" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center text-slate-900 mb-12">Why Choose eafly?</h2>
          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            <Link href="/predictions" className="flex flex-col items-center text-center gap-4 group">
              <div className="rounded-full bg-violet-100 p-4 group-hover:bg-violet-200 transition-colors">
                <Brain className="h-8 w-8 text-violet-600" />
              </div>
              <h3 className="text-xl font-semibold text-slate-900 group-hover:text-violet-700">AI Price Predictions</h3>
              <p className="text-slate-600">
                Booking-window and quantile forecasting show whether to lock in your fare now or wait for a dip.
              </p>
            </Link>
            <Link href="/marketplace" className="flex flex-col items-center text-center gap-4 group">
              <div className="rounded-full bg-emerald-100 p-4 group-hover:bg-emerald-200 transition-colors">
                <Package className="h-8 w-8 text-emerald-600" />
              </div>
              <h3 className="text-xl font-semibold text-slate-900 group-hover:text-emerald-700">Goods Delivery</h3>
              <p className="text-slate-600">
                Send packages with verified travelers or earn extra income by delivering items on your route.
              </p>
            </Link>
            <Link href="/flights" className="flex flex-col items-center text-center gap-4 group">
              <div className="rounded-full bg-sky-100 p-4 group-hover:bg-sky-200 transition-colors">
                <Users className="h-8 w-8 text-sky-600" />
              </div>
              <h3 className="text-xl font-semibold text-slate-900 group-hover:text-sky-700">Trusted Community</h3>
              <p className="text-slate-600">
                Compare airlines, set custom price drop alerts, and travel with a community of rated travelers.
              </p>
            </Link>
          </div>
          <div className="mt-12 flex justify-center gap-4">
            <Link href="/flights">
              <Button size="lg">Browse All Flights</Button>
            </Link>
            <Link href="/marketplace">
              <Button size="lg" variant="outline" className="bg-transparent">
                Explore Marketplace
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <SiteFooter />
    </div>
  )
}
