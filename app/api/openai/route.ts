import { OPENAI_PERSONALITY } from "@/lib/openai-personality"
import { chatResponse } from "@/lib/server/chat-response"

export const maxDuration = 300

export function POST(request: Request) {
  return chatResponse("openai", OPENAI_PERSONALITY, request)
}
