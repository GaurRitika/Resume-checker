import * as React from "react"

/**
 * The pixel width threshold below which the layout is considered "mobile".
 * Matches the `sm` breakpoint in Tailwind CSS.
 */
const MOBILE_BREAKPOINT = 768

/**
 * Custom hook that returns whether the current viewport is in mobile range.
 *
 * Listens for resize changes via `matchMedia` and updates reactively.
 * Uses `MOBILE_BREAKPOINT` (768px) as the cutoff.
 *
 * @returns `true` if the viewport width is less than 768px, `false` otherwise
 */
export function useIsMobile(): boolean {
  const [isMobile, setIsMobile] = React.useState<boolean | undefined>(undefined)

  React.useEffect(() => {
    const mql = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`)
    const onChange = () => {
      setIsMobile(window.innerWidth < MOBILE_BREAKPOINT)
    }
    mql.addEventListener("change", onChange)
    setIsMobile(window.innerWidth < MOBILE_BREAKPOINT)
    return () => mql.removeEventListener("change", onChange)
  }, [])

  return !!isMobile
}
