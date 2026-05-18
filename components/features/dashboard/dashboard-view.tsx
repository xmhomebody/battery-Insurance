'use client'

import { useMemo, useState } from 'react'
import type { CSSProperties } from 'react'

import { Badge } from '@/components/ui/badge'
import { Panel } from '@/components/ui/panel'
import {
  dashboardMetrics,
  detectionProvinceRanking,
  exceptionProvinceRanking,
  insurerCascade,
  insurerPolicyRanking,
  policyMixData,
  policyRegionDistribution,
  policyTrendData,
  serviceTrendData,
} from '@/lib/mock-data'
import { cn } from '@/lib/utils'

const batteryTabs = [
  { label: '全部', ratio: 1 },
  { label: '动力电池', ratio: 0.68 },
]

const mixTabs = [
  { label: '累计', value: 'total' as const },
  { label: '本年', value: 'year' as const },
  { label: '本月', value: 'month' as const },
]

type MixTabKey = 'total' | 'year' | 'month'

const rangeTabs = [
  { label: '本月', value: 'month' },
  { label: '本年', value: 'year' },
  { label: '逐年', value: 'years' },
] as const

const exceptionTabs = [
  { label: '全部', value: 'all' },
  { label: '热失控数', value: 'thermal' },
  { label: 'SOH 衰减预警数', value: 'soh' },
] as const

type RangeKey = (typeof rangeTabs)[number]['value']
type ExceptionKey = (typeof exceptionTabs)[number]['value']

// 仪表盘页面 —— 展示首页概览、统计看板和排行分布。
export function DashboardView() {
  const [policyMixTab, setPolicyMixTab] = useState<MixTabKey>('total')

  const defaultHead = insurerCascade[0]
  const defaultProvince = defaultHead.provinces[0]
  const defaultCity = defaultProvince.cities[0]
  const [insurerHead, setInsurerHead] = useState(defaultHead.head)
  const [insurerProvince, setInsurerProvince] = useState(defaultProvince.name)
  const [insurerCity, setInsurerCity] = useState(defaultCity.name)
  const [insurerDistrict, setInsurerDistrict] = useState(defaultCity.districts[0])

  const headNode = insurerCascade.find((item) => item.head === insurerHead)
  const provinceNode = headNode?.provinces.find((item) => item.name === insurerProvince)
  const cityNode = provinceNode?.cities.find((item) => item.name === insurerCity)

  function handleHeadChange(nextHead: string) {
    const node = insurerCascade.find((item) => item.head === nextHead)
    const province = node?.provinces[0]
    const city = province?.cities[0]
    setInsurerHead(nextHead)
    setInsurerProvince(province?.name ?? '')
    setInsurerCity(city?.name ?? '')
    setInsurerDistrict(city?.districts[0] ?? '')
  }

  function handleProvinceChange(nextProvince: string) {
    const province = headNode?.provinces.find((item) => item.name === nextProvince)
    const city = province?.cities[0]
    setInsurerProvince(nextProvince)
    setInsurerCity(city?.name ?? '')
    setInsurerDistrict(city?.districts[0] ?? '')
  }

  function handleCityChange(nextCity: string) {
    const city = provinceNode?.cities.find((item) => item.name === nextCity)
    setInsurerCity(nextCity)
    setInsurerDistrict(city?.districts[0] ?? '')
  }

  return (
    <div className="panel-grid lg:grid-cols-12">
      <div className="col-span-12 grid max-w-4xl gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <select
          value={insurerHead}
          onChange={(event) => handleHeadChange(event.target.value)}
          aria-label="保险总司"
          className="w-full rounded-[1rem] border border-[var(--line)] bg-white/80 px-4 py-3 text-sm text-[var(--foreground)] outline-none transition focus:border-[var(--navy-soft)] focus:ring-4 focus:ring-[rgba(78,140,163,0.12)]"
        >
          {insurerCascade.map((item) => (
            <option key={item.head} value={item.head}>
              {item.head}
            </option>
          ))}
        </select>
        <select
          value={insurerProvince}
          onChange={(event) => handleProvinceChange(event.target.value)}
          aria-label="保险分司"
          className="w-full rounded-[1rem] border border-[var(--line)] bg-white/80 px-4 py-3 text-sm text-[var(--foreground)] outline-none transition focus:border-[var(--navy-soft)] focus:ring-4 focus:ring-[rgba(78,140,163,0.12)]"
        >
          {headNode?.provinces.map((item) => (
            <option key={item.name} value={item.name}>
              {item.name}
            </option>
          ))}
        </select>
        <select
          value={insurerCity}
          onChange={(event) => handleCityChange(event.target.value)}
          aria-label="保险市司"
          className="w-full rounded-[1rem] border border-[var(--line)] bg-white/80 px-4 py-3 text-sm text-[var(--foreground)] outline-none transition focus:border-[var(--navy-soft)] focus:ring-4 focus:ring-[rgba(78,140,163,0.12)]"
        >
          {provinceNode?.cities.map((item) => (
            <option key={item.name} value={item.name}>
              {item.name}
            </option>
          ))}
        </select>
        <select
          value={insurerDistrict}
          onChange={(event) => setInsurerDistrict(event.target.value)}
          aria-label="保险支司"
          className="w-full rounded-[1rem] border border-[var(--line)] bg-white/80 px-4 py-3 text-sm text-[var(--foreground)] outline-none transition focus:border-[var(--navy-soft)] focus:ring-4 focus:ring-[rgba(78,140,163,0.12)]"
        >
          {cityNode?.districts.map((district) => (
            <option key={district} value={district}>
              {district}
            </option>
          ))}
        </select>
      </div>

      {dashboardMetrics.map((metric) => (
        <Panel key={metric.label} className="col-span-12 p-5 sm:col-span-6 xl:col-span-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm text-[var(--muted)]">{metric.label}</p>
              <p className="mt-3 text-3xl font-semibold tracking-tight text-[var(--navy)]">{metric.value}</p>
            </div>
            <Badge tone={metric.tone}>{metric.delta}</Badge>
          </div>
          {metric.detail ? <p className="mt-3 text-sm leading-6 text-[var(--muted)]">{metric.detail}</p> : null}
        </Panel>
      ))}

      <Panel className="col-span-12 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-lg font-semibold text-[var(--navy)]">险种分布</h3>
          <TabGroup
            tabs={mixTabs.map((t) => t.label)}
            active={mixTabs.find((t) => t.value === policyMixTab)?.label ?? '累计'}
            onChange={(label) => setPolicyMixTab(mixTabs.find((t) => t.label === label)?.value ?? 'total')}
            compact
          />
        </div>

        <div className="mt-5 grid gap-3 md:grid-cols-3">
          {policyMixData[policyMixTab].map((item) => (
            <div key={item.label} className="rounded-[1rem] border border-[var(--line)] bg-white/[0.72] p-4">
              <div className="flex items-center gap-3">
                <span className="data-dot" style={{ backgroundColor: item.color }} />
                <p className="font-medium text-[var(--foreground)]">{item.label}</p>
              </div>
              <div className="mt-4 flex items-center justify-between gap-3">
                <span className="text-2xl font-semibold tracking-tight text-[var(--navy)]">{item.count}</span>
                <span className="text-2xl font-semibold tracking-tight text-[var(--primary-deep)]">{item.share}%</span>
              </div>
            </div>
          ))}
        </div>
      </Panel>

      <PolicyStatsPanel />
      <ServiceStatsPanel />
      <RankingPanel title="检测数排行" rows={detectionProvinceRanking} valueSuffix="次" />

      <PolicyRegionPanel />
      <RankingPanel title="保单机构排行" rows={insurerPolicyRanking} valueSuffix="份" />
      <ExceptionStatsPanel />
    </div>
  )
}

function PolicyStatsPanel() {
  const [batteryType, setBatteryType] = useState('全部')
  const [range, setRange] = useState<RangeKey>('month')
  const ratio = batteryTabs.find((tab) => tab.label === batteryType)?.ratio ?? 1
  const data = policyTrendData[range].map((item) => ({
    label: item.label,
    policies: Math.round(item.policies * ratio),
    detections: Math.round(item.detections * ratio),
  }))

  return (
    <Panel className="col-span-12 p-5 xl:col-span-4">
      <ChartHeader title="保单统计" />
      <TabGroup tabs={batteryTabs.map((tab) => tab.label)} active={batteryType} onChange={setBatteryType} />
      <TabGroup tabs={rangeTabs.map((tab) => tab.label)} active={rangeLabel(range)} onChange={(label) => setRange(rangeValue(label))} compact />
      <GroupedBarChart
        data={data}
        series={[
          { key: 'policies', label: '生效保单数', color: 'bg-[var(--navy)]' },
          { key: 'detections', label: '检测数', color: 'bg-[var(--primary)]' },
        ]}
      />
    </Panel>
  )
}

function ServiceStatsPanel() {
  const [batteryType, setBatteryType] = useState('全部')
  const [range, setRange] = useState<RangeKey>('month')
  const ratio = batteryTabs.find((tab) => tab.label === batteryType)?.ratio ?? 1
  const data = serviceTrendData[range].map((item) => ({
    label: item.label,
    services: Math.round(item.services * ratio),
  }))

  return (
    <Panel className="col-span-12 p-5 xl:col-span-4">
      <ChartHeader title="服务统计" />
      <TabGroup tabs={batteryTabs.map((tab) => tab.label)} active={batteryType} onChange={setBatteryType} />
      <TabGroup tabs={rangeTabs.map((tab) => tab.label)} active={rangeLabel(range)} onChange={(label) => setRange(rangeValue(label))} compact />
      <GroupedBarChart data={data} series={[{ key: 'services', label: '服务数', color: 'bg-[var(--navy-soft)]' }]} />
    </Panel>
  )
}

function PolicyRegionPanel() {
  const gradient = buildConicGradient(policyRegionDistribution)

  return (
    <Panel className="col-span-12 p-5 xl:col-span-4">
      <ChartHeader title="保单地理位置分布" />
      <div className="mt-5 flex flex-col items-center gap-5 sm:flex-row">
        <div className="h-44 w-44 shrink-0 rounded-full shadow-[inset_0_0_0_18px_rgba(255,255,255,0.65)]" style={{ background: gradient }} />
        <div className="grid flex-1 grid-cols-2 gap-3">
          {policyRegionDistribution.map((item) => (
            <div key={item.region} className="flex items-center justify-between gap-2 rounded-[0.9rem] border border-[var(--line)] bg-white/[0.72] px-3 py-2">
              <span className="flex items-center gap-2 text-sm text-[var(--muted-strong)]">
                <span className="data-dot" style={{ backgroundColor: item.color }} />
                {item.region}
              </span>
              <span className="text-sm font-semibold text-[var(--navy)]">{item.value}%</span>
            </div>
          ))}
        </div>
      </div>
    </Panel>
  )
}

function ExceptionStatsPanel() {
  const [active, setActive] = useState<ExceptionKey>('all')
  const rows = exceptionProvinceRanking[active]

  return (
    <Panel className="col-span-12 p-5 xl:col-span-4">
      <ChartHeader title="异常统计" />
      <TabGroup tabs={exceptionTabs.map((tab) => tab.label)} active={exceptionLabel(active)} onChange={(label) => setActive(exceptionValue(label))} compact />
      <RankingList rows={rows} valueSuffix="条" />
    </Panel>
  )
}

function RankingPanel({
  title,
  rows,
  valueSuffix,
}: {
  title: string
  rows: Array<{ province?: string; name?: string; value: number }>
  valueSuffix: string
}) {
  return (
    <Panel className="col-span-12 p-5 xl:col-span-4">
      <ChartHeader title={title} />
      <RankingList rows={rows} valueSuffix={valueSuffix} />
    </Panel>
  )
}

function RankingList({
  rows,
  valueSuffix,
}: {
  rows: Array<{ province?: string; name?: string; value: number }>
  valueSuffix: string
}) {
  const max = Math.max(...rows.map((row) => row.value))

  return (
    <div className="mt-5 space-y-3">
      {rows.slice(0, 5).map((row, index) => (
        <div key={row.province ?? row.name} className="grid grid-cols-[2.5rem_1fr_auto] items-center gap-3 rounded-[1rem] border border-[var(--line)] bg-white/[0.72] px-3 py-3">
          <span className="text-sm font-semibold text-[var(--primary-deep)]">{String(index + 1).padStart(2, '0')}</span>
          <div>
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-medium text-[var(--foreground)]">{row.province ?? row.name}</p>
              <p className="text-sm font-semibold text-[var(--navy)]">{row.value.toLocaleString()}{valueSuffix}</p>
            </div>
            <div className="mt-2 h-2 rounded-full bg-[rgba(22,50,79,0.06)]">
              <div className="h-2 rounded-full bg-[var(--navy)]" style={{ width: `${(row.value / max) * 100}%` }} />
            </div>
          </div>
          <Badge tone={index < 2 ? 'warning' : 'neutral'}>{Math.round((row.value / max) * 100)}%</Badge>
        </div>
      ))}
    </div>
  )
}

function GroupedBarChart({
  data,
  series,
}: {
  data: Array<Record<string, number | string>>
  series: Array<{ key: string; label: string; color: string }>
}) {
  const max = useMemo(
    () => Math.max(...data.flatMap((item) => series.map((entry) => Number(item[entry.key])))),
    [data, series],
  )

  return (
    <div className="mt-5">
      <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--muted)]">
        {series.map((entry) => (
          <span key={entry.key} className="inline-flex items-center gap-2">
            <span className={cn('data-dot', entry.color)} />
            {entry.label}
          </span>
        ))}
      </div>

      <div className="mt-5 grid min-h-[190px] grid-cols-[repeat(var(--bar-count),minmax(0,1fr))] items-end gap-3" style={{ '--bar-count': data.length } as CSSProperties}>
        {data.map((item) => (
          <div key={String(item.label)} className="flex h-full flex-col justify-end gap-2">
            <div className="flex h-36 items-end justify-center gap-1.5 rounded-[0.9rem] bg-white/[0.55] px-2 py-2">
              {series.map((entry) => {
                const value = Number(item[entry.key])

                return (
                  <div key={entry.key} className="flex min-w-0 flex-1 flex-col items-center justify-end gap-1">
                    <span className="text-[10px] font-medium text-[var(--muted-strong)]">{value.toLocaleString()}</span>
                    <span className={cn('w-full rounded-t-md', entry.color)} style={{ height: `${Math.max(8, (value / max) * 110)}px` }} />
                  </div>
                )
              })}
            </div>
            <p className="text-center text-xs text-[var(--muted)]">{item.label}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

function ChartHeader({ title }: { title: string }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <h3 className="text-lg font-semibold text-[var(--navy)]">{title}</h3>
      <Badge tone="neutral">年度统计</Badge>
    </div>
  )
}

function TabGroup({
  tabs,
  active,
  onChange,
  compact = false,
}: {
  tabs: string[]
  active: string
  onChange: (tab: string) => void
  compact?: boolean
}) {
  return (
    <div className={cn('mt-4 flex flex-wrap gap-2', compact && 'mt-3')}>
      {tabs.map((tab) => (
        <button
          key={tab}
          type="button"
          className={cn(
            'rounded-full border px-3 py-1.5 text-xs font-medium transition',
            active === tab
              ? 'border-[var(--navy)] bg-[var(--navy)] text-white'
              : 'border-[var(--line)] bg-white/70 text-[var(--muted-strong)] hover:border-[var(--navy)]',
          )}
          onClick={() => onChange(tab)}
        >
          {tab}
        </button>
      ))}
    </div>
  )
}

function buildConicGradient(items: Array<{ value: number; color: string }>) {
  let start = 0

  return `conic-gradient(${items
    .map((item) => {
      const segment = `${item.color} ${start}% ${start + item.value}%`
      start += item.value
      return segment
    })
    .join(', ')})`
}

function rangeLabel(value: RangeKey) {
  return rangeTabs.find((tab) => tab.value === value)?.label ?? '本月'
}

function rangeValue(label: string): RangeKey {
  return rangeTabs.find((tab) => tab.label === label)?.value ?? 'month'
}

function exceptionLabel(value: ExceptionKey) {
  return exceptionTabs.find((tab) => tab.value === value)?.label ?? '全部'
}

function exceptionValue(label: string): ExceptionKey {
  return exceptionTabs.find((tab) => tab.label === label)?.value ?? 'all'
}
