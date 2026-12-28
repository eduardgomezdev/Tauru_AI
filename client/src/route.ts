import {
  convertToModelMessages,
  createUIMessageStreamResponse,
  streamText,
  toUIMessageStream,
  type UIMessage,
} from 'ai'

export const maxDuration = 60

const MAX_MESSAGES = 100

export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as { messages?: unknown } | null

  if (!body || !Array.isArray(body.messages) || body.messages.length === 0) {
    return Response.json({ error: 'Invalid request' }, { status: 400 })
  }

  const messages = (body.messages as UIMessage[]).slice(-MAX_MESSAGES)

  const result = streamText({
    model: 'anthropic/claude-sonnet-5.6',
    system:
      'You are Tauru, a helpful, precise, and friendly AI assistant. Answer clearly and use Markdown (headings, lists, code blocks) when it improves readability.',
    messages: await convertToModelMessages(messages),
  })

  return createUIMessageStreamResponse({
    stream: toUIMessageStream({ stream: result.stream }),
  })
}