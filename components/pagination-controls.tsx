"use client"

import { Button } from "@/components/ui/button"
import { ChevronLeft, ChevronRight } from "lucide-react"

interface PaginationControlsProps {
  currentPage: number
  totalItems: number
  pageSize: number
  onPageChange: (page: number) => void
  accent?: "sky" | "emerald"
}

export function PaginationControls({
  currentPage,
  totalItems,
  pageSize,
  onPageChange,
  accent = "sky",
}: PaginationControlsProps) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize))
  if (totalPages <= 1) return null

  const activeClass =
    accent === "emerald"
      ? "bg-emerald-600 text-white shadow-sm hover:bg-emerald-700"
      : "bg-sky-600 text-white shadow-sm hover:bg-sky-700"

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1)

  return (
    <nav
      aria-label="Pagination"
      className="flex flex-wrap items-center justify-center gap-2 pt-6"
    >
      <Button
        type="button"
        variant="outline"
        size="icon"
        className="h-9 w-9 rounded-full bg-white"
        onClick={() => onPageChange(Math.max(1, currentPage - 1))}
        disabled={currentPage <= 1}
        aria-label="Previous page"
      >
        <ChevronLeft className="h-4 w-4" />
      </Button>

      <div className="flex items-center gap-1.5">
        {pages.map((page) => {
          const isActive = page === currentPage
          return (
            <button
              key={page}
              type="button"
              onClick={() => onPageChange(page)}
              aria-label={`Page ${page}`}
              aria-current={isActive ? "page" : undefined}
              className={`h-9 w-9 rounded-full text-sm font-medium transition-colors flex items-center justify-center ${
                isActive
                  ? activeClass
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              {page}
            </button>
          )
        })}
      </div>

      <Button
        type="button"
        variant="outline"
        size="icon"
        className="h-9 w-9 rounded-full bg-white"
        onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
        disabled={currentPage >= totalPages}
        aria-label="Next page"
      >
        <ChevronRight className="h-4 w-4" />
      </Button>
    </nav>
  )
}
