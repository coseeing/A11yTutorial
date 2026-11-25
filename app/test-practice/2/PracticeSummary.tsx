"use client"

import { useState } from "react"
import { appPath } from "@/lib/app-path"

export function PracticeSummary() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <form onSubmit={(event) => { event.preventDefault(); setOpen(true) }}>
        {/* Freego HM1110104C: intentionally missing image-input alt. */}
        <input id="practice-summary-button" type="image" src={appPath("/practice/course-info.svg")} width="40" height="40" className="h-40 w-40 cursor-pointer rounded-8 bg-teal-700 p-8" />
      </form>
      <p role="status" className="typography-body1 mb-0">{open ? "木製品修繕與衣物修補均提供現場示範及實作。" : ""}</p>
    </>
  )
}
