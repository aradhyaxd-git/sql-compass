import React, { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { X } from 'lucide-react'
import { DURATION, EASE_OUT } from '@/lib/motion'

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'

export interface ModalProps {
  isOpen: boolean
  onClose?: () => void
  title?: string
  description?: string
  maxWidth?: number | string
  children: React.ReactNode
  showCloseButton?: boolean
}

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  description,
  maxWidth = 440,
  children,
  showCloseButton = true,
}) => {
  const dialogRef = useRef<HTMLDivElement>(null)
  const previousFocusRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    if (!isOpen) return

    previousFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null

    const getFocusable = () => {
      if (!dialogRef.current) return []
      return Array.from(dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR))
    }

    const focusable = getFocusable()
    if (focusable.length > 0 && !dialogRef.current?.contains(document.activeElement)) {
      focusable[0].focus()
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && onClose) {
        onClose()
        return
      }
      if (e.key === 'Tab') {
        const els = getFocusable()
        if (els.length === 0) {
          e.preventDefault()
          return
        }
        const first = els[0]
        const last = els[els.length - 1]
        if (e.shiftKey && (document.activeElement === first || !dialogRef.current?.contains(document.activeElement))) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && (document.activeElement === last || !dialogRef.current?.contains(document.activeElement))) {
          e.preventDefault()
          first.focus()
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      previousFocusRef.current?.focus()
    }
  }, [isOpen, onClose])

  if (typeof document === 'undefined') return null

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center p-5">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: DURATION.fast }}
            onClick={onClose}
            className="absolute inset-0 bg-black/55"
          />

          {/* Modal Content */}
          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-label={title}
            initial={{ opacity: 0, scale: 0.96, y: 6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 6 }}
            transition={{ duration: DURATION.base, ease: EASE_OUT }}
            style={{ maxWidth }}
            className="relative z-[1] w-full rounded-xl border border-border bg-elevated px-7 py-6 shadow-[var(--shadow-lg)]"
          >
            {(title || showCloseButton) && (
              <div
                className={`flex items-start justify-between gap-4 ${
                  description ? 'mb-1.5' : 'mb-5'
                }`}
              >
                {title && (
                  <h2 className="m-0 font-display text-lg font-bold text-text-primary">
                    {title}
                  </h2>
                )}
                {showCloseButton && onClose && (
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close modal"
                    className="flex cursor-pointer items-center justify-center rounded-md border-0 bg-transparent p-1 text-text-muted transition-colors duration-150 hover:bg-subtle hover:text-text-primary"
                  >
                    <X size={18} />
                  </button>
                )}
              </div>
            )}

            {description && (
              <p className="mb-5 font-sans text-[13px] leading-[1.45] text-text-muted">
                {description}
              </p>
            )}

            {children}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  )
}

export default Modal
