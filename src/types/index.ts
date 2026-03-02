// ─── Domain Types ─────────────────────────────────────────────────────────────

export interface JournalEntry {
  id: string
  content: string
  inputMethod: 'text' | 'voice'
  summary: string | null
  processingStatus: 'pending' | 'processing' | 'done' | 'error'
  processingError: string | null
  processedAt: string | null
  createdAt: string
  updatedAt: string
}

export interface Contact {
  id: string
  name: string
  aliases: string[]
  email: string | null
  phone: string | null
  notes: string | null
  isTemp: boolean
  createdAt: string
  updatedAt: string
}

export interface ContactComment {
  id: string
  contactId: string
  content: string
  sourceEntryId: string
  createdAt: string
}

export interface CalendarEvent {
  id: string
  title: string
  description: string | null
  startDate: string
  endDate: string | null
  allDay: boolean
  location: string | null
  isTemp: boolean
  createdAt: string
  updatedAt: string
}

export interface Task {
  id: string
  type: 'resolve_contact' | 'resolve_event'
  status: 'pending' | 'saved' | 'updated' | 'deleted'
  prompt: string
  tempContactId: string | null
  tempEventId: string | null
  sourceEntryId: string
  resolvedAt: string | null
  createdAt: string
  updatedAt: string
  // Populated relations
  tempContact?: Contact
  tempEvent?: CalendarEvent
}

export interface FleetingNote {
  id: string
  content: string
  tags: string[]
  sourceEntryId: string
  createdAt: string
  updatedAt: string
}

// ─── API Response Types ────────────────────────────────────────────────────────

export interface ApiResponse<T> {
  data: T
  error?: never
}

export interface ApiError {
  data?: never
  error: string
}

export type ApiResult<T> = ApiResponse<T> | ApiError
