import React, { useMemo } from 'react'
import dayjs from 'dayjs'
import { useCalendarStore } from '../../store/calendarStore'
import { useEventStore } from '../../store/eventStore'
import { getMonthGrid } from '../../utils/dateUtils'

const WEEK_MINI = ['一', '二', '三', '四', '五', '六', '日']

const Sidebar: React.FC = () => {
  const { currentDate, setCurrentDate, viewType, setViewType } = useCalendarStore()
  const { events } = useEventStore()
  const today = dayjs()

  // 迷你月历的月份可以独立于主视图，默认与主视图同步
  const [miniDate, setMiniDate] = React.useState(currentDate)

  const miniGrid = useMemo(() => getMonthGrid(miniDate), [miniDate])

  // 有事件的日期集合
  const eventDays = useMemo(() => {
    const set = new Set<string>()
    for (const e of events) {
      set.add(dayjs(e.startTime).format('YYYY-MM-DD'))
    }
    return set
  }, [events])

  const handleDayClick = (date: dayjs.Dayjs) => {
    setCurrentDate(date)
    if (viewType !== 'day') setViewType('day')
  }

  // 本月统计
  const thisMonthEvents = useMemo(() => {
    return events.filter((e) => dayjs(e.startTime).isSame(today, 'month'))
  }, [events, today])

  return (
    <div className="w-56 border-r border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 flex flex-col p-3 shrink-0">
      {/* 迷你月历头部 */}
      <div className="flex items-center justify-between mb-2">
        <button
          onClick={() => setMiniDate((d) => d.subtract(1, 'month'))}
          className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 px-1"
        >
          ‹
        </button>
        <span className="text-xs font-medium text-gray-600 dark:text-gray-300">
          {miniDate.format('YYYY年M月')}
        </span>
        <button
          onClick={() => setMiniDate((d) => d.add(1, 'month'))}
          className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 px-1"
        >
          ›
        </button>
      </div>

      {/* 周标题 */}
      <div className="grid grid-cols-7 mb-1">
        {WEEK_MINI.map((d) => (
          <div key={d} className="text-center text-xs text-gray-400 dark:text-gray-500 py-0.5">
            {d}
          </div>
        ))}
      </div>

      {/* 日期格子 */}
      <div className="grid grid-cols-7 gap-y-0.5">
        {miniGrid.map((date, idx) => {
          const key = date.format('YYYY-MM-DD')
          const isToday = date.isSame(today, 'day')
          const isSelected = date.isSame(currentDate, 'day')
          const hasEvent = eventDays.has(key)
          const inMonth = date.isSame(miniDate, 'month')

          return (
            <button
              key={idx}
              onClick={() => handleDayClick(date)}
              className={`
                text-xs w-7 h-7 flex flex-col items-center justify-center rounded-full mx-auto
                transition-colors relative
                ${isToday ? 'bg-blue-500 text-white font-bold' : ''}
                ${isSelected && !isToday ? 'bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-300' : ''}
                ${!isToday && !isSelected && inMonth ? 'text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700' : ''}
                ${!inMonth ? 'text-gray-300 dark:text-gray-600' : ''}
              `}
            >
              {date.date()}
              {hasEvent && !isToday && (
                <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-blue-400" />
              )}
            </button>
          )
        })}
      </div>

      {/* 统计 */}
      <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
        <div className="text-xs text-gray-500 dark:text-gray-400 mb-2">本月统计</div>
        <div className="text-2xl font-bold text-gray-900 dark:text-gray-100">
          {thisMonthEvents.length}
        </div>
        <div className="text-xs text-gray-400 dark:text-gray-500">个事件</div>
      </div>
    </div>
  )
}

export default Sidebar
