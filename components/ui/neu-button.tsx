import * as React from "react"

import { cn } from "@/lib/utils"

// Se usa aria-disabled en lugar de disabled para no perder el foco del teclado
function NeuButton({
  className,
  type = "button",
  disabled = false,
  onClick,
  ...props
}: React.ComponentProps<"button">) {
  return (
    <button
      type={type}
      aria-disabled={disabled}
      onClick={(event) => {
        if (disabled) event.preventDefault()
        else onClick?.(event)
      }}
      className={cn(
        "h-10 cursor-pointer rounded-full bg-neu px-4 text-sm font-medium text-foreground shadow-neu-sm outline-none focus-visible:ring-2 focus-visible:ring-ring active:shadow-neu-inset aria-disabled:cursor-not-allowed aria-disabled:text-muted-foreground aria-disabled:opacity-50 aria-disabled:shadow-none aria-pressed:shadow-neu-inset",
        className
      )}
      {...props}
    />
  )
}

export { NeuButton }
