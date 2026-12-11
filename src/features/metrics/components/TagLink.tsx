import type { ReactNode } from 'react'
import { Link } from 'react-router'

interface TagLinkProps {
  label: string
  className: string | undefined
  onOpen: () => void
  children: ReactNode
}

export function TagLink({ label, className, onOpen, children }: TagLinkProps) {
  return (
    <Link
      to="/"
      aria-label={label}
      className={className}
      onClick={(event) => {
        // The filters live in memory, so onOpen applies them and navigates itself.
        event.preventDefault()
        onOpen()
      }}
    >
      {children}
    </Link>
  )
}
