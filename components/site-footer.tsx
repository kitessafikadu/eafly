interface SiteFooterProps {
  className?: string
}

export function SiteFooter({ className = "border-t bg-slate-50 py-8 mt-auto" }: SiteFooterProps) {
  return (
    <footer className={className}>
      <div className="container mx-auto px-4 text-center text-sm text-slate-600">
        <p>&copy; {new Date().getFullYear()} eafly. Making flights affordable for everyone.</p>
      </div>
    </footer>
  )
}
