'use client'

import { FormEvent, useState } from 'react'
import { useRouter } from 'next/navigation'

import { Button } from '@/components/ui/button'
import { Panel } from '@/components/ui/panel'

const featureNotes = [
  '集中管理保单、车辆、电池设备与服务套餐数据。',
  '按角色授权查看业务看板、异常预警和机构范围内的数据。',
  '支持条件查询、审核流转、批量导入与多维度报表导出。',
]

// 临时登录表单 —— 后续可替换为真实账号体系或 SSO。
export function LoginForm() {
  const router = useRouter()
  const [account, setAccount] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (account === 'admin' && password === 'admin') {
      setError('')
      router.push('/dashboard')
      return
    }

    setError('账号名称或密码不正确，请使用 admin / admin 登录。')
  }

  return (
    <Panel className="flex flex-col justify-between p-6 sm:p-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--primary-deep)]">用户登录</p>
        <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[var(--navy)]">登录系统</h2>
        <p className="mt-3 text-sm leading-7 text-[var(--muted)]">
          使用系统账号进入总览页，查看当前业务权限范围内的保单、设备、预警和机构数据。
        </p>
      </div>

      <form className="mt-0 space-y-4" onSubmit={handleSubmit}>
        <div className="flex min-h-[208px] items-center justify-center overflow-hidden rounded-[1.5rem] bg-white/[0.62] p-2">
          <img
            src="/images/login/image_login_system.png"
            alt="系统登录"
            className="max-h-[234px] w-[130%] max-w-none object-contain"
          />
        </div>

        <label className="block">
          <span className="mb-2 block text-sm font-medium text-[var(--muted-strong)]">账号名称</span>
          <input
            value={account}
            onChange={(event) => setAccount(event.target.value)}
            className="w-full rounded-[1rem] border border-[var(--line)] bg-white/80 px-4 py-3 text-sm text-[var(--foreground)] outline-none transition placeholder:text-[var(--muted)] focus:border-[var(--navy-soft)] focus:ring-4 focus:ring-[rgba(78,140,163,0.12)]"
            placeholder="请输入账号名称"
            autoComplete="username"
            suppressHydrationWarning
          />
        </label>

        <label className="block">
          <span className="mb-2 block text-sm font-medium text-[var(--muted-strong)]">密码</span>
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="w-full rounded-[1rem] border border-[var(--line)] bg-white/80 px-4 py-3 text-sm text-[var(--foreground)] outline-none transition placeholder:text-[var(--muted)] focus:border-[var(--navy-soft)] focus:ring-4 focus:ring-[rgba(78,140,163,0.12)]"
            placeholder="请输入密码"
            autoComplete="current-password"
            suppressHydrationWarning
          />
        </label>

        {error ? (
          <p className="rounded-[1rem] border border-[rgba(197,90,67,0.22)] bg-[rgba(197,90,67,0.08)] px-4 py-3 text-sm text-[var(--danger)]">
            {error}
          </p>
        ) : null}

        <Button className="w-full py-3" type="submit">
          登录系统
        </Button>
      </form>

      <div className="mt-8 rounded-[1.25rem] border border-[var(--line)] bg-white/[0.76] p-4">
        <h3 className="text-sm font-semibold text-[var(--navy)]">系统功能</h3>
        <div className="mt-3 space-y-3">
          {featureNotes.map((note) => (
            <div key={note} className="flex gap-3 text-sm leading-6 text-[var(--muted-strong)]">
              <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[var(--primary)]" />
              <span>{note}</span>
            </div>
          ))}
        </div>
      </div>
    </Panel>
  )
}
