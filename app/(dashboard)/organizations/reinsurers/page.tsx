import type { Metadata } from 'next'

import { OrganizationsView } from '@/components/features/organizations/organizations-view'

export const metadata: Metadata = {
  title: '机构管理 | 电池保险业务系统',
  description: '查看和维护再保公司信息。',
}

export default function ReinsurerOrganizationsPage() {
  return <OrganizationsView mode="reinsurer" />
}
