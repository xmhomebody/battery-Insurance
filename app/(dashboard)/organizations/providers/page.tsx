import type { Metadata } from 'next'

import { OrganizationsView } from '@/components/features/organizations/organizations-view'

export const metadata: Metadata = {
  title: '机构管理 | 电池保险业务系统',
  description: '查看和维护保险公司、合作方与服务商信息。',
}

export default function ProviderOrganizationsPage() {
  return <OrganizationsView mode="provider" />
}
