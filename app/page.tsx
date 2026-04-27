import { redirect } from 'next/navigation'

// 入口页 —— 先进入登录页，后续可替换为真实鉴权逻辑。
export default function HomePage() {
  redirect('/login')
}
