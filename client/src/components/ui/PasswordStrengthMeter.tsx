import React, { useMemo } from 'react'
import { Check, X } from 'lucide-react'

export interface PasswordRule {
  id: string
  label: string
  met: boolean
}

export interface PasswordStrengthResult {
  score: number // 0 to 4
  label: 'Weak' | 'Fair' | 'Good' | 'Strong' | ''
  color: string
  rules: PasswordRule[]
  isValid: boolean
}

const SCORE_STYLES = {
  0: { bar: 'bg-subtle border border-border', text: 'text-text-muted' },
  1: { bar: 'bg-danger', text: 'text-danger' },
  2: { bar: 'bg-warning', text: 'text-warning' },
  3: { bar: 'bg-brand', text: 'text-brand' },
  4: { bar: 'bg-online', text: 'text-online' },
} as const

export function evaluatePasswordStrength(password: string): PasswordStrengthResult {
  if (!password) {
    return {
      score: 0,
      label: '',
      color: 'var(--border-default)',
      rules: [
        { id: 'length', label: '8+ characters', met: false },
        { id: 'letters', label: 'Uppercase and lowercase letters', met: false },
        { id: 'number', label: 'At least one number', met: false },
        { id: 'special', label: 'At least one symbol', met: false },
      ],
      isValid: false,
    }
  }

  const hasLength = password.length >= 8
  const hasMixedCase = /[a-z]/.test(password) && /[A-Z]/.test(password)
  const hasNumber = /\d/.test(password)
  const hasSpecial = /[^A-Za-z0-9]/.test(password)

  const rules: PasswordRule[] = [
    { id: 'length', label: '8+ characters', met: hasLength },
    { id: 'letters', label: 'Uppercase and lowercase letters', met: hasMixedCase },
    { id: 'number', label: 'At least one number', met: hasNumber },
    { id: 'special', label: 'At least one symbol', met: hasSpecial },
  ]

  const metCount = rules.filter((r) => r.met).length

  let score = 1
  let label: 'Weak' | 'Fair' | 'Good' | 'Strong' = 'Weak'
  let color = 'var(--status-danger)'

  if (!hasLength) {
    score = 1
    label = 'Weak'
    color = 'var(--status-danger)'
  } else if (metCount <= 2) {
    score = 2
    label = 'Fair'
    color = 'var(--status-warning)'
  } else if (metCount === 3) {
    score = 3
    label = 'Good'
    color = 'var(--brand-primary)'
  } else {
    score = 4
    label = 'Strong'
    color = 'var(--status-online)'
  }

  return {
    score,
    label,
    color,
    rules,
    isValid: hasLength,
  }
}

interface PasswordStrengthMeterProps {
  password: string
  showRules?: boolean
}

export const PasswordStrengthMeter: React.FC<PasswordStrengthMeterProps> = ({
  password,
  showRules = true,
}) => {
  const result = useMemo(() => evaluatePasswordStrength(password), [password])

  if (!password) {
    return null
  }

  const scoreKey = (result.score >= 0 && result.score <= 4 ? result.score : 0) as keyof typeof SCORE_STYLES
  const tone = SCORE_STYLES[scoreKey]

  return (
    <div
      role="meter"
      aria-label="Password strength"
      aria-valuenow={result.score}
      aria-valuemin={0}
      aria-valuemax={4}
      aria-valuetext={result.label || 'Empty'}
      className="mb-1 mt-1.5 flex flex-col gap-2"
    >
      {/* Progress Track and Status Label */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex flex-1 gap-1">
          {[1, 2, 3, 4].map((step) => {
            const isFilled = result.score >= step
            return (
              <div
                key={step}
                className={`h-1 flex-1 rounded-xs transition-[background-color,border-color] duration-250 ${
                  isFilled ? tone.bar : 'border border-border bg-subtle'
                }`}
              />
            )
          })}
        </div>

        <span
          className={`min-w-[52px] text-right font-mono text-xs font-semibold transition-colors duration-250 ${tone.text}`}
        >
          {result.label}
        </span>
      </div>

      {/* Dynamic Requirements Checklist */}
      {showRules && (
        <div className="grid grid-cols-[repeat(auto-fit,minmax(160px,1fr))] gap-1 pt-1">
          {result.rules.map((rule) => (
            <div
              key={rule.id}
              className={`flex items-center gap-1.5 font-sans text-xs transition-colors duration-200 ${
                rule.met ? 'text-text-primary' : 'text-text-muted'
              }`}
            >
              {rule.met ? (
                <Check size={12} className="shrink-0 text-online" strokeWidth={2.5} />
              ) : (
                <X size={12} className="shrink-0 text-text-muted" strokeWidth={2} />
              )}
              <span>{rule.label}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default PasswordStrengthMeter
