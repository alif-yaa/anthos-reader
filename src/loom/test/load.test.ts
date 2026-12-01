import { describe, expect, it } from "vitest"
import { parseTextualComplex } from "../load"
import { makeTextualComplex } from "./fixture"

describe("parseTextualComplex: a textual complex this reader understands", () => {
  it("reads loom's format version 2", () => {
    const complex = makeTextualComplex([["one"]])
    expect(parseTextualComplex(complex, "poem.json")).toBe(complex)
  })

  it("refuses an older version, saying which it is and which it reads", () => {
    const older = { ...makeTextualComplex([["one"]]), format_version: 1 }
    expect(() => parseTextualComplex(older, "poem.json")).toThrow(
      "poem.json: format version 1, but this reader reads version 2",
    )
  })

  it("refuses what is not a loom textual complex", () => {
    for (const data of [null, "text", { format: "anthos-practice" }]) {
      expect(() => parseTextualComplex(data, "poem.json")).toThrow(
        "poem.json: not a loom textual complex",
      )
    }
  })
})
