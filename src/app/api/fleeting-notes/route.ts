import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { serializeJsonField, parseJsonField } from '@/lib/utils/jsonFields'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const tag = searchParams.get('tag')
    const search = searchParams.get('search')
    const page = parseInt(searchParams.get('page') ?? '1', 10)
    const limit = 30
    const skip = (page - 1) * limit

    const where: Record<string, unknown> = {}

    if (search) {
      where.content = { contains: search }
    }

    const notes = await prisma.fleetingNote.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    })

    // Filter by tag in application layer since tags is a JSON string
    const filtered = tag
      ? notes.filter((note) => {
          const tags = parseJsonField<string[]>(note.tags)
          return tags.includes(tag)
        })
      : notes

    return NextResponse.json(filtered)
  } catch (error) {
    console.error('GET /api/fleeting-notes error:', error)
    return NextResponse.json({ error: 'Failed to fetch fleeting notes' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { content, tags, sourceEntryId } = body

    if (!content || typeof content !== 'string' || content.trim().length === 0) {
      return NextResponse.json({ error: 'Content is required' }, { status: 400 })
    }

    if (!sourceEntryId) {
      return NextResponse.json({ error: 'sourceEntryId is required' }, { status: 400 })
    }

    const note = await prisma.fleetingNote.create({
      data: {
        content: content.trim(),
        tags: serializeJsonField(tags ?? []),
        sourceEntryId,
      },
    })

    return NextResponse.json(note, { status: 201 })
  } catch (error) {
    console.error('POST /api/fleeting-notes error:', error)
    return NextResponse.json({ error: 'Failed to create fleeting note' }, { status: 500 })
  }
}
