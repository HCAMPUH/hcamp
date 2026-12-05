import { describe, expect, it, vi } from "vitest"

// Keep the real routing and createPublicFullPath; only stub what can't load in node.
vi.mock("next-intl/navigation", () => ({
  createNavigation: () => ({}),
}))
vi.mock("@/lib/env-vars", () => ({
  getEnvVar: (name: string) =>
    name === "APP_PUBLIC_URL" ? "https://example.com" : undefined,
}))

import { getMetaAlternates } from "./helpers"

const BASE = "https://example.com"

const localization = (locale: string, fullPath: string) => ({
  locale,
  fullPath,
})

const bothLocales = [localization("cs", "/about"), localization("en", "/about")]

describe("getMetaAlternates", () => {
  it("does not prefix the default-locale homepage", () => {
    expect(
      getMetaAlternates({
        fullPath: "/",
        locale: "en",
        localizations: [localization("cs", "/")],
      })
    ).toEqual({
      canonical: BASE,
      languages: { en: BASE, "x-default": BASE },
    })
  })

  it("does not prefix default-locale subpages", () => {
    expect(
      getMetaAlternates({
        fullPath: "/about",
        locale: "en",
        localizations: bothLocales,
      })
    ).toEqual({
      canonical: `${BASE}/about`,
      languages: { en: `${BASE}/about`, "x-default": `${BASE}/about` },
    })
  })

  it("ignores unsupported locales and localizations without a path", () => {
    expect(
      getMetaAlternates({
        fullPath: "/about",
        locale: "en",
        localizations: [localization("cs", ""), localization("cs", "/o-nas")],
      })?.languages
    ).toEqual({ en: `${BASE}/about`, "x-default": `${BASE}/about` })
  })

  it("returns nothing for routes without a CMS page", () => {
    expect(getMetaAlternates({ fullPath: null, locale: "en" })).toBeUndefined()
  })
})
