import { describe, expect, it } from "vitest"
import { makePassages, makeTextualComplex } from "./fixture"
import { SchemaTree, schemaOfKind, spanOf, substrateOf } from "../textualComplex"

const complex = makeTextualComplex([["A Bird, came down", "the 🐦 Walk -", "He did not know"]])

describe("substrateOf and spanOf", () => {
  it("gives the substrate as the passage's blocks, its lines, in order, each with loom's id", () => {
    expect(substrateOf(complex)).toEqual({
      lines: [
        { id: "l1", text: "A Bird, came down" },
        { id: "l2", text: "the 🐦 Walk -" },
        { id: "l3", text: "He did not know" },
      ],
    })
  })

  it("copies only each block's id and text", () => {
    const passages = complex.passages.map((passage) => ({
      ...passage,
      blocks: passage.blocks.map((block) => ({ ...block, other: 1 })),
    }))
    expect(substrateOf({ ...complex, passages }).lines[0]).toStrictEqual({
      id: "l1",
      text: "A Bird, came down",
    })
  })

  it("gives the blocks of every passage, in order, through all of them", () => {
    const two = makePassages([
      { id: "bird", stanzas: [["A Bird, came down"]] },
      { id: "flight", stanzas: [["And he unrolled", "his feathers"]] },
    ])
    expect(substrateOf(two).lines).toEqual([
      { id: "bird.l1", text: "A Bird, came down" },
      { id: "flight.l1", text: "And he unrolled" },
      { id: "flight.l2", text: "his feathers" },
    ])
  })

  it("turns loom's [block, offset] pairs into positions", () => {
    expect(spanOf({ start: [0, 8], end: [2, 2] })).toEqual({
      start: { line: 0, offset: 8 },
      end: { line: 2, offset: 2 },
    })
  })
})

describe("schemaOfKind", () => {
  it("finds the one schema of a kind, with its name", () => {
    expect(schemaOfKind(complex, "display").name).toBe("display")
  })

  it("refuses a kind that is missing or found twice", () => {
    expect(() => schemaOfKind(complex, "metre")).toThrow("no metre schema")
    const twice = {
      ...complex,
      schemata: { a: complex.schemata.display!, b: complex.schemata.display! },
    }
    expect(() => schemaOfKind(twice, "display")).toThrow("several display schemata: a, b")
  })
})

describe("SchemaTree", () => {
  it("gives the roots and each unit's children in order", () => {
    const tree = new SchemaTree(complex.schemata.display!)
    const passage = tree.roots()[0]!
    const stanza = tree.children(passage)[0]!
    expect(passage.id).toBe("vp")
    expect(stanza.id).toBe("s1")
    expect(tree.children(stanza).map((unit) => unit.id)).toEqual(["l1", "l2", "l3"])
  })
})
