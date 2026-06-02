'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useState } from 'react'
import type { ReactNode } from 'react'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { DialogFrame } from '@/components/ui/dialog-frame'
import { navigationItems } from '@/lib/mock-data'
import { cn } from '@/lib/utils'

const inputClassName =
  'w-full rounded-[0.9rem] border border-[var(--line)] bg-[rgba(243,245,241,0.86)] px-3 py-2 text-sm text-[var(--foreground)] outline-none transition placeholder:text-[var(--muted)] focus:border-[var(--navy-soft)] focus:ring-4 focus:ring-[rgba(78,140,163,0.12)]'

function ChangePasswordModal({ onClose }: { onClose: () => void }) {
  const [oldPassword, setOldPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [repeatPassword, setRepeatPassword] = useState('')

  function handleSubmit() {
    onClose()
  }

  return (
    <DialogFrame panelClassName="max-w-sm">
      <div className="border-b border-[var(--line)] px-5 py-4 sm:px-6">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--primary-deep)]">账号安全</p>
        <h3 className="mt-1 text-xl font-semibold text-[var(--navy)]">修改密码</h3>
      </div>

      <div className="space-y-4 px-5 py-5 sm:px-6">
        <div>
          <label className="mb-1.5 block text-xs uppercase tracking-[0.16em] text-[var(--muted)]">原密码</label>
          <input
            type="password"
            className={inputClassName}
            placeholder="请输入原密码"
            value={oldPassword}
            onChange={(e) => setOldPassword(e.target.value)}
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs uppercase tracking-[0.16em] text-[var(--muted)]">新密码</label>
          <input
            type="password"
            className={inputClassName}
            placeholder="请输入新密码"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs uppercase tracking-[0.16em] text-[var(--muted)]">重复新密码</label>
          <input
            type="password"
            className={inputClassName}
            placeholder="请再次输入新密码"
            value={repeatPassword}
            onChange={(e) => setRepeatPassword(e.target.value)}
          />
        </div>
      </div>

      <div className="flex justify-end gap-3 border-t border-[var(--line)] px-5 py-4 sm:px-6">
        <Button variant="secondary" className="px-5 py-2" onClick={onClose}>
          关闭
        </Button>
        <Button className="px-5 py-2" onClick={handleSubmit}>
          提交
        </Button>
      </div>
    </DialogFrame>
  )
}

function SidebarToggleIcon({ open }: { open: boolean }) {
  return open ? (
    <svg width="23" height="23" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="1" y="1" width="16" height="16" rx="3" stroke="currentColor" strokeWidth="1.5" />
      <line x1="6" y1="1" x2="6" y2="17" stroke="currentColor" strokeWidth="1.5" />
      <path d="M10 6.5L8 9L10 11.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ) : (
    <svg width="23" height="23" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="1" y="1" width="16" height="16" rx="3" stroke="currentColor" strokeWidth="1.5" />
      <line x1="6" y1="1" x2="6" y2="17" stroke="currentColor" strokeWidth="1.5" />
      <path d="M8 6.5L10 9L8 11.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

const pageMeta: Record<string, { title: string; description: string; badge?: string; orgName?: string }> = {
  '/dashboard': {
    title: '数据总览',
    description: '跟踪统计生效保单、电池预警、服务进度',
    badge: '统计分析',
    orgName: '中睿保运营总部',
  },
  '/policies': {
    title: '保单管理',
    description: '',
  },
  '/policies/vehicles': {
    title: '保单管理',
    description: '',
  },
  '/batteries': {
    title: '设备管理',
    description: '',
  },
  '/batteries/basic-info': {
    title: '设备管理',
    description: '',
  },
  '/services': {
    title: '服务管理',
    description: '',
  },
  '/organizations': {
    title: '机构管理',
    description: '',
  },
  '/organizations/partners': {
    title: '机构管理',
    description: '',
  },
  '/organizations/providers': {
    title: '机构管理',
    description: '',
  },
  '/access': {
    title: '账号管理',
    description: '',
  },
}

// 应用外壳 —— 统一左侧导航、顶部上下文和页面容器。
export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const [sidebarVisible, setSidebarVisible] = useState(true)
  const [showChangePassword, setShowChangePassword] = useState(false)
  const meta =
    pathname.startsWith('/policies/vehicles')
      ? pageMeta['/policies/vehicles']
      : pathname.startsWith('/batteries/basic-info')
        ? pageMeta['/batteries/basic-info']
      : pathname.startsWith('/organizations/partners')
        ? pageMeta['/organizations/partners']
        : pathname.startsWith('/organizations/providers')
          ? pageMeta['/organizations/providers']
          : pageMeta[pathname] ?? pageMeta['/dashboard']

  return (
    <div
      className={cn(
        'min-h-screen',
        sidebarVisible
          ? 'lg:grid lg:grid-cols-[290px_minmax(0,1fr)]'
          : 'lg:grid lg:grid-cols-[112px_minmax(0,1fr)]',
      )}
    >
      <aside
        className={cn(
          'border-b border-[var(--line)] bg-[rgba(248,249,246,0.86)] py-5 lg:min-h-screen lg:border-b-0 lg:border-r lg:py-6',
          sidebarVisible ? 'px-5 lg:px-6' : 'px-3 lg:px-4',
        )}
      >
        <div
          className={cn(
            'panel-surface rounded-[2rem] border border-[var(--line)]',
            sidebarVisible ? 'p-5' : 'p-3',
          )}
        >
          <div
            className={cn(
              'flex gap-3',
              sidebarVisible ? 'items-start justify-between' : 'items-center justify-center',
            )}
          >
            {sidebarVisible ? (
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[var(--primary-deep)]">
                  电池保险
                </p>
                <h1 className="mt-2 text-xl font-semibold text-[var(--navy)]">中睿保电池保险运营系统</h1>
                <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
                  面向保险公司、中睿保与再保方协同作业的运营系统。
                </p>
              </div>
            ) : null}
            <button
              onClick={() => setSidebarVisible((value) => !value)}
              className={cn(
                'flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl text-[var(--navy)] transition hover:bg-[rgba(22,50,79,0.08)]',
                sidebarVisible && '-mt-[6px] -mr-[6px]',
              )}
              title={sidebarVisible ? '收起菜单' : '展开菜单'}
            >
              <SidebarToggleIcon open={sidebarVisible} />
            </button>
          </div>

          <div className={cn('space-y-2', sidebarVisible ? 'mt-6' : 'mt-4')}>
            {navigationItems.map((item) => {
              const active = item.children ? pathname.startsWith(item.href) : pathname === item.href

              return (
                <div key={item.href}>
                  <Link
                    href={item.href}
                    title={sidebarVisible ? undefined : item.label}
                    className={cn(
                      'flex cursor-pointer items-center rounded-[1.2rem] border transition duration-200',
                      sidebarVisible ? 'gap-3 px-3 py-3' : 'justify-center p-2',
                      active
                        ? 'border-[rgba(22,50,79,0.18)] bg-white text-[var(--foreground)] shadow-[0_16px_36px_rgba(22,50,79,0.08)]'
                        : 'border-transparent text-[var(--muted)] hover:border-[var(--line)] hover:bg-white/70 hover:text-[var(--foreground)]',
                    )}
                  >
                    <span
                      className={cn(
                        'inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl text-[11px] leading-none font-semibold tracking-[0.04em] whitespace-nowrap',
                        active
                          ? 'bg-[var(--navy)] text-white'
                          : 'bg-[rgba(22,50,79,0.08)] text-[var(--navy)]',
                      )}
                    >
                      {item.shortCode}
                    </span>
                    {sidebarVisible ? (
                      <span className="min-w-0">
                        <span className="block text-sm font-medium">{item.label}</span>
                        <span className="block truncate text-xs text-[var(--muted)]">{item.hint}</span>
                      </span>
                    ) : null}
                  </Link>

                  {sidebarVisible && item.children && active ? (
                    <div className="mt-2 ml-4 space-y-1 border-l border-[var(--line)] pl-4">
                      {item.children.map((child) => (
                        <Link
                          key={child.href}
                          href={child.href}
                          className={cn(
                            'block rounded-xl px-3 py-2 text-sm transition',
                            pathname === child.href
                              ? 'bg-[rgba(22,50,79,0.08)] font-medium text-[var(--navy)]'
                              : 'text-[var(--muted)] hover:bg-white/70 hover:text-[var(--foreground)]',
                          )}
                        >
                          {child.label}
                        </Link>
                      ))}
                    </div>
                  ) : null}
                </div>
              )
            })}
          </div>
        </div>
      </aside>

      <main className="px-4 py-4 sm:px-6 lg:px-8 lg:py-6">
        <div className="panel-surface rounded-[2rem] border border-[var(--line)] px-5 py-5 sm:px-6 sm:py-6">
          <div className="flex flex-col gap-4 border-b border-[var(--line)] pb-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              {meta.badge ? <Badge tone="neutral">{meta.badge}</Badge> : null}
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <h2 className="text-3xl font-semibold tracking-tight text-[var(--navy)]">
                  {meta.title}
                </h2>
                {meta.orgName ? (
                  <span className="rounded-full border border-[var(--line)] bg-white/75 px-4 py-1.5 text-3xl font-semibold tracking-tight text-[var(--navy)]">
                    {meta.orgName}
                  </span>
                ) : null}
              </div>
              {meta.description ? (
                <p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--muted)]">{meta.description}</p>
              ) : null}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="rounded-full border border-[var(--line)] bg-white/75 px-4 py-2 text-sm text-[var(--muted-strong)]">
                当前登录：超级管理员
              </div>
              <Button
                variant="secondary"
                className="!py-2 px-4 text-sm"
                onClick={() => setShowChangePassword(true)}
              >
                修改密码
              </Button>
              <Button
                variant="secondary"
                className="!py-2 px-4 text-sm border-[rgba(197,90,67,0.32)] text-[var(--danger)] hover:border-[var(--danger)]"
                onClick={() => router.push('/login')}
              >
                退出
              </Button>
            </div>
          </div>

          <div className="mt-6">{children}</div>
        </div>
      </main>

      {showChangePassword ? (
        <ChangePasswordModal onClose={() => setShowChangePassword(false)} />
      ) : null}
    </div>
  )
}
