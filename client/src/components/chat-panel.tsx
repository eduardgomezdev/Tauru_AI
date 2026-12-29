'use client'

import type { UIMessage } from 'ai/ui'
import { useEffect, useRef, useState } from 'react'
import { ChatMessage, TypingIndicator } from './chat-message'
import { EmptyState } from './empty-state'
import { PromptInput } from './prompt-input'
import { TauruMark } from './tauru-mark'
import { askTauru } from '../api'
import { getMessageText } from '../lib/conversation'

type ChatPanelProps = {
  id: string
  initialMessages: UIMessage[]
  onMessagesChange: (id: string, messages: UIMessage[]) => void
}

export function ChatPanel({ id, initialMessages, onMessagesChange }: ChatPanelProps) {
  const [messages, setMessages] = useState(initialMessages)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)
  const abortControllerRef = useRef<AbortController | null>(null)

  useEffect(() => {
    if (messages.length === 0) return
    onMessagesChange(id, messages)
  }, [id, messages, onMessagesChange])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: 'end' })
  }, [messages])

  const fetchReply = async (text: string) => {
    const controller = new AbortController()
    abortControllerRef.current = controller
    setBusy(true)
    setError(false)

    try {
      const reply = await askTauru(text, controller.signal)
      setMessages((old) => [
        ...old,
        { id: crypto.randomUUID(), role: 'assistant', parts: [{ type: 'text', text: reply }] },
      ])
    } catch (reason) {
      if (!(reason instanceof DOMException && reason.name === 'AbortError')) setError(true)
    } finally {
      if (abortControllerRef.current === controller) abortControllerRef.current = null
      setBusy(false)
    }
  }

  const handleSend = (text: string) => {
    if (busy) return
    setMessages((old) => [
      ...old,
      { id: crypto.randomUUID(), role: 'user', parts: [{ type: 'text', text }] },
    ])
    void fetchReply(text)
  }

  const retry = () => {
    if (busy) return
    const lastUserMessage = [...messages].reverse().find((message) => message.role === 'user')
    if (!lastUserMessage) return

    if (messages.at(-1)?.role === 'assistant') {
      setMessages((old) => old.slice(0, -1))
    }
    void fetchReply(getMessageText(lastUserMessage))
  }

  const lastMessage = messages.at(-1)
  const awaitingFirstToken = busy && lastMessage?.role === 'user'

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
        {messages.length === 0 ? (
          <EmptyState onPick={handleSend} />
        ) : (
          <div
            role="log"
            aria-live="polite"
            className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-4 py-8"
          >
            {messages.map((message, index) => {
              const isLast = index === messages.length - 1
              return (
                <ChatMessage
                  key={message.id}
                  message={message}
                  streaming={false}
                  canRegenerate={isLast && message.role === 'assistant' && !busy}
                  onRegenerate={retry}
                />
              )
            })}
            {awaitingFirstToken && (
              <div className="flex gap-3">
                <TauruMark />
                <TypingIndicator />
              </div>
            )}
            {error && (
              <div role="alert" className="flex items-center justify-between gap-3 rounded-xl border border-destructive/40 px-4 py-3 text-sm text-destructive">
                <span>Something went wrong. Please try again.</span>
                <button type="button" onClick={retry} className="font-medium underline underline-offset-4">
                  Retry
                </button>
              </div>
            )}
            <div ref={bottomRef} />
          </div>
        )}
      </div>
      <div className="shrink-0 bg-background px-4 pt-2 pb-4">
        <PromptInput busy={busy} onSubmit={handleSend} onStop={() => abortControllerRef.current?.abort()} />
      </div>
    </div>
  )
}