import { useMemo } from 'react'
import { useCalendarStore } from '../store/calendarStore'
import { getMonthGrid, getWeekDays } from '../utils/dateUtils'
import dayjs from 'dayjs'

export function useCalendar() {
  const { viewType, currentDate } = useCalendarStore()

  const monthGrid = useMemo(() => {
    return getMonthGrid(currentDate)
  }, [currentDate])

  const weekDays = useMemo(() => {
    return getWeekDays(currentDate)
  }, [currentDate])

  const hours = useMemo(() => {
    return Array.from({ length: 24 }, (_, i) => i)
  }, [])

  const isToday = (date: dayjs.Dayjs) => date.isSame(dayjs(), 'day')
  const isCurrentMonth = (date: dayjs.Dayjs) => date.isSame(currentDate, 'month')

  return {
    viewType,
    currentDate,
    monthGrid,
    weekDays,
    hours,
    isToday,
    isCurrentMonth,
  }
}
