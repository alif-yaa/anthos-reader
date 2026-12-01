import { useEffect, useState, type Ref } from "react"
import "./entry.css"

/** The poem's entry: its poet, then its title, which is the page's one heading. */
export function Entry({
  ref,
  poet,
  title,
}: {
  ref?: Ref<HTMLElement>
  poet: string
  title: string
}) {
  return (
    <header ref={ref} className="entry">
      <p className="entry-poet">{poet}</p>
      <h1 className="entry-title">{title}</h1>
    </header>
  )
}

/** The poem's poet and title, held at the top of the screen while its entry (`entry`) is above it,
 * and gone again when the entry comes back. It is for the eye only: the entry's heading already
 * says the same to assistive technology. With no entry, it is never shown. */
export function RunningHead({
  entry,
  poet,
  title,
}: {
  entry: HTMLElement | null
  poet: string
  title: string
}) {
  const shown = useAbove(entry)
  return (
    <div className="running-head" data-shown={shown} aria-hidden="true">
      <span className="running-head-poet">{poet}</span>
      <span className="running-head-dot">·</span>
      <span className="running-head-title">{title}</span>
    </div>
  )
}

/** Whether the element has gone wholly above the top of the screen: not merely out of view, as it
 * is too when it lies below. Followed as the page scrolls; false while there is no element. */
function useAbove(element: HTMLElement | null): boolean {
  const [above, setAbove] = useState(false)
  useEffect(() => {
    if (element === null) return
    const observer = new IntersectionObserver(([seen]) => {
      if (seen === undefined) return
      const top = seen.rootBounds?.top ?? 0
      setAbove(!seen.isIntersecting && seen.boundingClientRect.bottom <= top)
    })
    // An observer reports at once what it first sees, so a new element replaces the old one's answer
    observer.observe(element)
    return () => observer.disconnect()
  }, [element])
  return element !== null && above
}
