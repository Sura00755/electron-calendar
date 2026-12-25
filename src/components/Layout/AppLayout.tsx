import React from 'react'
import Header from '../Header/Header'
import Sidebar from './Sidebar'
import { useCalendarStore } from '../../store/calendarStore'
import MonthView from '../Calendar/MonthView'
import WeekView from '../Calendar/WeekView'
import DayView from '../Calendar/DayView'
import EventModal from '../EventModal/EventModal'
import { useEventStore } from '../../store/eventStore'
import { Empty } from 'antd'
import type { CalendarEvent } from '../../types'

const AppLayout: React.FC = () => {
  const { viewType } = useCalendarStore()
  const { searchResults } = useEventStore()

  const renderCalendarView = () => {
    if (viewType === 'month') return <MonthView />
    if (viewType === 'week') return <WeekView />
    return <DayView />
  }

  return (
    <div className="flex flex-col h-screen bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100">
      {/* 顶部导航 */}
      <Header />

      {/* 主体 */}
      <div className="flex flex-1 overflow-hidden">
        {/* 侧边栏 */}
        <Sidebar />

        {/* 日历主视图 */}
        <div className="flex-1 overflow-hidden">
          {searchResults !== null ? (
            <SearchResults results={searchResults} />
          ) : (
            renderCalendarView()
          )}
        </div>
      </div>

      {/* 事件弹窗 */}
      <EventModal />
    </div>
  )
}

// 搜索结果视图
const SearchResults: React.FC<{ results: CalendarEvent[] }> = ({ results }) => {
  const { openEditModal } = useEventStore()

  if (results.length === 0) {
    return (
      <div className="flex items-center justify-center h-full">
        <Empty description="没有找到匹配的事件" />
      </div>
    )
  }

  return (
    <div className="p-4 overflow-y-auto h-full">
      <div className="text-sm text-gray-500 dark:text-gray-400 mb-3">
        找到 {results.length} 个事件
      </div>
      <div className="space-y-2">
        {results.map((event) => (
          <div
            key={event.id}
            onClick={() => openEditModal(event)}
            className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors border border-gray-200 dark:border-gray-600"
          >
            <div className="flex items-center gap-2">
              <div
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: getColorHex(event.color) }}
              />
              <span className="font-medium text-gray-900 dark:text-gray-100">{event.title}</span>
            </div>
            {event.description && (
              <div className="text-xs text-gray-400 dark:text-gray-500 mt-1 pl-4 truncate">
                {event.description}
              </div>
            )}
            <div className="text-xs text-gray-400 dark:text-gray-500 mt-1 pl-4">
              {new Date(event.startTime).toLocaleString('zh-CN')} —{' '}
              {new Date(event.endTime).toLocaleString('zh-CN')}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function getColorHex(color: string): string {
  const map: Record<string, string> = {
    blue: '#3b82f6', green: '#22c55e', red: '#ef4444',
    orange: '#f97316', purple: '#a855f7', teal: '#14b8a6',
  }
  return map[color] || '#3b82f6'
}

export default AppLayout
