'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { DialogFrame } from '@/components/ui/dialog-frame'
import { Panel } from '@/components/ui/panel'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { insurerCascade, policyInfoRecords, reinsurerOptions, vehicleInfoRecords } from '@/lib/mock-data'
import { cn } from '@/lib/utils'

type PoliciesViewMode = 'policy' | 'vehicle'
type PolicyRecord = Omit<(typeof policyInfoRecords)[number], 'prefix' | 'baseNumber'>
type VehicleRecord = (typeof vehicleInfoRecords)[number]
type PolicyFormMode = 'create' | 'detail'

type PolicyFieldConfig = {
  key: keyof PolicyRecord
  label: string
  type?: 'text' | 'select' | 'cascade' | 'location' | 'date' | 'date-range' | 'vin-tags'
  options?: string[]
  optionItems?: { value: string; label: string }[]
}

const cascadeKeys = ['insurerHead', 'insurerProvince', 'insurerCity', 'insurerDistrict'] as const

const reinsurerOptionItems = [
  { value: '', label: '请选择' },
  ...reinsurerOptions.map((name) => ({ value: name, label: name })),
]

const locationData = [
  { province: '江苏省', cities: ['苏州市', '南京市', '无锡市', '常州市'] },
  { province: '浙江省', cities: ['杭州市', '宁波市', '温州市', '绍兴市'] },
  { province: '广东省', cities: ['广州市', '深圳市', '东莞市', '佛山市'] },
  { province: '北京市', cities: ['北京市'] },
  { province: '上海市', cities: ['上海市'] },
  { province: '四川省', cities: ['成都市', '绵阳市', '德阳市'] },
  { province: '山东省', cities: ['青岛市', '济南市', '烟台市'] },
  { province: '福建省', cities: ['福州市', '厦门市', '泉州市'] },
  { province: '湖南省', cities: ['长沙市', '株洲市', '湘潭市'] },
  { province: '河南省', cities: ['郑州市', '洛阳市', '开封市'] },
]

type InsurerCascadeValue = {
  insurerHead: string
  insurerProvince: string
  insurerCity: string
  insurerDistrict: string
}

const placeholderSelectClassName =
  'w-full rounded-[0.9rem] border border-[var(--line)] bg-[rgba(243,245,241,0.86)] px-3 py-2 text-sm text-[var(--foreground)] outline-none transition focus:border-[var(--navy-soft)] focus:ring-4 focus:ring-[rgba(78,140,163,0.12)]'

// 保险机构四级联动选择器：保险总司 → 保险分司(省) → 保险分司(市) → 保险分司(区/县)
function InsurerCascade({
  value,
  onChange,
}: {
  value: InsurerCascadeValue
  onChange: (next: InsurerCascadeValue) => void
}) {
  const headNode = insurerCascade.find((item) => item.head === value.insurerHead)
  const provinceNode = headNode?.provinces.find((item) => item.name === value.insurerProvince)
  const cityNode = provinceNode?.cities.find((item) => item.name === value.insurerCity)

  return (
    <div className="grid grid-cols-2 gap-2 xl:grid-cols-4">
      <select
        className={placeholderSelectClassName}
        value={value.insurerHead}
        onChange={(event) =>
          onChange({ insurerHead: event.target.value, insurerProvince: '', insurerCity: '', insurerDistrict: '' })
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
        className={placeholderSelectClassName}
        value={value.insurerProvince}
        disabled={!headNode}
        onChange={(event) =>
          onChange({ ...value, insurerProvince: event.target.value, insurerCity: '', insurerDistrict: '' })
        }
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
        className={placeholderSelectClassName}
        value={value.insurerCity}
        disabled={!provinceNode}
        onChange={(event) => onChange({ ...value, insurerCity: event.target.value, insurerDistrict: '' })}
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
        className={placeholderSelectClassName}
        value={value.insurerDistrict}
        disabled={!cityNode}
        onChange={(event) => onChange({ ...value, insurerDistrict: event.target.value })}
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

function LocationCascade({ value, onChange }: { value: string; onChange: (val: string) => void }) {
  const province = locationData.find((p) => value.startsWith(p.province))?.province ?? ''
  const city = province ? value.slice(province.length) : ''
  const provinceNode = locationData.find((p) => p.province === province)

  return (
    <div className="grid grid-cols-2 gap-2">
      <select
        className={placeholderSelectClassName}
        value={province}
        onChange={(e) => onChange(e.target.value)}
        aria-label="省份"
      >
        <option value="">请选择省份</option>
        {locationData.map((p) => (
          <option key={p.province} value={p.province}>{p.province}</option>
        ))}
      </select>
      <select
        className={placeholderSelectClassName}
        value={city}
        disabled={!provinceNode}
        onChange={(e) => onChange(`${province}${e.target.value}`)}
        aria-label="城市"
      >
        <option value="">请选择城市</option>
        {provinceNode?.cities.map((c) => (
          <option key={c} value={c}>{c}</option>
        ))}
      </select>
    </div>
  )
}

function VinTagInput({ value, onChange }: { value: string; onChange: (val: string) => void }) {
  const tags = value ? value.split(',').filter(Boolean) : []
  const [inputVal, setInputVal] = useState('')

  function confirm() {
    const trimmed = inputVal.trim().toUpperCase()
    if (trimmed && !tags.includes(trimmed)) {
      onChange([...tags, trimmed].join(','))
    }
    setInputVal('')
  }

  function removeTag(tag: string) {
    onChange(tags.filter((t) => t !== tag).join(','))
  }

  return (
    <div className="min-h-[2.75rem] cursor-text rounded-[0.9rem] border border-[var(--line)] bg-[rgba(243,245,241,0.86)] px-3 py-2 transition focus-within:border-[var(--navy-soft)] focus-within:ring-4 focus-within:ring-[rgba(78,140,163,0.12)]">
      <div className="flex flex-wrap items-center gap-1.5">
        {tags.map((tag) => (
          <span key={tag} className="inline-flex items-center gap-1 rounded-full bg-[var(--navy)] px-2.5 py-0.5 text-xs text-white">
            {tag}
            <button
              type="button"
              className="cursor-pointer leading-none opacity-70 transition hover:opacity-100"
              onClick={() => removeTag(tag)}
              aria-label={`移除 ${tag}`}
            >
              ×
            </button>
          </span>
        ))}
        <input
          className="min-w-[10rem] flex-1 bg-transparent text-sm outline-none placeholder:text-xs placeholder:text-[var(--muted)]"
          value={inputVal}
          maxLength={17}
          placeholder={tags.length === 0 ? '输入 VIN 码，回车确认' : '继续输入 VIN 码，回车确认'}
          onChange={(e) => setInputVal(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault()
              confirm()
            }
          }}
        />
      </div>
    </div>
  )
}

function VinTagDisplay({ value }: { value: string }) {
  const tags = value ? value.split(',').filter(Boolean) : []
  if (tags.length === 0) return <span className="text-sm text-[var(--muted)]">—</span>
  return (
    <div className="flex flex-wrap gap-1.5">
      {tags.map((tag) => (
        <span key={tag} className="inline-flex items-center rounded-full border border-[rgba(22,50,79,0.2)] bg-[rgba(22,50,79,0.06)] px-2.5 py-0.5 text-xs text-[var(--navy)]">
          {tag}
        </span>
      ))}
    </div>
  )
}

const entryStatusOptions = [
  { value: '000', label: '保司已创建并暂存' },
  { value: '001', label: '保险公司已提交' },
  { value: '002', label: '中睿保填写并暂存' },
  { value: '003', label: '中睿保已完成' },
  { value: '100', label: '异常' },
]

const entryStatusToneMap: Record<string, 'neutral' | 'positive' | 'warning' | 'danger'> = {
  '000': 'neutral',
  '001': 'neutral',
  '002': 'warning',
  '003': 'positive',
  '100': 'danger',
}

const tabs = [
  { href: '/policies', label: '保单信息', mode: 'policy' as const },
  { href: '/policies/vehicles', label: '车辆信息', mode: 'vehicle' as const },
]

const policyFieldConfigs: PolicyFieldConfig[] = [
  { key: 'policyNumber', label: '保单编号' },
  { key: 'entryStatus', label: '录入状态', type: 'select', optionItems: entryStatusOptions },
  { key: 'insuredStatus', label: '投保状态', type: 'select', options: ['已投保', '未投保'] },
  { key: 'insurerHead', label: '保险总司', type: 'cascade' },
  { key: 'insurerProvince', label: '保险分司', type: 'cascade' },
  { key: 'insurerCity', label: '保险市司', type: 'cascade' },
  { key: 'insurerDistrict', label: '保险支司', type: 'cascade' },
  { key: 'applicant', label: '投保人' },
  { key: 'insured', label: '被保险人' },
  { key: 'location', label: '标的所在地', type: 'location' },
  { key: 'hasReinsurance', label: '是否有再保', type: 'select', options: ['是', '否'] },
  { key: 'reinsurer', label: '再保人', type: 'select', optionItems: reinsurerOptionItems },
  { key: 'policyPeriod', label: '保单起止期', type: 'date-range' },
  { key: 'servicePeriod', label: '服务有效期', type: 'date' },
  {
    key: 'category',
    label: '保单类别',
    type: 'select',
    options: ['SOH 保险', '延长保修', '社区责任险', '货运与运输险'],
  },
  { key: 'insuredAmount', label: '保险金额' },
  { key: 'limitItem', label: '限额项' },
  { key: 'premium', label: '保费合计' },
  { key: 'serviceFee', label: '服务费' },
  {
    key: 'packageCode',
    label: '套餐编号',
    type: 'select',
    options: ['PK-SOH-01', 'PK-SOH-06', 'PK-SOH-08', 'PK-CARE-07', 'PK-CARE-11', 'PK-CARE-15', 'PK-BAT-04', 'PK-BAT-09', 'PK-COM-03', 'PK-LOG-02'],
  },
  { key: 'serviceCount', label: '服务次数' },
  {
    key: 'deviceCode',
    label: '设备编号',
    type: 'select',
    options: ['DEV-230811', 'DEV-198245', 'DEV-441028', 'DEV-332901', 'DEV-350204', 'DEV-110925', 'DEV-370816', 'DEV-410508', 'DEV-430106', 'DEV-510624'],
  },
  {
    key: 'serviceProvider',
    label: '服务商',
    type: 'select',
    options: ['沃达检测', '蓝芯养护', '南科维保', '盾安设施服务', '闽运服务', '西南检测', '豫能维保', '海岚检测', '星电售后'],
  },
  { key: 'serviceStatus', label: '服务状态', type: 'select', options: ['未派单', '服务中', '已完成'] },
  { key: 'vins', label: 'VIN 码', type: 'vin-tags' },
  { key: 'salesperson', label: '业务员' },
  {
    key: 'partnerHeadquarters',
    label: '合作方总公司',
    type: 'select',
    options: ['中城物流集团', '平安租赁渠道', '社区物业联盟', '湾区城运集团', '蜀道物流集团', '首都绿色出行联盟', '东南港运集团', '胶东港运网络', '中原物流控股', '湘江绿色交通平台'],
  },
  { key: 'createdAt', label: '创建时间' },
]

const inputClassName =
  'w-full rounded-[0.9rem] border border-[var(--line)] bg-[rgba(243,245,241,0.86)] px-3 py-2 text-sm text-[var(--foreground)] outline-none transition placeholder:text-xs placeholder:text-[var(--muted)] focus:border-[var(--navy-soft)] focus:ring-4 focus:ring-[rgba(78,140,163,0.12)] disabled:cursor-not-allowed disabled:opacity-50'

const normalizedPolicyInfoRecords: PolicyRecord[] = policyInfoRecords.map(({ prefix, baseNumber, ...record }) => record)

// 保单管理页面 —— 承载保单信息与车辆信息的查询和台账展示。
export function PoliciesView({ mode = 'policy' }: { mode?: PoliciesViewMode }) {
  const isPolicy = mode === 'policy'

  return (
    <div className="panel-grid lg:grid-cols-12">
      <Panel className="col-span-12 p-3 sm:p-3.5">
        <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--primary-deep)]">保单管理</p>
            <h3 className="mt-1.5 text-xl font-semibold text-[var(--navy)]">
              {isPolicy ? '保单信息查询' : '车辆信息查询'}
            </h3>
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
        {isPolicy ? <PolicyQueryPanel /> : <VehicleQueryPanel />}
      </Panel>

      {isPolicy ? <PolicyInfoTable /> : <VehicleInfoTable />}
    </div>
  )
}

const emptyInsurerCascade: InsurerCascadeValue = {
  insurerHead: '',
  insurerProvince: '',
  insurerCity: '',
  insurerDistrict: '',
}

function PolicyQueryPanel() {
  const [insurerQuery, setInsurerQuery] = useState<InsurerCascadeValue>(emptyInsurerCascade)

  return (
    <>
      <div>
        <h3 className="text-lg font-semibold text-[var(--navy)]">查询条件</h3>
      </div>

      <div className="mt-3 rounded-[1.25rem] border border-[var(--line)] bg-white/[0.76] p-3">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-6">
          <Field label="保单编号">
            <input
              className={inputClassName}
              placeholder="支持模糊查询"
            />
          </Field>
          <Field label="关联 VIN 码">
            <input
              className={inputClassName}
              placeholder="支持模糊查询"
            />
          </Field>
          <Field label="是否已投保">
            <select className="w-full rounded-[0.9rem] border border-[var(--line)] bg-[rgba(243,245,241,0.86)] px-3 py-2 text-sm text-[var(--foreground)] outline-none transition focus:border-[var(--navy-soft)] focus:ring-4 focus:ring-[rgba(78,140,163,0.12)]">
              <option>请选择投保状态</option>
              <option>已投保</option>
              <option>未投保</option>
            </select>
          </Field>
          <Field label="标的所在地">
            <div className="grid grid-cols-3 gap-2">
              <select className="w-full rounded-[0.9rem] border border-[var(--line)] bg-[rgba(243,245,241,0.86)] px-2.5 py-2 text-sm text-[var(--foreground)] outline-none transition focus:border-[var(--navy-soft)] focus:ring-4 focus:ring-[rgba(78,140,163,0.12)]">
                <option>省</option>
                <option>江苏省</option>
                <option>浙江省</option>
                <option>上海市</option>
              </select>
              <select className="w-full rounded-[0.9rem] border border-[var(--line)] bg-[rgba(243,245,241,0.86)] px-2.5 py-2 text-sm text-[var(--foreground)] outline-none transition focus:border-[var(--navy-soft)] focus:ring-4 focus:ring-[rgba(78,140,163,0.12)]">
                <option>市</option>
                <option>苏州市</option>
                <option>杭州市</option>
                <option>上海市</option>
              </select>
              <select className="w-full rounded-[0.9rem] border border-[var(--line)] bg-[rgba(243,245,241,0.86)] px-2.5 py-2 text-sm text-[var(--foreground)] outline-none transition focus:border-[var(--navy-soft)] focus:ring-4 focus:ring-[rgba(78,140,163,0.12)]">
                <option>县/区</option>
                <option>工业园区</option>
                <option>西湖区</option>
                <option>闵行区</option>
              </select>
            </div>
          </Field>
          <Field label="投保人">
            <input
              className={inputClassName}
              placeholder="支持模糊查询"
            />
          </Field>
          <Field label="被保险人">
            <input
              className={inputClassName}
              placeholder="支持模糊查询"
            />
          </Field>
          <Field label="保险机构（总司 / 分司 / 市司 / 支司）" className="md:col-span-2 xl:col-span-4">
            <InsurerCascade value={insurerQuery} onChange={setInsurerQuery} />
          </Field>
          <Field label="再保人">
            <select className={placeholderSelectClassName}>
              <option value="">请选择</option>
              {reinsurerOptions.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="保单类别">
            <select className="w-full rounded-[0.9rem] border border-[var(--line)] bg-[rgba(243,245,241,0.86)] px-3 py-2 text-sm text-[var(--foreground)] outline-none transition focus:border-[var(--navy-soft)] focus:ring-4 focus:ring-[rgba(78,140,163,0.12)]">
              <option>请选择保单类别</option>
              <option>SOH 保险</option>
              <option>延长保修</option>
              <option>社区责任险</option>
              <option>电池衰减保障</option>
            </select>
          </Field>
          <Field label="创建时间">
            <div className="grid grid-cols-2 gap-2">
              <input
                type="date"
                className="w-full rounded-[0.9rem] border border-[var(--line)] bg-[rgba(243,245,241,0.86)] px-3 py-2 text-sm text-[var(--foreground)] outline-none transition focus:border-[var(--navy-soft)] focus:ring-4 focus:ring-[rgba(78,140,163,0.12)]"
              />
              <input
                type="date"
                className="w-full rounded-[0.9rem] border border-[var(--line)] bg-[rgba(243,245,241,0.86)] px-3 py-2 text-sm text-[var(--foreground)] outline-none transition focus:border-[var(--navy-soft)] focus:ring-4 focus:ring-[rgba(78,140,163,0.12)]"
              />
            </div>
          </Field>
          <Field label="在保期内">
            <div className="grid grid-cols-2 gap-2">
              <input
                type="date"
                className="w-full rounded-[0.9rem] border border-[var(--line)] bg-[rgba(243,245,241,0.86)] px-3 py-2 text-sm text-[var(--foreground)] outline-none transition focus:border-[var(--navy-soft)] focus:ring-4 focus:ring-[rgba(78,140,163,0.12)]"
              />
              <input
                type="date"
                className="w-full rounded-[0.9rem] border border-[var(--line)] bg-[rgba(243,245,241,0.86)] px-3 py-2 text-sm text-[var(--foreground)] outline-none transition focus:border-[var(--navy-soft)] focus:ring-4 focus:ring-[rgba(78,140,163,0.12)]"
              />
            </div>
          </Field>
          <Field label="套餐编号">
            <input
              className={inputClassName}
              placeholder="支持模糊查询"
            />
          </Field>
          <Field label="设备编号">
            <input
              className={inputClassName}
              placeholder="支持模糊查询"
            />
          </Field>
        </div>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
          <Field label="录入状态" className="sm:w-56">
            <select className="w-full rounded-[0.9rem] border border-[var(--line)] bg-[rgba(243,245,241,0.86)] px-3 py-2 text-sm text-[var(--foreground)] outline-none transition focus:border-[var(--navy-soft)] focus:ring-4 focus:ring-[rgba(78,140,163,0.12)]">
              <option value="">请选择录入状态</option>
              {entryStatusOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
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

function VehicleQueryPanel() {
  return (
    <>
      <div>
        <h3 className="text-lg font-semibold text-[var(--navy)]">查询条件</h3>
      </div>

      <div className="mt-3 rounded-[1.25rem] border border-[var(--line)] bg-white/[0.76] p-3">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          <Field label="VIN 码">
            <input
              className={inputClassName}
              placeholder="支持模糊查询"
            />
          </Field>
          <Field label="车牌号">
            <input
              className={inputClassName}
              placeholder="支持模糊查询"
            />
          </Field>
          <Field label="车辆类型">
            <select className="w-full rounded-[0.9rem] border border-[var(--line)] bg-[rgba(243,245,241,0.86)] px-3 py-2 text-sm text-[var(--foreground)] outline-none transition focus:border-[var(--navy-soft)] focus:ring-4 focus:ring-[rgba(78,140,163,0.12)]">
              <option>请选择车辆类型</option>
              <option>私家车</option>
              <option>商用车</option>
            </select>
          </Field>
          <Field label="车辆品牌">
            <select className="w-full rounded-[0.9rem] border border-[var(--line)] bg-[rgba(243,245,241,0.86)] px-3 py-2 text-sm text-[var(--foreground)] outline-none transition focus:border-[var(--navy-soft)] focus:ring-4 focus:ring-[rgba(78,140,163,0.12)]">
              <option>请选择车辆品牌</option>
              <option>福田欧马可</option>
              <option>上汽大通</option>
              <option>吉利银河</option>
              <option>江淮 1 卡</option>
            </select>
          </Field>
        </div>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
          <Field label="车辆型号" className="sm:w-64">
            <input
              className={inputClassName}
              placeholder="支持模糊查询"
            />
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

function PolicyInfoTable() {
  const pageSize = 10
  const [currentPage, setCurrentPage] = useState(1)
  const [records, setRecords] = useState(normalizedPolicyInfoRecords)
  const [selectedPolicyNumbers, setSelectedPolicyNumbers] = useState<string[]>([])
  const [modalMode, setModalMode] = useState<PolicyFormMode | null>(null)
  const [editingPolicyNumber, setEditingPolicyNumber] = useState<string | null>(null)
  const [formState, setFormState] = useState<PolicyRecord | null>(null)
  const totalRecords = records.length
  const totalPages = Math.ceil(totalRecords / pageSize)
  const startIndex = (currentPage - 1) * pageSize
  const pagedRecords = records.slice(startIndex, startIndex + pageSize)
  const allCurrentPageSelected =
    pagedRecords.length > 0 && pagedRecords.every((record) => selectedPolicyNumbers.includes(record.policyNumber))
  const selectedCount = selectedPolicyNumbers.length

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(Math.max(1, totalPages))
    }
  }, [currentPage, totalPages])

  const emptyPolicy = useMemo<PolicyRecord>(
    () => ({
      policyNumber: `NEW-${new Date().getFullYear()}-${String(records.length + 1).padStart(6, '0')}`,
      entryStatus: '000',
      insuredStatus: '已投保',
      insurerHead: '',
      insurerProvince: '',
      insurerCity: '',
      insurerDistrict: '',
      reinsurer: '',
      applicant: '',
      insured: '',
      location: '',
      policyPeriod: '',
      servicePeriod: '',
      category: 'SOH 保险',
      insuredAmount: '',
      limitItem: '',
      premium: '',
      serviceFee: '',
      packageCode: '',
      serviceCount: '',
      deviceCode: '',
      serviceProvider: '',
      serviceStatus: '未派单',
      vins: '',
      salesperson: '',
      hasReinsurance: '否',
      partnerHeadquarters: '',
      createdAt: new Date().toISOString().slice(0, 10),
    }),
    [records.length],
  )

  function openCreateModal() {
    setModalMode('create')
    setEditingPolicyNumber(null)
    setFormState(emptyPolicy)
  }

  function openDetailModal(record: PolicyRecord) {
    setModalMode('detail')
    setEditingPolicyNumber(record.policyNumber)
    setFormState({ ...record })
  }

  function closeModal() {
    setModalMode(null)
    setEditingPolicyNumber(null)
    setFormState(null)
  }

  function handleFieldChange(key: keyof PolicyRecord, value: string) {
    setFormState((current) => (current ? { ...current, [key]: value } : current))
  }

  function handleSelectRow(policyNumber: string, checked: boolean) {
    setSelectedPolicyNumbers((current) =>
      checked ? Array.from(new Set([...current, policyNumber])) : current.filter((item) => item !== policyNumber),
    )
  }

  function handleSelectCurrentPage(checked: boolean) {
    const currentPagePolicyNumbers = pagedRecords.map((record) => record.policyNumber)
    setSelectedPolicyNumbers((current) =>
      checked
        ? Array.from(new Set([...current, ...currentPagePolicyNumbers]))
        : current.filter((item) => !currentPagePolicyNumbers.includes(item)),
    )
  }

  function handleDeleteSelected() {
    if (selectedCount === 0) {
      return
    }

    setRecords((current) => current.filter((record) => !selectedPolicyNumbers.includes(record.policyNumber)))
    setSelectedPolicyNumbers([])
  }

  function handleSubmit() {
    if (!formState || !modalMode) {
      return
    }

    if (modalMode === 'create') {
      setRecords((current) => [formState, ...current])
      setCurrentPage(1)
    } else if (editingPolicyNumber) {
      setRecords((current) =>
        current.map((record) => (record.policyNumber === editingPolicyNumber ? formState : record)),
      )
      setSelectedPolicyNumbers((current) =>
        current.map((policyNumber) => (policyNumber === editingPolicyNumber ? formState.policyNumber : policyNumber)),
      )
    }

    closeModal()
  }

  return (
    <>
      <Panel className="col-span-12 overflow-hidden p-1">
      <div className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div className="flex flex-wrap items-center gap-3">
          <h3 className="text-lg font-semibold text-[var(--navy)]">保单信息列表</h3>
          <Badge tone="neutral">共 {totalRecords} 条数据</Badge>
          <Badge tone="neutral">已选择 {selectedCount} 条</Badge>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="secondary"
            className="border-[rgba(197,90,67,0.32)] px-3 py-2 text-[var(--danger)] hover:border-[var(--danger)] disabled:cursor-not-allowed disabled:opacity-45"
            disabled={selectedCount === 0}
            onClick={handleDeleteSelected}
          >
            删除
          </Button>
          <Button className="px-3 py-2" onClick={openCreateModal}>
            创建保单
          </Button>
          <Button variant="secondary" className="px-3 py-2">
            批量导入
          </Button>
          <Button variant="secondary" className="px-3 py-2">
            导出保单
          </Button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <Table className="min-w-max">
          <TableHeader>
            <TableRow>
              <TableHead className="w-14">
                <input
                  type="checkbox"
                  className="h-4 w-4 rounded border border-[var(--line)] accent-[var(--navy)]"
                  checked={allCurrentPageSelected}
                  onChange={(event) => handleSelectCurrentPage(event.target.checked)}
                  aria-label="选择当前页全部保单"
                />
              </TableHead>
              <TableHead>保单编号</TableHead>
              <TableHead>录入状态</TableHead>
              <TableHead>投保状态</TableHead>
              <TableHead>保险总司</TableHead>
              <TableHead>保险分司</TableHead>
              <TableHead>保险市司</TableHead>
              <TableHead>保险支司</TableHead>
              <TableHead>再保人</TableHead>
              <TableHead>投保人</TableHead>
              <TableHead>被保险人</TableHead>
              <TableHead>标的所在地</TableHead>
              <TableHead>保单起止期</TableHead>
              <TableHead>服务有效期</TableHead>
              <TableHead>保单类别</TableHead>
              <TableHead>保险金额</TableHead>
              <TableHead>限额项</TableHead>
              <TableHead>保费合计</TableHead>
              <TableHead>服务费</TableHead>
              <TableHead>套餐编号</TableHead>
              <TableHead>服务次数</TableHead>
              <TableHead>设备编号</TableHead>
              <TableHead>服务商</TableHead>
              <TableHead>服务状态</TableHead>
              <TableHead>VIN 码</TableHead>
              <TableHead>业务员</TableHead>
              <TableHead>是否有再保</TableHead>
              <TableHead>合作方总公司</TableHead>
              <TableHead>创建时间</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {pagedRecords.map((record) => (
              <TableRow
                key={record.policyNumber}
                className="cursor-pointer"
                onClick={() => openDetailModal(record)}
              >
                <TableCell onClick={(e) => e.stopPropagation()}>
                  <input
                    type="checkbox"
                    className="h-4 w-4 rounded border border-[var(--line)] accent-[var(--navy)]"
                    checked={selectedPolicyNumbers.includes(record.policyNumber)}
                    onChange={(event) => handleSelectRow(record.policyNumber, event.target.checked)}
                    aria-label={`选择保单 ${record.policyNumber}`}
                  />
                </TableCell>
                <TableCell className="font-medium text-[var(--navy)]">
                  {record.policyNumber}
                </TableCell>
                <TableCell>
                  <Badge tone={entryStatusToneMap[record.entryStatus] ?? 'neutral'}>
                    {entryStatusOptions.find((o) => o.value === record.entryStatus)?.label ?? record.entryStatus}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Badge tone={record.insuredStatus === '已投保' ? 'positive' : 'warning'}>{record.insuredStatus}</Badge>
                </TableCell>
                <TableCell>{record.insurerHead}</TableCell>
                <TableCell>{record.insurerProvince}</TableCell>
                <TableCell>{record.insurerCity}</TableCell>
                <TableCell>{record.insurerDistrict}</TableCell>
                <TableCell>{record.reinsurer || '—'}</TableCell>
                <TableCell>{record.applicant}</TableCell>
                <TableCell>{record.insured}</TableCell>
                <TableCell>{record.location}</TableCell>
                <TableCell>{record.policyPeriod}</TableCell>
                <TableCell>{record.servicePeriod}</TableCell>
                <TableCell>{record.category}</TableCell>
                <TableCell>{record.insuredAmount}</TableCell>
                <TableCell>{record.limitItem}</TableCell>
                <TableCell>{record.premium}</TableCell>
                <TableCell>{record.serviceFee}</TableCell>
                <TableCell>{record.packageCode}</TableCell>
                <TableCell>{record.serviceCount}</TableCell>
                <TableCell>{record.deviceCode}</TableCell>
                <TableCell>{record.serviceProvider}</TableCell>
                <TableCell>
                  <Badge
                    tone={
                      record.serviceStatus === '服务中'
                        ? 'warning'
                        : record.serviceStatus === '未派单'
                          ? 'neutral'
                          : 'positive'
                    }
                  >
                    {record.serviceStatus}
                  </Badge>
                </TableCell>
                <TableCell>{record.vins ? `${record.vins.split(',').length} 个 VIN` : '—'}</TableCell>
                <TableCell>{record.salesperson}</TableCell>
                <TableCell>{record.hasReinsurance}</TableCell>
                <TableCell>{record.partnerHeadquarters}</TableCell>
                <TableCell>{record.createdAt}</TableCell>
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
          <Button
            variant="secondary"
            className="px-4 py-2 disabled:cursor-not-allowed disabled:opacity-45"
            disabled={currentPage === 1}
            onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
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
                onClick={() => setCurrentPage(page)}
              >
                {page}
              </Button>
            )
          })}
          <Button
            variant="secondary"
            className="px-4 py-2 disabled:cursor-not-allowed disabled:opacity-45"
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage((page) => Math.min(totalPages, page + 1))}
          >
            下一页
          </Button>
        </div>
      </div>
      </Panel>

      {modalMode && formState ? (
        <PolicyFormModal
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

function VehicleInfoTable() {
  const pageSize = 10
  const [currentPage, setCurrentPage] = useState(1)
  const [selectedVins, setSelectedVins] = useState<string[]>([])
  const [records, setRecords] = useState<VehicleRecord[]>(vehicleInfoRecords)
  const [createOpen, setCreateOpen] = useState(false)
  const [formState, setFormState] = useState<VehicleRecord | null>(null)
  const totalRecords = records.length
  const totalPages = Math.ceil(totalRecords / pageSize)
  const startIndex = (currentPage - 1) * pageSize
  const pagedRecords = records.slice(startIndex, startIndex + pageSize)
  const allCurrentPageSelected =
    pagedRecords.length > 0 && pagedRecords.every((record) => selectedVins.includes(record.vin))

  const emptyVehicle: VehicleRecord = {
    vin: '',
    plateNumber: '',
    vehicleType: '商用车',
    brand: '福田欧马可',
    model: '',
    linkedPolicy: '—',
    batteryStatus: '未绑定',
    insurerBranch: '',
  }

  function openCreateModal() {
    setFormState(emptyVehicle)
    setCreateOpen(true)
  }

  function closeCreateModal() {
    setCreateOpen(false)
    setFormState(null)
  }

  function handleFieldChange(key: keyof VehicleRecord, value: string) {
    setFormState((current) => (current ? { ...current, [key]: value } : current))
  }

  function handleCreateSubmit() {
    if (!formState) {
      return
    }

    setRecords((current) => [formState, ...current])
    setCurrentPage(1)
    closeCreateModal()
  }

  function handleSelectRow(vin: string, checked: boolean) {
    setSelectedVins((current) =>
      checked ? Array.from(new Set([...current, vin])) : current.filter((item) => item !== vin),
    )
  }

  function handleSelectCurrentPage(checked: boolean) {
    const currentPageVins = pagedRecords.map((record) => record.vin)
    setSelectedVins((current) =>
      checked
        ? Array.from(new Set([...current, ...currentPageVins]))
        : current.filter((item) => !currentPageVins.includes(item)),
    )
  }

  return (
    <>
    <Panel className="col-span-12 overflow-hidden p-1">
      <div className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div className="flex flex-wrap items-center gap-3">
          <h3 className="text-lg font-semibold text-[var(--navy)]">车辆信息列表</h3>
          <Badge tone="neutral">共 {totalRecords} 条数据</Badge>
          <Badge tone="neutral">已选择 {selectedVins.length} 条</Badge>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button className="px-3 py-2" onClick={openCreateModal}>
            创建车辆信息
          </Button>
          <Button variant="secondary" className="px-3 py-2">
            导出车辆信息
          </Button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-14">
                <input
                  type="checkbox"
                  className="h-4 w-4 rounded border border-[var(--line)] accent-[var(--navy)]"
                  checked={allCurrentPageSelected}
                  onChange={(event) => handleSelectCurrentPage(event.target.checked)}
                  aria-label="选择当前页全部车辆"
                />
              </TableHead>
              <TableHead>VIN 码</TableHead>
              <TableHead>车牌号</TableHead>
              <TableHead>车辆类型</TableHead>
              <TableHead>车辆品牌</TableHead>
              <TableHead>车辆型号</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {pagedRecords.map((record) => (
              <TableRow key={record.vin}>
                <TableCell>
                  <input
                    type="checkbox"
                    className="h-4 w-4 rounded border border-[var(--line)] accent-[var(--navy)]"
                    checked={selectedVins.includes(record.vin)}
                    onChange={(event) => handleSelectRow(record.vin, event.target.checked)}
                    aria-label={`选择车辆 ${record.vin}`}
                  />
                </TableCell>
                <TableCell className="font-medium text-[var(--foreground)]">{record.vin}</TableCell>
                <TableCell>{record.plateNumber}</TableCell>
                <TableCell>{record.vehicleType}</TableCell>
                <TableCell>{record.brand}</TableCell>
                <TableCell>{record.model}</TableCell>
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
          <Button
            variant="secondary"
            className="px-4 py-2 disabled:cursor-not-allowed disabled:opacity-45"
            disabled={currentPage === 1}
            onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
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
                onClick={() => setCurrentPage(page)}
              >
                {page}
              </Button>
            )
          })}
          <Button
            variant="secondary"
            className="px-4 py-2 disabled:cursor-not-allowed disabled:opacity-45"
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage((page) => Math.min(totalPages, page + 1))}
          >
            下一页
          </Button>
        </div>
      </div>
    </Panel>

    {createOpen && formState ? (
      <VehicleFormModal
        value={formState}
        onChange={handleFieldChange}
        onClose={closeCreateModal}
        onSubmit={handleCreateSubmit}
      />
    ) : null}
    </>
  )
}

const vehicleFieldConfigs: {
  key: keyof VehicleRecord
  label: string
  type?: 'text' | 'select'
  options?: string[]
  maxLength?: number
}[] = [
  { key: 'vin', label: 'VIN 码', maxLength: 17 },
  { key: 'plateNumber', label: '车牌号' },
  { key: 'vehicleType', label: '车辆类型', type: 'select', options: ['私家车', '商用车'] },
  {
    key: 'brand',
    label: '车辆品牌',
    type: 'select',
    options: ['福田欧马可', '上汽大通', '吉利银河', '江淮 1 卡'],
  },
  { key: 'model', label: '车辆型号' },
]

function VehicleFormModal({
  value,
  onChange,
  onClose,
  onSubmit,
}: {
  value: VehicleRecord
  onChange: (key: keyof VehicleRecord, value: string) => void
  onClose: () => void
  onSubmit: () => void
}) {
  return (
    <DialogFrame panelClassName="max-w-2xl">
      <div className="border-b border-[var(--line)] px-5 py-4 sm:px-6">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--primary-deep)]">保单管理</p>
        <h3 className="mt-1 text-xl font-semibold text-[var(--navy)]">创建车辆信息</h3>
      </div>

      <div className="max-h-[calc(100vh-var(--dialog-top-offset)-11rem)] overflow-y-auto px-5 py-4 sm:px-6">
        <div className="grid gap-3 md:grid-cols-2">
          {vehicleFieldConfigs.map((field) => (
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
              ) : (
                <input
                  className={inputClassName}
                  value={value[field.key]}
                  onChange={(event) => onChange(field.key, event.target.value)}
                  placeholder={`请输入${field.label}`}
                  maxLength={field.maxLength}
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
          立即提交
        </Button>
      </div>
    </DialogFrame>
  )
}

function PolicyFormModal({
  mode,
  value,
  onChange,
  onClose,
  onSubmit,
}: {
  mode: PolicyFormMode
  value: PolicyRecord
  onChange: (key: keyof PolicyRecord, value: string) => void
  onClose: () => void
  onSubmit: () => void
}) {
  function handleChange(key: keyof PolicyRecord, val: string) {
    onChange(key, val)
    if (key === 'hasReinsurance' && val === '否') {
      onChange('reinsurer', '')
    }
  }

  const reinsurerLocked = value.hasReinsurance === '否'

  return (
    <DialogFrame panelClassName="max-w-6xl">
      <div className="border-b border-[var(--line)] px-5 py-4 sm:px-6">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--primary-deep)]">保单管理</p>
        <h3 className="mt-1 text-xl font-semibold text-[var(--navy)]">
          {mode === 'create' ? '创建保单' : '保单信息详情'}
        </h3>
      </div>

      <div className="max-h-[calc(100vh-var(--dialog-top-offset)-11rem)] overflow-y-auto px-5 py-4 sm:px-6">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {policyFieldConfigs.map((field) => {
            if (field.type === 'cascade') {
              if (field.key !== 'insurerHead') {
                return null
              }

              return (
                <Field
                  key="insurerCascade"
                  label="保险机构（总司 / 分司 / 市司 / 支司）"
                  className="md:col-span-2 xl:col-span-3"
                >
                  <InsurerCascade
                    value={{
                      insurerHead: value.insurerHead,
                      insurerProvince: value.insurerProvince,
                      insurerCity: value.insurerCity,
                      insurerDistrict: value.insurerDistrict,
                    }}
                    onChange={(next) => {
                      handleChange('insurerHead', next.insurerHead)
                      handleChange('insurerProvince', next.insurerProvince)
                      handleChange('insurerCity', next.insurerCity)
                      handleChange('insurerDistrict', next.insurerDistrict)
                    }}
                  />
                </Field>
              )
            }

            if (field.type === 'location') {
              return (
                <Field key={String(field.key)} label={field.label}>
                  <LocationCascade
                    value={value.location}
                    onChange={(val) => handleChange('location', val)}
                  />
                </Field>
              )
            }

            if (field.type === 'vin-tags') {
              return (
                <Field key={String(field.key)} label={field.label} className="md:col-span-2 xl:col-span-3">
                  {mode === 'create' ? (
                    <VinTagInput value={value.vins} onChange={(val) => handleChange('vins', val)} />
                  ) : (
                    <VinTagDisplay value={value.vins} />
                  )}
                </Field>
              )
            }

            if (field.type === 'date-range') {
              const parts = (value[field.key] as string).split(' 至 ')
              const start = parts[0] ?? ''
              const end = parts[1] ?? ''
              return (
                <Field key={String(field.key)} label={field.label}>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="date"
                      lang="en-CA"
                      className={inputClassName}
                      value={start}
                      onChange={(e) => handleChange(field.key, `${e.target.value} 至 ${end}`)}
                    />
                    <input
                      type="date"
                      lang="en-CA"
                      className={inputClassName}
                      value={end}
                      onChange={(e) => handleChange(field.key, `${start} 至 ${e.target.value}`)}
                    />
                  </div>
                </Field>
              )
            }

            if (field.type === 'date') {
              return (
                <Field key={String(field.key)} label={field.label}>
                  <input
                    type="date"
                    lang="en-CA"
                    className={inputClassName}
                    value={value[field.key] as string}
                    onChange={(e) => handleChange(field.key, e.target.value)}
                  />
                </Field>
              )
            }

            return (
              <Field key={String(field.key)} label={field.label}>
                {field.type === 'select' ? (
                <select
                  className={inputClassName}
                  value={value[field.key]}
                  disabled={field.key === 'reinsurer' && reinsurerLocked}
                  onChange={(event) => handleChange(field.key, event.target.value)}
                >
                  {field.optionItems
                    ? field.optionItems.map((item) => (
                        <option key={item.value} value={item.value}>
                          {item.label}
                        </option>
                      ))
                    : [
                        <option key="" value="">请选择</option>,
                        ...(field.options ?? []).map((option) => (
                          <option key={option} value={option}>{option}</option>
                        )),
                      ]}
                </select>
              ) : (
                <input
                  className={inputClassName}
                  value={value[field.key]}
                  onChange={(event) => handleChange(field.key, event.target.value)}
                  placeholder={`请输入${field.label}`}
                />
              )}
              </Field>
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
