import type { Metadata } from 'next'

import { ServicesView } from '@/components/features/services/services-view'

export const metadata: Metadata = {
  title: '服务管理 | 电池保险业务系统',
  description: '查看和维护服务套餐列表。',
}

// 服务页 —— 展示服务套餐卡片与内容明细。
export default function ServicesPage() {
  return <ServicesView />
}
