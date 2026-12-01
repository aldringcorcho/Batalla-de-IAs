import { ChatSwitcher } from "@/components/chat-switcher"

export default function Page() {
  return (
    <main className="flex h-screen w-screen items-center justify-center overflow-hidden bg-neu p-6">
      <section
        aria-label="Chat de IA"
        className="flex h-full max-h-[720px] w-full max-w-md flex-col rounded-4xl bg-neu p-6 shadow-neu"
      >
        <ChatSwitcher />
      </section>
    </main>
  )
}
