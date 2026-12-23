'use client'

import type { UIMessage } from 'ai/ui'
import { useCallback, useState } from 'react'
import { createId, deriveTitle, type Conversation } from '../lib/conversation'
import { ChatHeader } from './chat-header'
import { ChatPanel } from './chat-panel'
import { ChatSidebar } from './chat-sidebar'

export function AppShell() {
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [activeId, setActiveId] = useState(createId)

const [sidebarOpen, setSidebarOpen] = useState(() =>
  typeof window !== 'undefined'
    ? window.matchMedia('(min-width: 768px)').matches
    : false
)

  const closeOnMobile = () => {
    if (!window.matchMedia('(min-width: 768px)').matches) setSidebarOpen(false)
  }

  const active = conversations.find((c) => c.id === activeId)

  const handleMessagesChange = useCallback((id: string, messages: UIMessage[]) => {
    setConversations((prev) => {
      const existing = prev.find((c) => c.id === id)
      if (existing && existing.messages === messages) return prev
      const updated: Conversation = {
        id,
        title: existing?.title && existing.title !== 'New conversation' ? existing.title : deriveTitle(messages),
        messages,
        updatedAt: Date.now(),
      }
      return existing ? prev.map((c) => (c.id === id ? updated : c)) : [updated, ...prev]
    })
  }, [])

  const newChat = () => {
    setActiveId(createId())
    closeOnMobile()
  }

  const selectChat = (id: string) => {
    setActiveId(id)
    closeOnMobile()
  }

  const deleteChat = (id: string) => {
    setConversations((prev) => prev.filter((c) => c.id !== id))
    if (id === activeId) setActiveId(createId())
  }

  return (
    <div className="flex h-dvh overflow-hidden bg-background text-foreground">
      <ChatSidebar
        conversations={conversations}
        activeId={activeId}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onSelect={selectChat}
        onNewChat={newChat}
        onDelete={deleteChat}
      />
      <main className="flex min-w-0 flex-1 flex-col">
        <ChatHeader
          title={active?.title ?? 'New conversation'}
          sidebarOpen={sidebarOpen}
          onToggleSidebar={() => setSidebarOpen((o) => !o)}
          onNewChat={newChat}
        />
        <ChatPanel
          key={activeId}
          id={activeId}
          initialMessages={active?.messages ?? []}
          onMessagesChange={handleMessagesChange}
        />
      </main>
    </div>
  )
}