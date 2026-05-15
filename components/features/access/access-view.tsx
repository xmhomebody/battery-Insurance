'use client'

import { useState } from 'react'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { DialogFrame } from '@/components/ui/dialog-frame'
import { Panel } from '@/components/ui/panel'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { accountInfoRecords } from '@/lib/mock-data'

type AccountRecord = (typeof accountInfoRecords)[number]
type AccountFormMode = 'create' | 'detail'

const inputClassName =
  'w-full rounded-[0.9rem] border border-[var(--line)] bg-[rgba(243,245,241,0.86)] px-3 py-2 text-sm text-[var(--foreground)] outline-none transition placeholder:text-[var(--muted)] focus:border-[var(--navy-soft)] focus:ring-4 focus:ring-[rgba(78,140,163,0.12)]'

const roleOptions = ['超级管理员', '运营人员', '保险公司人员']
const statusOptions = ['开启', '停用']

const emptyAccount: AccountRecord = {
  accountName: '',
  role: '运营人员',
  name: '',
  mobile: '',
  email: '',
  org: '',
  status: '开启',
  createdAt: '',
  lastLoginAt: '',
}

// 账号管理页面 —— 提供账号查询、状态管理与基础操作。
export function AccessView() {
  const [records, setRecords] = useState([...accountInfoRecords])
  const [currentPage, setCurrentPage] = useState(1)
  const [modalMode, setModalMode] = useState<AccountFormMode | null>(null)
  const [editingAccountName, setEditingAccountName] = useState<string | null>(null)
  const [formState, setFormState] = useState<AccountRecord | null>(null)
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [createPassword, setCreatePassword] = useState('')
  const [createConfirmPassword, setCreateConfirmPassword] = useState('')
  const totalPages = 1

  function openCreateModal() {
    setModalMode('create')
    setEditingAccountName(null)
    setFormState({ ...emptyAccount })
    setCreatePassword('')
    setCreateConfirmPassword('')
  }

  function openDetailModal(record: AccountRecord) {
    setModalMode('detail')
    setEditingAccountName(record.accountName)
    setFormState({ ...record })
    setNewPassword('')
    setConfirmPassword('')
  }

  function closeModal() {
    setModalMode(null)
    setEditingAccountName(null)
    setFormState(null)
    setNewPassword('')
    setConfirmPassword('')
    setCreatePassword('')
    setCreateConfirmPassword('')
  }

  function handleFieldChange(key: keyof AccountRecord, value: string) {
    setFormState((current) => (current ? { ...current, [key]: value } : current))
  }

  function handleSubmit() {
    if (!formState || !modalMode) return

    if (modalMode === 'create') {
      const now = new Date().toISOString().slice(0, 16).replace('T', ' ')
      setRecords((current) => [...current, { ...formState, createdAt: now, lastLoginAt: '' }])
    } else if (editingAccountName) {
      setRecords((current) =>
        current.map((record) => (record.accountName === editingAccountName ? formState : record)),
      )
    }
    closeModal()
  }

  return (
    <div className="panel-grid lg:grid-cols-12">
      <Panel className="col-span-12 p-3 sm:p-3.5">
        <h3 className="text-lg font-semibold text-[var(--navy)]">查询条件</h3>
        <div className="mt-3 rounded-[1.25rem] border border-[var(--line)] bg-white/[0.76] p-3">
          <div className="grid gap-3 xl:grid-cols-[repeat(6,minmax(0,1fr))_auto] xl:items-end">
            <Field label="账号名称">
              <input className={inputClassName} placeholder="请输入账号名称，支持模糊查询" />
            </Field>
            <Field label="账号角色">
              <select className={inputClassName}>
                <option>请选择账号角色</option>
                <option>超级管理员</option>
                <option>运营人员</option>
                <option>保险公司人员</option>
              </select>
            </Field>
            <Field label="状态">
              <select className={inputClassName}>
                <option>请选择状态</option>
                <option>开启</option>
                <option>停用</option>
              </select>
            </Field>
            <Field label="姓名">
              <input className={inputClassName} placeholder="请输入姓名，支持模糊查询" />
            </Field>
            <Field label="所属机构">
              <select className={inputClassName}>
                <option>请选择所属机构</option>
                <option>中睿保总部</option>
                <option>人保江苏分公司</option>
                <option>平安杭州分公司</option>
                <option>太保上海分公司</option>
              </select>
            </Field>
            <Field label="创建时间">
              <div className="grid grid-cols-2 gap-2">
                <input className={inputClassName} placeholder="开始值" />
                <input className={inputClassName} placeholder="结束值" />
              </div>
            </Field>
            <div className="flex items-end justify-start gap-3 xl:justify-end">
              <Button variant="secondary" className="px-4 py-2">
                重置
              </Button>
              <Button className="px-4 py-2">查询</Button>
            </div>
          </div>
        </div>
      </Panel>

      <Panel className="col-span-12 overflow-hidden p-1">
        <div className="flex items-center justify-between gap-3 px-4 py-4 sm:px-5">
          <div className="flex items-center gap-3">
            <h3 className="text-lg font-semibold text-[var(--navy)]">账号信息列表</h3>
            <Badge tone="neutral">共 {records.length} 条数据</Badge>
          </div>
          <Button className="px-4 py-2" onClick={openCreateModal}>
            创建账号
          </Button>
        </div>

        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>账号名称</TableHead>
                <TableHead>账号角色</TableHead>
                <TableHead>姓名</TableHead>
                <TableHead>联系手机号</TableHead>
                <TableHead>邮箱</TableHead>
                <TableHead>所属机构</TableHead>
                <TableHead>状态</TableHead>
                <TableHead>创建时间</TableHead>
                <TableHead>最后登录时间</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {records.map((item) => (
                <TableRow
                  key={item.accountName}
                  className="cursor-pointer"
                  onClick={() => openDetailModal(item)}
                >
                  <TableCell className="font-medium text-[var(--foreground)]">{item.accountName}</TableCell>
                  <TableCell>{item.role}</TableCell>
                  <TableCell>{item.name}</TableCell>
                  <TableCell>{item.mobile}</TableCell>
                  <TableCell>{item.email}</TableCell>
                  <TableCell>{item.org}</TableCell>
                  <TableCell>
                    <Badge tone={item.status === '开启' ? 'positive' : 'warning'}>{item.status}</Badge>
                  </TableCell>
                  <TableCell>{item.createdAt}</TableCell>
                  <TableCell>{item.lastLoginAt}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        <div className="flex flex-col gap-3 border-t border-[var(--line)] px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <p className="text-sm text-[var(--muted)]">
            第 {currentPage} / {totalPages} 页
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="secondary" className="px-4 py-2" disabled>
              上一页
            </Button>
            <Button className="min-w-10 px-3 py-2">1</Button>
            <Button variant="secondary" className="px-4 py-2" disabled>
              下一页
            </Button>
          </div>
        </div>
      </Panel>

      {modalMode && formState ? (
        <AccountFormModal
          mode={modalMode}
          value={formState}
          onChange={handleFieldChange}
          newPassword={modalMode === 'create' ? createPassword : newPassword}
          confirmPassword={modalMode === 'create' ? createConfirmPassword : confirmPassword}
          onNewPasswordChange={modalMode === 'create' ? setCreatePassword : setNewPassword}
          onConfirmPasswordChange={modalMode === 'create' ? setCreateConfirmPassword : setConfirmPassword}
          onClose={closeModal}
          onSubmit={handleSubmit}
        />
      ) : null}
    </div>
  )
}

function AccountFormModal({
  mode,
  value,
  onChange,
  newPassword,
  confirmPassword,
  onNewPasswordChange,
  onConfirmPasswordChange,
  onClose,
  onSubmit,
}: {
  mode: AccountFormMode
  value: AccountRecord
  onChange: (key: keyof AccountRecord, value: string) => void
  newPassword: string
  confirmPassword: string
  onNewPasswordChange: (v: string) => void
  onConfirmPasswordChange: (v: string) => void
  onClose: () => void
  onSubmit: () => void
}) {
  return (
    <DialogFrame panelClassName="max-w-2xl">
      <div className="border-b border-[var(--line)] px-5 py-4 sm:px-6">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--primary-deep)]">账号管理</p>
        <h3 className="mt-1 text-xl font-semibold text-[var(--navy)]">
          {mode === 'create' ? '创建账号' : '账号信息详情'}
        </h3>
      </div>

      <div className="max-h-[calc(100vh-var(--dialog-top-offset)-11rem)] overflow-y-auto px-5 py-4 sm:px-6">
        <div className="grid gap-3 md:grid-cols-2">
          <Field label="账号名称">
            <input
              className={inputClassName}
              value={value.accountName}
              onChange={(e) => onChange('accountName', e.target.value)}
              placeholder="请输入账号名称"
            />
          </Field>
          <Field label="账号角色">
            <select
              className={inputClassName}
              value={value.role}
              onChange={(e) => onChange('role', e.target.value)}
            >
              {roleOptions.map((opt) => (
                <option key={opt}>{opt}</option>
              ))}
            </select>
          </Field>
          <Field label="姓名">
            <input
              className={inputClassName}
              value={value.name}
              onChange={(e) => onChange('name', e.target.value)}
              placeholder="请输入姓名"
            />
          </Field>
          <Field label="联系手机号">
            <input
              className={inputClassName}
              value={value.mobile}
              onChange={(e) => onChange('mobile', e.target.value)}
              placeholder="请输入联系手机号"
            />
          </Field>
          <Field label="邮箱">
            <input
              className={inputClassName}
              value={value.email}
              onChange={(e) => onChange('email', e.target.value)}
              placeholder="请输入邮箱"
            />
          </Field>
          <Field label="所属机构">
            <input
              className={inputClassName}
              value={value.org}
              onChange={(e) => onChange('org', e.target.value)}
              placeholder="请输入所属机构"
            />
          </Field>
          <Field label="状态">
            <select
              className={inputClassName}
              value={value.status}
              onChange={(e) => onChange('status', e.target.value)}
            >
              {statusOptions.map((opt) => (
                <option key={opt}>{opt}</option>
              ))}
            </select>
          </Field>

          {mode === 'detail' && value.createdAt ? (
            <Field label="创建时间">
              <div className={`${inputClassName} bg-[rgba(22,50,79,0.04)] text-[var(--muted)]`}>
                {value.createdAt}
              </div>
            </Field>
          ) : null}
          {mode === 'detail' && value.lastLoginAt ? (
            <Field label="最后登录时间">
              <div className={`${inputClassName} bg-[rgba(22,50,79,0.04)] text-[var(--muted)]`}>
                {value.lastLoginAt}
              </div>
            </Field>
          ) : null}
        </div>

        <div className="mt-4 border-t border-[var(--line)] pt-4">
          <p className="mb-3 text-sm font-medium text-[var(--navy)]">
            {mode === 'create' ? '设置密码' : '重置密码'}
          </p>
          <div className="grid gap-3 md:grid-cols-2">
            <Field label={mode === 'create' ? '密码' : '新密码'}>
              <input
                type="password"
                className={inputClassName}
                value={newPassword}
                onChange={(e) => onNewPasswordChange(e.target.value)}
                placeholder={mode === 'create' ? '请输入密码' : '请输入新密码'}
              />
            </Field>
            <Field label="确认密码">
              <input
                type="password"
                className={inputClassName}
                value={confirmPassword}
                onChange={(e) => onConfirmPasswordChange(e.target.value)}
                placeholder="请再次输入密码"
              />
            </Field>
          </div>
        </div>
      </div>

      <div className="flex justify-end gap-3 border-t border-[var(--line)] px-5 py-4 sm:px-6">
        <Button variant="secondary" className="px-5 py-2" onClick={onClose}>
          关闭
        </Button>
        <Button className="px-5 py-2" onClick={onSubmit}>
          {mode === 'create' ? '立即提交' : '保存'}
        </Button>
      </div>
    </DialogFrame>
  )
}

function Field({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <div>
      <label className="mb-1.5 block text-xs uppercase tracking-[0.16em] text-[var(--muted)]">{label}</label>
      {children}
    </div>
  )
}
