import React, { useMemo } from 'react'
import dayjs from 'dayjs'
import { useCalendar } from '../../hooks/useCalendar'
import { useEventStore } from '../../store/eventStore'
import EventChip from './EventChip'

const WeekView: React.FC = () => {
  const { weekDays, isToday } = useCalendar()
  const { events, openCreateModal } = useEventStore()
  const hours = Array.from({ length: 24 }, (_, i) => i)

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

  const handleCellClick = (day: dayjs.Dayjs, hour: number) => {
    const date = day.hour(hour).minute(0).second(0)
    openCreateModal(date.toDate())
  }

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* 表头 */}
      <div className="flex border-b border-gray-200 dark:border-gray-700 shrink-0">
        <div className="w-14 shrink-0" /> {/* 时间列占位 */}
        {weekDays.map((day, idx) => (
          <div
            key={idx}
            className="flex-1 py-2 text-center border-l border-gray-100 dark:border-gray-700"
          >
            <div className="text-xs text-gray-500 dark:text-gray-400">
              {day.format('ddd')}
            </div>
            <div className={`
              text-lg font-semibold mx-auto w-8 h-8 flex items-center justify-center rounded-full
              ${isToday(day) ? 'bg-blue-500 text-white' : 'text-gray-900 dark:text-gray-100'}
            `}>
              {day.date()}
            </div>
          </div>
        ))}
      </div>

      {/* 时间轴 */}
      <div className="flex-1 overflow-y-auto">
        <div className="flex">
          {/* 小时标签列 */}
          <div className="w-14 shrink-0">
            {hours.map((hour) => (
              <div key={hour} className="h-14 flex items-start justify-end pr-2 pt-1">
                <span className="text-xs text-gray-400 dark:text-gray-500">
                  {hour === 0 ? '' : `${hour}:00`}
                </span>
              </div>
            ))}
          </div>

          {/* 每天列 */}
          {weekDays.map((day, dayIdx) => (
            <div
              key={dayIdx}
              className="flex-1 border-l border-gray-100 dark:border-gray-700 relative"
            >
              {hours.map((hour) => (
                <div
                  key={hour}
                  onClick={() => handleCellClick(day, hour)}
                  className="h-14 border-b border-gray-100 dark:border-gray-700 hover:bg-blue-50/30 dark:hover:bg-blue-900/10 cursor-pointer transition-colors"
                />
              ))}

              {/* 覆盖事件 */}
              {(eventsByDay.get(day.format('YYYY-MM-DD')) || []).map((event) => {
                const startH = dayjs(event.startTime).hour() + dayjs(event.startTime).minute() / 60
                const endH = dayjs(event.endTime).hour() + dayjs(event.endTime).minute() / 60
                const height = Math.max((endH - startH) * 56, 20) // 14*4=56px per hour
                const top = startH * 56

                return (
                  <div
                    key={event.id}
                    className="absolute left-0.5 right-0.5 z-10"
                    style={{ top: `${top}px`, height: `${height}px` }}
                  >
                    <EventChip event={event} />
                  </div>
                )
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default WeekView
