import type { HTMLAttributes } from 'react'

import { cn } from '@/lib/utils'

// 面板容器组件 —— 负责统一玻璃拟态卡片的边框与阴影。
export function Panel({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'panel-surface rounded-[calc(var(--radius)+0.25rem)] border border-[var(--line)]',
        className,
      )}
      {...props}
    />
  )
}
