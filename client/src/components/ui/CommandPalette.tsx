import { useEffect, useState } from 'react'
import { Command } from 'cmdk'
import { useNavigate } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { Search, LayoutGrid, User, Sun, Moon, Terminal } from 'lucide-react'
import { useTheme } from '@/context/ThemeContext'
import type { Assignment } from '@/types/assignment.types'

export interface CommandPaletteProps {
  open?: boolean
  onOpenChange?: (open: boolean) => void
}

export function CommandPalette({ open: controlledOpen, onOpenChange }: CommandPaletteProps) {
  const [internalOpen, setInternalOpen] = useState(false)
  const open = controlledOpen ?? internalOpen
  const setOpen = onOpenChange ?? setInternalOpen

  const navigate = useNavigate()
  const { theme, toggleTheme } = useTheme()
  const queryClient = useQueryClient()

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setOpen(!open)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, setOpen])

  const cachedAssignments = queryClient.getQueryData<Assignment[]>(['assignments']) ?? []

  const runAction = (fn: () => void) => {
    setOpen(false)
    fn()
  }

  return (
    <Command.Dialog
      open={open}
      onOpenChange={setOpen}
      label="Command palette"
      className="fixed inset-0 z-[1100] flex items-start justify-center bg-black/50 px-4 pt-[14vh]"
    >
      <div className="w-full max-w-lg overflow-hidden rounded-lg border border-border-strong bg-card shadow-lg">
        <div className="flex items-center gap-2 border-b border-border px-3">
          <Search size={15} className="shrink-0 text-text-muted" />
          <Command.Input
            placeholder="Jump to a challenge or action…"
            className="h-11 w-full bg-transparent text-sm text-text-primary outline-none placeholder:text-text-subtle"
          />
          <kbd className="rounded border border-border bg-subtle px-1.5 py-0.5 font-mono text-xs text-text-muted">
            Esc
          </kbd>
        </div>

        <Command.List className="max-h-72 overflow-y-auto p-1.5">
          <Command.Empty className="px-3 py-6 text-center text-sm text-text-muted">
            No matching results.
          </Command.Empty>

          <Command.Group
            heading="Navigation"
            className="px-2 py-1 text-xs font-medium text-text-muted [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5"
          >
            <Command.Item
              onSelect={() => runAction(() => navigate('/dashboard'))}
              className="flex cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-2 text-sm text-text-primary aria-selected:bg-subtle"
            >
              <LayoutGrid size={15} className="text-text-muted" />
              Challenges
            </Command.Item>
            <Command.Item
              onSelect={() => runAction(() => navigate('/profile'))}
              className="flex cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-2 text-sm text-text-primary aria-selected:bg-subtle"
            >
              <User size={15} className="text-text-muted" />
              Progress
            </Command.Item>
            <Command.Item
              onSelect={() => runAction(toggleTheme)}
              className="flex cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-2 text-sm text-text-primary aria-selected:bg-subtle"
            >
              {theme === 'dark' ? (
                <Sun size={15} className="text-text-muted" />
              ) : (
                <Moon size={15} className="text-text-muted" />
              )}
              Switch to {theme === 'dark' ? 'light' : 'dark'} theme
            </Command.Item>
          </Command.Group>

          {cachedAssignments.length > 0 && (
            <Command.Group
              heading="Challenges"
              className="mt-1 px-2 py-1 text-xs font-medium text-text-muted [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5"
            >
              {cachedAssignments.slice(0, 12).map((item, idx) => (
                <Command.Item
                  key={item._id}
                  value={`${item.title} ${item.difficulty} ${(item.tags ?? []).join(' ')}`}
                  onSelect={() => runAction(() => navigate(`/attempt/${item._id}`))}
                  className="flex cursor-pointer items-center justify-between gap-2 rounded-md px-2.5 py-2 text-sm text-text-primary aria-selected:bg-subtle"
                >
                  <span className="flex items-center gap-2 truncate">
                    <Terminal size={14} className="shrink-0 text-text-muted" />
                    <span className="font-mono text-xs text-text-muted">
                      #{String(idx + 1).padStart(3, '0')}
                    </span>
                    <span className="truncate">{item.title}</span>
                  </span>
                  <span className="shrink-0 text-xs text-text-muted capitalize">
                    {item.difficulty}
                  </span>
                </Command.Item>
              ))}
            </Command.Group>
          )}
        </Command.List>
      </div>
    </Command.Dialog>
  )
}

export default CommandPalette
