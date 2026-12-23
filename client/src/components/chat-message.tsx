'use client'

import { Check, Copy, RotateCcw } from 'lucide-react'
import { useState } from 'react'
import { Streamdown } from "streamdown"
import type { UIMessage } from 'ai/ui'
import { getMessageText } from '../lib/conversation'
import { TauruMark } from './tauru-mark'

type ChatMessageProps = {
  message: UIMessage
  streaming: boolean
  canRegenerate: boolean
  onRegenerate: () => void
}

export function ChatMessage({ message, streaming, canRegenerate, onRegenerate }: ChatMessageProps) {
  const [copied, setCopied] = useState(false)
  const text = getMessageText(message)

  if (message.role === 'user') {
    return (
      <div className="flex justify-end">
        <div className="max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-br-md bg-primary px-4 py-2.5 text-base leading-relaxed text-primary-foreground md:text-sm">
          {text}
        </div>
      </div>
    )
  }

  const copy = async () => {
    await navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <div className="flex gap-3">
      <TauruMark className="mt-0.5" />
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        {text ? (
          <div className="min-w-0 text-base leading-relaxed md:text-sm">
            <Streamdown isAnimating={streaming}>{text}</Streamdown>
          </div>
        ) : (
          <TypingIndicator />
        )}
        {!streaming && text && (
          <div className="flex items-center gap-1 text-muted-foreground">
            <button
              type="button"
              onClick={copy}
              aria-label={copied ? 'Copied' : 'Copy response'}
              className="flex size-7 items-center justify-center rounded-md transition-colors hover:bg-accent hover:text-foreground"
            >
              {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
            </button>
            {canRegenerate && (
              <button
                type="button"
                onClick={onRegenerate}
                aria-label="Regenerate response"
                className="flex size-7 items-center justify-center rounded-md transition-colors hover:bg-accent hover:text-foreground"
              >
                <RotateCcw className="size-3.5" />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export function TypingIndicator() {
  return (
    <div role="status" aria-label="Tauru is thinking" className="flex h-7 items-center gap-1">
      {[0, 150, 300].map((delay) => (
        <span
          key={delay}
          className="size-1.5 animate-bounce rounded-full bg-muted-foreground"
          style={{ animationDelay: `${delay}ms` }}
        />
      ))}
    </div>
  )
}