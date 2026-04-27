import type { ReactNode } from 'react'

import { AppShell } from '@/components/layouts/app-shell'

// 仪表盘布局 —— 所有业务页面共享统一应用壳。
export default function DashboardLayout({ children }: { children: ReactNode }) {
  return <AppShell>{children}</AppShell>
}
