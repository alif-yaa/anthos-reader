import { DISPLAY, LINE, STANZA, VERSE_PASSAGE } from "../display"
import { WORD, WORD_TOKENS } from "../toWords"
import type {
  LoomAnnotation,
  LoomMetadata,
  LoomPosition,
  LoomTextualComplex,
  LoomUnit,
} from "../types"

/** A small textual complex for tests, shaped as loom writes one from a display.verse.txt: one verse
 * passage, "vp", whose blocks are the lines of its stanzas, "l1", "l2" and on; a display schema of
 * that passage, its stanzas ("s1", …) and its lines; and one notes set. As in loom's
 * display.verse.txt, a line's leading tabs are its indent: "\tHe did not know" is indented once, and
 * its line unit's value is "1". Its word-tokens schema finds the words as loom finds them: runs of
 * letters, digits and marks, with apostrophes inside. */
export function makeTextualComplex(
  stanzas: string[][],
  options: { annotations?: LoomAnnotation[]; metadata?: Partial<LoomMetadata> } = {},
): LoomTextualComplex {
  return makePassages([{ id: "vp", stanzas }], options)
}

/** A textual complex of several verse passages, each with its id and its stanzas, in order, as loom
 * writes one from a display.txt that names them: each block's id is its passage's, then its line
 * within the passage ("bird.l1"), and positions count blocks through every passage. With one
 * passage named "vp", its ids are left unqualified ("l1"), as a display.verse.txt gives them. */
export function makePassages(
  passages: { id: string; stanzas: string[][] }[],
  options: { annotations?: LoomAnnotation[]; metadata?: Partial<LoomMetadata> } = {},
): LoomTextualComplex {
  const plain = passages.length === 1 && passages[0]!.id === "vp"
  const units: LoomUnit[] = []
  const words: LoomUnit[] = []
  const blocks: { passage: string; id: string; text: string }[] = []

  for (const { id: passage, stanzas } of passages) {
    const prefix = plain ? "" : `${passage}.`

    const first = blocks.length
    const passageUnit: LoomUnit = {
      id: passage,
      rank: VERSE_PASSAGE,
      value: null,
      parent: null,
      start: [first, 0],
      end: [first, 0],
    }
    units.push(passageUnit)
    let line = 0
    stanzas.forEach((stanza, s) => {
      const stanzaId = `${prefix}s${s + 1}`
      const stanzaUnit: LoomUnit = {
        id: stanzaId,
        rank: STANZA,
        value: null,
        parent: passage,
        start: [blocks.length, 0],
        end: [blocks.length, 0],
      }
      units.push(stanzaUnit)
      for (const row of stanza) {
        const text = row.replace(/^\t+/, "")
        const index = blocks.length
        const blockId = `${prefix}l${++line}`
        const end: LoomPosition = [index, Array.from(text).length]
        blocks.push({ passage, id: blockId, text })
        units.push({
          id: blockId,
          rank: LINE,
          value: String(row.length - text.length),
          parent: stanzaId,
          start: [index, 0],
          end,
        })
        stanzaUnit.end = end
        passageUnit.end = end
        words.push(...wordsOf(text, index, blockId))
      }
    })
  }

  return {
    format: "loom-textual-complex",
    format_version: 2,
    name: "fixture",
    metadata: { title: "Fixture", author: "Anon", ...options.metadata },
    passages: passages.map(({ id }) => ({
      id,
      blocks: blocks.filter((block) => block.passage === id).map(({ id, text }) => ({ id, text })),
    })),
    schemata: {
      display: { kind: DISPLAY, units },
      "word-tokens": { kind: WORD_TOKENS, units: words },
    },
    atoms: [],
    annotations: { notes: options.annotations ?? [] },
  }
}

/** A line's words, as loom's word-tokens schema finds them, with offsets in code points. */
function wordsOf(text: string, block: number, blockId: string): LoomUnit[] {
  const found: LoomUnit[] = []
  for (const match of text.matchAll(/[\p{L}\p{N}\p{M}]+(?:['’][\p{L}\p{N}\p{M}]+)*/gu)) {
    const start = Array.from(text.slice(0, match.index)).length
    const end = start + Array.from(match[0]).length
    found.push({
      id: `${blockId}.w${found.length + 1}`,
      rank: WORD,
      value: null,
      parent: null,
      start: [block, start],
      end: [block, end],
    })
  }
  return found
}
