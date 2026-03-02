import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const { action, updatedFields } = body

    if (!action || !['save', 'update', 'delete'].includes(action)) {
      return NextResponse.json(
        { error: 'action must be one of: save, update, delete' },
        { status: 400 }
      )
    }

    const task = await prisma.task.findUnique({
      where: { id },
      include: { tempContact: true, tempEvent: true },
    })

    if (!task) {
      return NextResponse.json({ error: 'Task not found' }, { status: 404 })
    }

    if (action === 'save') {
      const result = await prisma.$transaction(async (tx) => {
        if (task.tempContactId) {
          await tx.contact.update({
            where: { id: task.tempContactId },
            data: { isTemp: false },
          })
        }
        if (task.tempEventId) {
          await tx.calendarEvent.update({
            where: { id: task.tempEventId },
            data: { isTemp: false },
          })
        }
        return tx.task.update({
          where: { id },
          data: { status: 'saved', resolvedAt: new Date() },
        })
      })
      return NextResponse.json(result)
    }

    if (action === 'update') {
      const result = await prisma.$transaction(async (tx) => {
        if (task.tempContactId && updatedFields) {
          const { aliases, ...rest } = updatedFields as Record<string, unknown>
          const contactData: Record<string, unknown> = { ...rest, isTemp: false }
          if (aliases !== undefined) {
            contactData.aliases = JSON.stringify(aliases)
          }
          await tx.contact.update({
            where: { id: task.tempContactId },
            data: contactData,
          })
        }
        if (task.tempEventId && updatedFields) {
          const eventFields = updatedFields as Record<string, unknown>
          const eventData: Record<string, unknown> = { ...eventFields, isTemp: false }
          if (eventData.startDate) eventData.startDate = new Date(eventData.startDate as string)
          if (eventData.endDate) eventData.endDate = new Date(eventData.endDate as string)
          await tx.calendarEvent.update({
            where: { id: task.tempEventId },
            data: eventData,
          })
        }
        return tx.task.update({
          where: { id },
          data: { status: 'updated', resolvedAt: new Date() },
        })
      })
      return NextResponse.json(result)
    }

    if (action === 'delete') {
      const result = await prisma.$transaction(async (tx) => {
        if (task.tempContactId) {
          // Delete cascade: comments and mentions
          await tx.contactComment.deleteMany({ where: { contactId: task.tempContactId } })
          await tx.contactMention.deleteMany({ where: { contactId: task.tempContactId } })
          await tx.contact.delete({ where: { id: task.tempContactId } })
        }
        if (task.tempEventId) {
          await tx.eventMention.deleteMany({ where: { eventId: task.tempEventId } })
          await tx.calendarEvent.delete({ where: { id: task.tempEventId } })
        }
        return tx.task.update({
          where: { id },
          data: { status: 'deleted', resolvedAt: new Date() },
        })
      })
      return NextResponse.json(result)
    }

    return NextResponse.json({ error: 'Unknown action' }, { status: 400 })
  } catch (error) {
    console.error('PATCH /api/tasks/[id] error:', error)
    return NextResponse.json({ error: 'Failed to resolve task' }, { status: 500 })
  }
}
