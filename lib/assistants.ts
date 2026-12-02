export const ASSISTANTS = [
  {
    id: "deepseek",
    label: "DeepSeek",
    name: "Nova",
    provider: "ollama",
    skin: "1606",
    view: "2d",
    roundness: 50,
    color: "#6a4fd6",
    emocion: "angry",
  },
  {
    id: "openai",
    label: "ChatGPT",
    name: "Atlas",
    provider: "openai",
    skin: "1210",
    view: "3d",
    roundness: 100,
    color: "#35a56a",
    emocion: "love",
  },
  {
    id: "mistral",
    label: "Mistral",
    name: "Brisa",
    provider: "mistral",
    skin: "1602",
    view: "3d",
    roundness: 0,
    color: "#2b3445",
    emocion: "observe",
  },
] as const

export type Assistant = (typeof ASSISTANTS)[number]

export function assistantOf(id: string) {
  return ASSISTANTS.find((assistant) => assistant.id === id)!
}
