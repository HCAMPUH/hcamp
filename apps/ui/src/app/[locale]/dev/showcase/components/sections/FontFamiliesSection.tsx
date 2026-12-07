import ManualItem from "@/app/[locale]/dev/showcase/components/ManualItem"
import Typography from "@/components/typography"

function FontFamiliesSection() {
  return (
    <div className="flex flex-col gap-4">
      <Typography tag="h6">Inter</Typography>
      <ManualItem description='<Typography variant="heading6">Typography showcase example</Typography>'>
        <Typography variant="heading6">Typography showcase example</Typography>
      </ManualItem>
      <Typography variant="small">
        Inter is used for all frontend text, including headings, body copy, and
        long-form content.
      </Typography>
    </div>
  )
}

export default FontFamiliesSection
