import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')
    const countOnly = searchParams.get('count') === 'true'

    const where = status ? { status } : {}

    if (countOnly) {
      const count = await prisma.task.count({ where })
      return NextResponse.json({ count })
    }

    const tasks = await prisma.task.findMany({
      where,
      include: {
        tempContact: true,
        tempEvent: true,
      },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json(tasks)
  } catch (error) {
    console.error('GET /api/tasks error:', error)
    return NextResponse.json({ error: 'Failed to fetch tasks' }, { status: 500 })
  }
}
