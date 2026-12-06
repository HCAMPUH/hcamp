"use client"

import { Accessibility } from "lucide-react"

import { Button } from "@/components/ui/button"

declare global {
  interface Window {
    AccessibilityWidgetAPI?: {
      openWidget: () => void
      on?: (
        eventName: string,
        listener: (event: unknown) => void
      ) => (() => void) | void
    }
  }
}

export function NavbarAccessibilityButton() {
  return (
    <Button
      id="accessibility-trigger"
      variant="ghost"
      size="icon"
      aria-label="Accessibility settings"
      title="Accessibility settings"
      className="text-primary size-10 rounded-full"
    >
      <Accessibility className="size-6" />
    </Button>
  )
}
