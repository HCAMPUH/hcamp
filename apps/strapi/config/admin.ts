import type { UID } from "@strapi/strapi"

import type {
  PreviewContentTypeUID,
  StrapiPreviewConfig,
} from "../types/internals"
import { microsoftSSOProvider } from "./auth-providers"

export default ({ env }) => {
  const strapiPreviewConfig: StrapiPreviewConfig = {
    enabled: env("STRAPI_PREVIEW_ENABLED") === "true",
    previewSecret: env("STRAPI_PREVIEW_SECRET"),
    clientUrl: env("CLIENT_URL"),
    enabledContentTypeUids: ["api::page.page", "api::post.post"],
  }

  return {
    auth: {
      secret: env("ADMIN_JWT_SECRET"),
      providers: [microsoftSSOProvider(env)].filter(Boolean),
    },
    rateLimit: {
      enabled: true,
      interval: { min: 15 },
      max: 5,
      keyGenerator: (ctx) => ctx.request.ip,
    },
    apiToken: {
      salt: env("API_TOKEN_SALT"),
    },
    transfer: {
      token: {
        salt: env("TRANSFER_TOKEN_SALT"),
      },
    },
    preview: {
      enabled: strapiPreviewConfig.enabled,
      config: {
        allowedOrigins: env("CLIENT_URL"),
        handler: async (
          uid: UID.CollectionType | PreviewContentTypeUID,
          { documentId, locale, status }
        ) => {
          // Fetch the complete document from Strapi
          if (
            (uid !== "api::page.page" && uid !== "api::post.post") ||
            !strapiPreviewConfig.enabledContentTypeUids.includes(uid) ||
            typeof strapiPreviewConfig.previewSecret !== "string" ||
            typeof strapiPreviewConfig.clientUrl !== "string"
          ) {
            return null
          }
          // Pass `status` through: the Document Service defaults to "published",
          // so a draft-only (never published) page would otherwise find no row.
          const document = await strapi
            .documents(uid)
            .findOne({ documentId, locale, status })
          const pathname =
            uid === "api::post.post"
              ? `/posts/${(document as { slug?: string })?.slug ?? ""}`
              : (document as { fullPath?: string })?.fullPath
          // Disable preview if the pathname is not found
          if (!pathname || (pathname !== "/" && pathname.endsWith("/"))) {
            return null // returning null disables the preview button in the UI
          }
          // Use Next.js draft mode passing it a secret key and the content-type status
          const urlSearchParams = new URLSearchParams({
            url: pathname,
            locale,
            secret: strapiPreviewConfig.previewSecret,
            status,
          })

          return `${strapiPreviewConfig.clientUrl}/api/preview?${urlSearchParams}`
        },
      },
    },
    watchIgnoreFiles: ["**/config/sync/**"],
  }
}
