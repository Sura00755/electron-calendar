import { useCallback } from 'react'
import { useEventStore } from '../store/eventStore'
import type { CreateEventInput, UpdateEventInput } from '../types'

export function useEvents() {
  const store = useEventStore()

  const createEvent = useCallback(async (input: CreateEventInput) => {
    return await store.createEvent(input)
  }, [store])

  const updateEvent = useCallback(async (id: string, data: UpdateEventInput) => {
    await store.updateEvent(id, data)
  }, [store])

  const deleteEvent = useCallback(async (id: string) => {
    await store.deleteEvent(id)
  }, [store])

  return {
    events: store.events,
    loading: store.loading,
    createEvent,
    updateEvent,
    deleteEvent,
    loadAllEvents: store.loadAllEvents,
  }
}
