import { create } from 'zustand'
import { createMessagesSlice, MessagesSlice } from './slices/messageSlice'
import { createToolCallsSlice, ToolCallsSlice } from './slices/toolCallsSlice'
import { createContextSlice, ContextSlice } from './slices/contextSlice'
import { createTimelineSlice, TimelineSlice } from './slices/timelineSlice'
import { createConnectionSlice, ConnectionSlice } from './slices/connectionSlice'

export type StoreState = MessagesSlice &
  ToolCallsSlice &
  ContextSlice &
  TimelineSlice &
  ConnectionSlice

export const useStore = create<StoreState>((set, get, api) => ({
  ...createMessagesSlice(set, get, api),
  ...createToolCallsSlice(set, get, api),
  ...createContextSlice(set, get, api),
  ...createTimelineSlice(set, get, api),
  ...createConnectionSlice(set, get, api),
}))