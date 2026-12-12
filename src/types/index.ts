// ============================================================
// 全局类型定义
// ============================================================

export type EventColor = 'blue' | 'green' | 'red' | 'orange' | 'purple' | 'teal'

export type ReminderType = 'none' | '15min' | '1hour' | '1day'

export type ViewType = 'month' | 'week' | 'day'

export interface CalendarEvent {
  id: string
  title: string
  startTime: number    // Unix timestamp in milliseconds
  endTime: number      // Unix timestamp in milliseconds
  description?: string
  color: EventColor
  reminder: ReminderType
  createdAt: number
  updatedAt: number
}

export type CreateEventInput = Omit<CalendarEvent, 'id' | 'createdAt' | 'updatedAt'>
export type UpdateEventInput = Partial<Omit<CalendarEvent, 'id' | 'createdAt' | 'updatedAt'>>

export interface ElectronAPI {
  getEvents: (startTime: number, endTime: number) => Promise<CalendarEvent[]>
  getAllEvents: () => Promise<CalendarEvent[]>
  createEvent: (event: CreateEventInput) => Promise<CalendarEvent>
  updateEvent: (id: string, data: UpdateEventInput) => Promise<CalendarEvent>
  deleteEvent: (id: string) => Promise<boolean>
  searchEvents: (keyword: string) => Promise<CalendarEvent[]>
}

// 扩展 window 类型
declare global {
  interface Window {
    electronAPI: ElectronAPI
  }
}
