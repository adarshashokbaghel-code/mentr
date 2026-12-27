import * as React from "react"

import { cn } from "@/lib/utils"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "h-11 w-full min-w-0 rounded-lg border border-hairline bg-white px-3 py-2 text-base text-ink shadow-none transition-[color,box-shadow] outline-none selection:bg-coral-wash selection:text-ink file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-ink placeholder:text-muted disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
        "focus-visible:border-coral focus-visible:ring-2 focus-visible:ring-coral/20",
        "aria-invalid:border-coral aria-invalid:ring-2 aria-invalid:ring-coral/20",
        className
      )}
      {...props}
    />
  )
}

export { Input }
