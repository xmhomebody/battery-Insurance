import type { Metadata } from 'next'

import { LoginForm } from './login-form'
import { Panel } from '@/components/ui/panel'
import { loginRoles } from '@/lib/mock-data'

export const metadata: Metadata = {
  title: '登录 | 电池保险业务系统',
  description: '登录电池保险运营系统。',
}

// 登录页 —— 展示系统价值主张与账号登录入口。
export default function LoginPage() {
  return (
    <main className="min-h-screen px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto grid min-h-[calc(100vh-3rem)] max-w-7xl gap-5 lg:grid-cols-[1.15fr_0.85fr]">
        <Panel className="flex flex-col justify-between overflow-hidden p-6 sm:p-8">
          <div>
            <h1 className="mt-4 max-w-3xl text-4xl font-semibold tracking-tight text-[var(--navy)] sm:text-5xl">
              中睿保电池保险业务系统
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-8 text-[var(--muted)]">
              中睿保、保险公司与在保方的业务协同系统，支持在各自权限范围内查看数据并完成看板浏览、条件查询、异常审核和报表导出。
            </p>
          </div>

          <div className="mt-8">
            <img
              src="/images/login/image_login_banner.png"
              alt="中睿保电池保险业务系统"
              className="h-auto w-full object-contain"
            />
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {loginRoles.map((role) => (
              <div key={role.title} className="rounded-[1.6rem] border border-[var(--line)] bg-white/[0.76] p-5">
                <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[var(--primary-deep)]">{role.scope}</p>
                <h2 className="mt-4 text-xl font-semibold text-[var(--navy)]">{role.title}</h2>
                <p className="mt-3 text-sm leading-6 text-[var(--muted)]">{role.summary}</p>
              </div>
            ))}
          </div>
        </Panel>

        <LoginForm />
      </div>
    </main>
  )
}
