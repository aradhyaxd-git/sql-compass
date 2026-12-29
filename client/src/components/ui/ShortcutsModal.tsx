import { useMemo } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Keyboard, Play, Wand2, Database, Download } from 'lucide-react'
import { getModifierKey, isMacPlatform } from '@/utils/platform'

interface Props {
  isOpen: boolean
  onClose: () => void
}

export default function ShortcutsModal({ isOpen, onClose }: Props) {
  const isMac = useMemo(() => isMacPlatform(), [])
  const modKey = useMemo(() => getModifierKey(), [])

  const shortcuts = useMemo(
    () => [
      {
        keys: [modKey, 'Enter'],
        description: 'Execute query against live database',
        icon: Play,
      },
      {
        keys: [modKey, 'Shift', 'F'],
        description: 'Auto-format and beautify SQL query',
        icon: Wand2,
      },
      {
        keys: ['Click Schema'],
        description: 'Insert table or column name into editor',
        icon: Database,
      },
      {
        keys: ['Export CSV'],
        description: 'Export query results to CSV file',
        icon: Download,
      },
      {
        keys: ['?'],
        description: 'View keyboard shortcuts guide',
        icon: Keyboard,
      },
      {
        keys: ['Esc'],
        description: 'Close active modal or dismiss panels',
        icon: X,
      },
    ],
    [modKey]
  )

  if (typeof document === 'undefined') return null

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-[6px]"
          />

          {/* Modal Card */}
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Keyboard Shortcuts"
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-[10000] w-full max-w-[480px] rounded-xl border border-border bg-elevated px-7 py-6 font-sans shadow-[var(--shadow-lg)]"
          >
            {/* Header */}
            <div className="mb-5 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="flex h-[30px] w-[30px] items-center justify-center rounded-md border border-brand-border bg-brand-muted text-brand">
                  <Keyboard size={16} />
                </div>
                <div>
                  <h2 className="m-0 font-display text-base font-bold tracking-[-0.01em] text-text-primary">
                    Keyboard Shortcuts
                  </h2>
                  <span className="text-xs text-text-muted">
                    {isMac ? 'macOS profile active' : 'Windows / Linux profile active'}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="flex cursor-pointer items-center justify-center rounded border-0 bg-transparent p-1 text-text-muted transition-colors duration-150 hover:bg-subtle hover:text-text-primary"
              >
                <X size={16} />
              </button>
            </div>

            {/* List */}
            <div className="flex flex-col gap-2.5">
              {shortcuts.map((s) => {
                const Icon = s.icon
                return (
                  <div
                    key={s.description}
                    className="flex items-center justify-between rounded-md border border-border bg-subtle px-3 py-2.5"
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon size={14} className="shrink-0 text-text-secondary" />
                      <span className="text-[13px] text-text-primary">
                        {s.description}
                      </span>
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                      {s.keys.map((k) => (
                        <kbd
                          key={k}
                          className="rounded border border-border bg-card px-[7px] py-0.5 font-mono text-xs font-semibold text-text-secondary shadow-[var(--shadow-sm)]"
                        >
                          {k}
                        </kbd>
                      ))}
                    </div>
                  </div>
                )
              })}
            </div>

            {/* Footer tip */}
            <div className="mt-[18px] border-t border-border-subtle pt-3 text-center font-mono text-xs text-text-muted">
              Press{' '}
              <kbd className="rounded-[3px] border border-border bg-subtle px-1.5 py-0.5">
                ?
              </kbd>{' '}
              anytime to toggle shortcuts
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  )
}
