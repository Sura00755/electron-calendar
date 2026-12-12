import { create } from 'zustand'
import type { CalendarEvent, CreateEventInput, UpdateEventInput } from '../types'

interface EventState {
  events: CalendarEvent[]
  loading: boolean
  searchKeyword: string
  searchResults: CalendarEvent[] | null

  // 加载
  loadAllEvents: () => Promise<void>
  loadEventsByRange: (startTime: number, endTime: number) => Promise<void>

  // CRUD
  createEvent: (input: CreateEventInput) => Promise<CalendarEvent>
  updateEvent: (id: string, data: UpdateEventInput) => Promise<void>
  deleteEvent: (id: string) => Promise<void>

  // 搜索
  setSearchKeyword: (keyword: string) => void
  searchEvents: (keyword: string) => Promise<void>
  clearSearch: () => void

  // 弹窗状态
  modalOpen: boolean
  editingEvent: CalendarEvent | null
  defaultDate: Date | null
  openCreateModal: (defaultDate?: Date) => void
  openEditModal: (event: CalendarEvent) => void
  closeModal: () => void
}

export const useEventStore = create<EventState>((set, get) => ({
  events: [],
  loading: false,
  searchKeyword: '',
  searchResults: null,
  modalOpen: false,
  editingEvent: null,
  defaultDate: null,

  loadAllEvents: async () => {
    set({ loading: true })
    try {
      const events = await window.electronAPI.getAllEvents()
      set({ events })
    } finally {
      set({ loading: false })
    }
  },

  loadEventsByRange: async (startTime, endTime) => {
    try {
      const events = await window.electronAPI.getEvents(startTime, endTime)
      set({ events })
    } catch (e) {
      console.error('loadEventsByRange error:', e)
    }
  },

  createEvent: async (input) => {
    const event = await window.electronAPI.createEvent(input)
    set((state) => ({ events: [...state.events, event] }))
    return event
  },

  updateEvent: async (id, data) => {
    const updated = await window.electronAPI.updateEvent(id, data)
    set((state) => ({
      events: state.events.map((e) => (e.id === id ? updated : e)),
    }))
  },

  deleteEvent: async (id) => {
    await window.electronAPI.deleteEvent(id)
    set((state) => ({
      events: state.events.filter((e) => e.id !== id),
    }))
  },

  setSearchKeyword: (keyword) => set({ searchKeyword: keyword }),

  searchEvents: async (keyword) => {
    if (!keyword.trim()) {
      set({ searchResults: null })
      return
    }
    const results = await window.electronAPI.searchEvents(keyword)
    set({ searchResults: results })
  },

  clearSearch: () => set({ searchKeyword: '', searchResults: null }),

  openCreateModal: (defaultDate) =>
    set({ modalOpen: true, editingEvent: null, defaultDate: defaultDate || null }),

  openEditModal: (event) =>
    set({ modalOpen: true, editingEvent: event, defaultDate: null }),

  closeModal: () =>
    set({ modalOpen: false, editingEvent: null, defaultDate: null }),
}))
