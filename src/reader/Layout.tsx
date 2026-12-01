import { useState, type ReactNode } from "react"
import { BackLink } from "../components/BackLink"
import { BottomSheet } from "../components/BottomSheet"
import { Dock } from "../components/Dock"
import { Entry, RunningHead } from "../components/Entry"
import { FolioSide, FolioText } from "../components/Folio"
import { Margin } from "../components/Margin"
import type { PageOrSpread } from "../components/usePlatform"
import { LightToggle } from "../LightToggle"
import type { Poem } from "../material/types"
import { libraryHref } from "../route"

/** Where the reader's parts go. On a spread: the way back to the library and the poem's entry at
 * the left, the page in the poem's column, and the margin at the right, with the tools (whatever is
 * given, and the light toggle) at its head, then the praxis bar and the notes. On a page: the top
 * bar (the way back, and the tools), the entry, the page, and the running head once the entry is
 * scrolled past; the praxis bar and the notes are beside it, as Beside says. The notes are either
 * one open note ("open"), or a list to look through ("list"). Every mode places its parts here, so
 * they are placed alike. While the poem loads, there is no entry. The page keeps its place in both
 * layouts, so that a change of layout never draws it anew. */
export function Layout({
  layout,
  poem,
  tools,
  dev,
  page,
  notes,
  notesAs = "open",
  notesLabel = "Notes",
  notesOpen = false,
  praxisBar,
}: {
  layout: PageOrSpread
  poem?: Poem // the poem whose entry is shown, once it is loaded
  tools?: ReactNode // before the light toggle: the mode toggle
  dev?: ReactNode // over the page, in development only: the dev panel
  page: ReactNode
  notes: ReactNode
  notesAs?: "open" | "list"
  notesLabel?: string // the handle of the notes' sheet, on a page
  notesOpen?: boolean // whether the notes' sheet, on a page, starts open
  praxisBar?: ReactNode
}) {
  // The entry as drawn, for the running head to follow
  const [entryShown, setEntryShown] = useState<HTMLElement | null>(null)
  const back = <BackLink href={libraryHref}>Library</BackLink>
  const toolbar = (
    <div className="folio-tools">
      {tools}
      <LightToggle />
    </div>
  )
  const entry = poem && <Entry ref={setEntryShown} poet={poem.author} title={poem.title} />
  const beside = (
    <Beside
      key="beside"
      layout={layout}
      head={toolbar}
      notes={notes}
      notesAs={notesAs}
      notesLabel={notesLabel}
      notesOpen={notesOpen}
      praxisBar={praxisBar}
    />
  )

  if (layout === "spread") {
    return (
      <>
        <FolioSide key="side">
          {back}
          {entry}
        </FolioSide>
        <FolioText key="text" under={dev}>
          {page}
        </FolioText>
        {beside}
      </>
    )
  }
  return (
    <>
      <FolioText
        key="text"
        top={
          <>
            {back}
            {toolbar}
          </>
        }
        under={dev}
        entry={entry}
      >
        {page}
      </FolioText>
      {poem && <RunningHead key="head" entry={entryShown} poet={poem.author} title={poem.title} />}
      {beside}
    </>
  )
}

/** What goes beside the page. On a spread, the margin: the head at its top, then the praxis bar, if
 * any, then the notes. On a page, the praxis bar, if any, docked at the foot of the screen; an open
 * note in a sheet over it; a list of notes in the sheet with its handle, just above the docked bar.
 * The head is the spread's alone: a page has it in its top bar. */
function Beside({
  layout,
  head,
  notes,
  notesAs,
  notesLabel,
  notesOpen,
  praxisBar,
}: {
  layout: PageOrSpread
  head: ReactNode
  notes: ReactNode
  notesAs: "open" | "list"
  notesLabel: string
  notesOpen: boolean
  praxisBar?: ReactNode
}) {
  if (layout === "spread") {
    return (
      <Margin head={head}>
        {praxisBar}
        {notes}
      </Margin>
    )
  }
  if (praxisBar === undefined) {
    return (
      <BottomSheet label={notesLabel} startsOpen={notesOpen}>
        {notes}
      </BottomSheet>
    )
  }
  if (notesAs === "open") return <Dock sheet={notes}>{praxisBar}</Dock>
  return (
    <>
      <Dock>{praxisBar}</Dock>
      <BottomSheet label={notesLabel} startsOpen={notesOpen}>
        {notes}
      </BottomSheet>
    </>
  )
}
