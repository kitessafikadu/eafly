import Link from "next/link"
import { redirect } from "next/navigation"
import { Plane } from "lucide-react"
import { Button } from "@/components/ui/button"
import { MobileNav } from "@/components/mobile-nav"
import { createClient } from "@/lib/supabase/server"

interface SiteHeaderProps {
  active?: "flights" | "predictions" | "marketplace" | "dashboard"
}

export async function SiteHeader({ active }: SiteHeaderProps) {
  let isAuthenticated = false

  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()
    isAuthenticated = Boolean(user)
  } catch {
    isAuthenticated = false
  }

  const handleSignOut = async () => {
    "use server"
    const supabase = await createClient()
    await supabase.auth.signOut()
    redirect("/")
  }

  return (
    <header className="border-b bg-white sticky top-0 z-50">
      <div className="container mx-auto flex h-16 items-center justify-between px-4 gap-4 relative">
        <Link href="/" className="flex items-center gap-2 shrink-0">
          <Plane className="h-6 w-6 text-sky-600" />
          <span className="text-xl font-bold text-slate-900">eafly</span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-5">
          <Link
            href="/flights"
            className={`text-sm font-medium ${active === "flights" ? "text-sky-600" : "text-slate-600 hover:text-slate-900"}`}
          >
            Flights
          </Link>
          <Link
            href="/predictions"
            className={`text-sm font-medium ${active === "predictions" ? "text-violet-600" : "text-slate-600 hover:text-slate-900"}`}
          >
            Predictions
          </Link>
          <Link
            href="/marketplace"
            className={`text-sm font-medium ${active === "marketplace" ? "text-emerald-600" : "text-slate-600 hover:text-slate-900"}`}
          >
            Marketplace
          </Link>

          {isAuthenticated ? (
            <div className="flex items-center gap-2">
              <Link href="/dashboard">
                <Button variant={active === "dashboard" ? "default" : "outline"} size="sm">
                  Dashboard
                </Button>
              </Link>
              <form action={handleSignOut}>
                <Button variant="ghost" size="sm" type="submit">
                  Sign out
                </Button>
              </form>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link href="/auth/login">
                <Button variant="outline" size="sm">
                  Sign in
                </Button>
              </Link>
              <Link href="/auth/sign-up">
                <Button size="sm">Sign up</Button>
              </Link>
            </div>
          )}
        </nav>

        {/* Mobile Nav */}
        <MobileNav active={active} isAuthenticated={isAuthenticated} />
      </div>
    </header>
  )
}
