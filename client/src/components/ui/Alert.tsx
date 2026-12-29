import React from 'react'
import { AlertCircle, CheckCircle2, Info, AlertTriangle, X } from 'lucide-react'

export interface AlertProps {
  type?: 'error' | 'success' | 'warning' | 'info'
  title?: string
  message: string | React.ReactNode
  onClose?: () => void
  style?: React.CSSProperties
}

const ALERT_VARIANTS = {
  error: {
    container: 'bg-danger-bg border-danger/30 text-danger',
    Icon: AlertCircle,
  },
  success: {
    container: 'bg-online-bg border-brand-border text-online',
    Icon: CheckCircle2,
  },
  warning: {
    container: 'bg-warning-bg border-warning/30 text-warning',
    Icon: AlertTriangle,
  },
  info: {
    container: 'bg-brand-muted border-brand-border text-brand',
    Icon: Info,
  },
} as const

export const Alert: React.FC<AlertProps> = ({
  type = 'error',
  title,
  message,
  onClose,
  style,
}) => {
  const { container, Icon } = ALERT_VARIANTS[type]

  return (
    <div
      role={type === 'error' ? 'alert' : 'status'}
      style={style}
      className={`flex items-start gap-2.5 rounded-lg border px-3.5 py-2.5 font-sans text-xs leading-[1.4] ${container}`}
    >
      <Icon size={16} className="mt-px shrink-0" />
      <div className="flex-1">
        {title && (
          <div className="mb-0.5 font-semibold">
            {title}
          </div>
        )}
        <div>{message}</div>
      </div>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Dismiss alert"
          className="flex cursor-pointer items-center justify-center rounded border-0 bg-transparent p-0.5 text-current opacity-70 transition-opacity duration-150 hover:opacity-100"
        >
          <X size={14} />
        </button>
      )}
    </div>
  )
}

export default Alert
