import prisma from '@/lib/prisma'
import anthropic from '@/lib/anthropic'
import { buildSystemPrompt, buildUserPrompt } from './prompts'
import { parseJsonField } from '@/lib/utils/jsonFields'
import type { AIExtractionResult } from './types'

export async function processJournalEntry(entryId: string): Promise<void> {
  // Mark as processing
  await prisma.journalEntry.update({
    where: { id: entryId },
    data: { processingStatus: 'processing' },
  })

  try {
    // 1. Load the entry
    const entry = await prisma.journalEntry.findUniqueOrThrow({
      where: { id: entryId },
    })

    // 2. Load context snapshots
    const [allContacts, recentEvents] = await Promise.all([
      prisma.contact.findMany({
        select: { id: true, name: true, aliases: true },
        orderBy: { name: 'asc' },
      }),
      prisma.calendarEvent.findMany({
        where: {
          startDate: {
            gte: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000),
            lte: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000),
          },
        },
        select: { id: true, title: true, startDate: true },
        orderBy: { startDate: 'asc' },
      }),
    ])

    const existingContacts = allContacts.map((c) => ({
      id: c.id,
      name: c.name,
      aliases: parseJsonField<string[]>(c.aliases),
    }))

    const existingEvents = recentEvents.map((e) => ({
      id: e.id,
      title: e.title,
      startDate: e.startDate.toISOString(),
    }))

    // 3. Build prompt
    const entryDate = entry.createdAt.toISOString().split('T')[0]
    const timezone = 'UTC'

    const userPrompt = buildUserPrompt({
      entryContent: entry.content,
      entryDate,
      timezone,
      existingContacts,
      existingEvents,
    })

    // 4. Call Claude API with streaming (claude-opus-4-6 + adaptive thinking)
    let rawJson = ''

    const stream = anthropic.messages.stream({
      model: 'claude-opus-4-6',
      max_tokens: 4096,
      thinking: { type: 'adaptive' },
      system: buildSystemPrompt(),
      messages: [{ role: 'user', content: userPrompt }],
    })

    for await (const event of stream) {
      if (
        event.type === 'content_block_delta' &&
        event.delta.type === 'text_delta'
      ) {
        rawJson += event.delta.text
      }
    }

    // 5. Parse and validate JSON response
    // Strip any accidental markdown fences
    const cleaned = rawJson.trim().replace(/^```json?\s*/i, '').replace(/```\s*$/i, '')
    const result: AIExtractionResult = JSON.parse(cleaned)

    // 6. Write all results atomically
    await prisma.$transaction(async (tx) => {
      // Process people
      for (const person of result.people) {
        if (!person.isNewPerson && person.matchedContactId) {
          // Add comment to existing contact
          const contactExists = await tx.contact.findUnique({
            where: { id: person.matchedContactId },
          })
          if (contactExists) {
            await tx.contactComment.create({
              data: {
                contactId: person.matchedContactId,
                content: person.comment,
                sourceEntryId: entryId,
              },
            })
            // Upsert mention
            await tx.contactMention.upsert({
              where: { entryId_contactId: { entryId, contactId: person.matchedContactId } },
              create: {
                entryId,
                contactId: person.matchedContactId,
                rawName: person.rawName,
                context: person.comment,
              },
              update: {},
            })
          }
        } else {
          // Create temp contact + task
          const tempContact = await tx.contact.create({
            data: { name: person.rawName, isTemp: true },
          })
          await tx.contactComment.create({
            data: {
              contactId: tempContact.id,
              content: person.comment,
              sourceEntryId: entryId,
            },
          })
          await tx.task.create({
            data: {
              type: 'resolve_contact',
              status: 'pending',
              prompt: `Review new contact: ${person.rawName}`,
              tempContactId: tempContact.id,
              sourceEntryId: entryId,
            },
          })
          await tx.contactMention.create({
            data: {
              entryId,
              contactId: tempContact.id,
              rawName: person.rawName,
              context: person.comment,
            },
          })
        }
      }

      // Process events
      for (const event of result.events) {
        if (!event.isNewEvent && event.matchedEventId) {
          const eventExists = await tx.calendarEvent.findUnique({
            where: { id: event.matchedEventId },
          })
          if (eventExists) {
            await tx.eventMention.upsert({
              where: { entryId_eventId: { entryId, eventId: event.matchedEventId } },
              create: {
                entryId,
                eventId: event.matchedEventId,
                rawText: event.rawText,
                context: event.context,
              },
              update: {},
            })
          }
        } else {
          // Create temp calendar event + task
          const tempEvent = await tx.calendarEvent.create({
            data: {
              title: event.title,
              description: event.description,
              startDate: new Date(event.startDate),
              endDate: event.endDate ? new Date(event.endDate) : null,
              allDay: event.allDay,
              isTemp: true,
            },
          })
          await tx.task.create({
            data: {
              type: 'resolve_event',
              status: 'pending',
              prompt: `Review new calendar event: ${event.title}`,
              tempEventId: tempEvent.id,
              sourceEntryId: entryId,
            },
          })
          await tx.eventMention.create({
            data: {
              entryId,
              eventId: tempEvent.id,
              rawText: event.rawText,
              context: event.context,
            },
          })
        }
      }

      // Process fleeting notes
      for (const note of result.fleetingNotes) {
        await tx.fleetingNote.create({
          data: {
            content: note.content,
            tags: JSON.stringify(note.tags || []),
            sourceEntryId: entryId,
          },
        })
      }

      // Update entry as done
      await tx.journalEntry.update({
        where: { id: entryId },
        data: {
          processingStatus: 'done',
          processedAt: new Date(),
          summary: result.summary || null,
        },
      })
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    await prisma.journalEntry.update({
      where: { id: entryId },
      data: {
        processingStatus: 'error',
        processingError: message,
      },
    })
    throw error
  }
}
