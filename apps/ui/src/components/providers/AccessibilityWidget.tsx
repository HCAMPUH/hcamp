"use client"

import { useEffect } from "react"

const WIDGET_SCRIPT_URL =
  "https://cdn-01.welcomingweb.com/a11y-widget.bundle.js"
const WIDGET_CONTAINER_ID = "a11y-widget-container"
const HIDE_BUTTON_STYLE_ID = "hcamp-hide-a11y-widget-button"
const WIDGET_STATE_KEY = "a11yWidgetState"
const APP_SETTINGS_KEY = "hcamp-accessibility-enabled-features"
const FLIPBOOK_ACCESSIBILITY_FILTER = "--hcamp-pdf-accessibility-filter"
let isWidgetActive = false
let hasActiveSettings = false
let widgetShadowObserver: MutationObserver | null = null
const fixedStyleElements = new WeakSet<HTMLStyleElement>()

function updateFlipbookAccessibilityFilter(root: HTMLElement) {
  const styles = window.getComputedStyle(root)
  const filters = [
    styles.getPropertyValue("--c8-contrast-scale").trim(),
    styles.getPropertyValue("--c8-ai-contrast-filter").trim(),
  ].filter((filter) => filter && filter !== "none")
  const saturation = styles.getPropertyValue("--c8-saturation-scale").trim()

  if (saturation && saturation !== "1" && saturation !== "none") {
    const saturationScale = Number(saturation)
    if (Number.isFinite(saturationScale) && saturationScale >= 0) {
      filters.push(`saturate(${saturationScale})`)
    }
  }

  const filter = filters.join(" ") || "none"
  if (
    root.style.getPropertyValue(FLIPBOOK_ACCESSIBILITY_FILTER).trim() !== filter
  ) {
    root.style.setProperty(FLIPBOOK_ACCESSIBILITY_FILTER, filter)
  }
}

function readWidgetState(value: string | null): Record<string, unknown> {
  if (!value) {
    return {}
  }

  try {
    const state: unknown = JSON.parse(value)
    if (typeof state === "object" && state !== null && !Array.isArray(state)) {
      return Object.fromEntries(Object.entries(state))
    }
  } catch (error) {
    console.warn("Unable to read Welcoming Web accessibility settings", error)
  }

  return {}
}

function getWidgetState(widgetId: string): Record<string, unknown> {
  const widgetState = readWidgetState(
    localStorage.getItem(`${WIDGET_STATE_KEY}::${widgetId}`)
  )

  return Object.keys(widgetState).length
    ? widgetState
    : readWidgetState(localStorage.getItem(WIDGET_STATE_KEY))
}

function getEnabledFeatures(state: Record<string, unknown>): Set<string> {
  return new Set(
    Object.entries(state)
      .filter(
        ([, setting]) =>
          typeof setting === "object" &&
          setting !== null &&
          "enabled" in setting &&
          setting.enabled === true
      )
      .map(([featureId]) => featureId)
  )
}

function getPersistentSettingsKey(widgetId: string): string {
  return `${APP_SETTINGS_KEY}::${widgetId}`
}

function loadEnabledFeatures(widgetId: string): Set<string> {
  const key = getPersistentSettingsKey(widgetId)
  const savedState = localStorage.getItem(key)

  if (savedState) {
    try {
      const featureIds: unknown = JSON.parse(savedState)
      if (
        Array.isArray(featureIds) &&
        featureIds.every((featureId) => typeof featureId === "string")
      ) {
        return new Set(featureIds)
      }
    } catch (error) {
      console.warn("Unable to read saved accessibility feature state", error)
    }
  }

  const enabledFeatures = getEnabledFeatures(getWidgetState(widgetId))
  localStorage.setItem(key, JSON.stringify([...enabledFeatures]))

  return enabledFeatures
}

function fixVendorPropertyPrefixes(shadowRoot: ShadowRoot) {
  for (const style of shadowRoot.querySelectorAll<HTMLStyleElement>(
    ":scope style"
  )) {
    if (fixedStyleElements.has(style)) {
      continue
    }

    const originalCss = style.textContent
    if (!originalCss) {
      continue
    }

    fixedStyleElements.add(style)
    const fixedCss = originalCss
      .replaceAll(
        /(^|[;{])(\s*)webkit-(user-select|appearance)(\s*:)/g,
        "$1$2-webkit-$3$4"
      )
      .replaceAll(
        /(^|[;{])(\s*)(backdrop-filter)(\s*:\s*[^;}]+;?)/g,
        "$1$2-webkit-$3$4$2$3$4"
      )
    if (fixedCss !== originalCss) {
      style.textContent = fixedCss
    }
  }
}

function updateWidgetStyles() {
  const container = document.getElementById(WIDGET_CONTAINER_ID)
  const shadowRoot = container?.shadowRoot

  if (!shadowRoot) {
    return
  }

  fixVendorPropertyPrefixes(shadowRoot)

  if (!widgetShadowObserver) {
    widgetShadowObserver = new MutationObserver(updateWidgetStyles)
    widgetShadowObserver.observe(shadowRoot, { childList: true, subtree: true })
  }

  const hideFloatingButtonRule = hasActiveSettings
    ? ""
    : `button[aria-label="Open Accessibility Widget"] {
      display: none !important;
    }`
  const widgetStyles = `
    @supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
      #a11y-widget .backdrop-filter,
      .backdrop-filter {
        background-color: rgba(0, 0, 0, 0.72) !important;
      }
    }

    #a11y-widget .modal,
    .modal {
      overflow: hidden !important;
      overflow: clip !important;
    }

    ${hideFloatingButtonRule}
  `

  const existingStyle = shadowRoot.getElementById(HIDE_BUTTON_STYLE_ID)
  if (existingStyle) {
    if (existingStyle.textContent !== widgetStyles) {
      existingStyle.textContent = widgetStyles
    }
  } else {
    const style = document.createElement("style")
    style.id = HIDE_BUTTON_STYLE_ID
    style.textContent = widgetStyles
    shadowRoot.append(style)
  }

  if (hasActiveSettings) {
    shadowRoot
      .querySelector<HTMLButtonElement>(
        'button[aria-label="Open Accessibility Widget"]'
      )
      ?.style.removeProperty("display")
  }
}

export default function AccessibilityWidget({
  widgetId,
}: {
  readonly widgetId?: string
}) {
  useEffect(() => {
    if (!widgetId || isWidgetActive) {
      return
    }

    isWidgetActive = true
    const enabledFeatures = loadEnabledFeatures(widgetId)
    hasActiveSettings = enabledFeatures.size > 0
    const root = document.documentElement
    const visualFilterObserver = new MutationObserver(() => {
      updateFlipbookAccessibilityFilter(root)
    })
    visualFilterObserver.observe(root, {
      attributes: true,
      attributeFilter: ["style"],
    })
    updateFlipbookAccessibilityFilter(root)

    const script = document.createElement("script")
    script.src = WIDGET_SCRIPT_URL
    script.dataset.widgetId = widgetId
    script.async = true

    const saveEnabledFeatures = () => {
      localStorage.setItem(
        getPersistentSettingsKey(widgetId),
        JSON.stringify([...enabledFeatures])
      )
      hasActiveSettings = enabledFeatures.size > 0
      updateWidgetStyles()
    }

    const syncEnabledFeatures = () => {
      enabledFeatures.clear()
      for (const featureId of getEnabledFeatures(getWidgetState(widgetId))) {
        enabledFeatures.add(featureId)
      }
      saveEnabledFeatures()
    }

    const updateFeature = (event: unknown, enabled: boolean) => {
      const featureId =
        typeof event === "object" && event !== null && "featureId" in event
          ? event.featureId
          : null

      if (typeof featureId !== "string") {
        syncEnabledFeatures()

        return
      }

      if (enabled) {
        enabledFeatures.add(featureId)
      } else {
        enabledFeatures.delete(featureId)
      }

      saveEnabledFeatures()
    }

    const resetSettings = () => {
      enabledFeatures.clear()
      saveEnabledFeatures()
    }

    const subscriptions: (() => void)[] = []
    const fallbackSubscriptions: [string, EventListener][] = []
    const eventHandlers: [string, (event: unknown) => void][] = [
      ["widget.reset", resetSettings],
      ["language.changed", syncEnabledFeatures],
      ["feature.enabled", (event) => updateFeature(event, true)],
      ["feature.disabled", (event) => updateFeature(event, false)],
      ["profile.enabled", syncEnabledFeatures],
      ["profile.disabled", syncEnabledFeatures],
    ]
    const subscribeToSettingsEvents = () => {
      const widgetApi = window.AccessibilityWidgetAPI

      if (widgetApi?.on) {
        for (const [eventName, handler] of eventHandlers) {
          const unsubscribe = widgetApi.on(eventName, handler)
          if (typeof unsubscribe === "function") {
            subscriptions.push(unsubscribe)
          }
        }

        return
      }

      for (const [eventName, handler] of eventHandlers) {
        const domEventName = `welcomingweb:${eventName}`
        const listener: EventListener = (event) => {
          handler(event instanceof CustomEvent ? event.detail : undefined)
        }
        window.addEventListener(domEventName, listener)
        fallbackSubscriptions.push([domEventName, listener])
      }
    }

    const observer = new MutationObserver(updateWidgetStyles)
    observer.observe(document.body, { childList: true, subtree: true })
    script.addEventListener("load", subscribeToSettingsEvents)
    document.body.append(script)
    updateWidgetStyles()

    return () => {
      script.removeEventListener("load", subscribeToSettingsEvents)
      for (const unsubscribe of subscriptions) {
        unsubscribe()
      }
      for (const [eventName, listener] of fallbackSubscriptions) {
        window.removeEventListener(eventName, listener)
      }
      observer.disconnect()
      visualFilterObserver.disconnect()
      root.style.removeProperty(FLIPBOOK_ACCESSIBILITY_FILTER)
      widgetShadowObserver?.disconnect()
      widgetShadowObserver = null
      script.remove()
      isWidgetActive = false
      hasActiveSettings = false
    }
  }, [widgetId])

  return null
}
