import {
  Code2,
  Database,
  FileCode2,
  Gauge,
  GitBranch,
  Layers,
  ShieldCheck,
  Terminal,
  type LucideIcon,
} from 'lucide-react'

interface StackItem {
  label: string
  Icon: LucideIcon
}

const STACK_ITEMS: StackItem[] = [
  { label: 'PostgreSQL 16', Icon: Database },
  { label: 'Claude Code MCP', Icon: Terminal },
  { label: 'Cursor', Icon: Code2 },
  { label: 'CodeMirror 6', Icon: FileCode2 },
  { label: 'LangGraph', Icon: GitBranch },
  { label: 'EXPLAIN Plans', Icon: Gauge },
  { label: 'React 19', Icon: Layers },
  { label: 'TypeScript', Icon: ShieldCheck },
]

function StackItemPill({ label, Icon }: StackItem) {
  return (
    <span className="group inline-flex shrink-0 items-center gap-2.5 px-5 py-1.5 font-mono text-[13px] font-medium whitespace-nowrap text-text-secondary transition-colors duration-150 select-none hover:text-text-primary">
      <Icon
        size={16}
        strokeWidth={1.75}
        aria-hidden="true"
        className="shrink-0 text-text-muted transition-colors duration-150 group-hover:text-brand"
      />
      <span>{label}</span>
    </span>
  )
}

export default function LandingStackStrip() {
  return (
    <section
      aria-label="Built for and compatible with"
      className="border-y border-border bg-card"
    >
      <style>{`
        @keyframes stack-marquee-scroll {
          from {
            transform: translate3d(0, 0, 0);
          }
          to {
            transform: translate3d(-50%, 0, 0);
          }
        }
        .stack-marquee-mask {
          -webkit-mask-image: linear-gradient(
            to right,
            transparent 0%,
            black 9%,
            black 91%,
            transparent 100%
          );
          mask-image: linear-gradient(
            to right,
            transparent 0%,
            black 9%,
            black 91%,
            transparent 100%
          );
        }
        .stack-marquee-track {
          display: flex;
          width: max-content;
          animation: stack-marquee-scroll 34s linear infinite;
          will-change: transform;
        }
        .stack-marquee:hover .stack-marquee-track {
          animation-play-state: paused;
        }
        @media (prefers-reduced-motion: reduce) {
          .stack-marquee-mask {
            -webkit-mask-image: none;
            mask-image: none;
          }
          .stack-marquee-track {
            animation: none;
            will-change: auto;
            width: 100%;
            flex-wrap: wrap;
            justify-content: center;
          }
        }
      `}</style>

      <div className="mx-auto flex max-w-[1160px] flex-col items-center gap-4 px-5 py-6 sm:flex-row sm:gap-8 sm:py-7">
        <span className="shrink-0 text-xs font-medium tracking-[0.01em] whitespace-nowrap text-text-muted">
          Built for &amp; compatible with
        </span>

        <div className="stack-marquee stack-marquee-mask relative min-w-0 w-full flex-1 overflow-hidden">
          <div className="stack-marquee-track">
            <ul className="flex shrink-0 items-center motion-reduce:flex-wrap motion-reduce:justify-center motion-reduce:gap-y-2">
              {STACK_ITEMS.map(({ label, Icon }) => (
                <li key={label} className="shrink-0">
                  <StackItemPill label={label} Icon={Icon} />
                </li>
              ))}
            </ul>
            <ul
              aria-hidden="true"
              className="flex shrink-0 items-center motion-reduce:hidden"
            >
              {STACK_ITEMS.map(({ label, Icon }) => (
                <li key={`dup-${label}`} className="shrink-0">
                  <StackItemPill label={label} Icon={Icon} />
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}
