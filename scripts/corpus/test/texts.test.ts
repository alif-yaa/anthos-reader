import { describe, expect, it } from "vitest"
import { idOf, isReadable, notFromCorpus, reportOf, wentWrong, type Outcome } from "../texts.ts"

describe("idOf: a text's id from its folders under corpus/", () => {
  it("joins the folders with _", () => {
    expect(idOf(["dickinson", "poem-359"])).toEqual({ id: "dickinson_poem-359" })
    expect(idOf(["herbert", "easter-wings", "temple-1633"])).toEqual({
      id: "herbert_easter-wings_temple-1633",
    })
    expect(idOf(["solo"])).toEqual({ id: "solo" })
  })

  it("refuses a folder name with _, a space, a dot or a letter beyond a to z, naming it", () => {
    for (const name of ["poem_359", "poem 359", "poem.359", "poème"]) {
      expect(idOf(["dickinson", name])).toEqual({
        problem: `the folder name ${JSON.stringify(name)} may hold only letters, digits and -`,
      })
    }
  })

  it("refuses corpus/ itself as a text", () => {
    expect(idOf([])).toHaveProperty("problem")
  })

  it("never gives two different paths the same id", () => {
    expect(idOf(["a-b", "c"])).not.toEqual(idOf(["a", "b-c"]))
  })
})

describe("isReadable: whether loom's output is a textual complex the reader reads", () => {
  it("is true only of loom's format at version 2", () => {
    expect(isReadable({ format: "loom-textual-complex", format_version: 2 })).toBe(true)
    expect(isReadable({ format: "loom-textual-complex", format_version: 1 })).toBe(false)
    expect(isReadable({ format: "anthos-practice", format_version: 2 })).toBe(false)
    expect(isReadable(null)).toBe(false)
    expect(isReadable([])).toBe(false)
  })
})

describe("notFromCorpus: the files in text-data/ no text made", () => {
  it("lists the JSON files no id names, sorted, passing over the command's own and other kinds", () => {
    const files = [
      "zebra.json",
      "dickinson_poem-359.json",
      "a.json",
      ".compiling-x.json",
      "notes.txt",
    ]
    expect(notFromCorpus(files, new Set(["dickinson_poem-359"]))).toEqual(["a.json", "zebra.json"])
  })
})

describe("reportOf and wentWrong: what a run says, and whether it went wrong", () => {
  const clean: Outcome = { compiled: ["a_b", "c_d"], failed: [], refused: [], notFromCorpus: [] }

  it("reports a clean run in two lines", () => {
    expect(reportOf(clean)).toBe("corpus: 2 texts\n  compiled  a_b, c_d")
    expect(wentWrong(clean)).toBe(false)
  })

  it("gives each failure and refusal a line with its folder, and lists files left as they are", () => {
    const outcome: Outcome = {
      compiled: ["a_b"],
      failed: [{ folder: "corpus/a/c", id: "a_c", message: "no display file" }],
      refused: [{ folder: "corpus/a/d_e", problem: "the folder name" }],
      notFromCorpus: ["old.json"],
    }
    expect(reportOf(outcome)).toBe(
      [
        "corpus: 3 texts",
        "  compiled  a_b",
        "  failed    corpus/a/c: no display file",
        "  refused   corpus/a/d_e: the folder name",
        "  not from the corpus, left as they are: old.json",
      ].join("\n"),
    )
    expect(wentWrong(outcome)).toBe(true)
  })

  it("says one text, not one texts", () => {
    expect(reportOf({ ...clean, compiled: ["a_b"] }).split("\n")[0]).toBe("corpus: 1 text")
  })
})
