import Link from 'next/link'
import prisma from '@/lib/prisma'
import { Badge } from '@/components/ui/Badge'

function statusVariant(status: string): 'pending' | 'processing' | 'done' | 'error' | 'default' {
  switch (status) {
    case 'pending': return 'pending'
    case 'processing': return 'processing'
    case 'done': return 'done'
    case 'error': return 'error'
    default: return 'default'
  }
}

export default async function JournalPage() {
  const entries = await prisma.journalEntry.findMany({
    orderBy: { createdAt: 'desc' },
    take: 20,
  })

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Journal</h1>
        <Link
          href="/journal/new"
          className="inline-flex items-center px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors"
        >
          + New Entry
        </Link>
      </div>

      {entries.length === 0 ? (
        <div className="text-center py-16 text-slate-500">
          <p className="text-lg mb-2">No journal entries yet.</p>
          <p className="text-sm">
            <Link href="/journal/new" className="text-indigo-600 hover:underline">
              Write your first entry
            </Link>
          </p>
        </div>
      ) : (
        <ul className="space-y-3">
          {entries.map((entry) => {
            const preview = entry.summary
              ? entry.summary
              : entry.content.slice(0, 150) + (entry.content.length > 150 ? '…' : '')

            const date = new Date(entry.createdAt).toLocaleDateString('en-GB', {
              weekday: 'short',
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            })

            return (
              <li key={entry.id}>
                <Link
                  href={`/journal/${entry.id}`}
                  className="block bg-white border border-slate-200 rounded-lg p-4 hover:border-indigo-300 hover:shadow-sm transition-all"
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs text-slate-500">{date}</span>
                    <Badge variant={statusVariant(entry.processingStatus)}>
                      {entry.processingStatus}
                    </Badge>
                  </div>
                  <p className="text-sm text-slate-700 leading-relaxed line-clamp-3">{preview}</p>
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
