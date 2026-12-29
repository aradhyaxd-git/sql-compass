import React, { useState } from 'react'

interface UserAvatarProps {
  imageUrl?: string | null
  name?: string | null
  size?: number
  shape?: 'circle' | 'rounded'
  className?: string
  style?: React.CSSProperties
}

function getInitials(name?: string | null): string {
  if (!name) return 'U'
  const trimmed = name.trim()
  if (!trimmed) return 'U'
  const parts = trimmed.split(/\s+/).filter(Boolean)
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
  }
  return trimmed.slice(0, 2).toUpperCase()
}

export default function UserAvatar({
  imageUrl,
  name,
  size = 36,
  shape = 'rounded',
  className = '',
  style = {},
}: UserAvatarProps) {
  const [imageError, setImageError] = useState(false)
  const initials = getInitials(name)
  const radiusClass = shape === 'circle' ? 'rounded-full' : 'rounded-[10px]'

  const shouldRenderImage = Boolean(imageUrl && !imageError)

  return (
    <div
      className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden border-[1.5px] border-brand-border bg-brand-muted ${radiusClass} ${className}`}
      style={{
        width: size,
        height: size,
        minWidth: size,
        minHeight: size,
        ...style,
      }}
    >
      {shouldRenderImage ? (
        <img
          src={imageUrl!}
          alt={name || 'User avatar'}
          referrerPolicy="no-referrer"
          crossOrigin="anonymous"
          onError={() => setImageError(true)}
          className={`block h-full w-full object-cover ${radiusClass}`}
        />
      ) : (
        <span
          className="select-none font-display font-bold tracking-[0.02em] text-brand"
          style={{
            fontSize: Math.max(12, Math.round(size * 0.38)),
          }}
        >
          {initials}
        </span>
      )}
    </div>
  )
}
