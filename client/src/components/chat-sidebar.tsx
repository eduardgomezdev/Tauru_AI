'use client'

import { MessageSquare, PanelLeftClose, Search, SquarePen, Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Button } from './button'
import type { Conversation } from '../lib/conversation'
import { cn } from '../lib/utils'
import { TauruMark } from './tauru-mark'

type ChatSidebarProps = {
  conversations: Conversation[]
  activeId: string
  open: boolean
  onClose: () => void
  onSelect: (id: string) => void
  onNewChat: () => void
  onDelete: (id: string) => void
}

export function ChatSidebar({
  conversations,
  activeId,
  open,
  onClose,
  onSelect,
  onNewChat,
  onDelete,
}: ChatSidebarProps) {
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    const sorted = [...conversations].sort((a, b) => b.updatedAt - a.updatedAt)
    return q ? sorted.filter((c) => c.title.toLowerCase().includes(q)) : sorted
  }, [conversations, query])

  return (
    <>
      <div
        aria-hidden="true"
        onClick={onClose}
        className={cn(
          'fixed inset-0 z-30 bg-secondary/40 transition-opacity md:hidden',
          open ? 'opacity-100' : 'pointer-events-none opacity-0',
        )}
      />
      <aside
        aria-label="Conversation history"
        className={cn(
          'fixed inset-y-0 left-0 z-40 flex w-72 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground transition-transform duration-200 md:static md:z-auto',
          open ? 'translate-x-0' : '-translate-x-full md:hidden',
        )}
      >
        <div className="flex h-14 shrink-0 items-center justify-between gap-2 px-3">
          <div className="flex items-center gap-2">
            <TauruMark />
            <span className="text-sm font-semibold tracking-tight">Tauru AI</span>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose} aria-label="Close sidebar">
            <PanelLeftClose className="size-4" />
          </Button>
        </div>

        <div className="flex flex-col gap-2 px-3 pb-3">
          <Button onClick={onNewChat} className="w-full justify-start gap-2">
            <SquarePen className="size-4" />
            New chat
          </Button>
          <label className="relative">
            <span className="sr-only">Search conversations</span>
            <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search chats"
              className="h-9 w-full rounded-lg border border-sidebar-border bg-background pr-3 pl-8 text-sm outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring/40"
            />
          </label>
        </div>

        <nav aria-label="Recent conversations" className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto px-3 pb-3">
          <p className="px-2 pt-1 pb-1 text-xs font-medium text-muted-foreground">Recent</p>
          {filtered.length === 0 ? (
            <p className="px-2 py-6 text-sm leading-relaxed text-muted-foreground">
              {query ? 'No chats match your search.' : 'Your conversations will appear here.'}
            </p>
          ) : (
            <ul className="flex flex-col gap-0.5">
              {filtered.map((c) => {
                const active = c.id === activeId
                return (
                  <li key={c.id} className="group relative">
                    <button
                      type="button"
                      onClick={() => onSelect(c.id)}
                      aria-current={active ? 'page' : undefined}
                      className={cn(
                        'flex w-full items-center gap-2 rounded-lg py-2 pr-9 pl-2 text-left text-sm transition-colors hover:bg-sidebar-accent',
                        active && 'bg-sidebar-accent font-medium',
                      )}
                    >
                      <MessageSquare className="size-4 shrink-0 text-muted-foreground" />
                      <span className="truncate">{c.title}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(c.id)}
                      aria-label={`Delete "${c.title}"`}
                      className="absolute top-1/2 right-1.5 flex size-7 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 hover:bg-background hover:text-foreground focus-visible:opacity-100"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </nav>
      </aside>
    </>
  )
}