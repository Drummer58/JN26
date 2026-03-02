import Link from 'next/link'
import { notFound } from 'next/navigation'
import prisma from '@/lib/prisma'
import { parseJsonField } from '@/lib/utils/jsonFields'

export default async function FleetingNoteDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  const note = await prisma.fleetingNote.findUnique({
    where: { id },
    include: { sourceEntry: true },
  })

  if (!note) notFound()

  const tags = parseJsonField<string[]>(note.tags)
  const createdAt = new Date(note.createdAt).toLocaleString('en-GB', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  })

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="mb-4">
        <Link href="/fleeting-notes" className="text-sm text-indigo-600 hover:underline">
          &larr; Back to Fleeting Notes
        </Link>
      </div>

      <div className="bg-white border border-slate-200 rounded-lg p-6 mb-6">
        <p className="text-xs text-slate-500 mb-4">{createdAt}</p>
        <p className="text-slate-800 whitespace-pre-wrap leading-relaxed text-base">
          {note.content}
        </p>

        {tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-slate-100">
            {tags.map((tag) => (
              <Link
                key={tag}
                href={'/fleeting-notes?tag=' + encodeURIComponent(tag)}
                className="text-xs bg-indigo-50 text-indigo-700 border border-indigo-100 px-2.5 py-1 rounded-full hover:bg-indigo-100 transition-colors"
              >
                #{tag}
              </Link>
            ))}
          </div>
        )}
      </div>

      {note.sourceEntry && (
        <section>
          <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wider mb-3">
            Source Entry
          </h2>
          <Link
            href={'/journal/' + note.sourceEntry.id}
            className="block bg-white border border-slate-200 rounded-lg p-4 hover:border-indigo-300 transition-colors"
          >
            <p className="text-xs text-slate-500 mb-1">
              {new Date(note.sourceEntry.createdAt).toLocaleDateString('en-GB', {
                weekday: 'short', day: 'numeric', month: 'short', year: 'numeric',
              })}
            </p>
            <p className="text-sm text-slate-700 line-clamp-3">
              {note.sourceEntry.content}
            </p>
          </Link>
        </section>
      )}
    </div>
  )
}
