import Image from "next/image"

import type { Assistant } from "@/lib/assistants"
import { cn } from "@/lib/utils"

function AiLogo({
  assistant,
  className,
}: {
  assistant: Assistant
  className?: string
}) {
  return (
    <Image
      src={assistant.logo}
      alt=""
      width={16}
      height={16}
      unoptimized
      className={cn(
        "size-4 shrink-0",
        // El logo de OpenAI es negro: se invierte en modo oscuro
        assistant.id === "openai" && "dark:invert",
        className
      )}
    />
  )
}

export { AiLogo }
