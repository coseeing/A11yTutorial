"use client"

import { useEffect } from "react"

// Freego exercises only: apply the document-language failure after hydration, then
// restore the shared document settings when leaving the exercise.
export function PracticeDocumentState({
  missingLanguage = false,
}: {
  missingLanguage?: boolean
}) {
  useEffect(() => {
    const language = document.documentElement.getAttribute("lang")
    if (missingLanguage) document.documentElement.removeAttribute("lang")
    return () => {
      if (missingLanguage) {
        if (language === null) document.documentElement.removeAttribute("lang")
        else document.documentElement.setAttribute("lang", language)
      }
    }
  }, [missingLanguage])

  return null
}
