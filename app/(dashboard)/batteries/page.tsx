import type { Metadata } from 'next'

import { BatteriesView } from '@/components/features/batteries/batteries-view'

export const metadata: Metadata = {
  title: '设备管理 | 电池保险业务系统',
  description: '查看和维护设备信息与电池基础信息。',
}

// 设备管理页 —— 默认展示设备信息台账。
export default function BatteriesPage() {
  return <BatteriesView mode="device" />
}
