import React from 'react'
import type { CalendarEvent } from '../../types'
import { getEventColorClasses } from '../../utils/colorUtils'
import { formatTime } from '../../utils/dateUtils'
import { useEventStore } from '../../store/eventStore'

interface EventChipProps {
  event: CalendarEvent
  compact?: boolean  // 月视图紧凑模式
}

const EventChip: React.FC<EventChipProps> = ({ event, compact = false }) => {
  const { openEditModal } = useEventStore()
  const colors = getEventColorClasses(event.color)

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    openEditModal(event)
  }

  if (compact) {
    return (
      <div
        onClick={handleClick}
        className={`
          ${colors.bg} ${colors.text} 
          text-xs px-1.5 py-0.5 rounded cursor-pointer 
          truncate w-full hover:opacity-80 transition-opacity
        `}
        title={event.title}
      >
        {event.title}
      </div>
    )
  }

  return (
    <div
      onClick={handleClick}
      className={`
        ${colors.bg} ${colors.text}
        text-xs px-2 py-1 rounded-md cursor-pointer
        hover:opacity-80 transition-opacity shadow-sm
        flex items-center gap-1 mb-0.5
      `}
      title={`${event.title} · ${formatTime(event.startTime)} - ${formatTime(event.endTime)}`}
    >
      <span className="font-medium truncate flex-1">{event.title}</span>
      <span className="opacity-80 shrink-0">{formatTime(event.startTime)}</span>
    </div>
  )
}

export default EventChip
