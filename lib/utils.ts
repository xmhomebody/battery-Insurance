// 通用类名合并工具 —— 保持与 shadcn 风格一致。
export function cn(...inputs: Array<string | false | null | undefined>) {
  return inputs.filter(Boolean).join(' ')
}
