"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Menu, X } from "lucide-react"

interface MobileNavProps {
  active?: "flights" | "predictions" | "marketplace" | "dashboard"
  isAuthenticated: boolean
}

export function MobileNav({ active, isAuthenticated }: MobileNavProps) {
  const [open, setOpen] = useState(false)
  const [signingOut, setSigningOut] = useState(false)
  const router = useRouter()

  const handleSignOut = async () => {
    setSigningOut(true)
    const supabase = createClient()
    await supabase.auth.signOut()
    setOpen(false)
    router.push("/")
    router.refresh()
  }

  return (
    <div className="md:hidden">
      <Button
        variant="ghost"
        size="icon"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
      >
        {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </Button>

      {open && (
        <div className="absolute left-0 right-0 top-16 z-50 border-b bg-white shadow-lg px-4 py-4 space-y-3">
          <div className="flex flex-col space-y-1">
            <Link
              href="/flights"
              onClick={() => setOpen(false)}
              className={`rounded-md px-3 py-2 text-sm font-medium ${
                active === "flights" ? "bg-sky-50 text-sky-700" : "text-slate-700 hover:bg-slate-100"
              }`}
            >
              Flights
            </Link>
            <Link
              href="/predictions"
              onClick={() => setOpen(false)}
              className={`rounded-md px-3 py-2 text-sm font-medium ${
                active === "predictions" ? "bg-violet-50 text-violet-700" : "text-slate-700 hover:bg-slate-100"
              }`}
            >
              Predictions
            </Link>
            <Link
              href="/marketplace"
              onClick={() => setOpen(false)}
              className={`rounded-md px-3 py-2 text-sm font-medium ${
                active === "marketplace" ? "bg-emerald-50 text-emerald-700" : "text-slate-700 hover:bg-slate-100"
              }`}
            >
              Marketplace
            </Link>
          </div>

          <div className="border-t pt-3 flex flex-col gap-2">
            {isAuthenticated ? (
              <>
                <Link href="/dashboard" onClick={() => setOpen(false)}>
                  <Button variant={active === "dashboard" ? "default" : "outline"} className="w-full">
                    Dashboard
                  </Button>
                </Link>
                <Button
                  variant="ghost"
                  className="w-full text-red-600 hover:text-red-700 hover:bg-red-50"
                  onClick={handleSignOut}
                  disabled={signingOut}
                >
                  {signingOut ? "Signing out..." : "Sign out"}
                </Button>
              </>
            ) : (
              <>
                <Link href="/auth/login" onClick={() => setOpen(false)}>
                  <Button variant="outline" className="w-full">
                    Sign in
                  </Button>
                </Link>
                <Link href="/auth/sign-up" onClick={() => setOpen(false)}>
                  <Button className="w-full">Sign up</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
