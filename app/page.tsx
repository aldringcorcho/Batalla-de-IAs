import { ChatSwitcher } from "@/components/chat-switcher"

export default function Page() {
  return (
    <main className="flex h-screen w-screen items-center justify-center overflow-hidden bg-neu p-3 sm:p-6">
      <section
        aria-label="Chat de IA"
        className="relative flex h-full max-h-[860px] w-full max-w-3xl flex-col rounded-4xl bg-neu p-4 shadow-neu sm:p-6"
      >
        <ChatSwitcher />
      </section>
    </main>
  )
}
