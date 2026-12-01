import { useRef, type ReactNode } from "react"
import { useScrolls } from "./useScrolls"
import "./margin.css"

/** The spread layout's margin beside the poem's column: a place to put things, which knows nothing of
 * notes. It is as tall as the window allows. Its head, if given, stays at the top; under it, what it
 * holds scrolls, with no scrollbar: its top and bottom edges fade while more lies beyond them. */
export function Margin({ head, children }: { head?: ReactNode; children: ReactNode }) {
  const scroller = useRef<HTMLDivElement>(null)
  const content = useRef<HTMLDivElement>(null)
  useScrolls(scroller, content)
  return (
    <aside className="margin">
      {head !== undefined && <div className="margin-head">{head}</div>}
      <div className="margin-scroll" ref={scroller}>
        <div className="margin-content" ref={content}>
          {children}
        </div>
      </div>
    </aside>
  )
}
