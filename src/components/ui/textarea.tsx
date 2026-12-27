import * as React from "react"

import { cn } from "@/lib/utils"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex field-sizing-content min-h-24 w-full rounded-lg border border-hairline bg-white px-3 py-2.5 text-base text-ink shadow-none transition-[color,box-shadow] outline-none placeholder:text-muted focus-visible:border-coral focus-visible:ring-2 focus-visible:ring-coral/20 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-coral aria-invalid:ring-2 aria-invalid:ring-coral/20 md:text-sm",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
