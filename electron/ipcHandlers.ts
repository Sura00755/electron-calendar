import type { IpcMain } from 'electron'
import { getDatabase } from './database'

export function registerIpcHandlers(ipcMain: IpcMain) {
  const db = getDatabase()

  // 获取时间范围内的事件
  ipcMain.handle('event:getByRange', async (_event, startTime: number, endTime: number) => {
    try {
      return db.getEvents(startTime, endTime)
    } catch (error) {
      console.error('event:getByRange error:', error)
      throw error
    }
  })

  // 获取所有事件
  ipcMain.handle('event:getAll', async () => {
    try {
      return db.getAllEvents()
    } catch (error) {
      console.error('event:getAll error:', error)
      throw error
    }
  })

  // 创建事件
  ipcMain.handle('event:create', async (_event, input) => {
    try {
      return db.createEvent(input)
    } catch (error) {
      console.error('event:create error:', error)
      throw error
    }
  })

  // 更新事件
  ipcMain.handle('event:update', async (_event, id: string, data) => {
    try {
      const result = db.updateEvent(id, data)
      if (!result) throw new Error(`Event ${id} not found`)
      return result
    } catch (error) {
      console.error('event:update error:', error)
      throw error
    }
  })

  // 删除事件
  ipcMain.handle('event:delete', async (_event, id: string) => {
    try {
      return db.deleteEvent(id)
    } catch (error) {
      console.error('event:delete error:', error)
      throw error
    }
  })

  // 搜索事件
  ipcMain.handle('event:search', async (_event, keyword: string) => {
    try {
      return db.searchEvents(keyword)
    } catch (error) {
      console.error('event:search error:', error)
      throw error
    }
  })
}
