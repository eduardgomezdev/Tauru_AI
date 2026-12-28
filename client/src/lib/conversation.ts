import type { UIMessage } from 'ai/ui'

export type Conversation = {
  id: string
  title: string
  messages: UIMessage[]
  updatedAt: number
}

export function getMessageText(message: UIMessage) {
  return message.parts
    .filter((part): part is Extract<typeof part, { type: 'text' }> => part.type === 'text')
    .map((part) => part.text)
    .join('')
}

export function deriveTitle(messages: UIMessage[]) {
  const firstUser = messages.find((m) => m.role === 'user')
  const text = firstUser ? getMessageText(firstUser).replace(/\s+/g, ' ').trim() : ''
  if (!text) return 'New conversation'
  return text.length > 48 ? `${text.slice(0, 48).trimEnd()}…` : text
}

export function createId() {
  return crypto.randomUUID()
}