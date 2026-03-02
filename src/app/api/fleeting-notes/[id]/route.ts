import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { serializeJsonField } from '@/lib/utils/jsonFields'

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const note = await prisma.fleetingNote.findUnique({
      where: { id },
      include: {
        sourceEntry: true,
      },
    })

    if (!note) {
      return NextResponse.json({ error: 'Fleeting note not found' }, { status: 404 })
    }

    return NextResponse.json(note)
  } catch (error) {
    console.error('GET /api/fleeting-notes/[id] error:', error)
    return NextResponse.json({ error: 'Failed to fetch fleeting note' }, { status: 500 })
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()

    const existing = await prisma.fleetingNote.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json({ error: 'Fleeting note not found' }, { status: 404 })
    }

    const updateData: Record<string, unknown> = {}
    if (body.content !== undefined) updateData.content = body.content
    if (body.tags !== undefined) updateData.tags = serializeJsonField(body.tags)

    const updated = await prisma.fleetingNote.update({
      where: { id },
      data: updateData,
    })

    return NextResponse.json(updated)
  } catch (error) {
    console.error('PATCH /api/fleeting-notes/[id] error:', error)
    return NextResponse.json({ error: 'Failed to update fleeting note' }, { status: 500 })
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const existing = await prisma.fleetingNote.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json({ error: 'Fleeting note not found' }, { status: 404 })
    }

    await prisma.fleetingNote.delete({ where: { id } })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('DELETE /api/fleeting-notes/[id] error:', error)
    return NextResponse.json({ error: 'Failed to delete fleeting note' }, { status: 500 })
  }
}
