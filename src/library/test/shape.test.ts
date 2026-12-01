import { describe, expect, it } from "vitest"
import { longestOf, pagesOf, shapeOf, silhouetteOf, type Measure, type Shape } from "../shape"

/** A stanza of `n` lines, each `length` long. */
const stanza = (n: number, length = 8) => Array.from({ length: n }, () => ({ length, indent: 0 }))

/** A page's rows as the lengths of its lines, and "-" for a blank row. */
const rowsOf = (shape: Shape, rows: number) =>
  pagesOf(shape, rows).map((page) => page.map((line) => (line === null ? "-" : line.length)))

describe("pagesOf: a poem set on pages, as a printer sets verse", () => {
  it("sets whole stanzas on a page, with a blank row between them", () => {
    expect(rowsOf([stanza(2, 3), stanza(2, 5)], 10)).toEqual([[3, 3, "-", 5, 5]])
  })

  it("starts a stanza that will not fit in what is left of a page on the next", () => {
    expect(rowsOf([stanza(4, 1), stanza(4, 2), stanza(4, 3)], 10)).toEqual([
      [1, 1, 1, 1, "-", 2, 2, 2, 2],
      [3, 3, 3, 3],
    ])
  })

  it("starts a stanza longer than a page on a page of its own and runs it on", () => {
    expect(rowsOf([stanza(2, 1), stanza(5, 2), stanza(1, 3)], 4)).toEqual([
      [1, 1],
      [2, 2, 2, 2],
      [2, "-", 3],
    ])
  })

  it("runs a first stanza longer than a page on from the first page, leaving none empty", () => {
    expect(rowsOf([stanza(5, 2)], 3)).toEqual([
      [2, 2, 2],
      [2, 2],
    ])
  })

  it("passes over empty stanzas, and gives a poem with no lines no pages", () => {
    expect(rowsOf([[], stanza(1, 4), []], 5)).toEqual([[4]])
    expect(pagesOf([], 20)).toEqual([])
  })
})

describe("longestOf", () => {
  it("finds a page's longest line, passing over blank rows, and 0 for a page with none", () => {
    expect(longestOf([{ length: 4, indent: 0 }, null, { length: 9, indent: 1 }])).toBe(9)
    expect(longestOf([])).toBe(0)
  })
})

describe("silhouetteOf: the first page on its sheet, and a sheet behind for each further page", () => {
  // A front sheet 30 wide and 26 tall, with 3 of inset: 10 rows of 2, bars filling half a row
  const measure: Measure = {
    width: 30,
    height: 26,
    inset: 3,
    rows: 10,
    indent: 1,
    bar: 0.5,
    spread: 2,
    depth: 8,
    sheets: 3,
  }

  it("draws the first page's lines as bars on the front sheet, set in by their indents", () => {
    const pages = pagesOf(
      [
        [
          { length: 20, indent: 0 },
          { length: 10, indent: 2 },
        ],
      ],
      10,
    )
    const { bars, front, row } = silhouetteOf(pages, 20, measure)
    expect(front).toEqual({ x: 0, y: 8, width: 30, height: 26 })
    expect(row).toBe(1)
    // 20 code points fill the width less the inset and four indents: 30 - 6 - 4
    expect(bars).toEqual([
      { x: 3, y: 11.5, width: 20 },
      { x: 5, y: 13.5, width: 10 },
    ])
  })

  it("keeps every row the same height, however long the poem, and draws only the first page", () => {
    const short = silhouetteOf(pagesOf([stanza(2)], 10), 8, measure)
    const long = silhouetteOf(pagesOf([stanza(4), stanza(4), stanza(4), stanza(4)], 10), 8, measure)
    expect(long.bars.slice(0, 2)).toEqual(short.bars)
    expect(long.bars).toHaveLength(8)
    expect(long.width).toBe(short.width)
    expect(long.height).toBe(short.height)
  })

  it("keeps a blank row between stanzas, and draws no bar for an empty line", () => {
    const pages = pagesOf([[{ length: 0, indent: 0 }, ...stanza(1)], stanza(1)], 10)
    expect(silhouetteOf(pages, 8, measure).bars.map((bar) => bar.y)).toEqual([13.5, 17.5])
  })

  it("stands a sheet behind the front for each further page, up and to the right, the farthest first", () => {
    const pages = pagesOf([stanza(10), stanza(10), stanza(10)], 10)
    const { sheets, block } = silhouetteOf(pages, 8, measure)
    expect(sheets).toEqual([
      { x: 4, y: 4 },
      { x: 2, y: 6 },
    ])
    expect(block).toBeNull()
  })

  it("draws more pages than it draws one by one as a block reaching the whole depth", () => {
    const pages = pagesOf(
      Array.from({ length: 5 }, () => stanza(10)),
      10,
    )
    const { sheets, block } = silhouetteOf(pages, 8, measure)
    expect(sheets).toEqual([])
    expect(block).toBe(8)
  })

  it("draws a poem with no pages as an empty front sheet with nothing behind it", () => {
    const { bars, sheets, block } = silhouetteOf([], 0, measure)
    expect([bars, sheets, block]).toEqual([[], [], null])
  })
})

describe("shapeOf", () => {
  it("measures lines in code points, as loom does, keeping their indents", () => {
    const line = (text: string, indent = 0) => ({
      id: "",
      text,
      indexInSubstrate: 0,
      number: 1,
      indent,
    })
    expect(shapeOf([{ lines: [line("ſtar"), line("𝔊lory be", 1)] }])).toEqual([
      [
        { length: 4, indent: 0 },
        { length: 8, indent: 1 },
      ],
    ])
  })
})
