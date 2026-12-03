import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import Link from "next/link"
import { DeliveryRequestForm } from "@/components/delivery-request-form"
import { SiteHeader } from "@/components/site-header"
import { SiteFooter } from "@/components/site-footer"

export default async function CreateRequestPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login?next=/marketplace/create-request")
  }

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader active="marketplace" />

      {/* Content */}
      <main className="flex-1 bg-slate-50 py-8">
        <div className="container mx-auto px-4 max-w-2xl">
          <Link href="/marketplace" className="text-sm text-emerald-700 hover:text-emerald-800 mb-4 inline-block">
            ← Back to marketplace
          </Link>
          <div className="mb-6">
            <h1 className="text-3xl font-bold text-slate-900 mb-2">Request a Delivery</h1>
            <p className="text-slate-600">
              Post your delivery request and connect with travelers on your route. All items must be legal and comply
              with airline regulations.
            </p>
          </div>

          <DeliveryRequestForm userId={user.id} />
        </div>
      </main>

      <SiteFooter className="border-t bg-white py-8" />
    </div>
  )
}
