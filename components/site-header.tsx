import Link from "next/link"
import { Plane } from "lucide-react"
import { Button } from "@/components/ui/button"

interface SiteHeaderProps {
  active?: "flights" | "predictions" | "marketplace"
  isAuthenticated?: boolean
  showAuthButtons?: boolean
}

export function SiteHeader({ active, isAuthenticated, showAuthButtons = false }: SiteHeaderProps) {
  return (
    <header className="border-b bg-white sticky top-0 z-50">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2">
          <Plane className="h-6 w-6 text-sky-600" />
          <span className="text-xl font-bold text-slate-900">eafly</span>
        </Link>
        <nav className="flex items-center gap-4">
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
          {showAuthButtons && !isAuthenticated ? (
            <>
              <Link href="/auth/login">
                <Button variant="outline" size="sm">
                  Sign in
                </Button>
              </Link>
              <Link href="/auth/sign-up">
                <Button size="sm">Sign up</Button>
              </Link>
            </>
          ) : (
            <Link href="/dashboard">
              <Button variant="outline" size="sm">
                Dashboard
              </Button>
            </Link>
          )}
        </nav>
      </div>
    </header>
  )
}
