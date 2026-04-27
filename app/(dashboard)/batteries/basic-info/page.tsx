import type { Metadata } from 'next'

import { BatteriesView } from '@/components/features/batteries/batteries-view'

export const metadata: Metadata = {
  title: '设备管理 | 电池保险业务系统',
  description: '查看和维护设备信息与电池基础信息。',
}

export default function BatteryBasicInfoPage() {
  return <BatteriesView mode="battery" />
}
