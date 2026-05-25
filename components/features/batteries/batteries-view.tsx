'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import type { ReactNode } from 'react'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { DialogFrame } from '@/components/ui/dialog-frame'
import { Panel } from '@/components/ui/panel'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { batteryBasicInfoRecords, deviceInfoRecords } from '@/lib/mock-data'
import { cn } from '@/lib/utils'

type BatteriesViewMode = 'device' | 'battery'
type DeviceRecord = (typeof deviceInfoRecords)[number]
type DeviceFormMode = 'create' | 'detail'
type BatteryRecord = (typeof batteryBasicInfoRecords)[number]
type BatteryFormMode = 'create' | 'detail'

type DeviceFieldConfig = {
  key: keyof DeviceRecord
  label: string
  type?: 'text' | 'select' | 'date'
  options?: string[]
  placeholder?: string
}

type BatteryFieldConfig = {
  key: keyof BatteryRecord
  label: string
  type?: 'text' | 'select' | 'date'
  options?: string[]
  placeholder?: string
}

const deviceFieldConfigs: DeviceFieldConfig[] = [
  { key: 'deviceCode', label: '设备编号', placeholder: '请输入设备编号' },
  {
    key: 'deviceType',
    label: '设备类型',
    type: 'select',
    options: ['快检设备', '常规检测设备', '养护设备'],
  },
  { key: 'enabledAt', label: '设备启用时间', type: 'date' },
  {
    key: 'usageProvince',
    label: '使用省份',
    type: 'select',
    options: ['江苏省', '浙江省', '上海市', '广东省', '四川省', '北京市', '山东省', '福建省', '湖南省', '湖北省'],
  },
  { key: 'usageCity', label: '使用城市', placeholder: '请输入城市名称' },
  {
    key: 'status',
    label: '设备状态',
    type: 'select',
    options: ['待提供', '已提供', '使用中'],
  },
  { key: 'validPeriod', label: '设备使用有效期', placeholder: '例如 2026-01-01 至 2027-01-01' },
  { key: 'manager', label: '设备管理员', placeholder: '请输入设备管理员姓名' },
  { key: 'mobile', label: '联系手机号', placeholder: '请输入联系手机号' },
  { key: 'email', label: '邮箱', placeholder: '请输入邮箱' },
]

const batteryFieldConfigs: BatteryFieldConfig[] = [
  { key: 'batteryId', label: '电池ID', placeholder: '请输入电池ID' },
  { key: 'manufacturer', label: '电池厂家', placeholder: '请输入电池厂家' },
  { key: 'owner', label: '电池所有人', placeholder: '请输入电池所有人' },
  { key: 'capacity', label: '电池容量', placeholder: '例如 72kWh' },
  {
    key: 'batteryType',
    label: '电池类型',
    type: 'select',
    options: ['磷酸铁锂电池', '三元锂电池', '半固态电池', '钠离子电池'],
  },
  { key: 'initialSoh', label: '初始SOH值', placeholder: '例如 96%' },
  { key: 'initialSohRecordedAt', label: '初始SOH值记录时间', type: 'date' },
  { key: 'linkedPolicy', label: '电池关联保单', placeholder: '请输入关联保单号' },
  { key: 'productionDate', label: '电池生产时间', type: 'date' },
  { key: 'mileage', label: '使用里程', placeholder: '例如 12600 km' },
  { key: 'mileageRecordedAt', label: '里程记录时间', type: 'date' },
  { key: 'vin', label: 'VIN码', placeholder: '请输入VIN码' },
]

const tabs = [
  { href: '/batteries', label: '设备信息', mode: 'device' as const },
  { href: '/batteries/basic-info', label: '电池基本信息', mode: 'battery' as const },
]

export function BatteriesView({ mode = 'device' }: { mode?: BatteriesViewMode }) {
  return (
    <div className="panel-grid lg:grid-cols-12">
      <Panel className="col-span-12 p-3 sm:p-3.5">
        <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--primary-deep)]">设备管理</p>
            <h3 className="mt-1.5 text-xl font-semibold text-[var(--navy)]">设备与电池基础信息维护</h3>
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
        {mode === 'device' ? <DeviceQueryPanel /> : <BatteryQueryPanel />}
      </Panel>

      {mode === 'device' ? <DeviceInfoTable /> : <BatteryInfoTable />}
    </div>
  )
}

function DeviceQueryPanel() {
  return (
    <>
      <h3 className="text-lg font-semibold text-[var(--navy)]">查询条件</h3>
      <div className="mt-3 rounded-[1.25rem] border border-[var(--line)] bg-white/[0.76] p-3">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-6">
          <Field label="设备编号">
            <input className={inputClassName} placeholder="请输入设备编号，支持模糊查询" />
          </Field>
          <Field label="设备类型">
            <select className={inputClassName}>
              <option>请选择设备类型</option>
              <option>快检设备</option>
              <option>常规检测设备</option>
              <option>养护设备</option>
            </select>
          </Field>
          <Field label="设备启用时间">
            <DateRangeInputs />
          </Field>
          <Field label="设备状态">
            <select className={inputClassName}>
              <option>请选择设备状态</option>
              <option>待提供</option>
              <option>已提供</option>
              <option>使用中</option>
            </select>
          </Field>
          <Field label="设备使用有效期">
            <DateRangeInputs />
          </Field>
          <Field label="设备管理员">
            <input className={inputClassName} placeholder="请输入设备管理员，支持模糊查询" />
          </Field>
        </div>
        <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-end">
          <Field label="设备使用区域" className="sm:w-72">
            <div className="grid grid-cols-2 gap-2">
              <select className={inputClassName}>
                <option value="">省</option>
                <option>江苏省</option>
                <option>浙江省</option>
                <option>上海市</option>
                <option>广东省</option>
                <option>四川省</option>
                <option>北京市</option>
                <option>山东省</option>
                <option>福建省</option>
                <option>湖南省</option>
                <option>湖北省</option>
              </select>
              <select className={inputClassName}>
                <option value="">市</option>
                <option>苏州市</option>
                <option>杭州市</option>
                <option>浦东新区</option>
                <option>深圳市</option>
                <option>成都市</option>
                <option>朝阳区</option>
                <option>青岛市</option>
                <option>福州市</option>
                <option>长沙市</option>
                <option>武汉市</option>
              </select>
            </div>
          </Field>
          <div className="flex gap-3 sm:ml-auto">
            <Button variant="secondary" className="px-4 py-2">
              重置
            </Button>
            <Button className="px-4 py-2">查询</Button>
          </div>
        </div>
      </div>
    </>
  )
}

function BatteryQueryPanel() {
  return (
    <>
      <h3 className="text-lg font-semibold text-[var(--navy)]">查询条件</h3>
      <div className="mt-3 rounded-[1.25rem] border border-[var(--line)] bg-white/[0.76] p-3">
        <div className="grid gap-3 xl:grid-cols-[repeat(6,minmax(0,1fr))_auto] xl:items-end">
          <Field label="电池ID">
            <input className={inputClassName} placeholder="请输入电池ID，支持模糊查询" />
          </Field>
          <Field label="电池厂家">
            <input className={inputClassName} placeholder="请输入电池厂家，支持模糊查询" />
          </Field>
          <Field label="电池所有人">
            <input className={inputClassName} placeholder="请输入电池所有人，支持模糊查询" />
          </Field>
          <Field label="电池类型">
            <select className={inputClassName}>
              <option>请选择电池类型</option>
              <option>磷酸铁锂电池</option>
              <option>三元锂电池</option>
              <option>半固态电池</option>
              <option>钠离子电池</option>
            </select>
          </Field>
          <Field label="初始SOH值">
            <input className={inputClassName} placeholder="请输入初始SOH值，支持模糊查询" />
          </Field>
          <Field label="初始SOH值记录时间">
            <DateRangeInputs />
          </Field>
          <Field label="电池关联保单">
            <input className={inputClassName} placeholder="请输入电池关联保单，支持模糊查询" />
          </Field>
          <Field label="电池生产时间">
            <DateRangeInputs />
          </Field>
          <Field label="使用里程">
            <NumericRangeInputs />
          </Field>
          <Field label="里程记录时间">
            <DateRangeInputs />
          </Field>
          <Field label="VIN码">
            <input className={inputClassName} placeholder="请输入VIN码，支持模糊查询" />
          </Field>
          <QueryActions />
        </div>
      </div>
    </>
  )
}

function DeviceInfoTable() {
  const [records, setRecords] = useState<DeviceRecord[]>(deviceInfoRecords)
  const [currentPage, setCurrentPage] = useState(1)
  const [modalMode, setModalMode] = useState<DeviceFormMode | null>(null)
  const [editingDeviceCode, setEditingDeviceCode] = useState<string | null>(null)
  const [formState, setFormState] = useState<DeviceRecord | null>(null)
  const [selectedDeviceCodes, setSelectedDeviceCodes] = useState<string[]>([])

  const pageSize = 10
  const totalRecords = records.length
  const totalPages = Math.max(1, Math.ceil(totalRecords / pageSize))
  const startIndex = (currentPage - 1) * pageSize
  const pagedRecords = records.slice(startIndex, startIndex + pageSize)
  const selectedCount = selectedDeviceCodes.length
  const allCurrentPageSelected =
    pagedRecords.length > 0 && pagedRecords.every((record) => selectedDeviceCodes.includes(record.deviceCode))

  const emptyDevice = useMemo<DeviceRecord>(
    () => ({
      deviceCode: '',
      deviceType: '快检设备',
      enabledAt: new Date().toISOString().slice(0, 10),
      usageProvince: '',
      usageCity: '',
      status: '待提供',
      validPeriod: '',
      manager: '',
      mobile: '',
      email: '',
    }),
    [],
  )

  function openCreateModal() {
    setModalMode('create')
    setEditingDeviceCode(null)
    setFormState(emptyDevice)
  }

  function openDetailModal(record: DeviceRecord) {
    setModalMode('detail')
    setEditingDeviceCode(record.deviceCode)
    setFormState({ ...record })
  }

  function closeModal() {
    setModalMode(null)
    setEditingDeviceCode(null)
    setFormState(null)
  }

  function handleFieldChange(key: keyof DeviceRecord, value: string) {
    setFormState((current) => (current ? { ...current, [key]: value } : current))
  }

  function handleSubmit() {
    if (!formState || !modalMode) {
      return
    }

    if (modalMode === 'create') {
      setRecords((current) => [formState, ...current])
      setCurrentPage(1)
    } else if (editingDeviceCode) {
      setRecords((current) =>
        current.map((record) => (record.deviceCode === editingDeviceCode ? formState : record)),
      )
      setSelectedDeviceCodes((current) =>
        current.map((code) => (code === editingDeviceCode ? formState.deviceCode : code)),
      )
    }

    closeModal()
  }

  function handleSelectRow(deviceCode: string, checked: boolean) {
    setSelectedDeviceCodes((current) =>
      checked ? Array.from(new Set([...current, deviceCode])) : current.filter((item) => item !== deviceCode),
    )
  }

  function handleSelectCurrentPage(checked: boolean) {
    const currentPageCodes = pagedRecords.map((record) => record.deviceCode)
    setSelectedDeviceCodes((current) =>
      checked
        ? Array.from(new Set([...current, ...currentPageCodes]))
        : current.filter((item) => !currentPageCodes.includes(item)),
    )
  }

  function handleDeleteSelected() {
    if (selectedCount === 0) {
      return
    }

    setRecords((current) => current.filter((record) => !selectedDeviceCodes.includes(record.deviceCode)))
    setSelectedDeviceCodes([])
  }

  return (
    <>
      <InfoTableFrame
        title="设备信息列表"
        totalRecords={totalRecords}
        selectedCount={selectedCount}
        createLabel="创建设备信息"
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
        onCreateClick={openCreateModal}
        onDeleteClick={handleDeleteSelected}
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
                  aria-label="选择当前页全部设备"
                />
              </TableHead>
              <TableHead>设备编号</TableHead>
              <TableHead>设备类型</TableHead>
              <TableHead>设备启用时间</TableHead>
              <TableHead>设备使用区域</TableHead>
              <TableHead>设备状态</TableHead>
              <TableHead>设备使用有效期</TableHead>
              <TableHead>设备管理员</TableHead>
              <TableHead>联系手机号</TableHead>
              <TableHead>邮箱</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {pagedRecords.map((record) => (
              <TableRow key={record.deviceCode}>
                <TableCell>
                  <input
                    type="checkbox"
                    className="h-4 w-4 rounded border border-[var(--line)] accent-[var(--navy)]"
                    checked={selectedDeviceCodes.includes(record.deviceCode)}
                    onChange={(event) => handleSelectRow(record.deviceCode, event.target.checked)}
                    aria-label={`选择设备 ${record.deviceCode}`}
                  />
                </TableCell>
                <TableCell className="font-medium">
                  <button
                    type="button"
                    className="cursor-pointer text-[var(--navy)] underline decoration-[rgba(22,50,79,0.24)] underline-offset-4 transition hover:text-[#0f2740]"
                    onClick={() => openDetailModal(record)}
                  >
                    {record.deviceCode}
                  </button>
                </TableCell>
                <TableCell>{record.deviceType}</TableCell>
                <TableCell>{record.enabledAt}</TableCell>
                <TableCell>{[record.usageProvince, record.usageCity].filter(Boolean).join(' ')}</TableCell>
                <TableCell>
                  <Badge
                    tone={
                      record.status === '使用中'
                        ? 'positive'
                        : record.status === '已提供'
                          ? 'warning'
                          : 'neutral'
                    }
                  >
                    {record.status}
                  </Badge>
                </TableCell>
                <TableCell>{record.validPeriod}</TableCell>
                <TableCell>{record.manager}</TableCell>
                <TableCell>{record.mobile}</TableCell>
                <TableCell>{record.email}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </InfoTableFrame>

      {modalMode && formState ? (
        <DeviceFormModal
          mode={modalMode}
          value={formState}
          onChange={handleFieldChange}
          onClose={closeModal}
          onSubmit={handleSubmit}
        />
      ) : null}
    </>
  )
}

function DeviceFormModal({
  mode,
  value,
  onChange,
  onClose,
  onSubmit,
}: {
  mode: DeviceFormMode
  value: DeviceRecord
  onChange: (key: keyof DeviceRecord, value: string) => void
  onClose: () => void
  onSubmit: () => void
}) {
  return (
    <DialogFrame panelClassName="max-w-4xl">
      <div className="border-b border-[var(--line)] px-5 py-4 sm:px-6">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--primary-deep)]">设备管理</p>
        <h3 className="mt-1 text-xl font-semibold text-[var(--navy)]">
          {mode === 'create' ? '创建设备信息' : '设备信息详情'}
        </h3>
      </div>

      <div className="max-h-[calc(100vh-var(--dialog-top-offset)-11rem)] overflow-y-auto px-5 py-4 sm:px-6">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {deviceFieldConfigs.map((field) => (
            <Field key={String(field.key)} label={field.label}>
              {field.type === 'select' ? (
                <select
                  className={inputClassName}
                  value={value[field.key]}
                  onChange={(event) => onChange(field.key, event.target.value)}
                >
                  {(field.options ?? []).map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              ) : field.type === 'date' ? (
                <input
                  type="date"
                  className={inputClassName}
                  value={value[field.key]}
                  onChange={(event) => onChange(field.key, event.target.value)}
                />
              ) : (
                <input
                  className={inputClassName}
                  value={value[field.key]}
                  onChange={(event) => onChange(field.key, event.target.value)}
                  placeholder={field.placeholder ?? `请输入${field.label}`}
                />
              )}
            </Field>
          ))}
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

function BatteryInfoTable() {
  const [records, setRecords] = useState<BatteryRecord[]>(batteryBasicInfoRecords)
  const [currentPage, setCurrentPage] = useState(1)
  const [modalMode, setModalMode] = useState<BatteryFormMode | null>(null)
  const [editingBatteryId, setEditingBatteryId] = useState<string | null>(null)
  const [formState, setFormState] = useState<BatteryRecord | null>(null)
  const [selectedBatteryIds, setSelectedBatteryIds] = useState<string[]>([])

  const pageSize = 10
  const totalRecords = records.length
  const totalPages = Math.max(1, Math.ceil(totalRecords / pageSize))
  const startIndex = (currentPage - 1) * pageSize
  const pagedRecords = records.slice(startIndex, startIndex + pageSize)
  const selectedCount = selectedBatteryIds.length
  const allCurrentPageSelected =
    pagedRecords.length > 0 && pagedRecords.every((record) => selectedBatteryIds.includes(record.batteryId))

  const emptyBattery = useMemo<BatteryRecord>(
    () => ({
      batteryId: '',
      manufacturer: '',
      owner: '',
      capacity: '',
      batteryType: '磷酸铁锂电池',
      initialSoh: '',
      initialSohRecordedAt: new Date().toISOString().slice(0, 10),
      linkedPolicy: '',
      productionDate: new Date().toISOString().slice(0, 10),
      mileage: '',
      mileageRecordedAt: new Date().toISOString().slice(0, 10),
      vin: '',
    }),
    [],
  )

  function openCreateModal() {
    setModalMode('create')
    setEditingBatteryId(null)
    setFormState(emptyBattery)
  }

  function openDetailModal(record: BatteryRecord) {
    setModalMode('detail')
    setEditingBatteryId(record.batteryId)
    setFormState({ ...record })
  }

  function closeModal() {
    setModalMode(null)
    setEditingBatteryId(null)
    setFormState(null)
  }

  function handleFieldChange(key: keyof BatteryRecord, value: string) {
    setFormState((current) => (current ? { ...current, [key]: value } : current))
  }

  function handleSubmit() {
    if (!formState || !modalMode) {
      return
    }

    if (modalMode === 'create') {
      setRecords((current) => [formState, ...current])
      setCurrentPage(1)
    } else if (editingBatteryId) {
      setRecords((current) =>
        current.map((record) => (record.batteryId === editingBatteryId ? formState : record)),
      )
      setSelectedBatteryIds((current) =>
        current.map((id) => (id === editingBatteryId ? formState.batteryId : id)),
      )
    }

    closeModal()
  }

  function handleSelectRow(batteryId: string, checked: boolean) {
    setSelectedBatteryIds((current) =>
      checked ? Array.from(new Set([...current, batteryId])) : current.filter((item) => item !== batteryId),
    )
  }

  function handleSelectCurrentPage(checked: boolean) {
    const currentPageIds = pagedRecords.map((record) => record.batteryId)
    setSelectedBatteryIds((current) =>
      checked
        ? Array.from(new Set([...current, ...currentPageIds]))
        : current.filter((item) => !currentPageIds.includes(item)),
    )
  }

  function handleDeleteSelected() {
    if (selectedCount === 0) {
      return
    }

    setRecords((current) => current.filter((record) => !selectedBatteryIds.includes(record.batteryId)))
    setSelectedBatteryIds([])
  }

  return (
    <>
      <InfoTableFrame
        title="电池信息列表"
        totalRecords={totalRecords}
        selectedCount={selectedCount}
        createLabel="创建电池信息"
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
        onCreateClick={openCreateModal}
        onDeleteClick={handleDeleteSelected}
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
                  aria-label="选择当前页全部电池"
                />
              </TableHead>
              <TableHead>电池ID</TableHead>
              <TableHead>电池厂家</TableHead>
              <TableHead>电池所有人</TableHead>
              <TableHead>电池容量</TableHead>
              <TableHead>电池类型</TableHead>
              <TableHead>初始SOH值</TableHead>
              <TableHead>初始SOH值记录时间</TableHead>
              <TableHead>电池关联保单</TableHead>
              <TableHead>电池生产时间</TableHead>
              <TableHead>使用里程</TableHead>
              <TableHead>里程记录时间</TableHead>
              <TableHead>VIN码</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {pagedRecords.map((record) => (
              <TableRow key={record.batteryId}>
                <TableCell>
                  <input
                    type="checkbox"
                    className="h-4 w-4 rounded border border-[var(--line)] accent-[var(--navy)]"
                    checked={selectedBatteryIds.includes(record.batteryId)}
                    onChange={(event) => handleSelectRow(record.batteryId, event.target.checked)}
                    aria-label={`选择电池 ${record.batteryId}`}
                  />
                </TableCell>
                <TableCell className="font-medium">
                  <button
                    type="button"
                    className="cursor-pointer text-[var(--navy)] underline decoration-[rgba(22,50,79,0.24)] underline-offset-4 transition hover:text-[#0f2740]"
                    onClick={() => openDetailModal(record)}
                  >
                    {record.batteryId}
                  </button>
                </TableCell>
                <TableCell>{record.manufacturer}</TableCell>
                <TableCell>{record.owner}</TableCell>
                <TableCell>{record.capacity}</TableCell>
                <TableCell>{record.batteryType}</TableCell>
                <TableCell>{record.initialSoh}</TableCell>
                <TableCell>{record.initialSohRecordedAt}</TableCell>
                <TableCell>{record.linkedPolicy}</TableCell>
                <TableCell>{record.productionDate}</TableCell>
                <TableCell>{record.mileage}</TableCell>
                <TableCell>{record.mileageRecordedAt}</TableCell>
                <TableCell>{record.vin}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </InfoTableFrame>

      {modalMode && formState ? (
        <BatteryFormModal
          mode={modalMode}
          value={formState}
          onChange={handleFieldChange}
          onClose={closeModal}
          onSubmit={handleSubmit}
        />
      ) : null}
    </>
  )
}

function BatteryFormModal({
  mode,
  value,
  onChange,
  onClose,
  onSubmit,
}: {
  mode: BatteryFormMode
  value: BatteryRecord
  onChange: (key: keyof BatteryRecord, value: string) => void
  onClose: () => void
  onSubmit: () => void
}) {
  return (
    <DialogFrame panelClassName="max-w-4xl">
      <div className="border-b border-[var(--line)] px-5 py-4 sm:px-6">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--primary-deep)]">设备管理</p>
        <h3 className="mt-1 text-xl font-semibold text-[var(--navy)]">
          {mode === 'create' ? '创建电池信息' : '电池信息详情'}
        </h3>
      </div>

      <div className="max-h-[calc(100vh-var(--dialog-top-offset)-11rem)] overflow-y-auto px-5 py-4 sm:px-6">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {batteryFieldConfigs.map((field) => (
            <Field key={String(field.key)} label={field.label}>
              {field.type === 'select' ? (
                <select
                  className={inputClassName}
                  value={value[field.key]}
                  onChange={(event) => onChange(field.key, event.target.value)}
                >
                  {(field.options ?? []).map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              ) : field.type === 'date' ? (
                <input
                  type="date"
                  className={inputClassName}
                  value={value[field.key]}
                  onChange={(event) => onChange(field.key, event.target.value)}
                />
              ) : (
                <input
                  className={inputClassName}
                  value={value[field.key]}
                  onChange={(event) => onChange(field.key, event.target.value)}
                  placeholder={field.placeholder ?? `请输入${field.label}`}
                />
              )}
            </Field>
          ))}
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

function InfoTableFrame({
  title,
  totalRecords,
  selectedCount,
  createLabel,
  currentPage,
  totalPages,
  onPageChange,
  onCreateClick,
  onDeleteClick,
  children,
}: {
  title: string
  totalRecords: number
  selectedCount?: number
  createLabel: string
  currentPage: number
  totalPages: number
  onPageChange: (page: number) => void
  onCreateClick?: () => void
  onDeleteClick?: () => void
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
          <Button className="px-4 py-2" onClick={onCreateClick}>
            {createLabel}
          </Button>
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
  className,
  children,
}: {
  label: string
  className?: string
  children: ReactNode
}) {
  return (
    <div className={className}>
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

function DateRangeInputs() {
  return (
    <div className="grid grid-cols-2 gap-2">
      <input type="date" className={inputClassName} />
      <input type="date" className={inputClassName} />
    </div>
  )
}

function NumericRangeInputs() {
  return (
    <div className="grid grid-cols-2 gap-2">
      <input type="number" className={inputClassName} placeholder="最小值" />
      <input type="number" className={inputClassName} placeholder="最大值" />
    </div>
  )
}

const inputClassName =
  'w-full rounded-[0.9rem] border border-[var(--line)] bg-[rgba(243,245,241,0.86)] px-3 py-2 text-sm text-[var(--foreground)] outline-none transition placeholder:text-xs placeholder:text-[var(--muted)] focus:border-[var(--navy-soft)] focus:ring-4 focus:ring-[rgba(78,140,163,0.12)]'
