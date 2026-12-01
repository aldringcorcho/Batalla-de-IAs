import { DEEPSEEK_PERSONALITY } from "@/lib/deepseek-personality"
import { chatResponse } from "@/lib/server/chat-response"

export const maxDuration = 300

export function POST(request: Request) {
  return chatResponse("ollama", DEEPSEEK_PERSONALITY, request)
}
