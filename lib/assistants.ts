export const ASSISTANTS = [
  {
    id: "deepseek",
    label: "DeepSeek",
    name: "Nova",
    endpoint: "/api/ollama",
    logo: "/logos/deepseek.svg",
  },
  {
    id: "openai",
    label: "ChatGPT",
    name: "Atlas",
    endpoint: "/api/openai",
    logo: "/logos/openai.svg",
  },
  {
    id: "mistral",
    label: "Mistral",
    name: "Brisa",
    endpoint: "/api/mistral",
    logo: "/logos/mistral.svg",
  },
] as const

export type Assistant = (typeof ASSISTANTS)[number]
