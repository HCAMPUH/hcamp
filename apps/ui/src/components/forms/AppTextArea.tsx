"use client"

import type React from "react"
import { useFormContext } from "react-hook-form"

import { AppFormDescription } from "@/components/forms/AppFormDescription"
import { AppFormLabel } from "@/components/forms/AppFormLabel"
import {
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form"
import { Textarea } from "@/components/ui/textarea"
import { sanitizeTextInput } from "@/lib/sanitize"
import { cn } from "@/lib/styles"

type Props = Omit<
  React.TextareaHTMLAttributes<HTMLTextAreaElement>,
  "className"
> & {
  readonly name: string
  readonly label?: React.ReactNode
  readonly containerClassName?: string
  readonly fieldClassName?: string
  readonly description?: React.ReactNode
}

export function AppTextArea({
  name,
  label,
  containerClassName,
  fieldClassName,
  description,
  ...nativeProps
}: Props) {
  const { control } = useFormContext()

  return (
    <FormField
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <FormItem className={cn(containerClassName)}>
          <AppFormLabel
            fieldState={fieldState}
            label={label}
            required={nativeProps.required}
          />

          <div className="relative flex items-stretch overflow-hidden rounded-md">
            <FormControl>
              <Textarea
                {...field}
                {...nativeProps}
                value={field.value ?? ""}
                onChange={(event) => {
                  field.onChange(
                    sanitizeTextInput(event.target.value, {
                      maxLength: nativeProps.maxLength,
                      trim: false,
                    })
                  )
                }}
                className={cn(
                  "w-full border-neutral-500 ease-in-out",
                  {
                    "border-red-600": fieldState.invalid,
                  },
                  fieldClassName
                )}
              />
            </FormControl>
          </div>

          <AppFormDescription description={description} />

          <FormMessage />
        </FormItem>
      )}
    />
  )
}
