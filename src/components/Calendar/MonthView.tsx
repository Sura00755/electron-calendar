import React, { useMemo } from 'react'
import dayjs from 'dayjs'
import { useCalendar } from '../../hooks/useCalendar'
import { useEventStore } from '../../store/eventStore'
import EventChip from './EventChip'

const WEEK_HEADERS = ['一', '二', '三', '四', '五', '六', '日']

const MonthView: React.FC = () => {
  const { monthGrid, currentDate, isToday, isCurrentMonth } = useCalendar()
  const { events, openCreateModal } = useEventStore()

  // 按天分组事件
  const eventsByDay = useMemo(() => {
    const map = new Map<string, typeof events>()
    for (const event of events) {
      const key = dayjs(event.startTime).format('YYYY-MM-DD')
      if (!map.has(key)) map.set(key, [])
      map.get(key)!.push(event)
    }
    return map
  }, [events])

  const handleDayClick = (date: dayjs.Dayjs) => {
    openCreateModal(date.toDate())
  }

  return (
    <div className="flex flex-col h-full">
      {/* 周标题行 */}
      <div className="grid grid-cols-7 border-b border-gray-200 dark:border-gray-700">
        {WEEK_HEADERS.map((day) => (
          <div
            key={day}
            className="py-2 text-center text-sm font-medium text-gray-500 dark:text-gray-400"
          >
            {day}
          </div>
        ))}
      </div>

      {/* 日期格子 */}
      <div className="grid grid-cols-7 flex-1 auto-rows-fr">
        {monthGrid.map((date, idx) => {
          const key = date.format('YYYY-MM-DD')
          const dayEvents = eventsByDay.get(key) || []
          const today = isToday(date)
          const currentMonth = isCurrentMonth(date)
          const isWeekend = date.isoWeekday() >= 6

          return (
            <div
              key={idx}
              onClick={() => handleDayClick(date)}
              className={`
                border-b border-r border-gray-100 dark:border-gray-700
                p-1 min-h-[100px] cursor-pointer
                hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors
                ${!currentMonth ? 'bg-gray-50 dark:bg-gray-900/50' : ''}
                ${isWeekend && currentMonth ? 'bg-blue-50/30 dark:bg-blue-900/10' : ''}
              `}
            >
              {/* 日期数字 */}
              <div className="flex justify-end mb-1">
                <span
                  className={`
                    text-sm font-medium w-7 h-7 flex items-center justify-center rounded-full
                    ${today
                      ? 'bg-blue-500 text-white'
                      : currentMonth
                        ? 'text-gray-900 dark:text-gray-100'
                        : 'text-gray-400 dark:text-gray-600'
                    }
                  `}
                >
                  {date.date()}
                </span>
              </div>

              {/* 事件列表 */}
              <div className="space-y-0.5">
                {dayEvents.slice(0, 3).map((event) => (
                  <EventChip key={event.id} event={event} compact />
                ))}
                {dayEvents.length > 3 && (
                  <div className="text-xs text-gray-400 dark:text-gray-500 pl-1">
                    +{dayEvents.length - 3} 更多
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default MonthView
