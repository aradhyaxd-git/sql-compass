import React from 'react'

interface SkeletonProps {
  width?: string | number
  height?: string | number
  borderRadius?: string | number
  className?: string
  style?: React.CSSProperties
}

export function Skeleton({
  width = '100%',
  height = 16,
  borderRadius = 6,
  className = '',
  style = {},
}: SkeletonProps) {
  return (
    <div
      className={`shimmer-element ${className}`}
      style={{
        width,
        height,
        borderRadius,
        ...style,
      }}
    />
  )
}

export function ChallengeCardSkeleton() {
  return (
    <div className="shimmer-card flex h-[180px] flex-col justify-between rounded-[10px] px-[22px] py-5">
      <div>
        <div className="mb-3.5 flex items-center justify-between">
          <Skeleton width={80} height={20} borderRadius={4} />
          <Skeleton width={60} height={20} borderRadius={10} />
        </div>
        <Skeleton width="75%" height={18} borderRadius={4} className="mb-2.5" />
        <Skeleton width="100%" height={12} borderRadius={4} className="mb-1.5" />
        <Skeleton width="55%" height={12} borderRadius={4} />
      </div>

      <div className="mt-4 flex items-center justify-between">
        <div className="flex gap-1.5">
          <Skeleton width={50} height={18} borderRadius={4} />
          <Skeleton width={60} height={18} borderRadius={4} />
        </div>
        <Skeleton width={24} height={24} borderRadius={6} />
      </div>
    </div>
  )
}

export function StatsTileSkeleton() {
  return (
    <div className="shimmer-card flex min-w-[180px] flex-1 items-center gap-3.5 rounded-[10px] px-5 py-4">
      <Skeleton width={42} height={42} borderRadius={10} />
      <div className="flex-1">
        <Skeleton width={70} height={12} borderRadius={4} className="mb-1.5" />
        <Skeleton width={45} height={20} borderRadius={4} />
      </div>
    </div>
  )
}

export function DashboardHeaderSkeleton() {
  return (
    <div className="border-b border-border bg-card px-6 pb-7 pt-9">
      <div className="mx-auto max-w-[1200px]">
        <div className="mb-7 flex flex-wrap items-start justify-between gap-5">
          <div>
            <Skeleton width={140} height={22} borderRadius={4} className="mb-3" />
            <Skeleton width={260} height={30} borderRadius={6} className="mb-2.5" />
            <Skeleton width={420} height={14} borderRadius={4} />
          </div>
          <div className="flex gap-3">
            <Skeleton width={130} height={70} borderRadius={10} />
            <Skeleton width={130} height={70} borderRadius={10} />
          </div>
        </div>
      </div>
    </div>
  )
}

export function ProfileSkeleton() {
  return (
    <main className="flex min-h-screen flex-col bg-canvas pt-[54px]">
      {/* Header Skeleton */}
      <div className="border-b border-border bg-card px-6 pb-7 pt-9">
        <div className="mx-auto flex max-w-[960px] flex-wrap items-center justify-between gap-5">
          <div className="flex items-center gap-[18px]">
            <Skeleton width={56} height={56} borderRadius={12} />
            <div>
              <Skeleton width={200} height={24} borderRadius={6} className="mb-2" />
              <Skeleton width={90} height={22} borderRadius={6} />
            </div>
          </div>
          <Skeleton width={96} height={36} borderRadius={6} />
        </div>
      </div>

      {/* Content Skeleton */}
      <div className="mx-auto w-full max-w-[960px] flex-1 px-6 py-8">
        <div className="mb-7 grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-4">
          <StatsTileSkeleton />
          <StatsTileSkeleton />
          <StatsTileSkeleton />
        </div>

        <div className="shimmer-card mb-7 rounded-[10px] p-6">
          <div className="mb-3 flex justify-between">
            <Skeleton width={140} height={14} borderRadius={4} />
            <Skeleton width={80} height={14} borderRadius={4} />
          </div>
          <Skeleton width="100%" height={8} borderRadius={4} />
        </div>

        <div className="shimmer-card rounded-[10px] p-6">
          <Skeleton width={180} height={20} borderRadius={4} className="mb-4" />
          <Skeleton width="100%" height={36} borderRadius={6} className="mb-2.5" />
          <Skeleton width="100%" height={36} borderRadius={6} className="mb-2.5" />
          <Skeleton width="100%" height={36} borderRadius={6} />
        </div>
      </div>
    </main>
  )
}

export function AttemptSkeleton() {
  return (
    <div className="flex min-h-screen flex-col bg-canvas pt-[54px]">
      <div className="flex h-12 items-center gap-4 border-b border-border bg-card px-5">
        <Skeleton width={120} height={28} borderRadius={6} />
        <Skeleton width={200} height={20} borderRadius={4} />
      </div>
      <div className="grid h-[calc(100vh-102px)] flex-1 grid-cols-1 lg:grid-cols-[400px_1fr]">
        <div className="border-r border-border p-5">
          <Skeleton width={80} height={22} borderRadius={4} className="mb-4" />
          <Skeleton width="90%" height={26} borderRadius={6} className="mb-3.5" />
          <Skeleton width="100%" height={14} borderRadius={4} className="mb-2" />
          <Skeleton width="95%" height={14} borderRadius={4} className="mb-2" />
          <Skeleton width="80%" height={14} borderRadius={4} className="mb-5" />
          <Skeleton width="100%" height={140} borderRadius={8} />
        </div>
        <div className="flex flex-col gap-4 p-5">
          <Skeleton width="100%" height={280} borderRadius={8} />
          <Skeleton width="100%" height={160} borderRadius={8} />
        </div>
      </div>
    </div>
  )
}

export function PageLoadingSkeleton() {
  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <div className="flex h-[54px] items-center justify-between border-b border-border bg-card px-6">
        <div className="flex items-center gap-3">
          <Skeleton width={32} height={32} borderRadius={8} />
          <Skeleton width={100} height={18} borderRadius={4} />
        </div>
        <Skeleton width={36} height={36} borderRadius="50%" />
      </div>

      <div className="mx-auto w-full max-w-[1200px] flex-1 px-6 py-9">
        <Skeleton width={180} height={24} borderRadius={6} className="mb-3" />
        <Skeleton width={320} height={14} borderRadius={4} className="mb-8" />

        <div className="grid grid-cols-[repeat(auto-fill,minmax(320px,1fr))] gap-5">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <ChallengeCardSkeleton key={i} />
          ))}
        </div>
      </div>
    </div>
  )
}
