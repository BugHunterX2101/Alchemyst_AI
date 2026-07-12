import { StateCreator } from 'zustand'
import { TimelineEvent } from '@/types'

export interface TimelineSlice {
  timelineEvents: TimelineEvent[]
  addTimelineEvent: (event: Omit<TimelineEvent, 'timestamp'>) => void
}

export const createTimelineSlice: StateCreator<TimelineSlice, [], [], TimelineSlice> = (set, _get, _api) => ({
  timelineEvents: [],
  addTimelineEvent: (event) => {
    set((state) => ({
      timelineEvents: [
        ...state.timelineEvents,
        { ...event, timestamp: Date.now() },
      ],
    }))
  },
})