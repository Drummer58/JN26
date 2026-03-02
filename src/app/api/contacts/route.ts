import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { serializeJsonField } from '@/lib/utils/jsonFields'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const isTempParam = searchParams.get('isTemp')

    const where =
      isTempParam === 'true'
        ? { isTemp: true }
        : isTempParam === 'false'
        ? { isTemp: false }
        : {}

    const contacts = await prisma.contact.findMany({
      where,
      orderBy: { name: 'asc' },
    })

    return NextResponse.json(contacts)
  } catch (error) {
    console.error('GET /api/contacts error:', error)
    return NextResponse.json({ error: 'Failed to fetch contacts' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, email, phone, notes, aliases } = body

    if (!name || typeof name !== 'string' || name.trim().length === 0) {
      return NextResponse.json({ error: 'Name is required' }, { status: 400 })
    }

    const contact = await prisma.contact.create({
      data: {
        name: name.trim(),
        email: email ?? null,
        phone: phone ?? null,
        notes: notes ?? null,
        aliases: serializeJsonField(aliases ?? []),
        isTemp: false,
      },
    })

    return NextResponse.json(contact, { status: 201 })
  } catch (error) {
    console.error('POST /api/contacts error:', error)
    return NextResponse.json({ error: 'Failed to create contact' }, { status: 500 })
  }
}
