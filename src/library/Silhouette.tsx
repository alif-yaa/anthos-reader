import type { Silhouette as Drawing } from "./shape"

/** How many lines mark the fore-edge of a block of sheets. */
const EDGE_LINES = 5

/** A poem's silhouette: its first page on the front sheet, with the sheets of its further pages
 * behind, or a block with a fore-edge for many. A picture for the eye only, so it says nothing to
 * assistive technology. Edges are drawn on the half pixel, so that they stay sharp. */
export function Silhouette({ silhouette }: { silhouette: Drawing }) {
  const { width, height, front, row, bars, sheets, block } = silhouette
  const at = (x: number, y: number) => `${x + 0.5},${y + 0.5}`
  return (
    <svg
      className="library-shape"
      width={width + 1}
      height={height + 1}
      viewBox={`0 0 ${width + 1} ${height + 1}`}
      aria-hidden="true"
    >
      {sheets.map((sheet, i) => (
        <rect
          key={i}
          className="library-sheet"
          x={sheet.x + 0.5}
          y={sheet.y + 0.5}
          width={front.width}
          height={front.height}
        />
      ))}
      {block !== null && <Block front={front} reach={block} at={at} />}
      <rect
        className="library-sheet"
        x={front.x + 0.5}
        y={front.y + 0.5}
        width={front.width}
        height={front.height}
      />
      <g className="library-bars">
        {bars.map((bar, i) => (
          <rect key={i} x={bar.x + 0.5} y={bar.y + 0.5} width={bar.width} height={row} />
        ))}
      </g>
    </svg>
  )
}

/** Many sheets behind the front, drawn as the block they make: its top and side seen past the
 * front sheet, and the side ruled like a book's fore-edge. */
function Block({
  front,
  reach,
  at,
}: {
  front: Drawing["front"]
  reach: number
  at: (x: number, y: number) => string
}) {
  const { x, y, width, height } = front
  const outline = [
    at(x, y),
    at(x + reach, y - reach),
    at(x + width + reach, y - reach),
    at(x + width + reach, y + height - reach),
    at(x + width, y + height),
  ]
  return (
    <g className="library-block">
      <path d={`M${outline.join(" L")} Z`} />
      {Array.from({ length: EDGE_LINES }, (_, i) => {
        const o = (reach * (i + 1)) / (EDGE_LINES + 1)
        return (
          <line
            key={i}
            x1={x + width + o + 0.5}
            y1={y - o + 0.5}
            x2={x + width + o + 0.5}
            y2={y + height - o + 0.5}
          />
        )
      })}
    </g>
  )
}
