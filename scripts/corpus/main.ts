// npm run corpus: every text in corpus/ (every folder with a meta.toml) compiled by loom into
// text-data/<id>.json. Nothing in text-data/ is ever removed: a file no text made is reported.

import { spawn } from "node:child_process"
import { existsSync } from "node:fs"
import { readdir, readFile, rename, rm } from "node:fs/promises"
import { join, resolve } from "node:path"
import { idOf, isReadable, notFromCorpus, reportOf, wentWrong, type Outcome } from "./texts.ts"

const ROOT = resolve(import.meta.dirname, "../..")
const CORPUS = join(ROOT, "corpus")
const TEXT_DATA = join(ROOT, "text-data")
const META = "meta.toml"
// What the command writes to, aside, before moving a text into place
const WRITING = ".compiling-"

/** The settings, from .env.local: where loom's synthesis.py is, and the Python to run it. Stops
 * the command, saying what to add, when loom is not set or not there. */
function settings(): { synthesis: string; python: string } {
  const synthesis = process.env.LOOM_SYNTHESIS
  if (synthesis === undefined || synthesis === "") {
    return stop("LOOM_SYNTHESIS is not set: add it to .env.local, as in .env.example")
  }
  if (!existsSync(synthesis)) return stop(`LOOM_SYNTHESIS: no file at ${synthesis}`)
  return { synthesis, python: process.env.LOOM_PYTHON || "python" }
}

/** Every folder under corpus/ holding a meta.toml, at any depth, as its folders from corpus/, in
 * order of their paths. Folders whose names start with "." are passed over. */
async function textFolders(): Promise<string[][]> {
  const found: string[][] = []
  const walk = async (folders: string[]) => {
    const entries = await readdir(join(CORPUS, ...folders), { withFileTypes: true })
    if (entries.some((entry) => entry.isFile() && entry.name === META)) found.push(folders)
    const children = entries
      .filter((entry) => entry.isDirectory() && !entry.name.startsWith("."))
      .map((entry) => entry.name)
      .sort()
    for (const child of children) await walk([...folders, child])
  }
  await walk([])
  return found
}

/** loom run on one text's folder, writing its JSON to `out`: null when it succeeds, or loom's own
 * message when it fails. It is run as a program of its own, its arguments one by one, never
 * through a shell. A Python that cannot be started stops the whole command. */
function compile(
  python: string,
  synthesis: string,
  folder: string,
  out: string,
): Promise<string | null> {
  return new Promise((done) => {
    const loom = spawn(python, [synthesis, folder, "--json", out], {
      stdio: ["ignore", "ignore", "pipe"],
    })
    let errors = ""
    loom.stderr.setEncoding("utf8").on("data", (chunk: string) => (errors += chunk))
    loom.on("error", (error) => stop(`cannot run ${python} (LOOM_PYTHON): ${error.message}`))
    loom.on("close", (code) => {
      if (code === 0) return done(null)
      const message = errors.trim().replace(/^error: /, "")
      done(message === "" ? `loom stopped with code ${code}` : message)
    })
  })
}

/** Whether the file loom wrote is a textual complex the reader reads. */
async function readable(file: string): Promise<boolean> {
  try {
    return isReadable(JSON.parse(await readFile(file, "utf8")))
  } catch {
    return false
  }
}

async function main() {
  const { synthesis, python } = settings()
  // A run stopped half-way may have left a file it was writing
  for (const file of await readdir(TEXT_DATA)) {
    if (file.startsWith(WRITING)) await rm(join(TEXT_DATA, file))
  }

  const compiled: string[] = []
  const failed: { folder: string; id: string; message: string }[] = []
  const refused: { folder: string; problem: string }[] = []
  for (const folders of await textFolders()) {
    const folder = ["corpus", ...folders].join("/")
    const named = idOf(folders)
    if ("problem" in named) {
      refused.push({ folder, problem: named.problem })
      continue
    }
    // Written aside first, and moved into place only once it is a text the reader reads, in one
    // step, so that a failure keeps the file as it was and the reader never sees half a file
    const { id } = named
    const writing = join(TEXT_DATA, `${WRITING}${id}.json`)
    const message = await compile(python, synthesis, join(CORPUS, ...folders), writing)
    if (message === null && (await readable(writing))) {
      await rename(writing, join(TEXT_DATA, `${id}.json`))
      compiled.push(id)
    } else {
      await rm(writing, { force: true })
      failed.push({ folder, id, message: message ?? "loom wrote a file the reader does not read" })
    }
  }

  // A text that failed keeps its file, which is still the corpus's
  const ids = new Set([...compiled, ...failed.map(({ id }) => id)])
  const outcome: Outcome = {
    compiled,
    failed,
    refused,
    notFromCorpus: notFromCorpus(await readdir(TEXT_DATA), ids),
  }
  console.log(reportOf(outcome))
  if (wentWrong(outcome)) process.exitCode = 1
}

function stop(message: string): never {
  console.error(`corpus: ${message}`)
  process.exit(1)
}

await main()
