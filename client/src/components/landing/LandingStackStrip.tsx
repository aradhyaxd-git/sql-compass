const STACK_ITEMS = [
  'PostgreSQL 16',
  'Claude Code (MCP)',
  'Cursor',
  'CodeMirror 6',
  'LangGraph',
]

export default function LandingStackStrip() {
  return (
    <section
      aria-label="Built for and compatible with"
      className="border-y border-border bg-card"
    >
      <div className="mx-auto flex max-w-[1160px] flex-wrap items-center justify-center gap-x-10 gap-y-4 px-5 py-7 sm:justify-between">
        <span className="text-xs font-medium text-text-muted">
          Built for &amp; compatible with
        </span>
        <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3 font-mono text-sm font-medium text-text-secondary">
          {STACK_ITEMS.map((item) => (
            <span
              key={item}
              className="transition-colors duration-150 hover:text-text-primary"
            >
              {item}
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}
