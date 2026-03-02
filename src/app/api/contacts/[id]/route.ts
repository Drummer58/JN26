import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { serializeJsonField } from '@/lib/utils/jsonFields'

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const contact = await prisma.contact.findUnique({
      where: { id },
      include: {
        comments: {
          orderBy: { createdAt: 'desc' },
        },
        mentions: {
          include: { entry: true },
          orderBy: { createdAt: 'desc' },
        },
      },
    })

    if (!contact) {
      return NextResponse.json({ error: 'Contact not found' }, { status: 404 })
    }

    return NextResponse.json(contact)
  } catch (error) {
    console.error('GET /api/contacts/[id] error:', error)
    return NextResponse.json({ error: 'Failed to fetch contact' }, { status: 500 })
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()

    const existing = await prisma.contact.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json({ error: 'Contact not found' }, { status: 404 })
    }

    const updateData: Record<string, unknown> = {}
    if (body.name !== undefined) updateData.name = body.name
    if (body.email !== undefined) updateData.email = body.email
    if (body.phone !== undefined) updateData.phone = body.phone
    if (body.notes !== undefined) updateData.notes = body.notes
    if (body.aliases !== undefined) updateData.aliases = serializeJsonField(body.aliases)

    // Promoting a temp contact: set isTemp=false and resolve linked task
    if (body.isTemp === false && existing.isTemp === true) {
      updateData.isTemp = false

      const updated = await prisma.$transaction(async (tx) => {
        const contact = await tx.contact.update({
          where: { id },
          data: updateData,
        })

        // Resolve any pending tasks linked to this contact
        await tx.task.updateMany({
          where: {
            tempContactId: id,
            status: 'pending',
          },
          data: {
            status: 'saved',
            resolvedAt: new Date(),
          },
        })

        return contact
      })

      return NextResponse.json(updated)
    }

    const updated = await prisma.contact.update({
      where: { id },
      data: updateData,
    })

    return NextResponse.json(updated)
  } catch (error) {
    console.error('PATCH /api/contacts/[id] error:', error)
    return NextResponse.json({ error: 'Failed to update contact' }, { status: 500 })
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const existing = await prisma.contact.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json({ error: 'Contact not found' }, { status: 404 })
    }

    await prisma.contact.delete({ where: { id } })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('DELETE /api/contacts/[id] error:', error)
    return NextResponse.json({ error: 'Failed to delete contact' }, { status: 500 })
  }
}
