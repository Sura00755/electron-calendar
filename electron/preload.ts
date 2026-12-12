import { contextBridge, ipcRenderer } from 'electron'
import type { CalendarEvent, CreateEventInput, UpdateEventInput } from '../src/types'

// 暴露安全的 API 给渲染进程
contextBridge.exposeInMainWorld('electronAPI', {
  getEvents: (startTime: number, endTime: number): Promise<CalendarEvent[]> =>
    ipcRenderer.invoke('event:getByRange', startTime, endTime),

  getAllEvents: (): Promise<CalendarEvent[]> =>
    ipcRenderer.invoke('event:getAll'),

  createEvent: (event: CreateEventInput): Promise<CalendarEvent> =>
    ipcRenderer.invoke('event:create', event),

  updateEvent: (id: string, data: UpdateEventInput): Promise<CalendarEvent> =>
    ipcRenderer.invoke('event:update', id, data),

  deleteEvent: (id: string): Promise<boolean> =>
    ipcRenderer.invoke('event:delete', id),

  searchEvents: (keyword: string): Promise<CalendarEvent[]> =>
    ipcRenderer.invoke('event:search', keyword),
})
