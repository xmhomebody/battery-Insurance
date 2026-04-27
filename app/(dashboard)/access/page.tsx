import type { Metadata } from 'next'

import { AccessView } from '@/components/features/access/access-view'

export const metadata: Metadata = {
  title: '账号管理 | 电池保险业务系统',
  description: '查看和维护系统账号信息。',
}

// 账号管理页 —— 展示账号查询与维护台账。
export default function AccessPage() {
  return <AccessView />
}
