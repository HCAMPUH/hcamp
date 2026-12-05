import type { Data } from "@repo/strapi-types"

import StrapiLaw from "@/components/page-builder/components/sections/StrapiLaw"

const data = {
  id: 1,
  __component: "sections.law",
  badge: "State Legislation & Safety Mandates",
  title: "Hawaii Concussion Law Requirements",
  description:
    "Under Hawaii Law (Act 197 / Act 262), annual concussion education is mandatory for public and private school athletic staff, coaches, student-athletes, and parents. The law defines mandatory removal from play, immediate evaluation, and strict Return-to-Learn & Return-to-Play protocols before returning to athletic competition.",
  requirements: [
    {
      id: 1,
      title: "Annual Education",
      description:
        "Mandatory training for coaches, parents, and student athletes every school year.",
    },
    {
      id: 2,
      title: "Immediate Removal",
      description:
        "Any athlete showing suspected signs must be removed from play immediately.",
    },
    {
      id: 3,
      title: "Graduated Return",
      description:
        "Stepwise Return-to-Learn and Return-to-Play protocols supervised by medical teams.",
    },
  ],
  links: [
    {
      id: 1,
      type: "external",
      label: "Read Full Statute Details",
      href: "https://www.capitol.hawaii.gov/",
      newTab: true,
      decorations: {
        variant: "default",
        size: "default",
      },
    },
    {
      id: 2,
      type: "external",
      label: "Law Overview One-Pager",
      href: "https://www.capitol.hawaii.gov/",
      newTab: true,
      decorations: {
        variant: "outline",
        size: "default",
      },
    },
  ],
} as unknown as Data.Component<"sections.law">

export default function MockedStrapiLaw() {
  return <StrapiLaw component={data} />
}
