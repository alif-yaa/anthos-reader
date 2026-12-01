// What npm run corpus decides, apart from reading folders and running loom: a text's id from its
// folders, whether loom's output is a textual complex the reader reads, and the report.

/** What joins a text's folders into its id: dickinson/poem-359 is dickinson_poem-359. */
export const SEPARATOR = "_"

/** What a folder's name may hold: letters, digits and -, never the separator, so that every id
 * leads back to exactly one folder. */
const FOLDER_NAME = /^[A-Za-z0-9-]+$/

/** The loom format and version the reader reads (src/loom/load.ts says the same, and refuses any
 * other with its own message). */
const FORMAT = "loom-textual-complex"
const FORMAT_VERSION = 2

/** A text's id from its folders under corpus/, in order: joined by the separator; or, for a name
 * that breaks the rule, or for corpus/ itself, what is wrong. */
export function idOf(folders: readonly string[]): { id: string } | { problem: string } {
  if (folders.length === 0) {
    return { problem: "corpus/ itself has a meta.toml: a text needs a folder of its own" }
  }
  const wrong = folders.find((name) => !FOLDER_NAME.test(name))
  if (wrong !== undefined) {
    return {
      problem: `the folder name ${JSON.stringify(wrong)} may hold only letters, digits and -`,
    }
  }
  return { id: folders.join(SEPARATOR) }
}

/** Whether parsed JSON is a loom textual complex of the version the reader reads. */
export function isReadable(data: unknown): boolean {
  return (
    typeof data === "object" &&
    data !== null &&
    !Array.isArray(data) &&
    "format" in data &&
    data.format === FORMAT &&
    "format_version" in data &&
    data.format_version === FORMAT_VERSION
  )
}

/** The JSON files in text-data/ that no text of the corpus made, by name, sorted: left as they are,
 * and only reported. Names starting with "." are the command's own, while it writes. */
export function notFromCorpus(files: readonly string[], ids: ReadonlySet<string>): string[] {
  return files
    .filter((file) => file.endsWith(".json") && !file.startsWith("."))
    .filter((file) => !ids.has(file.slice(0, -".json".length)))
    .sort()
}

/** What a run did: the texts compiled, by id; those loom refused, by folder and id, with loom's
 * message; those whose folder names break the rule, by folder, with what is wrong; and the files in
 * text-data/ the corpus did not make. */
export interface Outcome {
  readonly compiled: readonly string[]
  readonly failed: readonly {
    readonly folder: string
    readonly id: string
    readonly message: string
  }[]
  readonly refused: readonly { readonly folder: string; readonly problem: string }[]
  readonly notFromCorpus: readonly string[]
}

/** The report, as printed: how many texts, then each kind of outcome that has any. */
export function reportOf(outcome: Outcome): string {
  const texts = outcome.compiled.length + outcome.failed.length + outcome.refused.length
  const lines = [`corpus: ${texts} ${texts === 1 ? "text" : "texts"}`]
  if (outcome.compiled.length > 0) lines.push(`  compiled  ${outcome.compiled.join(", ")}`)
  for (const { folder, message } of outcome.failed) lines.push(`  failed    ${folder}: ${message}`)
  for (const { folder, problem } of outcome.refused) lines.push(`  refused   ${folder}: ${problem}`)
  if (outcome.notFromCorpus.length > 0) {
    lines.push(`  not from the corpus, left as they are: ${outcome.notFromCorpus.join(", ")}`)
  }
  return lines.join("\n")
}

/** Whether a run went wrong anywhere: a text failed, or a folder broke the rule. */
export function wentWrong(outcome: Outcome): boolean {
  return outcome.failed.length > 0 || outcome.refused.length > 0
}
