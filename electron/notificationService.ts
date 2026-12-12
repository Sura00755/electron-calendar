import { Notification } from 'electron'
import { getDatabase } from './database'
import type { CalendarEvent } from '../src/types'

// 提醒时间偏移量（毫秒）
const REMINDER_OFFSETS: Record<string, number> = {
  '15min': 15 * 60 * 1000,
  '1hour': 60 * 60 * 1000,
  '1day': 24 * 60 * 60 * 1000,
}

export class NotificationService {
  private timer: ReturnType<typeof setInterval> | null = null
  private notifiedIds = new Set<string>() // 已经提醒过的事件（避免重复）

  start() {
    // 每分钟检查一次
    this.timer = setInterval(() => this.checkReminders(), 60 * 1000)
    // 启动时立即检查一次
    this.checkReminders()
  }

  stop() {
    if (this.timer) {
      clearInterval(this.timer)
      this.timer = null
    }
  }

  private checkReminders() {
    if (!Notification.isSupported()) return

    const now = Date.now()
    const db = getDatabase()

    // 查询接下来 25 小时内会开始的有提醒设置的事件
    const upcoming = db.getUpcomingReminders(now, now + 25 * 60 * 60 * 1000)

    for (const event of upcoming) {
      if (event.reminder === 'none') continue

      const offset = REMINDER_OFFSETS[event.reminder]
      if (!offset) continue

      const notifyAt = event.startTime - offset
      const key = `${event.id}-${event.reminder}`

      // 如果当前时间在应该通知的1分钟窗口内，且没有发过通知
      if (Math.abs(now - notifyAt) < 60 * 1000 && !this.notifiedIds.has(key)) {
        this.sendNotification(event)
        this.notifiedIds.add(key)
      }
    }

    // 清理超过 2 天的已通知记录，防止内存无限增长
    if (this.notifiedIds.size > 1000) {
      this.notifiedIds.clear()
    }
  }

  private sendNotification(event: CalendarEvent) {
    const reminderText: Record<string, string> = {
      '15min': '15 分钟后',
      '1hour': '1 小时后',
      '1day': '明天',
    }

    const notification = new Notification({
      title: `📅 ${event.title}`,
      body: `事件将在 ${reminderText[event.reminder] || ''} 开始`,
      urgency: 'normal',
    })
    notification.show()
  }
}
