import { Component, type ErrorInfo, type ReactNode } from 'react'

interface ErrorBoundaryProps {
  children: ReactNode
}

interface ErrorBoundaryState {
  hasError: boolean
  errorId: string | null
  message: string
}

function makeErrorId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `ui-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = {
    hasError: false,
    errorId: null,
    message: '',
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorId: makeErrorId(),
      message: error.message || 'An unexpected interface error occurred.',
    }
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('[ui_error_boundary]', {
      errorId: this.state.errorId,
      message: error.message,
      stack: error.stack,
      componentStack: info.componentStack,
    })
  }

  private handleReload = (): void => {
    window.location.reload()
  }

  render(): ReactNode {
    if (!this.state.hasError) {
      return this.props.children
    }

    return (
      <div className="flex min-h-dvh items-center justify-center bg-canvas px-6 text-text-primary">
        <div className="w-full max-w-md rounded-xl border border-border bg-card p-6 text-center">
          <p className="font-mono text-[11px] uppercase tracking-wider text-text-muted">
            Unexpected error
          </p>
          <h1 className="mt-2 font-serif text-2xl font-normal tracking-tight text-text-primary">
            Something interrupted this view.
          </h1>
          <p className="mt-2 text-sm text-text-secondary">
            {this.state.message}
          </p>
          {this.state.errorId && (
            <p className="mt-3 font-mono text-[11px] text-text-muted">
              Ref: {this.state.errorId}
            </p>
          )}
          <button
            type="button"
            onClick={this.handleReload}
            className="mt-5 inline-flex items-center justify-center rounded-md bg-brand px-4 py-2 text-xs font-medium text-canvas transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            Reload page
          </button>
        </div>
      </div>
    )
  }
}

export default ErrorBoundary
