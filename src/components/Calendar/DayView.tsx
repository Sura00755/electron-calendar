import React, { useMemo } from 'react'
import dayjs from 'dayjs'
import { useCalendarStore } from '../../store/calendarStore'
import { useEventStore } from '../../store/eventStore'
import EventChip from './EventChip'

const DayView: React.FC = () => {
  const { currentDate } = useCalendarStore()
  const { events, openCreateModal } = useEventStore()
  const hours = Array.from({ length: 24 }, (_, i) => i)

  // 当天的事件
  const dayEvents = useMemo(() => {
    const key = currentDate.format('YYYY-MM-DD')
    return events.filter((e) => dayjs(e.startTime).format('YYYY-MM-DD') === key)
  }, [events, currentDate])

  const handleHourClick = (hour: number) => {
    const date = currentDate.hour(hour).minute(0).second(0)
    openCreateModal(date.toDate())
  }

  const now = dayjs()
  const isToday = currentDate.isSame(now, 'day')
  const currentHourOffset = isToday
    ? (now.hour() + now.minute() / 60) * 56
    : -1

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* 表头 */}
      <div className="flex items-center px-4 py-3 border-b border-gray-200 dark:border-gray-700 shrink-0">
        <div className={`
          text-2xl font-bold w-12 h-12 flex items-center justify-center rounded-full mr-3
          ${isToday ? 'bg-blue-500 text-white' : 'text-gray-900 dark:text-gray-100'}
        `}>
          {currentDate.date()}
        </div>
        <div>
          <div className="text-sm text-gray-500 dark:text-gray-400">
            {currentDate.format('YYYY年M月 dddd')}
          </div>
          <div className="text-xs text-gray-400 dark:text-gray-500">
            共 {dayEvents.length} 个事件
          </div>
        </div>
      </div>

      {/* 时间轴 */}
      <div className="flex-1 overflow-y-auto">
        <div className="flex relative">
          {/* 小时标签 */}
          <div className="w-14 shrink-0">
            {hours.map((hour) => (
              <div key={hour} className="h-14 flex items-start justify-end pr-2 pt-1">
                <span className="text-xs text-gray-400 dark:text-gray-500">
                  {hour === 0 ? '' : `${hour}:00`}
                </span>
              </div>
            ))}
          </div>

          {/* 主列 */}
          <div className="flex-1 border-l border-gray-200 dark:border-gray-700 relative">
            {hours.map((hour) => (
              <div
                key={hour}
                onClick={() => handleHourClick(hour)}
                className="h-14 border-b border-gray-100 dark:border-gray-700 hover:bg-blue-50/30 dark:hover:bg-blue-900/10 cursor-pointer transition-colors"
              />
            ))}

            {/* 当前时间线 */}
            {currentHourOffset >= 0 && (
              <div
                className="absolute left-0 right-0 z-20 pointer-events-none"
                style={{ top: `${currentHourOffset}px` }}
              >
                <div className="flex items-center">
                  <div className="w-2 h-2 rounded-full bg-red-500 -ml-1" />
                  <div className="flex-1 h-0.5 bg-red-500" />
                </div>
              </div>
            )}

            {/* 事件 */}
            {dayEvents.map((event) => {
              const startH = dayjs(event.startTime).hour() + dayjs(event.startTime).minute() / 60
              const endH = dayjs(event.endTime).hour() + dayjs(event.endTime).minute() / 60
              const height = Math.max((endH - startH) * 56, 24)
              const top = startH * 56

              return (
                <div
                  key={event.id}
                  className="absolute left-1 right-1 z-10"
                  style={{ top: `${top}px`, height: `${height}px` }}
                >
                  <EventChip event={event} />
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}

export default DayView
