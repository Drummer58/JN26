import Link from 'next/link'
import prisma from '@/lib/prisma'
import { parseJsonField } from '@/lib/utils/jsonFields'

export default async function FleetingNotesPage({
  searchParams,
}: {
  searchParams: Promise<{ tag?: string; search?: string }>
}) {
  const { tag, search } = await searchParams

  const where: Record<string, unknown> = {}
  if (search) {
    where.content = { contains: search }
  }

  const notes = await prisma.fleetingNote.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    take: 30,
  })

  const filtered = tag
    ? notes.filter((note) => {
        const tags = parseJsonField<string[]>(note.tags)
        return tags.includes(tag)
      })
    : notes

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Fleeting Notes</h1>
        <span className="text-sm text-slate-500">{filtered.length} notes</span>
      </div>

      <div className="mb-4 bg-slate-50 border border-slate-200 rounded-lg p-3 text-sm text-slate-600">
        Tip: filter by tag using <code className="bg-slate-100 px-1 rounded">?tag=tagname</code> or search with <code className="bg-slate-100 px-1 rounded">?search=keyword</code>
      </div>

      {tag && (
        <div className="flex items-center gap-2 mb-4">
          <span className="text-sm text-slate-600">Filtered by tag:</span>
          <span className="text-xs bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full">#{tag}</span>
          <Link href="/fleeting-notes" className="text-xs text-slate-500 hover:underline">Clear</Link>
        </div>
      )}

      {filtered.length === 0 ? (
        <p className="text-slate-500 text-sm">
          No fleeting notes yet. They will be captured automatically from your journal entries.
        </p>
      ) : (
        <ul className="space-y-3">
          {filtered.map((note) => {
            const tags = parseJsonField<string[]>(note.tags)
            const date = new Date(note.createdAt).toLocaleDateString('en-GB', {
              day: 'numeric', month: 'short', year: 'numeric',
            })
            return (
              <li key={note.id}>
                <Link
                  href={'/fleeting-notes/' + note.id}
                  className="block bg-white border border-slate-200 rounded-lg p-4 hover:border-indigo-300 hover:shadow-sm transition-all"
                >
                  <p className="text-sm text-slate-800 leading-relaxed line-clamp-3">
                    {note.content}
                  </p>
                  <div className="flex items-center gap-2 mt-2">
                    <span className="text-xs text-slate-400">{date}</span>
                    {tags.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {tags.map((t) => (
                          <span key={t} className="text-xs bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded">
                            #{t}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
