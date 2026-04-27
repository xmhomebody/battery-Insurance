import type { Metadata } from 'next'

import { PoliciesView } from '@/components/features/policies/policies-view'

export const metadata: Metadata = {
  title: '车辆信息 | 电池保险业务系统',
  description: '管理车辆信息查询、筛选与台账列表。',
}

// 车辆信息页 —— 展示车辆信息查询与台账。
export default function PolicyVehiclesPage() {
  return <PoliciesView mode="vehicle" />
}
