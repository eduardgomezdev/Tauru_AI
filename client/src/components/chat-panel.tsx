'use client'

import { useChat } from '@ai-sdk/react'
import type { UIMessage } from 'ai/ui'
import { useEffect, useRef } from 'react'
import { ChatMessage, TypingIndicator } from './chat-message'
import { EmptyState } from './empty-state'
import { PromptInput } from './prompt-input'
import { TauruMark } from './tauru-mark'

type ChatPanelProps = {
  id: string
  initialMessages: UIMessage[]
  onMessagesChange: (id: string, messages: UIMessage[]) => void
}

export function ChatPanel({ id, initialMessages, onMessagesChange }: ChatPanelProps) {
  const { messages, sendMessage, status, stop, regenerate, error, clearError } = useChat({
    id,
    messages: initialMessages,
  })
  const bottomRef = useRef<HTMLDivElement>(null)
  const busy = status === 'submitted' || status === 'streaming'

  useEffect(() => {
    if (status === 'streaming') return
    if (messages.length === 0) return
    onMessagesChange(id, messages)
  }, [id, messages, status, onMessagesChange])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: 'end' })
  }, [messages])

  const send = (text: string) => {
    if (error) clearError()
    sendMessage({ text })
  }

  const lastMessage = messages.at(-1)
  const awaitingFirstToken = status === 'submitted' && lastMessage?.role === 'user'

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
        {messages.length === 0 ? (
          <EmptyState onPick={send} />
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
                  streaming={isLast && status === 'streaming'}
                  canRegenerate={isLast && message.role === 'assistant' && !busy}
                  onRegenerate={() => regenerate()}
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
                <button type="button" onClick={() => regenerate()} className="font-medium underline underline-offset-4">
                  Retry
                </button>
              </div>
            )}
            <div ref={bottomRef} />
          </div>
        )}
      </div>
      <div className="shrink-0 bg-background px-4 pt-2 pb-4">
        <PromptInput busy={busy} onSubmit={send} onStop={stop} />
      </div>
    </div>
  )
}