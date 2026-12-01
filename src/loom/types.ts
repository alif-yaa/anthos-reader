// The JSON loom writes for one textual complex: loom/src/exports/textual_complex_json.py, format_version 2.

/** [index of the block, counted through every passage's blocks in order, character offset within
 * that block]. In a verse text a block is a line. */
export type LoomPosition = [block: number, offset: number]

export interface LoomSpan {
  start: LoomPosition
  end: LoomPosition
}

/** One block of a passage: in verse, a line. */
export interface LoomBlock {
  id: string
  text: string
}

/** A passage of the text, and its blocks, in order. */
export interface LoomPassage {
  id: string
  blocks: LoomBlock[]
}

export interface LoomUnit extends LoomSpan {
  id: string
  rank: string
  value: string | null
  parent: string | null
}

export interface LoomSchema {
  kind: string
  units: LoomUnit[]
}

export interface LoomAtom extends LoomSpan {
  text: string
  innermost: Record<string, string> // schema name → unit id
}

export interface LoomAnnotation {
  targets: LoomSpan[]
  tags: string[]
  body: string
}

export interface LoomMetadata {
  title: string | null
  author: string | null
  notes?: { tags: string[] }
}

export interface LoomTextualComplex {
  format: "loom-textual-complex"
  format_version: 2
  name: string | null
  metadata: LoomMetadata
  passages: LoomPassage[]
  schemata: Record<string, LoomSchema>
  atoms: LoomAtom[]
  annotations: Record<string, LoomAnnotation[]>
}
