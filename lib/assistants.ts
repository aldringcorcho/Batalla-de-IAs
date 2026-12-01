export const ASSISTANTS = [
  {
    id: "deepseek",
    label: "DeepSeek",
    name: "Nova",
    provider: "ollama",
    logo: "/logos/deepseek.svg",
  },
  {
    id: "openai",
    label: "ChatGPT",
    name: "Atlas",
    provider: "openai",
    logo: "/logos/openai.svg",
  },
  {
    id: "mistral",
    label: "Mistral",
    name: "Brisa",
    provider: "mistral",
    logo: "/logos/mistral.svg",
  },
] as const

export type Assistant = (typeof ASSISTANTS)[number]
