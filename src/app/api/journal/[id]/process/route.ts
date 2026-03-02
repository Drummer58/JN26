import { NextRequest, NextResponse } from 'next/server'
import { processJournalEntry } from '@/lib/ai/processEntry'

export async function POST(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    // Run processing asynchronously - do not await so we can return quickly
    processJournalEntry(id).catch((err) =>
      console.error(`Processing failed for entry ${id}:`, err)
    )

    return NextResponse.json({ status: 'processing' })
  } catch (error) {
    console.error('POST /api/journal/[id]/process error:', error)
    return NextResponse.json({ error: 'Failed to start processing' }, { status: 500 })
  }
}
