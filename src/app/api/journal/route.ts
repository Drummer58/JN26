import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') ?? '1', 10)
    const limit = 20
    const skip = (page - 1) * limit

    const entries = await prisma.journalEntry.findMany({
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    })

    return NextResponse.json(entries)
  } catch (error) {
    console.error('GET /api/journal error:', error)
    return NextResponse.json({ error: 'Failed to fetch journal entries' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { content, inputMethod = 'text' } = body

    if (!content || typeof content !== 'string' || content.trim().length === 0) {
      return NextResponse.json({ error: 'Content is required' }, { status: 400 })
    }

    const entry = await prisma.journalEntry.create({
      data: {
        content: content.trim(),
        inputMethod,
        processingStatus: 'pending',
      },
    })

    // Fire-and-forget: trigger AI processing without awaiting
    const baseUrl = request.nextUrl.origin
    fetch(`${baseUrl}/api/journal/${entry.id}/process`, {
      method: 'POST',
    }).catch((err) => console.error('Failed to trigger processing:', err))

    return NextResponse.json(entry, { status: 201 })
  } catch (error) {
    console.error('POST /api/journal error:', error)
    return NextResponse.json({ error: 'Failed to create journal entry' }, { status: 500 })
  }
}
