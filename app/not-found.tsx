import Link from "next/link"
import { Button } from "@/components/ui/button"

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 px-4 text-center">
      <h1 className="text-5xl font-bold text-slate-900 mb-3">404</h1>
      <p className="text-lg text-slate-600 mb-6">
        The flight, booking, or marketplace listing you requested could not be found.
      </p>
      <div className="flex gap-3">
        <Link href="/">
          <Button>Back Home</Button>
        </Link>
        <Link href="/flights">
          <Button variant="outline">Search Flights</Button>
        </Link>
      </div>
    </div>
  )
}
