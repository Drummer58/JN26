import Link from 'next/link'
import { notFound } from 'next/navigation'
import prisma from '@/lib/prisma'
import { Badge } from '@/components/ui/Badge'
import { parseJsonField } from '@/lib/utils/jsonFields'

function statusVariant(status: string): 'pending' | 'processing' | 'done' | 'error' | 'default' {
  switch (status) {
    case 'pending': return 'pending'
    case 'processing': return 'processing'
    case 'done': return 'done'
    case 'error': return 'error'
    default: return 'default'
  }
}

export default async function JournalEntryPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const entry = await prisma.journalEntry.findUnique({
    where: { id },
    include: {
      contactMentions: { include: { contact: true } },
      eventMentions: { include: { event: true } },
      fleetingNotes: true,
      tasks: true,
    },
  })
  if (!entry) notFound()

  const createdAt = new Date(entry.createdAt).toLocaleString('en-GB', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  })
  const isProcessing = entry.processingStatus === 'pending' || entry.processingStatus === 'processing'

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="mb-4">
        <Link href="/journal" className="text-sm text-indigo-600 hover:underline">&larr; Back to Journal</Link>
      </div>
      <div className="flex items-start justify-between mb-6">
        <div>
          <p className="text-sm text-slate-500 mb-1">{createdAt}</p>
          <span className="text-xs text-slate-400 uppercase tracking-wide">{entry.inputMethod}</span>
        </div>
        <Badge variant={statusVariant(entry.processingStatus)}>{entry.processingStatus}</Badge>
      </div>
      <section className="bg-white border border-slate-200 rounded-lg p-5 mb-6">
        <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Entry</h2>
        <p className="text-slate-800 whitespace-pre-wrap leading-relaxed">{entry.content}</p>
      </section>
      {entry.summary && (
        <section className="bg-indigo-50 border border-indigo-100 rounded-lg p-5 mb-6">
          <h2 className="text-xs font-semibold text-indigo-600 uppercase tracking-wider mb-2">AI Summary</h2>
          <p className="text-slate-700 leading-relaxed">{entry.summary}</p>
        </section>
      )}
      <section className="mb-6">
        <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wider mb-3">Processing Results</h2>
        {isProcessing && (
          <div className="flex items-center gap-3 bg-purple-50 border border-purple-100 rounded-lg p-4">
            <svg className="animate-spin h-5 w-5 text-purple-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
            </svg>
            <span className="text-purple-700 text-sm">AI is processing this entry...</span>
          </div>
        )}
        {entry.processingStatus === 'error' && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-red-700 text-sm font-medium">Processing failed</p>
            {entry.processingError && <p className="text-red-600 text-xs mt-1">{entry.processingError}</p>}
          </div>
        )}
        {entry.processingStatus === 'done' && (
          <div className="space-y-4">
            {entry.contactMentions.length > 0 && (
              <div className="bg-white border border-slate-200 rounded-lg p-4">
                <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">People Mentioned</h3>
                <ul className="space-y-2">
                  {entry.contactMentions.map((mention) => (
                    <li key={mention.id} className="flex items-center gap-2">
                      <Link href={`/contacts/${mention.contact.id}`} className="text-indigo-600 hover:underline text-sm font-medium">
                        {mention.contact.name}
                      </Link>
                      {mention.contact.isTemp && <Badge variant="temp">TEMP</Badge>}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {entry.eventMentions.length > 0 && (
              <div className="bg-white border border-slate-200 rounded-lg p-4">
                <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Events Mentioned</h3>
                <ul className="space-y-2">
                  {entry.eventMentions.map((mention) => (
                    <li key={mention.id} className="flex items-center gap-2">
                      <Link href={`/calendar/${mention.event.id}`} className="text-indigo-600 hover:underline text-sm font-medium">
                        {mention.event.title}
                      </Link>
                      {mention.event.isTemp && <Badge variant="temp">TEMP</Badge>}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {entry.fleetingNotes.length > 0 && (
              <div className="bg-white border border-slate-200 rounded-lg p-4">
                <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Fleeting Notes Captured</h3>
                <ul className="space-y-2">
                  {entry.fleetingNotes.map((note) => {
                    const tags = parseJsonField<string[]>(note.tags)
                    return (
                      <li key={note.id}>
                        <Link href={`/fleeting-notes/${note.id}`} className="block text-sm text-slate-700 hover:text-indigo-600">
                          {note.content.slice(0, 100)}{note.content.length > 100 ? '…' : ''}
                        </Link>
                        {tags.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-1">
                            {tags.map((tag) => <span key={tag} className="text-xs bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded">#{tag}</span>)}
                          </div>
                        )}
                      </li>
                    )
                  })}
                </ul>
              </div>
            )}
            {entry.contactMentions.length === 0 && entry.eventMentions.length === 0 && entry.fleetingNotes.length === 0 && (
              <p className="text-sm text-slate-500 italic">No people, events, or notes were extracted from this entry.</p>
            )}
          </div>
        )}
      </section>
    </div>
  )
}
