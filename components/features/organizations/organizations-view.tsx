'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import type { ReactNode } from 'react'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { DialogFrame } from '@/components/ui/dialog-frame'
import { Panel } from '@/components/ui/panel'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { insurerCascade, insurerInfoRecords, partnerInfoRecords, reinsurerInfoRecords, serviceProviderInfoRecords } from '@/lib/mock-data'
import { cn } from '@/lib/utils'

type OrganizationsViewMode = 'insurer' | 'reinsurer' | 'partner' | 'provider'
type OrgFormMode = 'create' | 'detail'
type InsurerRecord = (typeof insurerInfoRecords)[number]
type ReinsurerRecord = (typeof reinsurerInfoRecords)[number]
type PartnerRecord = (typeof partnerInfoRecords)[number]
type ProviderRecord = (typeof serviceProviderInfoRecords)[number]

type FieldConfig<T> = {
  key: keyof T
  label: string
  type?: 'text' | 'select' | 'cascade'
  options?: string[]
  placeholder?: string
}

type InsurerCascadeValue = {
  headquarters: string
  branchCompany: string
  cityCompany: string
  subBranch: string
}

// 保险机构四级联动：保险总司 → 保险分司 → 保险市司 → 保险支司
function InsurerCascadeSelects({
  value,
  onChange,
}: {
  value: InsurerCascadeValue
  onChange: (next: InsurerCascadeValue) => void
}) {
  const headNode = insurerCascade.find((item) => item.head === value.headquarters)
  const provinceNode = headNode?.provinces.find((item) => item.name === value.branchCompany)
  const cityNode = provinceNode?.cities.find((item) => item.name === value.cityCompany)

  return (
    <div className="grid grid-cols-2 gap-2 xl:grid-cols-4">
      <select
        className={inputClassName}
        value={value.headquarters}
        onChange={(e) =>
          onChange({ headquarters: e.target.value, branchCompany: '', cityCompany: '', subBranch: '' })
        }
        aria-label="保险总司"
      >
        <option value="">请选择</option>
        {insurerCascade.map((item) => (
          <option key={item.head} value={item.head}>
            {item.head}
          </option>
        ))}
      </select>
      <select
        className={inputClassName}
        value={value.branchCompany}
        disabled={!headNode}
        onChange={(e) => onChange({ ...value, branchCompany: e.target.value, cityCompany: '', subBranch: '' })}
        aria-label="保险分司"
      >
        <option value="">请选择</option>
        {headNode?.provinces.map((item) => (
          <option key={item.name} value={item.name}>
            {item.name}
          </option>
        ))}
      </select>
      <select
        className={inputClassName}
        value={value.cityCompany}
        disabled={!provinceNode}
        onChange={(e) => onChange({ ...value, cityCompany: e.target.value, subBranch: '' })}
        aria-label="保险市司"
      >
        <option value="">请选择</option>
        {provinceNode?.cities.map((item) => (
          <option key={item.name} value={item.name}>
            {item.name}
          </option>
        ))}
      </select>
      <select
        className={inputClassName}
        value={value.subBranch}
        disabled={!cityNode}
        onChange={(e) => onChange({ ...value, subBranch: e.target.value })}
        aria-label="保险支司"
      >
        <option value="">请选择</option>
        {cityNode?.districts.map((district) => (
          <option key={district} value={district}>
            {district}
          </option>
        ))}
      </select>
    </div>
  )
}

const insurerFieldConfigs: FieldConfig<InsurerRecord>[] = [
  { key: 'headquarters', label: '保险总司', type: 'cascade' },
  { key: 'branchCompany', label: '保险分司', type: 'cascade' },
  { key: 'cityCompany', label: '保险市司', type: 'cascade' },
  { key: 'subBranch', label: '保险支司', type: 'cascade' },
  { key: 'contact', label: '联系人', placeholder: '请输入联系人姓名' },
  { key: 'mobile', label: '联系手机号', placeholder: '请输入联系手机号' },
  { key: 'email', label: '邮箱', placeholder: '请输入邮箱' },
  { key: 'accountName', label: '关联账号名', placeholder: '请输入关联账号名' },
]

const partnerFieldConfigs: FieldConfig<PartnerRecord>[] = [
  { key: 'headquarters', label: '合作方总公司名称', placeholder: '请输入合作方总公司名称' },
  { key: 'branchCompany', label: '分公司名称', placeholder: '请输入分公司名称' },
  {
    key: 'type',
    label: '类型',
    type: 'select',
    options: ['保险公司', '经纪公司', '再保险公司（再保人）', '其他销售渠道'],
  },
  { key: 'liaison', label: '对接人', placeholder: '请输入对接人姓名' },
  { key: 'mobile', label: '联系手机号', placeholder: '请输入联系手机号' },
  { key: 'email', label: '邮箱', placeholder: '请输入邮箱' },
]

const providerFieldConfigs: FieldConfig<ProviderRecord>[] = [
  { key: 'name', label: '服务商名称', placeholder: '请输入服务商名称' },
  {
    key: 'type',
    label: '类型',
    type: 'select',
    options: ['维修服务商', '检测服务商', '其他服务商'],
  },
  { key: 'serviceScope', label: '可供服务内容', placeholder: '请输入可供服务内容' },
  { key: 'liaison', label: '对接人', placeholder: '请输入对接人姓名' },
  { key: 'mobile', label: '联系手机号', placeholder: '请输入联系手机号' },
  { key: 'email', label: '邮箱', placeholder: '请输入邮箱' },
]

const tabs = [
  { href: '/organizations', label: '保险公司信息', mode: 'insurer' as const },
  { href: '/organizations/reinsurers', label: '再保公司信息', mode: 'reinsurer' as const },
  { href: '/organizations/partners', label: '合作方信息', mode: 'partner' as const },
  { href: '/organizations/providers', label: '服务商信息', mode: 'provider' as const },
]

export function OrganizationsView({ mode = 'insurer' }: { mode?: OrganizationsViewMode }) {
  return (
    <div className="panel-grid lg:grid-cols-12">
      <Panel className="col-span-12 p-3 sm:p-3.5">
        <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--primary-deep)]">机构管理</p>
            <h3 className="mt-1.5 text-xl font-semibold text-[var(--navy)]">机构信息维护</h3>
          </div>
          <div className="flex flex-wrap gap-2">
            {tabs.map((tab) => {
              const active = tab.mode === mode

              return (
                <Link
                  key={tab.href}
                  href={tab.href}
                  className={cn(
                    'inline-flex items-center justify-center rounded-full px-4 py-2 text-sm font-medium transition duration-200 focus-visible:outline-none focus-visible:ring-4',
                    active
                      ? 'bg-[var(--navy)] !text-white shadow-[0_12px_24px_rgba(22,50,79,0.16)] hover:bg-[#0f2740] focus-visible:ring-[var(--ring)]'
                      : 'border border-[var(--line)] bg-white/70 text-[var(--foreground)] hover:border-[var(--navy)] hover:bg-white focus-visible:ring-[var(--ring)]',
                  )}
                >
                  {tab.label}
                </Link>
              )
            })}
          </div>
        </div>
      </Panel>

      <Panel className="col-span-12 p-3 sm:p-3.5">
        {mode === 'insurer' ? <InsurerQueryPanel /> : mode === 'reinsurer' ? <ReinsurerQueryPanel /> : mode === 'partner' ? <PartnerQueryPanel /> : <ProviderQueryPanel />}
      </Panel>

      {mode === 'insurer' ? <InsurerInfoTable /> : mode === 'reinsurer' ? <ReinsurerInfoTable /> : mode === 'partner' ? <PartnerInfoTable /> : <ProviderInfoTable />}
    </div>
  )
}

const emptyInsurerCascade: InsurerCascadeValue = {
  headquarters: '',
  branchCompany: '',
  cityCompany: '',
  subBranch: '',
}

function InsurerQueryPanel() {
  const [insurerQuery, setInsurerQuery] = useState<InsurerCascadeValue>(emptyInsurerCascade)

  return (
    <>
      <h3 className="text-lg font-semibold text-[var(--navy)]">查询条件</h3>
      <div className="mt-3 rounded-[1.25rem] border border-[var(--line)] bg-white/[0.76] p-3">
        <div className="grid gap-3">
          <Field label="保险机构（总司 / 分司 / 市司 / 支司）">
            <InsurerCascadeSelects value={insurerQuery} onChange={setInsurerQuery} />
          </Field>
          <div className="grid gap-3 xl:grid-cols-[repeat(2,minmax(0,1fr))_auto] xl:items-end">
            <Field label="联系人">
              <input className={inputClassName} placeholder="请输入联系人，支持模糊查询" />
            </Field>
            <Field label="关联账号名">
              <input className={inputClassName} placeholder="请输入关联账号名，支持模糊查询" />
            </Field>
            <QueryActions />
          </div>
        </div>
      </div>
    </>
  )
}

function ReinsurerQueryPanel() {
  return (
    <>
      <h3 className="text-lg font-semibold text-[var(--navy)]">查询条件</h3>
      <div className="mt-3 rounded-[1.25rem] border border-[var(--line)] bg-white/[0.76] p-3">
        <div className="grid gap-3 xl:grid-cols-[repeat(3,minmax(0,1fr))_auto] xl:items-end">
          <Field label="再保人公司名称">
            <input className={inputClassName} placeholder="请输入再保人公司名称，支持模糊查询" />
          </Field>
          <Field label="再保公司联系人">
            <input className={inputClassName} placeholder="请输入联系人，支持模糊查询" />
          </Field>
          <Field label="再保公司联系人邮件">
            <input className={inputClassName} placeholder="请输入联系人邮件，支持模糊查询" />
          </Field>
          <QueryActions />
        </div>
      </div>
    </>
  )
}

function PartnerQueryPanel() {
  return (
    <>
      <h3 className="text-lg font-semibold text-[var(--navy)]">查询条件</h3>
      <div className="mt-3 rounded-[1.25rem] border border-[var(--line)] bg-white/[0.76] p-3">
        <div className="grid gap-3 xl:grid-cols-[repeat(3,minmax(0,1fr))_auto] xl:items-end">
          <Field label="合作方名称">
            <input className={inputClassName} placeholder="请输入合作方名称，支持模糊查询" />
          </Field>
          <Field label="类型">
            <select className={inputClassName}>
              <option>请选择类型</option>
              <option>保险公司</option>
              <option>经纪公司</option>
              <option>再保险公司（再保人）</option>
              <option>其他销售渠道</option>
            </select>
          </Field>
          <Field label="联系人">
            <input className={inputClassName} placeholder="请输入联系人，支持模糊查询" />
          </Field>
          <QueryActions />
        </div>
      </div>
    </>
  )
}

function ProviderQueryPanel() {
  return (
    <>
      <h3 className="text-lg font-semibold text-[var(--navy)]">查询条件</h3>
      <div className="mt-3 rounded-[1.25rem] border border-[var(--line)] bg-white/[0.76] p-3">
        <div className="grid gap-3 xl:grid-cols-[repeat(3,minmax(0,1fr))_auto] xl:items-end">
          <Field label="服务商名称">
            <input className={inputClassName} placeholder="请输入服务商名称，支持模糊查询" />
          </Field>
          <Field label="类型">
            <select className={inputClassName}>
              <option>请选择类型</option>
              <option>维修服务商</option>
              <option>检测服务商</option>
              <option>其他服务商</option>
            </select>
          </Field>
          <Field label="联系人">
            <input className={inputClassName} placeholder="请输入联系人，支持模糊查询" />
          </Field>
          <QueryActions />
        </div>
      </div>
    </>
  )
}

function InsurerInfoTable() {
  const [records, setRecords] = useState(insurerInfoRecords)
  const [currentPage, setCurrentPage] = useState(1)
  const [selectedKeys, setSelectedKeys] = useState<string[]>([])
  const [modalMode, setModalMode] = useState<OrgFormMode | null>(null)
  const [editingKey, setEditingKey] = useState<string | null>(null)
  const [formState, setFormState] = useState<InsurerRecord | null>(null)

  const pageSize = 10
  const totalRecords = records.length
  const totalPages = Math.max(1, Math.ceil(totalRecords / pageSize))
  const startIndex = (currentPage - 1) * pageSize
  const pagedRecords = records.slice(startIndex, startIndex + pageSize)
  const allCurrentPageSelected =
    pagedRecords.length > 0 && pagedRecords.every((r) => selectedKeys.includes(r.accountName))

  const emptyRecord = useMemo<InsurerRecord>(
    () => ({ headquarters: '', branchCompany: '', cityCompany: '', subBranch: '', contact: '', mobile: '', email: '', accountName: '' }),
    [],
  )

  function openCreateModal() { setModalMode('create'); setEditingKey(null); setFormState(emptyRecord) }
  function openDetailModal(record: InsurerRecord) { setModalMode('detail'); setEditingKey(record.accountName); setFormState({ ...record }) }
  function closeModal() { setModalMode(null); setEditingKey(null); setFormState(null) }
  function handleFieldChange(key: keyof InsurerRecord, value: string) {
    setFormState((current) => (current ? { ...current, [key]: value } : current))
  }
  function handleSubmit() {
    if (!formState || !modalMode) return
    if (modalMode === 'create') { setRecords((current) => [formState, ...current]); setCurrentPage(1) }
    else if (editingKey) { setRecords((current) => current.map((r) => (r.accountName === editingKey ? formState : r))) }
    closeModal()
  }
  function handleSelectRow(key: string, checked: boolean) {
    setSelectedKeys((current) =>
      checked ? Array.from(new Set([...current, key])) : current.filter((item) => item !== key),
    )
  }
  function handleSelectCurrentPage(checked: boolean) {
    const keys = pagedRecords.map((r) => r.accountName)
    setSelectedKeys((current) =>
      checked ? Array.from(new Set([...current, ...keys])) : current.filter((item) => !keys.includes(item)),
    )
  }
  function handleDelete() {
    setRecords((current) => current.filter((r) => !selectedKeys.includes(r.accountName)))
    setSelectedKeys([])
  }

  return (
    <>
      <InfoTableFrame
        title="保险公司列表"
        totalRecords={totalRecords}
        selectedCount={selectedKeys.length}
        createLabel="创建保险公司"
        extraButtons={<Button variant="secondary" className="px-4 py-2">批量导入</Button>}
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
        onDeleteClick={handleDelete}
        onCreateClick={openCreateModal}
      >
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-14">
                <input
                  type="checkbox"
                  className="h-4 w-4 rounded border border-[var(--line)] accent-[var(--navy)]"
                  checked={allCurrentPageSelected}
                  onChange={(event) => handleSelectCurrentPage(event.target.checked)}
                  aria-label="选择当前页全部保险公司"
                />
              </TableHead>
              <TableHead>保险总司</TableHead>
              <TableHead>保险分司</TableHead>
              <TableHead>保险市司</TableHead>
              <TableHead>保险支司</TableHead>
              <TableHead>联系人</TableHead>
              <TableHead>联系手机号</TableHead>
              <TableHead>邮箱</TableHead>
              <TableHead>关联账号名</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {pagedRecords.map((record) => (
              <TableRow
                key={record.accountName}
                className="cursor-pointer hover:bg-[rgba(22,50,79,0.03)]"
                onClick={() => openDetailModal(record)}
              >
                <TableCell onClick={(e) => e.stopPropagation()}>
                  <input
                    type="checkbox"
                    className="h-4 w-4 rounded border border-[var(--line)] accent-[var(--navy)]"
                    checked={selectedKeys.includes(record.accountName)}
                    onChange={(event) => handleSelectRow(record.accountName, event.target.checked)}
                    aria-label={`选择 ${record.headquarters}`}
                  />
                </TableCell>
                <TableCell className="font-medium text-[var(--foreground)]">{record.headquarters}</TableCell>
                <TableCell>{record.branchCompany}</TableCell>
                <TableCell>{record.cityCompany}</TableCell>
                <TableCell>{record.subBranch}</TableCell>
                <TableCell>{record.contact}</TableCell>
                <TableCell>{record.mobile}</TableCell>
                <TableCell>{record.email}</TableCell>
                <TableCell>{record.accountName}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </InfoTableFrame>

      {modalMode && formState ? (
        <OrgFormModal
          title={modalMode === 'create' ? '创建保险公司' : '保险公司详情'}
          category="机构管理"
          mode={modalMode}
          fields={insurerFieldConfigs}
          value={formState}
          onChange={handleFieldChange}
          onClose={closeModal}
          onSubmit={handleSubmit}
        />
      ) : null}
    </>
  )
}

function ReinsurerInfoTable() {
  const [records, setRecords] = useState(reinsurerInfoRecords)
  const [currentPage, setCurrentPage] = useState(1)
  const [selectedKeys, setSelectedKeys] = useState<string[]>([])
  const [modalMode, setModalMode] = useState<OrgFormMode | null>(null)
  const [editingKey, setEditingKey] = useState<string | null>(null)
  const [formState, setFormState] = useState<ReinsurerRecord | null>(null)

  const pageSize = 10
  const totalRecords = records.length
  const totalPages = Math.max(1, Math.ceil(totalRecords / pageSize))
  const startIndex = (currentPage - 1) * pageSize
  const pagedRecords = records.slice(startIndex, startIndex + pageSize)
  const allCurrentPageSelected =
    pagedRecords.length > 0 && pagedRecords.every((r) => selectedKeys.includes(r.email))

  const emptyRecord = useMemo<ReinsurerRecord>(
    () => ({ companyName: '', contact: '', email: '' }),
    [],
  )

  function openCreateModal() { setModalMode('create'); setEditingKey(null); setFormState(emptyRecord) }
  function openDetailModal(record: ReinsurerRecord) { setModalMode('detail'); setEditingKey(record.email); setFormState({ ...record }) }
  function closeModal() { setModalMode(null); setEditingKey(null); setFormState(null) }
  function handleFieldChange(key: keyof ReinsurerRecord, value: string) {
    setFormState((current) => (current ? { ...current, [key]: value } : current))
  }
  function handleSubmit() {
    if (!formState || !modalMode) return
    if (modalMode === 'create') { setRecords((current) => [formState, ...current]); setCurrentPage(1) }
    else if (editingKey) { setRecords((current) => current.map((r) => (r.email === editingKey ? formState : r))) }
    closeModal()
  }
  function handleSelectRow(key: string, checked: boolean) {
    setSelectedKeys((current) =>
      checked ? Array.from(new Set([...current, key])) : current.filter((item) => item !== key),
    )
  }
  function handleSelectCurrentPage(checked: boolean) {
    const keys = pagedRecords.map((r) => r.email)
    setSelectedKeys((current) =>
      checked ? Array.from(new Set([...current, ...keys])) : current.filter((item) => !keys.includes(item)),
    )
  }
  function handleDelete() {
    setRecords((current) => current.filter((r) => !selectedKeys.includes(r.email)))
    setSelectedKeys([])
  }

  const reinsurerFieldConfigs: FieldConfig<ReinsurerRecord>[] = [
    { key: 'companyName', label: '再保人公司名称', placeholder: '请输入再保人公司名称' },
    { key: 'contact', label: '再保公司联系人', placeholder: '请输入联系人姓名' },
    { key: 'email', label: '再保公司联系人邮件', placeholder: '请输入联系人邮件' },
  ]

  return (
    <>
      <InfoTableFrame
        title="再保公司列表"
        totalRecords={totalRecords}
        selectedCount={selectedKeys.length}
        createLabel="创建再保公司"
        extraButtons={<Button variant="secondary" className="px-4 py-2">批量导入</Button>}
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
        onDeleteClick={handleDelete}
        onCreateClick={openCreateModal}
      >
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-14">
                <input
                  type="checkbox"
                  className="h-4 w-4 rounded border border-[var(--line)] accent-[var(--navy)]"
                  checked={allCurrentPageSelected}
                  onChange={(event) => handleSelectCurrentPage(event.target.checked)}
                  aria-label="选择当前页全部再保公司"
                />
              </TableHead>
              <TableHead>再保人公司名称</TableHead>
              <TableHead>再保公司联系人</TableHead>
              <TableHead>再保公司联系人邮件</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {pagedRecords.map((record) => (
              <TableRow
                key={record.email}
                className="cursor-pointer hover:bg-[rgba(22,50,79,0.03)]"
                onClick={() => openDetailModal(record)}
              >
                <TableCell onClick={(e) => e.stopPropagation()}>
                  <input
                    type="checkbox"
                    className="h-4 w-4 rounded border border-[var(--line)] accent-[var(--navy)]"
                    checked={selectedKeys.includes(record.email)}
                    onChange={(event) => handleSelectRow(record.email, event.target.checked)}
                    aria-label={`选择 ${record.companyName}`}
                  />
                </TableCell>
                <TableCell className="font-medium text-[var(--foreground)]">{record.companyName}</TableCell>
                <TableCell>{record.contact}</TableCell>
                <TableCell>{record.email}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </InfoTableFrame>

      {modalMode && formState ? (
        <OrgFormModal
          title={modalMode === 'create' ? '创建再保公司' : '再保公司详情'}
          category="机构管理"
          mode={modalMode}
          fields={reinsurerFieldConfigs}
          value={formState}
          onChange={handleFieldChange}
          onClose={closeModal}
          onSubmit={handleSubmit}
        />
      ) : null}
    </>
  )
}

function PartnerInfoTable() {
  const [records, setRecords] = useState(partnerInfoRecords)
  const [currentPage, setCurrentPage] = useState(1)
  const [selectedKeys, setSelectedKeys] = useState<string[]>([])
  const [modalMode, setModalMode] = useState<OrgFormMode | null>(null)
  const [editingKey, setEditingKey] = useState<string | null>(null)
  const [formState, setFormState] = useState<PartnerRecord | null>(null)

  const pageSize = 10
  const totalRecords = records.length
  const totalPages = Math.max(1, Math.ceil(totalRecords / pageSize))
  const startIndex = (currentPage - 1) * pageSize
  const pagedRecords = records.slice(startIndex, startIndex + pageSize)
  const allCurrentPageSelected =
    pagedRecords.length > 0 && pagedRecords.every((r) => selectedKeys.includes(r.email))

  const emptyRecord = useMemo<PartnerRecord>(
    () => ({ headquarters: '', branchCompany: '', type: '保险公司', liaison: '', mobile: '', email: '' }),
    [],
  )

  function openCreateModal() { setModalMode('create'); setEditingKey(null); setFormState(emptyRecord) }
  function openDetailModal(record: PartnerRecord) { setModalMode('detail'); setEditingKey(record.email); setFormState({ ...record }) }
  function closeModal() { setModalMode(null); setEditingKey(null); setFormState(null) }
  function handleFieldChange(key: keyof PartnerRecord, value: string) {
    setFormState((current) => (current ? { ...current, [key]: value } : current))
  }
  function handleSubmit() {
    if (!formState || !modalMode) return
    if (modalMode === 'create') { setRecords((current) => [formState, ...current]); setCurrentPage(1) }
    else if (editingKey) { setRecords((current) => current.map((r) => (r.email === editingKey ? formState : r))) }
    closeModal()
  }
  function handleSelectRow(key: string, checked: boolean) {
    setSelectedKeys((current) =>
      checked ? Array.from(new Set([...current, key])) : current.filter((item) => item !== key),
    )
  }
  function handleSelectCurrentPage(checked: boolean) {
    const keys = pagedRecords.map((r) => r.email)
    setSelectedKeys((current) =>
      checked ? Array.from(new Set([...current, ...keys])) : current.filter((item) => !keys.includes(item)),
    )
  }
  function handleDelete() {
    setRecords((current) => current.filter((r) => !selectedKeys.includes(r.email)))
    setSelectedKeys([])
  }

  return (
    <>
      <InfoTableFrame
        title="合作方列表"
        totalRecords={totalRecords}
        selectedCount={selectedKeys.length}
        createLabel="创建合作方"
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
        onDeleteClick={handleDelete}
        onCreateClick={openCreateModal}
      >
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-14">
                <input
                  type="checkbox"
                  className="h-4 w-4 rounded border border-[var(--line)] accent-[var(--navy)]"
                  checked={allCurrentPageSelected}
                  onChange={(event) => handleSelectCurrentPage(event.target.checked)}
                  aria-label="选择当前页全部合作方"
                />
              </TableHead>
              <TableHead>合作方总公司名称</TableHead>
              <TableHead>分公司名称</TableHead>
              <TableHead>类型</TableHead>
              <TableHead>对接人</TableHead>
              <TableHead>联系手机号</TableHead>
              <TableHead>邮箱</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {pagedRecords.map((record) => (
              <TableRow
                key={record.email}
                className="cursor-pointer hover:bg-[rgba(22,50,79,0.03)]"
                onClick={() => openDetailModal(record)}
              >
                <TableCell onClick={(e) => e.stopPropagation()}>
                  <input
                    type="checkbox"
                    className="h-4 w-4 rounded border border-[var(--line)] accent-[var(--navy)]"
                    checked={selectedKeys.includes(record.email)}
                    onChange={(event) => handleSelectRow(record.email, event.target.checked)}
                    aria-label={`选择 ${record.headquarters}`}
                  />
                </TableCell>
                <TableCell className="font-medium text-[var(--foreground)]">{record.headquarters}</TableCell>
                <TableCell>{record.branchCompany}</TableCell>
                <TableCell>{record.type}</TableCell>
                <TableCell>{record.liaison}</TableCell>
                <TableCell>{record.mobile}</TableCell>
                <TableCell>{record.email}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </InfoTableFrame>

      {modalMode && formState ? (
        <OrgFormModal
          title={modalMode === 'create' ? '创建合作方' : '合作方详情'}
          category="机构管理"
          mode={modalMode}
          fields={partnerFieldConfigs}
          value={formState}
          onChange={handleFieldChange}
          onClose={closeModal}
          onSubmit={handleSubmit}
        />
      ) : null}
    </>
  )
}

function ProviderInfoTable() {
  const [records, setRecords] = useState(serviceProviderInfoRecords)
  const [currentPage, setCurrentPage] = useState(1)
  const [selectedKeys, setSelectedKeys] = useState<string[]>([])
  const [modalMode, setModalMode] = useState<OrgFormMode | null>(null)
  const [editingKey, setEditingKey] = useState<string | null>(null)
  const [formState, setFormState] = useState<ProviderRecord | null>(null)

  const pageSize = 10
  const totalRecords = records.length
  const totalPages = Math.max(1, Math.ceil(totalRecords / pageSize))
  const startIndex = (currentPage - 1) * pageSize
  const pagedRecords = records.slice(startIndex, startIndex + pageSize)
  const allCurrentPageSelected =
    pagedRecords.length > 0 && pagedRecords.every((r) => selectedKeys.includes(r.email))

  const emptyRecord = useMemo<ProviderRecord>(
    () => ({ name: '', type: '维修服务商', serviceScope: '', liaison: '', mobile: '', email: '' }),
    [],
  )

  function openCreateModal() { setModalMode('create'); setEditingKey(null); setFormState(emptyRecord) }
  function openDetailModal(record: ProviderRecord) { setModalMode('detail'); setEditingKey(record.email); setFormState({ ...record }) }
  function closeModal() { setModalMode(null); setEditingKey(null); setFormState(null) }
  function handleFieldChange(key: keyof ProviderRecord, value: string) {
    setFormState((current) => (current ? { ...current, [key]: value } : current))
  }
  function handleSubmit() {
    if (!formState || !modalMode) return
    if (modalMode === 'create') { setRecords((current) => [formState, ...current]); setCurrentPage(1) }
    else if (editingKey) { setRecords((current) => current.map((r) => (r.email === editingKey ? formState : r))) }
    closeModal()
  }
  function handleSelectRow(key: string, checked: boolean) {
    setSelectedKeys((current) =>
      checked ? Array.from(new Set([...current, key])) : current.filter((item) => item !== key),
    )
  }
  function handleSelectCurrentPage(checked: boolean) {
    const keys = pagedRecords.map((r) => r.email)
    setSelectedKeys((current) =>
      checked ? Array.from(new Set([...current, ...keys])) : current.filter((item) => !keys.includes(item)),
    )
  }
  function handleDelete() {
    setRecords((current) => current.filter((r) => !selectedKeys.includes(r.email)))
    setSelectedKeys([])
  }

  return (
    <>
      <InfoTableFrame
        title="服务商列表"
        totalRecords={totalRecords}
        selectedCount={selectedKeys.length}
        createLabel="创建服务商"
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
        onDeleteClick={handleDelete}
        onCreateClick={openCreateModal}
      >
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-14">
                <input
                  type="checkbox"
                  className="h-4 w-4 rounded border border-[var(--line)] accent-[var(--navy)]"
                  checked={allCurrentPageSelected}
                  onChange={(event) => handleSelectCurrentPage(event.target.checked)}
                  aria-label="选择当前页全部服务商"
                />
              </TableHead>
              <TableHead>服务商名称</TableHead>
              <TableHead>类型</TableHead>
              <TableHead>可供服务内容</TableHead>
              <TableHead>对接人</TableHead>
              <TableHead>联系手机号</TableHead>
              <TableHead>邮箱</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {pagedRecords.map((record) => (
              <TableRow
                key={record.email}
                className="cursor-pointer hover:bg-[rgba(22,50,79,0.03)]"
                onClick={() => openDetailModal(record)}
              >
                <TableCell onClick={(e) => e.stopPropagation()}>
                  <input
                    type="checkbox"
                    className="h-4 w-4 rounded border border-[var(--line)] accent-[var(--navy)]"
                    checked={selectedKeys.includes(record.email)}
                    onChange={(event) => handleSelectRow(record.email, event.target.checked)}
                    aria-label={`选择 ${record.name}`}
                  />
                </TableCell>
                <TableCell className="font-medium text-[var(--foreground)]">{record.name}</TableCell>
                <TableCell>{record.type}</TableCell>
                <TableCell>{record.serviceScope}</TableCell>
                <TableCell>{record.liaison}</TableCell>
                <TableCell>{record.mobile}</TableCell>
                <TableCell>{record.email}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </InfoTableFrame>

      {modalMode && formState ? (
        <OrgFormModal
          title={modalMode === 'create' ? '创建服务商' : '服务商详情'}
          category="机构管理"
          mode={modalMode}
          fields={providerFieldConfigs}
          value={formState}
          onChange={handleFieldChange}
          onClose={closeModal}
          onSubmit={handleSubmit}
        />
      ) : null}
    </>
  )
}

function InfoTableFrame({
  title,
  totalRecords,
  selectedCount,
  createLabel,
  extraButtons,
  currentPage,
  totalPages,
  onPageChange,
  onDeleteClick,
  onCreateClick,
  children,
}: {
  title: string
  totalRecords: number
  selectedCount?: number
  createLabel: string
  extraButtons?: ReactNode
  currentPage: number
  totalPages: number
  onPageChange: (page: number) => void
  onDeleteClick?: () => void
  onCreateClick?: () => void
  children: ReactNode
}) {
  const selected = selectedCount ?? 0

  return (
    <Panel className="col-span-12 overflow-hidden p-1">
      <div className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div className="flex items-center gap-3">
          <h3 className="text-lg font-semibold text-[var(--navy)]">{title}</h3>
          <Badge tone="neutral">共 {totalRecords} 条数据</Badge>
          {selectedCount !== undefined ? <Badge tone="neutral">已选择 {selected} 条</Badge> : null}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="secondary"
            className="border-[rgba(197,90,67,0.32)] px-4 py-2 text-[var(--danger)] hover:border-[var(--danger)] disabled:cursor-not-allowed disabled:opacity-45"
            disabled={selected === 0}
            onClick={onDeleteClick}
          >
            删除
          </Button>
          <Button className="px-4 py-2" onClick={onCreateClick}>{createLabel}</Button>
          {extraButtons}
        </div>
      </div>

      <div className="overflow-x-auto">{children}</div>

      <div className="flex flex-col gap-3 border-t border-[var(--line)] px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <p className="text-sm text-[var(--muted)]">
          第 {currentPage} / {totalPages} 页
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="secondary"
            className="px-4 py-2 disabled:cursor-not-allowed disabled:opacity-45"
            disabled={currentPage === 1}
            onClick={() => onPageChange(Math.max(1, currentPage - 1))}
          >
            上一页
          </Button>
          {Array.from({ length: totalPages }, (_, index) => {
            const page = index + 1

            return (
              <Button
                key={page}
                variant={page === currentPage ? 'primary' : 'secondary'}
                className="min-w-10 px-3 py-2"
                onClick={() => onPageChange(page)}
              >
                {page}
              </Button>
            )
          })}
          <Button
            variant="secondary"
            className="px-4 py-2 disabled:cursor-not-allowed disabled:opacity-45"
            disabled={currentPage === totalPages}
            onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
          >
            下一页
          </Button>
        </div>
      </div>
    </Panel>
  )
}

function Field({
  label,
  children,
}: {
  label: string
  children: ReactNode
}) {
  return (
    <div>
      <label className="mb-1.5 block text-xs uppercase tracking-[0.16em] text-[var(--muted)]">{label}</label>
      {children}
    </div>
  )
}

function QueryActions() {
  return (
    <div className="flex items-end justify-start gap-3 xl:justify-end">
      <Button variant="secondary" className="px-4 py-2">
        重置
      </Button>
      <Button className="px-4 py-2">查询</Button>
    </div>
  )
}

const inputClassName =
  'w-full rounded-[0.9rem] border border-[var(--line)] bg-[rgba(243,245,241,0.86)] px-3 py-2 text-sm text-[var(--foreground)] outline-none transition placeholder:text-xs placeholder:text-[var(--muted)] focus:border-[var(--navy-soft)] focus:ring-4 focus:ring-[rgba(78,140,163,0.12)]'

function OrgFormModal<T extends Record<string, string>>({
  title,
  category,
  mode,
  fields,
  value,
  onChange,
  onClose,
  onSubmit,
}: {
  title: string
  category: string
  mode: OrgFormMode
  fields: FieldConfig<T>[]
  value: T
  onChange: (key: keyof T, value: string) => void
  onClose: () => void
  onSubmit: () => void
}) {
  return (
    <DialogFrame panelClassName="max-w-3xl">
      <div className="border-b border-[var(--line)] px-5 py-4 sm:px-6">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--primary-deep)]">{category}</p>
        <h3 className="mt-1 text-xl font-semibold text-[var(--navy)]">{title}</h3>
      </div>

      <div className="max-h-[calc(100vh-var(--dialog-top-offset)-11rem)] overflow-y-auto px-5 py-4 sm:px-6">
        <div className="grid gap-3 md:grid-cols-2">
          {fields.map((field) => {
            if (field.type === 'cascade') {
              if (String(field.key) !== 'headquarters') {
                return null
              }

              const v = value as Record<string, string>

              return (
                <div key="insurerCascade" className="md:col-span-2">
                  <OrgField label="保险机构（总司 / 分司 / 市司 / 支司）">
                    <InsurerCascadeSelects
                      value={{
                        headquarters: v.headquarters ?? '',
                        branchCompany: v.branchCompany ?? '',
                        cityCompany: v.cityCompany ?? '',
                        subBranch: v.subBranch ?? '',
                      }}
                      onChange={(next) => {
                        onChange('headquarters' as keyof T, next.headquarters)
                        onChange('branchCompany' as keyof T, next.branchCompany)
                        onChange('cityCompany' as keyof T, next.cityCompany)
                        onChange('subBranch' as keyof T, next.subBranch)
                      }}
                    />
                  </OrgField>
                </div>
              )
            }

            return (
              <OrgField key={String(field.key)} label={field.label}>
                {field.type === 'select' ? (
                <select
                  className={inputClassName}
                  value={value[field.key as string]}
                  onChange={(e) => onChange(field.key, e.target.value)}
                >
                  {(field.options ?? []).map((option) => (
                    <option key={option} value={option}>{option}</option>
                  ))}
                </select>
              ) : (
                <input
                  className={inputClassName}
                  value={value[field.key as string]}
                  onChange={(e) => onChange(field.key, e.target.value)}
                  placeholder={field.placeholder ?? `请输入${field.label}`}
                />
              )}
              </OrgField>
            )
          })}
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

function OrgField({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <label className="mb-1.5 block text-xs uppercase tracking-[0.16em] text-[var(--muted)]">{label}</label>
      {children}
    </div>
  )
}
