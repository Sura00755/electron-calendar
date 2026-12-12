import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import { v4 as uuidv4 } from 'uuid'
import type { CalendarEvent, CreateEventInput, UpdateEventInput } from '../src/types'

const require = createRequire(import.meta.url)
const __dirname = path.dirname(fileURLToPath(import.meta.url))

// 动态加载 better-sqlite3（原生模块需要 require）
const Database = require('better-sqlite3')

// 数据库文件路径（用户数据目录）
const { app } = require('electron')
const DB_PATH = path.join(app.getPath('userData'), 'calendar.db')

class CalendarDatabase {
  private db: any

  constructor() {
    this.db = new Database(DB_PATH)
    this.initialize()
  }

  private initialize() {
    // 创建事件表
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS events (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        start_time INTEGER NOT NULL,
        end_time INTEGER NOT NULL,
        description TEXT DEFAULT '',
        color TEXT DEFAULT 'blue',
        reminder TEXT DEFAULT 'none',
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_events_time ON events(start_time, end_time);
    `)
  }

  // 查询时间范围内的事件
  getEvents(startTime: number, endTime: number): CalendarEvent[] {
    const stmt = this.db.prepare(`
      SELECT * FROM events 
      WHERE start_time < ? AND end_time > ?
      ORDER BY start_time ASC
    `)
    return stmt.all(endTime, startTime).map(this.mapRow)
  }

  // 获取所有事件
  getAllEvents(): CalendarEvent[] {
    const stmt = this.db.prepare('SELECT * FROM events ORDER BY start_time ASC')
    return stmt.all().map(this.mapRow)
  }

  // 创建事件
  createEvent(input: CreateEventInput): CalendarEvent {
    const now = Date.now()
    const event: CalendarEvent = {
      id: uuidv4(),
      ...input,
      createdAt: now,
      updatedAt: now,
    }
    const stmt = this.db.prepare(`
      INSERT INTO events (id, title, start_time, end_time, description, color, reminder, created_at, updated_at)
      VALUES (@id, @title, @startTime, @endTime, @description, @color, @reminder, @createdAt, @updatedAt)
    `)
    stmt.run({
      id: event.id,
      title: event.title,
      startTime: event.startTime,
      endTime: event.endTime,
      description: event.description || '',
      color: event.color,
      reminder: event.reminder,
      createdAt: event.createdAt,
      updatedAt: event.updatedAt,
    })
    return event
  }

  // 更新事件
  updateEvent(id: string, data: UpdateEventInput): CalendarEvent | null {
    const existing = this.db.prepare('SELECT * FROM events WHERE id = ?').get(id) as any
    if (!existing) return null

    const updated = {
      ...this.mapRow(existing),
      ...data,
      updatedAt: Date.now(),
    }
    this.db.prepare(`
      UPDATE events SET
        title = @title,
        start_time = @startTime,
        end_time = @endTime,
        description = @description,
        color = @color,
        reminder = @reminder,
        updated_at = @updatedAt
      WHERE id = @id
    `).run({
      id: updated.id,
      title: updated.title,
      startTime: updated.startTime,
      endTime: updated.endTime,
      description: updated.description || '',
      color: updated.color,
      reminder: updated.reminder,
      updatedAt: updated.updatedAt,
    })
    return updated
  }

  // 删除事件
  deleteEvent(id: string): boolean {
    const result = this.db.prepare('DELETE FROM events WHERE id = ?').run(id)
    return result.changes > 0
  }

  // 搜索事件（标题和描述模糊匹配）
  searchEvents(keyword: string): CalendarEvent[] {
    const stmt = this.db.prepare(`
      SELECT * FROM events 
      WHERE title LIKE ? OR description LIKE ?
      ORDER BY start_time ASC
    `)
    const pattern = `%${keyword}%`
    return stmt.all(pattern, pattern).map(this.mapRow)
  }

  // 获取即将到来的需要提醒的事件
  getUpcomingReminders(windowStart: number, windowEnd: number): CalendarEvent[] {
    const stmt = this.db.prepare(`
      SELECT * FROM events 
      WHERE start_time BETWEEN ? AND ?
        AND reminder != 'none'
      ORDER BY start_time ASC
    `)
    return stmt.all(windowStart, windowEnd).map(this.mapRow)
  }

  // 将数据库行映射为 CalendarEvent
  private mapRow(row: any): CalendarEvent {
    return {
      id: row.id,
      title: row.title,
      startTime: row.start_time,
      endTime: row.end_time,
      description: row.description,
      color: row.color,
      reminder: row.reminder,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    }
  }
}

// 单例
let dbInstance: CalendarDatabase | null = null

export function getDatabase(): CalendarDatabase {
  if (!dbInstance) {
    dbInstance = new CalendarDatabase()
  }
  return dbInstance
}
