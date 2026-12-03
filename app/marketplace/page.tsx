import { createClient } from "@/lib/supabase/server"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Package, Plus } from "lucide-react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { DeliveryRequestsList } from "@/components/delivery-requests-list"
import { TravelerOffersList } from "@/components/traveler-offers-list"
import { MarketplaceFilters } from "@/components/marketplace-filters"
import { SiteHeader } from "@/components/site-header"
import { SiteFooter } from "@/components/site-footer"

export default async function MarketplacePage({
  searchParams,
}: {
  searchParams: Promise<{ origin?: string; destination?: string; type?: string }>
}) {
  const resolvedParams = await searchParams
  const supabase = await createClient()

  // Get current user if logged in
  const {
    data: { user },
  } = await supabase.auth.getUser()

  // Fetch delivery requests
  let requestsQuery = supabase
    .from("delivery_requests")
    .select(
      `
      *,
      requester:profiles!delivery_requests_requester_id_fkey(*)
    `,
    )
    .eq("status", "open")
    .order("created_at", { ascending: false })
    .limit(30)

  if (resolvedParams.origin) {
    requestsQuery = requestsQuery.ilike("origin", `%${resolvedParams.origin}%`)
  }
  if (resolvedParams.destination) {
    requestsQuery = requestsQuery.ilike("destination", `%${resolvedParams.destination}%`)
  }
  if (resolvedParams.type === "paid" || resolvedParams.type === "voluntary") {
    requestsQuery = requestsQuery.eq("delivery_type", resolvedParams.type)
  }

  // Fetch traveler offers
  let offersQuery = supabase
    .from("traveler_offers")
    .select(
      `
      *,
      traveler:profiles!traveler_offers_traveler_id_fkey(*),
      flight:flights(*, airline:airlines(*))
    `,
    )
    .eq("status", "available")
    .order("travel_date", { ascending: true })
    .limit(30)

  if (resolvedParams.origin) {
    offersQuery = offersQuery.ilike("origin", `%${resolvedParams.origin}%`)
  }
  if (resolvedParams.destination) {
    offersQuery = offersQuery.ilike("destination", `%${resolvedParams.destination}%`)
  }

  const [{ data: deliveryRequests }, { data: travelerOffers }] = await Promise.all([requestsQuery, offersQuery])

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader active="marketplace" />

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-emerald-50 to-teal-50 py-12">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl">
            <h1 className="text-4xl font-bold text-slate-900 mb-4 text-balance">Delivery Marketplace</h1>
            <p className="text-lg text-slate-700 mb-6 text-pretty">
              Connect with travelers to deliver legal goods across routes. Send packages affordably or earn extra income
              by delivering items on your journey.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link href="/marketplace/create-request">
                <Button className="gap-2">
                  <Plus className="h-4 w-4" />
                  Request Delivery
                </Button>
              </Link>
              <Link href="/marketplace/create-offer">
                <Button variant="outline" className="gap-2 bg-transparent">
                  <Package className="h-4 w-4" />
                  Offer to Deliver
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Marketplace Content */}
      <section className="flex-1 bg-white py-8">
        <div className="container mx-auto px-4">
          <MarketplaceFilters
            initialOrigin={resolvedParams.origin}
            initialDestination={resolvedParams.destination}
            initialType={resolvedParams.type}
          />
          <Tabs defaultValue="requests" className="w-full">
            <TabsList className="grid w-full max-w-md grid-cols-2">
              <TabsTrigger value="requests">
                Delivery Requests ({deliveryRequests?.length ?? 0})
              </TabsTrigger>
              <TabsTrigger value="travelers">
                Traveler Offers ({travelerOffers?.length ?? 0})
              </TabsTrigger>
            </TabsList>
            <TabsContent value="requests" className="mt-6">
              <DeliveryRequestsList requests={deliveryRequests || []} currentUserId={user?.id} />
            </TabsContent>
            <TabsContent value="travelers" className="mt-6">
              <TravelerOffersList offers={travelerOffers || []} currentUserId={user?.id} />
            </TabsContent>
          </Tabs>
        </div>
      </section>

      <SiteFooter />
    </div>
  )
}
