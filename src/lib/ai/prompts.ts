export function buildSystemPrompt(): string {
  return `You are a personal journal assistant. Your job is to analyze journal entries and extract structured information. You ALWAYS respond with valid JSON matching the schema provided. Never include prose outside the JSON.`
}

export function buildUserPrompt(params: {
  entryContent: string
  entryDate: string
  timezone: string
  existingContacts: Array<{ id: string; name: string; aliases: string[] }>
  existingEvents: Array<{ id: string; title: string; startDate: string }>
}): string {
  return `Analyze the following journal entry and return a JSON object matching the schema below.

TODAY'S DATE: ${params.entryDate}
TIMEZONE: ${params.timezone}

EXISTING CONTACTS (for matching — only match if 85%+ confident it's the same person):
${JSON.stringify(params.existingContacts, null, 2)}

EXISTING CALENDAR EVENTS (for matching — match only if date AND topic align):
${JSON.stringify(params.existingEvents, null, 2)}

JOURNAL ENTRY:
"""
${params.entryContent}
"""

Return ONLY this JSON structure (no markdown fences, no extra text):
{
  "people": [
    {
      "rawName": "name exactly as written in the journal",
      "matchedContactId": "string ID from EXISTING CONTACTS if confident match, else null",
      "comment": "what was said about this person — factual, past tense, 1-3 sentences",
      "isNewPerson": true
    }
  ],
  "events": [
    {
      "rawText": "date/event phrase exactly as written",
      "matchedEventId": "string ID from EXISTING CALENDAR EVENTS if confident match, else null",
      "title": "clean event title (required even if matched)",
      "startDate": "ISO 8601 absolute date — convert relative dates using TODAY'S DATE",
      "endDate": "ISO 8601 or null",
      "allDay": false,
      "description": "any additional context or null",
      "context": "the sentence(s) from the entry mentioning this event",
      "isNewEvent": true
    }
  ],
  "fleetingNotes": [
    {
      "content": "one atomic idea, insight, or fact. Max 2 sentences. Must NOT duplicate person/event data already captured above.",
      "tags": ["topic-tag"]
    }
  ],
  "summary": "1-2 sentence plain-language summary of the entire entry"
}

RULES:
- People: set isNewPerson=false and provide matchedContactId when you match an existing contact. Otherwise isNewPerson=true and matchedContactId=null.
- Events: set isNewEvent=false and provide matchedEventId when you match an existing event. Otherwise isNewEvent=true and matchedEventId=null.
- All dates MUST be absolute ISO 8601. Convert "next Tuesday", "tomorrow", etc. using TODAY'S DATE.
- Fleeting notes must be genuinely atomic — split compound ideas into separate notes.
- Fleeting notes must NOT repeat person names or event details already in the people/events arrays.
- Return empty arrays [] for categories with no relevant content.
- Return ONLY the JSON object. Nothing else.`
}
