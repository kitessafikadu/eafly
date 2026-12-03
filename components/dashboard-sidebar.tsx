"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Bell,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Plane,
  Search,
  Sparkles,
  Ticket,
  UserCircle,
  X,
} from "lucide-react"

interface DashboardSidebarProps {
  userEmail: string
  fullName?: string | null
  isTraveler?: boolean
}

const NAV_ITEMS = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/dashboard/bookings", label: "My Bookings", icon: Ticket, exact: false },
  { href: "/dashboard/alerts", label: "Price Alerts", icon: Bell, exact: false },
  { href: "/dashboard/profile", label: "Profile & Settings", icon: UserCircle, exact: false },
]

const QUICK_LINKS = [
  { href: "/flights", label: "Search Flights", icon: Search },
  { href: "/predictions", label: "AI Predictions", icon: Sparkles },
  { href: "/marketplace", label: "Marketplace", icon: Package },
]

export function DashboardSidebar({ userEmail, fullName, isTraveler }: DashboardSidebarProps) {
  const pathname = usePathname()
  const router = useRouter()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [signingOut, setSigningOut] = useState(false)

  const initials = (fullName || userEmail || "EA")
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()

  const handleSignOut = async () => {
    setSigningOut(true)
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push("/")
    router.refresh()
  }

  const isActive = (href: string, exact: boolean) =>
    exact ? pathname === href : pathname.startsWith(href)

  const navContent = (
    <div className="flex h-full flex-col justify-between p-4">
      <div className="space-y-6">
        {/* Brand */}
        <div className="flex items-center justify-between px-2">
          <Link href="/" className="flex items-center gap-2">
            <Plane className="h-6 w-6 text-sky-600" />
            <span className="text-xl font-bold text-slate-900">eafly</span>
          </Link>
          <button
            type="button"
            className="lg:hidden p-1 text-slate-500 hover:text-slate-900"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* User Card */}
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sky-600 text-sm font-semibold text-white">
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-slate-900">{fullName || "Traveler"}</p>
              <p className="truncate text-xs text-slate-500">{userEmail}</p>
            </div>
          </div>
          {isTraveler && (
            <Badge variant="secondary" className="mt-2.5 w-full justify-center text-xs bg-emerald-50 text-emerald-700 border-emerald-200">
              Verified Traveler
            </Badge>
          )}
        </div>

        {/* Dashboard Navigation */}
        <div className="space-y-1">
          <p className="px-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">Dashboard</p>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            const active = isActive(item.href, item.exact)
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  active
                    ? "bg-sky-50 text-sky-700"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <Icon className={`h-4 w-4 ${active ? "text-sky-600" : "text-slate-400"}`} />
                {item.label}
              </Link>
            )
          })}
        </div>

        {/* Explore Links */}
        <div className="space-y-1">
          <p className="px-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">Explore</p>
          {QUICK_LINKS.map((item) => {
            const Icon = item.icon
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
              >
                <Icon className="h-4 w-4 text-slate-400" />
                {item.label}
              </Link>
            )
          })}
        </div>
      </div>

      {/* Sign Out */}
      <div className="border-t border-slate-200 pt-4">
        <Button
          variant="ghost"
          className="w-full justify-start gap-3 text-slate-600 hover:text-red-600 hover:bg-red-50"
          onClick={handleSignOut}
          disabled={signingOut}
        >
          <LogOut className="h-4 w-4" />
          {signingOut ? "Signing out..." : "Sign out"}
        </Button>
      </div>
    </div>
  )

  return (
    <>
      {/* Mobile Top Bar */}
      <div className="sticky top-0 z-40 flex h-14 items-center justify-between border-b bg-white px-4 lg:hidden">
        <Link href="/" className="flex items-center gap-2">
          <Plane className="h-5 w-5 text-sky-600" />
          <span className="text-lg font-bold text-slate-900">eafly</span>
        </Link>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setMobileOpen(true)}
          aria-label="Open dashboard menu"
          className="gap-2 bg-transparent"
        >
          <Menu className="h-4 w-4" />
          Menu
        </Button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-slate-900/40" onClick={() => setMobileOpen(false)} />
          <aside className="relative z-10 w-72 max-w-[85vw] bg-white shadow-xl">{navContent}</aside>
        </div>
      )}

      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block lg:w-64 lg:shrink-0 border-r border-slate-200 bg-white">
        <div className="sticky top-0 h-screen">{navContent}</div>
      </aside>
    </>
  )
}
