import type { EventColor } from '../types'

// 颜色配置：Tailwind 背景色 + 文字色 + 边框色
export const EVENT_COLORS: Record<EventColor, {
  bg: string
  text: string
  border: string
  dot: string
}> = {
  blue:   { bg: 'bg-blue-500',   text: 'text-white', border: 'border-blue-600',   dot: '#3b82f6' },
  green:  { bg: 'bg-green-500',  text: 'text-white', border: 'border-green-600',  dot: '#22c55e' },
  red:    { bg: 'bg-red-500',    text: 'text-white', border: 'border-red-600',    dot: '#ef4444' },
  orange: { bg: 'bg-orange-500', text: 'text-white', border: 'border-orange-600', dot: '#f97316' },
  purple: { bg: 'bg-purple-500', text: 'text-white', border: 'border-purple-600', dot: '#a855f7' },
  teal:   { bg: 'bg-teal-500',   text: 'text-white', border: 'border-teal-600',   dot: '#14b8a6' },
}

export const COLOR_OPTIONS: { value: EventColor; label: string }[] = [
  { value: 'blue',   label: '蓝色' },
  { value: 'green',  label: '绿色' },
  { value: 'red',    label: '红色' },
  { value: 'orange', label: '橙色' },
  { value: 'purple', label: '紫色' },
  { value: 'teal',   label: '青色' },
]

export function getEventColorClasses(color: EventColor) {
  return EVENT_COLORS[color] || EVENT_COLORS.blue
}
