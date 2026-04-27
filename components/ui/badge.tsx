import type { HTMLAttributes } from 'react'

import { cn } from '@/lib/utils'

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: 'neutral' | 'positive' | 'warning' | 'danger'
}

// 状态徽标组件 —— 统一页面内的语义色表达。
export function Badge({ className, tone = 'neutral', ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium',
        tone === 'neutral' && 'bg-[rgba(22,50,79,0.08)] text-[var(--navy)]',
        tone === 'positive' && 'bg-[rgba(45,139,87,0.12)] text-[var(--positive)]',
        tone === 'warning' && 'bg-[rgba(214,123,24,0.14)] text-[var(--warning)]',
        tone === 'danger' && 'bg-[rgba(197,90,67,0.14)] text-[var(--danger)]',
        className,
      )}
      {...props}
    />
  )
}
