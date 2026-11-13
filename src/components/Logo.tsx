/**
 * Terrafact identity.
 *
 * The mark is a surveyed parcel boundary: six irregular corners, a centroid
 * point where indicators are sampled, and a bearing tick leaving the lower-right
 * corner. The ring plus tick also reads as a "Q", for the IQ in the name. It is
 * deliberately monochrome and geometric so it stays legible at 16 px.
 */

export function LogoMark({ className = 'h-7 w-7' }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} fill="none" aria-hidden focusable="false">
      <path
        d="M8.6 14.2 17.4 6.7 30 9.4 33.3 21.5 24.5 33 10.2 29.1Z"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <circle cx="20.1" cy="19.5" r="2.6" fill="currentColor" />
      <path d="M25.9 29.8 34.4 37.1" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  )
}

export default function Logo({
  className = '',
  markClassName = 'h-7 w-7',
  labelClassName = 'font-sheet text-lg',
  showWordmark = true,
}: {
  className?: string
  markClassName?: string
  labelClassName?: string
  showWordmark?: boolean
}) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <LogoMark className={markClassName} />
      {showWordmark && (
        <span className={`${labelClassName} leading-none tracking-[-0.015em]`}>
          Terra<span className="tracking-[0.01em]">fact</span>
        </span>
      )}
    </span>
  )
}
