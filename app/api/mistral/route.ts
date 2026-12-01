import { MISTRAL_PERSONALITY } from "@/lib/mistral-personality"
import { chatResponse } from "@/lib/server/chat-response"

export const maxDuration = 300

export function POST(request: Request) {
  return chatResponse("mistral", MISTRAL_PERSONALITY, request)
}
