import "server-only"

import type { Data } from "@repo/strapi-types"
import { FileText, Gavel, Scale } from "lucide-react"

import { Container } from "@/components/elementary/Container"
import StrapiLink from "@/components/page-builder/components/utilities/StrapiLink"
import Typography from "@/components/typography"
import { cn } from "@/lib/styles"
import type { PageBuilderComponentProps } from "@/types/general"

export function StrapiLaw({
  component,
}: PageBuilderComponentProps & {
  component: Data.Component<"sections.law">
}) {
  const { badge, title, description, requirements, links } = component

  return (
    <section
      aria-labelledby={`law-title-${component.id}`}
      className="px-4 py-6 sm:px-6"
    >
      <Container className="from-brand-red via-brand-red relative isolate overflow-hidden rounded-3xl bg-gradient-to-br to-red-950 px-6 py-10 font-sans text-white shadow-xl sm:px-10 lg:px-12 lg:py-12">
        <Scale
          aria-hidden="true"
          className="pointer-events-none absolute -top-12 -right-12 hidden size-80 text-white opacity-10 lg:block"
          strokeWidth={2}
        />

        <div className="relative z-10 max-w-4xl">
          {badge && (
            <div className="border-brand-amber-border bg-brand-amber-background text-brand-amber-foreground mb-5 inline-flex max-w-full items-center gap-2 rounded-full border px-3 py-1">
              <Gavel aria-hidden="true" className="size-3 shrink-0" />
              <Typography
                tag="p"
                variant="small"
                textColor="black"
                fontWeight="semiBold"
                className="text-brand-amber-foreground dark:text-brand-amber-foreground mb-0 tracking-[0.12em] uppercase"
              >
                {badge}
              </Typography>
            </div>
          )}

          <Typography
            id={`law-title-${component.id}`}
            tag="h2"
            variant="heading2"
            textColor="white"
            fontWeight="extraBold"
            className="max-w-3xl !text-3xl leading-tight dark:text-white"
          >
            {title}
          </Typography>

          {description && (
            <Typography
              tag="p"
              variant="large"
              textColor="white"
              className="mt-4 max-w-3xl text-white/90 dark:text-white/90"
            >
              {description}
            </Typography>
          )}

          {requirements && requirements.length > 0 && (
            <ol className="mt-7 grid list-none gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {requirements.map((requirement, index) => (
                <li
                  key={requirement.id}
                  className="rounded-xl border border-white/20 bg-white/10 p-4"
                >
                  {requirement.title && (
                    <Typography
                      tag="h3"
                      variant="medium"
                      textColor="white"
                      fontWeight="bold"
                      className="text-brand-amber-border dark:text-brand-amber-border"
                    >
                      <span aria-hidden="true">{index + 1}. </span>
                      {removeLeadingRequirementNumber(requirement.title)}
                    </Typography>
                  )}
                  <Typography
                    tag="p"
                    variant="medium"
                    textColor="white"
                    className="mt-1.5 text-white/85 dark:text-white/85"
                  >
                    {requirement.description}
                  </Typography>
                </li>
              ))}
            </ol>
          )}

          {links && links.length > 0 && (
            <div className="mt-7 flex flex-wrap gap-3">
              {links.map((link, index) => (
                <StrapiLink
                  key={link.id}
                  component={link}
                  className={cn(
                    "focus-visible:border-brand-amber-border focus-visible:ring-brand-amber-border h-auto min-h-11 max-w-full rounded-xl px-5 py-3 text-left break-words whitespace-normal no-underline focus-visible:ring-offset-2 focus-visible:ring-offset-red-950",
                    index === 0
                      ? "bg-brand-amber-border hover:bg-brand-amber-background font-semibold text-black"
                      : "border border-white/70 bg-white/10 text-white hover:bg-white/20 hover:text-white dark:border-white/70 dark:bg-white/10 dark:text-white dark:hover:bg-white/20 dark:hover:text-white"
                  )}
                >
                  {index === 1 ? (
                    <>
                      <FileText
                        aria-hidden="true"
                        className="size-4 shrink-0"
                      />
                      {link.label}
                    </>
                  ) : (
                    link.label
                  )}
                </StrapiLink>
              ))}
            </div>
          )}
        </div>
      </Container>
    </section>
  )
}

function removeLeadingRequirementNumber(title: string) {
  return title.replace(/^\s*\d+[.)]\s*/, "")
}

StrapiLaw.displayName = "StrapiLaw"

export default StrapiLaw
