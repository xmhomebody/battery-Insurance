import type { ButtonHTMLAttributes } from 'react'

import { cn } from '@/lib/utils'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost'
}

// 通用按钮组件 —— 采用轻量的 shadcn 风格封装。
export function Button({ className, variant = 'primary', ...props }: ButtonProps) {
  return (
    <button
      className={cn(
        'inline-flex cursor-pointer items-center justify-center rounded-full px-4 py-2.5 text-sm font-medium transition duration-200 focus-visible:outline-none focus-visible:ring-4',
        variant === 'primary' &&
          'bg-[var(--navy)] text-white shadow-[0_14px_36px_rgba(22,50,79,0.18)] hover:-translate-y-0.5 hover:bg-[#0f2740] focus-visible:ring-[var(--ring)]',
        variant === 'secondary' &&
          'border border-[var(--line)] bg-white/70 text-[var(--foreground)] hover:border-[var(--navy)] hover:bg-white focus-visible:ring-[var(--ring)]',
        variant === 'ghost' &&
          'bg-transparent text-[var(--muted-strong)] hover:bg-white/[0.65] hover:text-[var(--foreground)] focus-visible:ring-[var(--ring)]',
        className,
      )}
      {...props}
    />
  )
}
