import { codePoints } from "../material/codePoints"
import type { Stanza } from "../material/types"

/** A line of a poem's shape: its length in code points and its indent level. */
export interface ShapeLine {
  readonly length: number
  readonly indent: number
}

/** A poem's shape, as its lines are long: each line as its length and its indent, stanza by
 * stanza. */
export type Shape = readonly (readonly ShapeLine[])[]

/** A page of a poem as the library sets it: its rows from the top, each a line, or null for the
 * blank row between two stanzas. */
export type Page = readonly (ShapeLine | null)[]

/** One line of a silhouette: where its bar starts, how far down, and how long it is, in pixels. */
export interface Bar {
  readonly x: number
  readonly y: number
  readonly width: number
}

/** How a silhouette is drawn, in pixels: the front sheet's width and height and the inset of its
 * text; how many rows a page holds; how far in one level of indent sets a line; how much of a row
 * a line's bar fills; how far apart the sheets behind stand; how far behind the front they may
 * reach; and how many sheets are drawn one by one before they are drawn as a block. */
export interface Measure {
  readonly width: number
  readonly height: number
  readonly inset: number
  readonly rows: number
  readonly indent: number
  readonly bar: number
  readonly spread: number
  readonly depth: number
  readonly sheets: number
}

/** A poem's silhouette: its first page as bars, each `row` pixels thick, on the front sheet, and
 * what stands behind it: a sheet the front's size for each further page, at its top left corner,
 * the farthest first; or, for more pages than are drawn one by one, a block reaching `block`
 * pixels back and up. `width` and `height` are the whole drawing's, the same for every poem drawn
 * in one measure. */
export interface Silhouette {
  readonly width: number
  readonly height: number
  readonly front: {
    readonly x: number
    readonly y: number
    readonly width: number
    readonly height: number
  }
  readonly row: number
  readonly bars: readonly Bar[]
  readonly sheets: readonly { readonly x: number; readonly y: number }[]
  readonly block: number | null
}

/** A poem's shape, from its stanzas. */
export function shapeOf(stanzas: readonly Stanza[]): Shape {
  return stanzas.map((stanza) =>
    stanza.lines.map((line) => ({ length: codePoints(line.text).length, indent: line.indent })),
  )
}

/** A shape set on pages of `rows` rows, as a printer sets verse: each stanza whole, with a blank
 * row before it when it follows another on the page. A stanza that will not fit in what is left of
 * a page starts the next; one longer than a page starts a page of its own and runs on over as many
 * as it needs. Empty stanzas are passed over; a shape with no lines has no pages. */
export function pagesOf(shape: Shape, rows: number): Page[] {
  const size = Math.max(1, rows)
  const pages: Page[] = []
  let page: (ShapeLine | null)[] = []
  const turn = () => {
    pages.push(page)
    page = []
  }
  for (const stanza of shape) {
    if (stanza.length === 0) continue
    if (page.length > 0 && (stanza.length > size || page.length + 1 + stanza.length > size)) turn()
    if (page.length > 0) page.push(null)
    for (const line of stanza) {
      if (page.length === size) turn()
      page.push(line)
    }
  }
  if (page.length > 0) turn()
  return pages
}

/** The longest line of a page, in code points; 0 for a page with no lines. */
export function longestOf(page: Page): number {
  return Math.max(0, ...page.map((line) => line?.length ?? 0))
}

/** A poem's pages drawn as its silhouette in a measure. Every row has the same height whatever the
 * poem, so a page's lines are as crisp in a long poem as in a short one. A line's bar is as long as
 * the line, on a scale where `longest` code points fill the front sheet's width less its inset and
 * four levels of indent; give every poem of a list the same `longest`, so that their shapes
 * compare. A line with text is never drawn shorter than one pixel; an empty line or a blank row is
 * no bar, but keeps its row. A poem with no pages is an empty front sheet. */
export function silhouetteOf(
  pages: readonly Page[],
  longest: number,
  measure: Measure,
): Silhouette {
  const { width, height, inset, rows, indent, bar, spread, depth, sheets } = measure
  const front = { x: 0, y: depth, width, height }
  const pitch = (height - 2 * inset) / Math.max(1, rows)
  const scale = Math.max(1, width - 2 * inset - 4 * indent) / Math.max(1, longest)
  const bars: Bar[] = []
  ;(pages[0] ?? []).forEach((line, row) => {
    if (line === null || line.length === 0) return
    bars.push({
      x: front.x + inset + Math.min(line.indent, 4) * indent,
      y: round(front.y + inset + row * pitch + (pitch * (1 - bar)) / 2),
      width: Math.max(1, round(line.length * scale)),
    })
  })
  const behind = Math.max(0, pages.length - 1)
  const reach = Math.min(depth, spread * behind)
  const block = behind > sheets ? depth : null
  const step = behind > 0 ? reach / behind : 0
  const drawn =
    block === null
      ? Array.from({ length: behind }, (_, i) => {
          const k = behind - i // the farthest first
          return { x: round(front.x + k * step), y: round(front.y - k * step) }
        })
      : []
  return {
    width: width + depth,
    height: height + depth,
    front,
    row: round(pitch * bar),
    bars,
    sheets: drawn,
    block,
  }
}

function round(n: number): number {
  return Math.round(n * 10) / 10
}
