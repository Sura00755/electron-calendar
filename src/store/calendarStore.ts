import { create } from 'zustand'
import type { ViewType } from '../types'
import dayjs from 'dayjs'

interface CalendarState {
  viewType: ViewType
  currentDate: dayjs.Dayjs   // 当前聚焦的日期（月视图=当月，周视图=当周，日视图=当天）
  selectedDate: dayjs.Dayjs | null

  setViewType: (view: ViewType) => void
  setCurrentDate: (date: dayjs.Dayjs) => void
  setSelectedDate: (date: dayjs.Dayjs | null) => void
  goToToday: () => void
  goPrev: () => void
  goNext: () => void
}

export const useCalendarStore = create<CalendarState>((set, get) => ({
  viewType: 'month',
  currentDate: dayjs(),
  selectedDate: null,

  setViewType: (view) => set({ viewType: view }),

  setCurrentDate: (date) => set({ currentDate: date }),

  setSelectedDate: (date) => set({ selectedDate: date }),

  goToToday: () => set({ currentDate: dayjs() }),

  goPrev: () => {
    const { viewType, currentDate } = get()
    const unitMap: Record<ViewType, dayjs.ManipulateType> = {
      month: 'month',
      week: 'week',
      day: 'day',
    }
    set({ currentDate: currentDate.subtract(1, unitMap[viewType]) })
  },

  goNext: () => {
    const { viewType, currentDate } = get()
    const unitMap: Record<ViewType, dayjs.ManipulateType> = {
      month: 'month',
      week: 'week',
      day: 'day',
    }
    set({ currentDate: currentDate.add(1, unitMap[viewType]) })
  },
}))
