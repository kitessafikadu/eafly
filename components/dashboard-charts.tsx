"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"

interface DashboardChartsProps {
  bookingsCount: number
  alertsCount: number
  requestsCount: number
  offersCount: number
  spendingSeries: Array<{ label: string; paid: number; saved: number }>
}

const ACTIVITY_COLORS = ["#0284c7", "#d97706", "#059669", "#7c3aed"]

export function DashboardCharts({
  bookingsCount,
  alertsCount,
  requestsCount,
  offersCount,
  spendingSeries,
}: DashboardChartsProps) {
  const activityData = [
    { name: "Bookings", count: bookingsCount },
    { name: "Alerts", count: alertsCount },
    { name: "Requests", count: requestsCount },
    { name: "Offers", count: offersCount },
  ]

  const hasBookings = spendingSeries.length > 0
  const chartSeries = hasBookings
    ? spendingSeries
    : [
        { label: "JFK→LAX", paid: 365, saved: 85 },
        { label: "ADD→IAD", paid: 815, saved: 145 },
        { label: "JFK→LHR", paid: 645, saved: 135 },
        { label: "ORD→SFO", paid: 279, saved: 61 },
      ]

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card className="min-w-0">
        <CardHeader>
          <CardTitle className="text-lg">
            {hasBookings ? "Booking Spend & Fare Savings" : "Sample Route Fare Savings"}
          </CardTitle>
          <CardDescription>
            {hasBookings
              ? "Amount paid vs. savings compared to base airline fares"
              : "Potential savings across featured routes until your first booking"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-56 sm:h-64 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartSeries} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="paidFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0284c7" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#0284c7" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="savedFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="label" tick={{ fontSize: 12, fill: "#64748b" }} />
                <YAxis tickFormatter={(v) => `$${v}`} tick={{ fontSize: 12, fill: "#64748b" }} width={52} />
                <Tooltip
                  formatter={(value: number, name: string) => [
                    `$${Number(value).toFixed(0)}`,
                    name === "paid" ? "Fare Paid" : "Estimated Savings",
                  ]}
                  contentStyle={{ borderRadius: "8px", border: "1px solid #e2e8f0", fontSize: "12px" }}
                />
                <Area type="monotone" dataKey="paid" stroke="#0284c7" strokeWidth={2} fill="url(#paidFill)" />
                <Area type="monotone" dataKey="saved" stroke="#10b981" strokeWidth={2} fill="url(#savedFill)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      <Card className="min-w-0">
        <CardHeader>
          <CardTitle className="text-lg">Account Activity Overview</CardTitle>
          <CardDescription>Distribution across flights, alerts, and delivery marketplace</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-56 sm:h-64 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={activityData} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: "#64748b" }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: "#64748b" }} width={36} />
                <Tooltip
                  formatter={(value: number) => [value, "Items"]}
                  contentStyle={{ borderRadius: "8px", border: "1px solid #e2e8f0", fontSize: "12px" }}
                />
                <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                  {activityData.map((entry, idx) => (
                    <Cell key={entry.name} fill={ACTIVITY_COLORS[idx % ACTIVITY_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
