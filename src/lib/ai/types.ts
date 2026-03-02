export interface AIPerson {
  rawName: string
  matchedContactId: string | null
  comment: string
  isNewPerson: boolean
}

export interface AIEvent {
  rawText: string
  matchedEventId: string | null
  title: string
  startDate: string // ISO 8601
  endDate: string | null
  allDay: boolean
  description: string | null
  context: string
  isNewEvent: boolean
}

export interface AIFleetingNote {
  content: string
  tags: string[]
}

export interface AIExtractionResult {
  people: AIPerson[]
  events: AIEvent[]
  fleetingNotes: AIFleetingNote[]
  summary: string
}
