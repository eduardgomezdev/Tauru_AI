'use client'

import { PanelLeft, SquarePen } from 'lucide-react' 
import { Button } from './button'
import { ThemeToggle } from './theme-toggle'

type ChatHeaderProps = {
  title: string
  sidebarOpen: boolean
  onToggleSidebar: () => void
  onNewChat: () => void
}

export function ChatHeader({ title, sidebarOpen, onToggleSidebar, onNewChat }: ChatHeaderProps) {
  return (
    <header className="flex h-14 shrink-0 items-center gap-2 border-b border-border bg-background/80 px-3 backdrop-blur">
      <Button
        variant="ghost"
        size="icon"
        onClick={onToggleSidebar}
        aria-label={sidebarOpen ? 'Close sidebar' : 'Open sidebar'}
        aria-expanded={sidebarOpen}
        className={sidebarOpen ? 'md:hidden' : undefined}
      >
        <PanelLeft className="size-4" />
      </Button>
      <h1 className="min-w-0 flex-1 truncate text-sm font-medium">{title}</h1>
      <Button
        variant="ghost"
        size="icon"
        onClick={onNewChat}
        aria-label="New chat"
        className={sidebarOpen ? 'md:hidden' : undefined}
      >
        <SquarePen className="size-4" />
      </Button>
      <ThemeToggle />
    </header>
  )
}