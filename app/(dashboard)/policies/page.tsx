import type { Metadata } from 'next'

import { PoliciesView } from '@/components/features/policies/policies-view'

export const metadata: Metadata = {
  title: '保单信息 | 电池保险业务系统',
  description: '管理保单信息查询、筛选与台账列表。',
}

// 保单信息页 —— 展示保单信息查询与台账。
export default function PoliciesPage() {
  return <PoliciesView mode="policy" />
}
