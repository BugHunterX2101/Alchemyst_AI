import { create } from 'zustand'
import { createMessagesSlice, MessagesSlice } from './slices/messagesSlice'
import { createToolCallsSlice, ToolCallsSlice } from './slices/toolCallsSlice'
import { createContextSlice, ContextSlice } from './slices/contextSlice'
import { createTimelineSlice, TimelineSlice } from './slices/timelineSlice'
import { createConnectionSlice, ConnectionSlice } from './slices/connectionSlice'

export type StoreState = MessagesSlice &
  ToolCallsSlice &
  ContextSlice &
  TimelineSlice &
  ConnectionSlice

export const useStore = create<StoreState>((set, get) => ({
  ...createMessagesSlice(set, get),
  ...createToolCallsSlice(set, get),
  ...createContextSlice(set, get),
  ...createTimelineSlice(set, get),
  ...createConnectionSlice(set, get),
}))