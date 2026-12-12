import dayjs from 'dayjs'
import weekOfYear from 'dayjs/plugin/weekOfYear'
import isoWeek from 'dayjs/plugin/isoWeek'
import isBetween from 'dayjs/plugin/isBetween'

dayjs.extend(weekOfYear)
dayjs.extend(isoWeek)
dayjs.extend(isBetween)

/**
 * 获取某月所有日期格子（包括前后补位的日期，共6行x7列=42格）
 */
export function getMonthGrid(date: dayjs.Dayjs): dayjs.Dayjs[] {
  const startOfMonth = date.startOf('month')
  const endOfMonth = date.endOf('month')

  // 周一为第一天，0=周日 -> 调整为 ISO 周（周一=1）
  const startDay = startOfMonth.isoWeekday() // 1=Mon, 7=Sun
  const gridStart = startOfMonth.subtract(startDay - 1, 'day')

  const days: dayjs.Dayjs[] = []
  for (let i = 0; i < 42; i++) {
    days.push(gridStart.add(i, 'day'))
  }
  return days
}

/**
 * 获取某周7天（周一到周日）
 */
export function getWeekDays(date: dayjs.Dayjs): dayjs.Dayjs[] {
  const start = date.startOf('isoWeek')
  return Array.from({ length: 7 }, (_, i) => start.add(i, 'day'))
}

/**
 * 格式化为 "2026年6月" 或 "2026年6月8日"
 */
export function formatHeader(date: dayjs.Dayjs, viewType: string): string {
  if (viewType === 'day') return date.format('YYYY年M月D日 dddd')
  if (viewType === 'week') {
    const start = date.startOf('isoWeek')
    const end = date.endOf('isoWeek')
    return `${start.format('YYYY年M月D日')} – ${end.format('M月D日')}`
  }
  return date.format('YYYY年M月')
}

/**
 * 判断两个时间戳是否在同一天
 */
export function isSameDay(ts1: number, ts2: number): boolean {
  return dayjs(ts1).isSame(dayjs(ts2), 'day')
}

/**
 * 格式化时间显示 "14:30"
 */
export function formatTime(ts: number): string {
  return dayjs(ts).format('HH:mm')
}

/**
 * 获取一天的开始和结束时间戳
 */
export function getDayRange(date: dayjs.Dayjs): { start: number; end: number } {
  return {
    start: date.startOf('day').valueOf(),
    end: date.endOf('day').valueOf(),
  }
}

/**
 * 获取一个月的开始和结束时间戳（带前后补位）
 */
export function getMonthRange(date: dayjs.Dayjs): { start: number; end: number } {
  const grid = getMonthGrid(date)
  return {
    start: grid[0].startOf('day').valueOf(),
    end: grid[grid.length - 1].endOf('day').valueOf(),
  }
}
