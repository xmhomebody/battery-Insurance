import type { Metadata } from 'next'

import { DashboardView } from '@/components/features/dashboard/dashboard-view'

export const metadata: Metadata = {
  title: '总览 | 电池保险业务系统',
  description: '电池保险运营总览看板。',
}

// 概览页 —— 作为系统首页看板。
export default function DashboardPage() {
  return <DashboardView />
}
