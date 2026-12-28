import { Code2, Lightbulb, PenLine, Sparkles } from 'lucide-react'
import { TauruMark } from './tauru-mark'

const SUGGESTIONS = [
  { icon: PenLine, label: 'Write', prompt: 'Write a friendly email asking my team for feedback on a new project plan.' },
  { icon: Code2, label: 'Code', prompt: 'Explain the difference between React server and client components with examples.' },
  { icon: Lightbulb, label: 'Brainstorm', prompt: 'Give me 10 creative names for a specialty coffee shop.' },
  { icon: Sparkles, label: 'Learn', prompt: 'Explain how large language models work in simple terms.' },
]

export function EmptyState({ onPick }: { onPick: (prompt: string) => void }) {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center gap-8 px-4 py-12">
      <div className="flex flex-col items-center gap-4 text-center">
        <TauruMark className="size-12 rounded-2xl text-xl" />
        <h2 className="text-balance text-3xl font-semibold tracking-tight md:text-4xl">How can I help you today?</h2>
      </div>
      <ul className="grid w-full grid-cols-1 gap-2 sm:grid-cols-2">
        {SUGGESTIONS.map(({ icon: Icon, label, prompt }) => (
          <li key={label}>
            <button
              type="button"
              onClick={() => onPick(prompt)}
              className="flex h-full w-full flex-col gap-1.5 rounded-xl border border-border p-4 text-left transition-colors hover:bg-accent"
            >
              <span className="flex items-center gap-2 text-sm font-medium">
                <Icon className="size-4 text-muted-foreground" />
                {label}
              </span>
              <span className="text-pretty text-sm leading-relaxed text-muted-foreground">{prompt}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}