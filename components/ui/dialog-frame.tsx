import type { HTMLAttributes, ReactNode } from 'react'

import { cn } from '@/lib/utils'

export function DialogFrame({
  children,
  className,
  panelClassName,
}: {
  children: ReactNode
  className?: string
  panelClassName?: string
} & HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'fixed inset-0 z-50 flex items-start justify-center bg-[rgba(15,23,42,0.38)] px-4 pt-[var(--dialog-top-offset)] pb-6',
        className,
      )}
    >
      <div
        className={cn(
          'max-h-[calc(100vh-var(--dialog-top-offset)-1.5rem)] w-full overflow-hidden rounded-[1.5rem] border border-[var(--line)] bg-[var(--panel)] shadow-[0_28px_80px_rgba(15,23,42,0.22)]',
          panelClassName,
        )}
      >
        {children}
      </div>
    </div>
  )
}
