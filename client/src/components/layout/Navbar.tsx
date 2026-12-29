import { useState, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Sun, Moon, Keyboard, LogOut, ChevronDown, Search } from 'lucide-react'
import { useTheme } from '@/context/ThemeContext'
import { useAuth } from '@/context/AuthContext'
import ShortcutsModal from '@/components/ui/ShortcutsModal'
import CommandPalette from '@/components/ui/CommandPalette'
import Needle from '@/components/mascot/Needle'
import UserAvatar from '@/components/ui/UserAvatar'
import { isMacPlatform } from '@/utils/platform'

export default function Navbar() {
  const { pathname } = useLocation()
  const { theme, toggleTheme } = useTheme()
  const [showShortcuts, setShowShortcuts] = useState(false)
  const [showPalette, setShowPalette] = useState(false)

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger if typing in an input, textarea or contenteditable
      const target = e.target as HTMLElement
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable) {
        return
      }

      if (e.key === '?' || ((e.metaKey || e.ctrlKey) && e.key === '/')) {
        e.preventDefault()
        setShowShortcuts((prev) => !prev)
      } else if (e.key === 'Escape') {
        setShowShortcuts(false)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  const navLinks = [
    { to: '/dashboard', label: 'Challenges' },
    { to: '/profile', label: 'Progress' },
  ]

  const isWorkspace =
    pathname.startsWith('/attempt') || pathname.startsWith('/playground')

  return (
    <nav className="fixed inset-x-0 top-0 z-[100] flex h-[54px] items-center border-b border-border bg-card/95 backdrop-blur-md transition-[background-color,border-color] duration-200">
      <div
        className={`flex h-full w-full items-center justify-between gap-4 ${
          isWorkspace ? 'px-4' : 'mx-auto max-w-[1200px] px-6'
        }`}
      >
      <div className="flex items-center gap-6">
        <Link
          to="/dashboard"
          className="flex items-center gap-2.5 no-underline focus-visible:rounded-md"
        >
          <Needle state="idle" size={22} />
          <span className="font-display text-[15px] font-semibold tracking-[-0.02em] text-text-primary">
            SQL Compass
          </span>
        </Link>

        <div className="flex items-center gap-1">
          {navLinks.map(({ to, label }) => {
            const active = pathname === to
            return (
              <Link
                key={to}
                to={to}
                className={`rounded-md border px-3 py-[5px] font-sans text-[13px] no-underline transition-colors duration-150 ${
                  active
                    ? 'border-brand-border bg-brand-muted font-semibold text-brand'
                    : 'border-transparent bg-transparent font-medium text-text-secondary hover:bg-subtle hover:text-text-primary'
                }`}
              >
                {label}
              </Link>
            )
          })}
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setShowPalette(true)}
          aria-label="Open command palette"
          className="hidden h-8 cursor-pointer items-center gap-2 rounded-md border border-border bg-subtle px-2.5 text-xs text-text-muted transition-colors duration-150 hover:border-border-strong hover:text-text-primary active:scale-[0.98] sm:inline-flex"
        >
          <Search size={13} />
          <span>Search…</span>
          <kbd className="rounded border border-border bg-card px-1 font-mono text-xs text-text-muted">
            {isMacPlatform() ? '⌘K' : 'Ctrl K'}
          </kbd>
        </button>

        <CommandPalette open={showPalette} onOpenChange={setShowPalette} />

        <button
          type="button"
          onClick={() => setShowShortcuts(true)}
          title={`Keyboard shortcuts (? or ${isMacPlatform() ? 'Cmd' : 'Ctrl'})`}
          aria-label="Keyboard shortcuts"
          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-border bg-subtle text-text-secondary transition-colors duration-150 hover:border-brand hover:text-text-primary active:scale-[0.97]"
        >
          <Keyboard size={15} />
        </button>

        <button
          type="button"
          onClick={toggleTheme}
          aria-label="Toggle theme"
          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-border bg-subtle text-text-secondary transition-colors duration-150 hover:border-brand hover:text-text-primary active:scale-[0.97]"
        >
          {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
        </button>

        <UserMenu />
      </div>
      </div>

      <ShortcutsModal
        isOpen={showShortcuts}
        onClose={() => setShowShortcuts(false)}
      />
    </nav>
  )
}

function UserMenu() {
  const { user, signOut } = useAuth()
  const [isOpen, setIsOpen] = useState(false)
  const navigate = useNavigate()

  if (!user) return null

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label="User menu"
        aria-expanded={isOpen}
        aria-haspopup="menu"
        className="flex cursor-pointer items-center gap-[7px] rounded-full border border-border bg-subtle py-[3px] pl-1 pr-2 transition-colors duration-150 hover:border-border-strong active:scale-[0.98]"
      >
        <UserAvatar
          imageUrl={user.imageUrl}
          name={user.fullName || user.username || user.firstName}
          size={24}
          shape="circle"
        />
        <span className="max-w-[120px] truncate font-mono text-xs font-medium text-text-primary">
          {user.username ? `@${user.username}` : user.firstName}
        </span>
        <ChevronDown size={13} className="text-text-muted" />
      </button>

      {isOpen && (
        <>
          <div
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 z-[90]"
          />
          <div
            role="menu"
            className="absolute right-0 top-[calc(100%+8px)] z-[100] w-[230px] rounded-[10px] border border-border bg-elevated px-3.5 py-3 shadow-[var(--shadow-md)]"
          >
            <div className="mb-2.5 border-b border-border-subtle pb-2">
              <div className="flex items-center justify-between gap-1.5">
                <div className="font-sans text-[13px] font-semibold text-text-primary">
                  {user.fullName || user.username}
                </div>
                {user.role === 'admin' && (
                  <span className="rounded border border-warning/30 bg-warning-bg px-1.5 py-0.5 font-mono text-xs font-semibold text-warning">
                    Admin
                  </span>
                )}
              </div>
              {user.username && (
                <div className="mt-0.5 font-mono text-xs font-semibold text-brand">
                  @{user.username}
                </div>
              )}
              <div className="mt-[3px] truncate font-mono text-xs text-text-muted">
                {user.email}
              </div>
            </div>

            <Link
              to="/profile"
              role="menuitem"
              onClick={() => setIsOpen(false)}
              className="block rounded-md px-1 py-1.5 font-sans text-[13px] text-text-secondary no-underline transition-colors duration-150 hover:bg-subtle hover:text-text-primary"
            >
              Profile &amp; Activity
            </Link>

            <button
              type="button"
              role="menuitem"
              onClick={async () => {
                setIsOpen(false)
                await signOut()
                navigate('/')
              }}
              className="mt-1.5 flex w-full cursor-pointer items-center gap-1.5 border-0 border-t border-border-subtle bg-transparent px-1 py-1.5 text-left font-sans text-[13px] text-danger transition-colors duration-150 hover:rounded-b-md hover:bg-danger-bg"
            >
              <LogOut size={13} />
              <span>Sign Out</span>
            </button>
          </div>
        </>
      )}
    </div>
  )
}
