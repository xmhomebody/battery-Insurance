'use client'

import { useMemo, useState } from 'react'
import type { ReactNode } from 'react'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { DialogFrame } from '@/components/ui/dialog-frame'
import { Panel } from '@/components/ui/panel'
import { servicePackages } from '@/lib/mock-data'

type ServiceItem = { detail: string; provider: string }
type ServiceRecord = {
  code: string
  title: string
  category: string
  summary: string
  services: ServiceItem[]
}
type ServiceFormMode = 'create' | 'detail'

const inputClassName =
  'w-full rounded-[0.9rem] border border-[var(--line)] bg-[rgba(243,245,241,0.86)] px-3 py-2 text-sm text-[var(--foreground)] outline-none transition placeholder:text-xs placeholder:text-[var(--muted)] focus:border-[var(--navy-soft)] focus:ring-4 focus:ring-[rgba(78,140,163,0.12)]'

// 服务管理页面 —— 使用卡片式列表展示服务套餐与内容明细。
export function ServicesView() {
  const [packages, setPackages] = useState<ServiceRecord[]>(servicePackages)
  const [modalMode, setModalMode] = useState<ServiceFormMode | null>(null)
  const [editingCode, setEditingCode] = useState<string | null>(null)
  const [formState, setFormState] = useState<ServiceRecord | null>(null)

  const emptyPackage = useMemo<ServiceRecord>(
    () => ({
      code: '',
      title: '',
      category: '检测类',
      summary: '',
      services: [{ detail: '', provider: '' }],
    }),
    [],
  )

  function openCreateModal() {
    setModalMode('create')
    setEditingCode(null)
    setFormState(emptyPackage)
  }

  function openDetailModal(record: ServiceRecord) {
    setModalMode('detail')
    setEditingCode(record.code)
    setFormState({ ...record, services: record.services.map((s) => ({ ...s })) })
  }

  function closeModal() {
    setModalMode(null)
    setEditingCode(null)
    setFormState(null)
  }

  function handleFieldChange(key: keyof Omit<ServiceRecord, 'services'>, value: string) {
    setFormState((current) => (current ? { ...current, [key]: value } : current))
  }

  function handleServiceItemChange(index: number, key: keyof ServiceItem, value: string) {
    setFormState((current) => {
      if (!current) {
        return current
      }

      const services = current.services.map((item, i) => (i === index ? { ...item, [key]: value } : item))

      return { ...current, services }
    })
  }

  function handleAddServiceItem() {
    setFormState((current) =>
      current ? { ...current, services: [...current.services, { detail: '', provider: '' }] } : current,
    )
  }

  function handleRemoveServiceItem(index: number) {
    setFormState((current) => {
      if (!current || current.services.length <= 1) {
        return current
      }

      return { ...current, services: current.services.filter((_, i) => i !== index) }
    })
  }

  function handleSubmit() {
    if (!formState || !modalMode) {
      return
    }

    if (modalMode === 'create') {
      setPackages((current) => [...current, formState])
    } else if (editingCode) {
      setPackages((current) => current.map((pkg) => (pkg.code === editingCode ? formState : pkg)))
    }

    closeModal()
  }

  return (
    <div className="panel-grid lg:grid-cols-12">
      <Panel className="col-span-12 p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h3 className="text-2xl font-semibold text-[var(--navy)]">服务套餐列表</h3>
          </div>
          <Button onClick={openCreateModal}>创建服务</Button>
        </div>

        <div className="mt-5 grid gap-4 lg:grid-cols-3">
          {packages.map((item) => (
            <article
              key={item.code}
              className="cursor-pointer rounded-[1.4rem] border border-[var(--line)] bg-white/[0.82] p-5 shadow-[0_18px_40px_rgba(22,50,79,0.06)] transition hover:border-[rgba(22,50,79,0.22)] hover:shadow-[0_24px_52px_rgba(22,50,79,0.10)]"
              onClick={() => openDetailModal(item)}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--primary-deep)]">
                    套餐编号
                  </p>
                  <p className="mt-2 text-sm font-semibold text-[var(--navy)]">{item.code}</p>
                </div>
                <Badge tone={item.category === '权益类' ? 'warning' : 'positive'}>{item.category}</Badge>
              </div>
              <div className="mt-5">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--primary-deep)]">套餐名称</p>
                <h4 className="mt-2 text-lg font-semibold text-[var(--navy)]">{item.title}</h4>
              </div>
              <div className="mt-5">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--primary-deep)]">
                  增值服务类别
                </p>
                <p className="mt-2 text-sm font-medium text-[var(--muted-strong)]">{item.category}</p>
              </div>
              <div className="mt-5">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--primary-deep)]">
                  服务内容摘要
                </p>
                <p className="mt-2 text-sm leading-6 text-[var(--muted)]">{item.summary}</p>
              </div>
              <details
                className="mt-5 rounded-[1rem] border border-[var(--line)] bg-[rgba(243,245,241,0.82)] px-4 py-3"
                onClick={(e) => e.stopPropagation()}
              >
                <summary className="cursor-pointer list-none text-sm font-medium text-[var(--navy)]">
                  展开服务内容
                </summary>
                <div className="mt-3 space-y-2">
                  {item.services.map((service) => (
                    <div
                      key={`${service.detail}-${service.provider}`}
                      className="flex items-center justify-between gap-3 rounded-[0.9rem] bg-white/80 px-3 py-2 text-sm text-[var(--foreground)]"
                    >
                      <span>{service.detail}</span>
                      <span className="shrink-0 text-right text-[var(--muted-strong)]">{service.provider}</span>
                    </div>
                  ))}
                </div>
              </details>
            </article>
          ))}
        </div>
      </Panel>

      {modalMode && formState ? (
        <ServiceFormModal
          mode={modalMode}
          value={formState}
          onFieldChange={handleFieldChange}
          onServiceItemChange={handleServiceItemChange}
          onAddServiceItem={handleAddServiceItem}
          onRemoveServiceItem={handleRemoveServiceItem}
          onClose={closeModal}
          onSubmit={handleSubmit}
        />
      ) : null}
    </div>
  )
}

function ServiceFormModal({
  mode,
  value,
  onFieldChange,
  onServiceItemChange,
  onAddServiceItem,
  onRemoveServiceItem,
  onClose,
  onSubmit,
}: {
  mode: ServiceFormMode
  value: ServiceRecord
  onFieldChange: (key: keyof Omit<ServiceRecord, 'services'>, value: string) => void
  onServiceItemChange: (index: number, key: keyof ServiceItem, value: string) => void
  onAddServiceItem: () => void
  onRemoveServiceItem: (index: number) => void
  onClose: () => void
  onSubmit: () => void
}) {
  return (
    <DialogFrame panelClassName="max-w-3xl">
      <div className="border-b border-[var(--line)] px-5 py-4 sm:px-6">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--primary-deep)]">服务管理</p>
        <h3 className="mt-1 text-xl font-semibold text-[var(--navy)]">
          {mode === 'create' ? '创建服务' : '服务套餐详情'}
        </h3>
      </div>

      <div className="max-h-[calc(100vh-var(--dialog-top-offset)-11rem)] overflow-y-auto px-5 py-4 sm:px-6">
        <div className="grid gap-3 md:grid-cols-2">
          <Field label="套餐编号">
            <input
              className={inputClassName}
              value={value.code}
              onChange={(e) => onFieldChange('code', e.target.value)}
              placeholder="请输入套餐编号"
            />
          </Field>
          <Field label="套餐名称">
            <input
              className={inputClassName}
              value={value.title}
              onChange={(e) => onFieldChange('title', e.target.value)}
              placeholder="请输入套餐名称"
            />
          </Field>
          <Field label="增值服务类别">
            <select
              className={inputClassName}
              value={value.category}
              onChange={(e) => onFieldChange('category', e.target.value)}
            >
              <option>检测类</option>
              <option>保养类</option>
              <option>权益类</option>
            </select>
          </Field>
          <Field label="服务内容摘要">
            <textarea
              className={`${inputClassName} resize-none`}
              rows={3}
              value={value.summary}
              onChange={(e) => onFieldChange('summary', e.target.value)}
              placeholder="请输入服务内容摘要"
            />
          </Field>
        </div>

        <details
          className="mt-4 rounded-[1rem] border border-[var(--line)] bg-[rgba(243,245,241,0.82)] px-4 py-3"
          open={mode === 'create'}
        >
          <summary className="cursor-pointer list-none text-sm font-medium text-[var(--navy)]">
            展开服务内容
          </summary>
          <div className="mt-3 space-y-2">
            {value.services.map((service, index) => (
              <div key={index} className="flex items-center gap-2">
                <input
                  className={inputClassName}
                  value={service.detail}
                  onChange={(e) => onServiceItemChange(index, 'detail', e.target.value)}
                  placeholder="服务详情"
                />
                <input
                  className={inputClassName}
                  value={service.provider}
                  onChange={(e) => onServiceItemChange(index, 'provider', e.target.value)}
                  placeholder="服务商"
                />
                <button
                  type="button"
                  className="shrink-0 rounded-xl border border-[rgba(197,90,67,0.32)] px-3 py-2 text-sm text-[var(--danger)] transition hover:border-[var(--danger)] disabled:cursor-not-allowed disabled:opacity-40"
                  disabled={value.services.length <= 1}
                  onClick={() => onRemoveServiceItem(index)}
                >
                  移除
                </button>
              </div>
            ))}
            <button
              type="button"
              className="mt-1 rounded-xl border border-[var(--line)] bg-white/70 px-3 py-2 text-sm text-[var(--navy)] transition hover:border-[var(--navy)] hover:bg-white"
              onClick={onAddServiceItem}
            >
              + 添加服务内容
            </button>
          </div>
        </details>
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

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <label className="mb-1.5 block text-xs uppercase tracking-[0.16em] text-[var(--muted)]">{label}</label>
      {children}
    </div>
  )
}
