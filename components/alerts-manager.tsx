"use client"

import { useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { PaginationControls } from "@/components/pagination-controls"
import { Bell, Trash2, Plane } from "lucide-react"

interface AlertItem {
  id: string
  flight_id: string
  email: string
  target_price: number
  is_active: boolean
  created_at: string
  flight?: {
    id: string
    origin: string
    destination: string
    flight_number: string
    current_price: number
    airline?: { name: string } | null
  } | null
}

const PAGE_SIZE = 6

export function AlertsManager({ initialAlerts }: { initialAlerts: AlertItem[] }) {
  const [alerts, setAlerts] = useState(initialAlerts)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [page, setPage] = useState(1)

  const handleDelete = async (id: string) => {
    setDeletingId(id)
    try {
      const res = await fetch(`/api/price-alerts?id=${encodeURIComponent(id)}`, { method: "DELETE" })
      if (res.ok) {
        setAlerts((prev) => prev.filter((a) => a.id !== id))
      }
    } finally {
      setDeletingId(null)
    }
  }

  if (alerts.length === 0) {
    return (
      <Card>
        <CardContent className="text-center py-12">
          <Bell className="h-12 w-12 text-slate-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-slate-900 mb-2">No price alerts yet</h3>
          <p className="text-slate-600 mb-6">
            Open any flight detail page and set a target fare to watch for price drops.
          </p>
          <Link href="/flights">
            <Button>Browse Flights</Button>
          </Link>
        </CardContent>
      </Card>
    )
  }

  return (
    <div>
      <div className="grid gap-4">
        {alerts.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE).map((alert) => {
        const currentPrice = alert.flight?.current_price
        const reached = typeof currentPrice === "number" && currentPrice <= alert.target_price

        return (
          <Card key={alert.id}>
            <CardContent className="p-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Plane className="h-4 w-4 text-sky-600" />
                  <span className="font-semibold text-slate-900">
                    {alert.flight ? `${alert.flight.origin} → ${alert.flight.destination}` : "Watched Flight"}
                  </span>
                  <Badge variant={reached ? "default" : "secondary"} className={reached ? "bg-emerald-600" : ""}>
                    {reached ? "Target Reached!" : alert.is_active ? "Watching" : "Paused"}
                  </Badge>
                </div>
                <p className="text-sm text-slate-600">
                  Target: <span className="font-semibold">${Number(alert.target_price).toFixed(0)}</span>
                  {typeof currentPrice === "number" && (
                    <>
                      {" "}
                      · Current: <span className="font-semibold">${currentPrice.toFixed(0)}</span>
                    </>
                  )}
                  {" "}· Notify: {alert.email}
                </p>
              </div>

              <div className="flex items-center gap-2">
                {alert.flight && (
                  <Link href={`/flights/${alert.flight.id}`}>
                    <Button variant="outline" size="sm">
                      View Flight
                    </Button>
                  </Link>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-red-600 hover:text-red-700 hover:bg-red-50"
                  disabled={deletingId === alert.id}
                  onClick={() => handleDelete(alert.id)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        )
      })}
      </div>
      <PaginationControls
        currentPage={page}
        totalItems={alerts.length}
        pageSize={PAGE_SIZE}
        onPageChange={setPage}
      />
    </div>
  )
}
