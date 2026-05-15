export interface NavigationChildItem {
  href: string
  label: string
}

// 页面导航项类型。
export interface NavigationItem {
  href: string
  label: string
  shortCode: string
  hint: string
  children?: NavigationChildItem[]
}

// 首页指标卡类型。
export interface MetricCard {
  label: string
  value: string
  detail?: string
  delta: string
  tone: 'neutral' | 'positive' | 'warning' | 'danger'
}
