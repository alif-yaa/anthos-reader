import type { ReactNode, Ref } from "react"
import type { PageOrSpread, Pointer } from "./usePlatform"
import "./folio.css"

/** The poem's column and, on a spread, the zones beside it: the grid that holds them, marked with
 * the layout and the primary pointer, and leaving room on a page for whatever is docked at its foot.
 * `ref` is what usePlatform measures; `className` lets what holds it arrange it further. */
export function Folio({
  ref,
  layout,
  input,
  className,
  children,
}: {
  ref?: Ref<HTMLDivElement>
  layout: PageOrSpread
  input: Pointer
  className?: string
  children: ReactNode
}) {
  const classes = className === undefined ? "folio" : `folio ${className}`
  return (
    <div ref={ref} className={classes} data-layout={layout} data-input={input}>
      {children}
    </div>
  )
}

/** The poem's column: its top bar, if it has one (the way back on the left, and whatever is given
 * for the right), what goes under the bar, and the page, with the poem's entry, if given, at its
 * head. Each keeps its place whether or not the others are given, so that the page is never drawn
 * anew when the top bar or the entry comes or goes. */
export function FolioText({
  top,
  under,
  entry,
  children,
}: {
  top?: ReactNode
  under?: ReactNode
  entry?: ReactNode
  children: ReactNode
}) {
  return (
    <article className="folio-text">
      {top !== undefined && <div className="folio-top">{top}</div>}
      {under}
      <div className="folio-page">
        {entry}
        {children}
      </div>
    </article>
  )
}

/** The zone at the left of a spread, before the poem's column: the way back, then the poem's entry.
 * It stays in view as the poem scrolls. On a spread too narrow for three zones, it goes over the
 * poem's column instead. */
export function FolioSide({ children }: { children: ReactNode }) {
  return <div className="folio-side">{children}</div>
}

/** A word in the column in place of the poem: "Loading…", or why the text could not be loaded. */
export function Message({ children }: { children: ReactNode }) {
  return <p className="folio-message">{children}</p>
}
