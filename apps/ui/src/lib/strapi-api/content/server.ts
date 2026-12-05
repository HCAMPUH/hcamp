import "server-only"

import { strapiCacheTag } from "@repo/shared-data"
import type { UID } from "@repo/strapi-types"
import { draftMode } from "next/headers"
import type { Locale } from "next-intl"

import { logNonBlockingError } from "@/lib/logging"
import { PublicStrapiClient } from "@/lib/strapi-api"
import type { CustomFetchOptions } from "@/types/general"

// ------ Page fetching functions
export async function fetchPage(
  fullPath: string,
  locale: Locale,
  requestInit?: RequestInit,
  options?: CustomFetchOptions
) {
  const dm = await draftMode()

  try {
    return await PublicStrapiClient.fetchOneByFullPath(
      "api::page.page",
      fullPath,
      {
        locale,
        status: dm.isEnabled ? "draft" : "published",
        populate: { seo: "smart", content: "smart" },
      },
      {
        ...requestInit,
        next: {
          ...requestInit?.next,
          revalidate: requestInit?.next?.revalidate ?? 120,
        },
      },
      options
    )
  } catch (e: unknown) {
    logNonBlockingError({
      message: `Error fetching page '${fullPath}' for locale '${locale}'`,
      error: {
        error: e instanceof Error ? e.message : String(e),
        stack: e instanceof Error ? e.stack : undefined,
      },
    })
  }
}

export async function fetchAllPages(
  uid: Extract<UID.ContentType, "api::page.page"> = "api::page.page",
  locale?: Locale,
  params?: Record<string, unknown>,
  requestInit?: RequestInit
) {
  try {
    return await PublicStrapiClient.fetchAll(
      uid,
      {
        locale,
        fields: ["fullPath", "locale", "updatedAt", "createdAt", "slug"],
        populate: {},
        status: "published",
        ...params,
      },
      requestInit
    )
  } catch (e: unknown) {
    logNonBlockingError({
      message: `Error fetching all pages for locale '${locale}'`,
      error: {
        error: e instanceof Error ? e.message : String(e),
        stack: e instanceof Error ? e.stack : undefined,
      },
    })

    return { data: [] }
  }
}

export async function fetchPost(slug: string, locale: Locale) {
  const dm = await draftMode()

  return PublicStrapiClient.fetchOneBySlug(
    "api::post.post",
    slug,
    {
      locale,
      status: dm.isEnabled ? "draft" : "published",
      populate: { coverImage: true, content: "smart", seo: "smart" },
    },
    {
      next: { revalidate: 120 },
    }
  )
}

export async function fetchAllPosts(locale: Locale) {
  return PublicStrapiClient.fetchAll(
    "api::post.post",
    {
      locale,
      status: "published",
      fields: [
        "title",
        "slug",
        "excerpt",
        "issueDate",
        "eventDate",
        "featured",
        "location",
        "eventTime",
        "eventSpeakers",
      ],
      populate: { coverImage: true },
      sort: { issueDate: "desc" },
    },
    {
      next: { revalidate: 120 },
    }
  )
}

// ------ SEO fetching functions

export async function fetchSeo(
  // eslint-disable-next-line @typescript-eslint/default-param-last
  uid: Extract<
    UID.ContentType,
    "api::page.page" | "api::post.post"
  > = "api::page.page",
  identifier: string | null,
  locale: Locale
) {
  try {
    if (uid === "api::post.post") {
      const localizationFields: ["locale"] = ["locale"]

      return await PublicStrapiClient.fetchOneBySlug(uid, identifier, {
        locale,
        status: "published",
        populate: {
          seo: "smart",
          localizations: {
            fields: localizationFields,
            filters: { publishedAt: { $notNull: true } },
          },
        },
      })
    }

    const localizationFields: ["locale", "fullPath"] = ["locale", "fullPath"]

    return await PublicStrapiClient.fetchOneByFullPath(uid, identifier, {
      locale,
      status: "published",
      populate: {
        seo: "smart",
        localizations: {
          fields: localizationFields,
          filters: { publishedAt: { $notNull: true } },
        },
      },
    })
  } catch (e: unknown) {
    logNonBlockingError({
      message: `Error fetching SEO for '${uid}' with identifier '${identifier}' for locale '${locale}'`,
      error: {
        error: e instanceof Error ? e.message : String(e),
        stack: e instanceof Error ? e.stack : undefined,
      },
    })
  }
}

// A single type that has never been saved returns 404. For SEO Configuration that
// means "not configured yet", so callers fall back to defaults without logging.
const isNotFoundError = (error: unknown) => {
  if (!(error instanceof Error)) {
    return false
  }

  let parsed: unknown
  try {
    parsed = JSON.parse(error.message)
  } catch {
    return false
  }

  return (
    typeof parsed === "object" &&
    parsed !== null &&
    "status" in parsed &&
    parsed.status === 404
  )
}

// Both configuration fetchers are locale-independent and populate only their branch.
// Saves invalidate their shared cache tag; the ten-minute TTL is a fallback.
export async function fetchGlobalMetadata() {
  try {
    const response = await PublicStrapiClient.fetchOne(
      "api::seo-configuration.seo-configuration",
      undefined,
      {
        fields: ["id"],
        populate: {
          globalMetadata: "smart",
        },
      },
      {
        next: {
          revalidate: 600,
          tags: [strapiCacheTag("api::seo-configuration.seo-configuration")],
        },
      }
    )

    return response.data?.globalMetadata ?? null
  } catch (error: unknown) {
    if (isNotFoundError(error)) {
      return null
    }

    logNonBlockingError({
      message: "Error fetching global metadata",
      error: { error: error instanceof Error ? error.message : String(error) },
    })

    return null
  }
}

export async function fetchRobotsConfiguration() {
  try {
    const response = await PublicStrapiClient.fetchOne(
      "api::seo-configuration.seo-configuration",
      undefined,
      {
        fields: ["id"],
        populate: { robotsConfiguration: "smart" },
      },
      {
        next: {
          revalidate: 600,
          tags: [strapiCacheTag("api::seo-configuration.seo-configuration")],
        },
      }
    )

    return response.data?.robotsConfiguration ?? null
  } catch (error: unknown) {
    if (isNotFoundError(error)) {
      return null
    }

    logNonBlockingError({
      message: "Error fetching robots configuration",
      error: { error: error instanceof Error ? error.message : String(error) },
    })

    return null
  }
}

// ------ Navbar fetching functions

export async function fetchNavbar(locale: Locale) {
  try {
    return await PublicStrapiClient.fetchOne(
      "api::navbar.navbar",
      undefined,
      {
        locale,
        populate: {
          logoImage: "smart",
          primaryButtons: "smart",
          emergencyActionPlanLink: "smart",
          navbarItems: "smart",
          navbarLogoRow: "smart",
        },
      },
      {
        next: {
          revalidate: 600, // 10 minutes; tag-revalidated on Strapi publish
          tags: [strapiCacheTag("api::navbar.navbar")],
        },
      }
    )
  } catch (e: unknown) {
    logNonBlockingError({
      message: `Error fetching navbar for locale '${locale}'`,
      error: {
        error: e instanceof Error ? e.message : String(e),
        stack: e instanceof Error ? e.stack : undefined,
      },
    })
  }
}

// ------ Footer fetching functions

export async function fetchFooter(locale: Locale) {
  try {
    return await PublicStrapiClient.fetchOne(
      "api::footer.footer",
      undefined,
      {
        locale,
        populate: {
          sections: "smart",
          logoImage: "smart",
          links: "smart",
        },
      },
      {
        next: {
          revalidate: 600, // 10 minutes; tag-revalidated on Strapi publish
          tags: [strapiCacheTag("api::footer.footer")],
        },
      }
    )
  } catch (e: unknown) {
    logNonBlockingError({
      message: `Error fetching footer for locale '${locale}'`,
      error: {
        error: e instanceof Error ? e.message : String(e),
        stack: e instanceof Error ? e.stack : undefined,
      },
    })
  }
}

// ------ Redirect fetching functions

export async function fetchRedirects() {
  try {
    // fetchAll paginates through every page — a redirect list capped at one
    // page would silently drop redirects beyond the page size (easy to hit
    // after a site migration).
    const response = await PublicStrapiClient.fetchAll(
      "api::redirect.redirect",
      {
        status: "published",
      },
      {
        // Redirects are cached in-process by `src/lib/redirects.ts`. Avoid
        // stacking Next's Data Cache underneath it, because proxy refreshes
        // should decide freshness from the local stale-while-refresh cache.
        cache: "no-store",
      }
    )

    return response.data
  } catch (e: unknown) {
    logNonBlockingError({
      message: "Error fetching redirects",
      error: {
        error: e instanceof Error ? e.message : String(e),
        stack: e instanceof Error ? e.stack : undefined,
      },
    })

    // Rethrow instead of returning [] — the redirect cache must distinguish
    // "no redirects exist" from "Strapi unreachable". An empty list here would
    // be cached and wipe the last known good redirects for a full TTL.
    throw e instanceof Error ? e : new Error(String(e))
  }
}
