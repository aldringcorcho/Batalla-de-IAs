"use client"

import * as React from "react"
import { UsersIcon } from "lucide-react"

import { AiLogo } from "@/components/ai-logo"
import { Chat } from "@/components/chat"
import { GroupChat } from "@/components/group-chat"
import { ASSISTANTS } from "@/lib/assistants"
import { cn } from "@/lib/utils"

const TABS = [
  ...ASSISTANTS.map((assistant) => ({
    id: assistant.id,
    label: assistant.label,
    icon: <AiLogo assistant={assistant} />,
    content: <Chat provider={assistant.provider} name={assistant.name} />,
  })),
  {
    id: "group",
    label: "Todas",
    icon: <UsersIcon aria-hidden className="size-4" />,
    content: <GroupChat />,
  },
]

function ChatSwitcher() {
  const [activeId, setActiveId] = React.useState<string>(TABS[0].id)

  return (
    <>
      <div role="group" aria-label="Elegir modo" className="mb-4 flex gap-3">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            aria-pressed={tab.id === activeId}
            onClick={() => setActiveId(tab.id)}
            className={cn(
              "flex h-14 min-w-0 flex-1 cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl text-xs font-medium transition-shadow outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
              tab.id === activeId
                ? "text-foreground shadow-neu-inset"
                : "text-muted-foreground shadow-neu-sm"
            )}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      {/* Todos los chats siguen montados para conservar cada conversación */}
      {TABS.map((tab) => (
        <div
          key={tab.id}
          className={cn(
            "min-h-0 flex-1 flex-col",
            tab.id === activeId ? "flex" : "hidden"
          )}
        >
          {tab.content}
        </div>
      ))}
    </>
  )
}

export { ChatSwitcher }
