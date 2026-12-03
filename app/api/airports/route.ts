import { searchAirports } from "@/lib/data/airports"
import { NextResponse } from "next/server"

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const q = searchParams.get("q") || ""
  const limit = Math.min(25, Math.max(1, Number(searchParams.get("limit") || 10)))
  return NextResponse.json({ airports: searchAirports(q, limit) })
}
