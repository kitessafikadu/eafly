import Link from "next/link"
import { Button } from "@/components/ui/button"
import { SiteHeader } from "@/components/site-header"
import { SiteFooter } from "@/components/site-footer"
import { Search, Package, Users, Brain } from "lucide-react"

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader showAuthButtons isAuthenticated={false} />

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-sky-50 to-slate-100 py-20">
        <div className="container mx-auto px-4">
          <div className="mx-auto max-w-3xl text-center">
            <h1 className="text-5xl font-bold text-slate-900 mb-6 text-balance">Fly Smarter, Pay Less, Connect More</h1>
            <p className="text-xl text-slate-600 mb-8 text-pretty">
              Find the best flight deals with AI-powered price predictions and connect with travelers to deliver goods
              safely and affordably.
            </p>
            <div className="flex justify-center gap-4">
              <Link href="/flights">
                <Button size="lg" className="gap-2">
                  <Search className="h-5 w-5" />
                  Search Flights
                </Button>
              </Link>
              <Link href="/marketplace">
                <Button size="lg" variant="outline" className="gap-2 bg-transparent">
                  <Package className="h-5 w-5" />
                  Browse Marketplace
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center text-slate-900 mb-12">Why Choose eafly?</h2>
          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            <div className="flex flex-col items-center text-center gap-4">
              <div className="rounded-full bg-violet-100 p-4">
                <Brain className="h-8 w-8 text-violet-600" />
              </div>
              <h3 className="text-xl font-semibold text-slate-900">AI Price Predictions</h3>
              <p className="text-slate-600">
                Our AI analyzes millions of data points to predict future ticket prices, so you know the best time to
                book.
              </p>
            </div>
            <div className="flex flex-col items-center text-center gap-4">
              <div className="rounded-full bg-emerald-100 p-4">
                <Package className="h-8 w-8 text-emerald-600" />
              </div>
              <h3 className="text-xl font-semibold text-slate-900">Goods Delivery</h3>
              <p className="text-slate-600">
                Send packages with verified travelers or earn extra income by delivering items on your route.
              </p>
            </div>
            <div className="flex flex-col items-center text-center gap-4">
              <div className="rounded-full bg-sky-100 p-4">
                <Users className="h-8 w-8 text-sky-600" />
              </div>
              <h3 className="text-xl font-semibold text-slate-900">Trusted Community</h3>
              <p className="text-slate-600">
                Join a community of verified travelers with ratings and reviews to ensure safe, reliable service.
              </p>
            </div>
          </div>
        </div>
      </section>

      <SiteFooter />
    </div>
  )
}
