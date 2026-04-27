import { Badge } from '@/components/ui/badge'
import { Panel } from '@/components/ui/panel'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { reportExports, reportPresets } from '@/lib/mock-data'

const integrationCards = [
  '支持创建、修改、删除流程的 Excel 模板导入',
  '预留电池检测机构接口',
  '预留电池维保机构接口',
  '预留电池厂商及相关合作方接口',
]

// 报表页面 —— 承接导入导出与未来接口预留需求。
export function ReportsView() {
  return (
    <div className="panel-grid lg:grid-cols-12">
      <Panel className="col-span-12 p-5">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--primary-deep)]">报表预设</p>
        <div className="mt-4 grid gap-4 lg:grid-cols-3">
          {reportPresets.map((item) => (
            <div key={item.title} className="rounded-[1.4rem] border border-[var(--line)] bg-white/[0.76] p-5">
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-lg font-semibold text-[var(--navy)]">{item.title}</h3>
                <Badge tone="neutral">{item.format}</Badge>
              </div>
              <p className="mt-3 text-sm leading-6 text-[var(--muted)]">{item.description}</p>
            </div>
          ))}
        </div>
      </Panel>

      <Panel className="col-span-12 p-5 lg:col-span-5">
        <h3 className="text-lg font-semibold text-[var(--navy)]">接口准备情况</h3>
        <p className="mt-1 text-sm text-[var(--muted)]">为后续对接外部机构与业务系统预留的数据通路。</p>
        <div className="mt-5 space-y-3">
          {integrationCards.map((item) => (
            <div key={item} className="rounded-[1rem] border border-[var(--line)] bg-white/[0.76] px-4 py-4">
              <p className="text-sm leading-6 text-[var(--muted-strong)]">{item}</p>
            </div>
          ))}
        </div>
      </Panel>

      <Panel className="col-span-12 overflow-hidden p-1 lg:col-span-7">
        <div className="flex items-center justify-between gap-3 px-4 py-4 sm:px-5">
          <div>
            <h3 className="text-lg font-semibold text-[var(--navy)]">最近导出记录</h3>
            <p className="mt-1 text-sm text-[var(--muted)]">展示保险公司与中睿保的报表生成进度。</p>
          </div>
          <Badge tone="positive">2 个文件已就绪</Badge>
        </div>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>文件名</TableHead>
                <TableHead>申请人</TableHead>
                <TableHead>申请时间</TableHead>
                <TableHead>状态</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {reportExports.map((item) => (
                <TableRow key={item.name}>
                  <TableCell className="font-medium text-[var(--foreground)]">{item.name}</TableCell>
                  <TableCell>{item.requester}</TableCell>
                  <TableCell>{item.time}</TableCell>
                  <TableCell>
                    <Badge tone={item.status === '已就绪' ? 'positive' : 'warning'}>{item.status}</Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Panel>
    </div>
  )
}
