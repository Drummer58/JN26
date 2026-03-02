import Link from 'next/link'
import { notFound } from 'next/navigation'
import prisma from '@/lib/prisma'
import { Badge } from '@/components/ui/Badge'

export default async function CalendarEventPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  const event = await prisma.calendarEvent.findUnique({
    where: { id },
    include: {
      mentions: {
        include: { entry: true },
        orderBy: { createdAt: 'desc' },
      },
    },
  })

  if (!event) notFound()

  const startDate = new Date(event.startDate).toLocaleDateString('en-GB', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  })
  const endDate = event.endDate
    ? new Date(event.endDate).toLocaleDateString('en-GB', {
        weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
      })
    : null

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="mb-4">
        <Link href="/calendar" className="text-sm text-indigo-600 hover:underline">
          &larr; Back to Calendar
        </Link>
      </div>

      {event.isTemp && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-6">
          <p className="text-amber-800 font-medium text-sm">This is a temporary event</p>
          <p className="text-amber-700 text-xs mt-1">
            Review it in <Link href="/tasks" className="underline">Tasks</Link> to save or delete it.
          </p>
        </div>
      )}

      <div className="bg-white border border-slate-200 rounded-lg p-6 mb-6">
        <div className="flex items-start justify-between mb-4">
          <h1 className="text-xl font-bold text-slate-900">{event.title}</h1>
          {event.isTemp && <Badge variant="temp">TEMP</Badge>}
        </div>

        <dl className="space-y-3">
          <div className="flex gap-3">
            <dt className="text-xs font-medium text-slate-500 w-20 pt-0.5">Start</dt>
            <dd className="text-sm text-slate-700">{startDate}</dd>
          </div>
          {endDate && (
            <div className="flex gap-3">
              <dt className="text-xs font-medium text-slate-500 w-20 pt-0.5">End</dt>
              <dd className="text-sm text-slate-700">{endDate}</dd>
            </div>
          )}
          {event.allDay && (
            <div className="flex gap-3">
              <dt className="text-xs font-medium text-slate-500 w-20 pt-0.5">All day</dt>
              <dd className="text-sm text-slate-700">Yes</dd>
            </div>
          )}
          {event.location && (
            <div className="flex gap-3">
              <dt className="text-xs font-medium text-slate-500 w-20 pt-0.5">Location</dt>
              <dd className="text-sm text-slate-700">{event.location}</dd>
            </div>
          )}
          {event.description && (
            <div className="flex gap-3">
              <dt className="text-xs font-medium text-slate-500 w-20 pt-0.5">Notes</dt>
              <dd className="text-sm text-slate-700 whitespace-pre-wrap">{event.description}</dd>
            </div>
          )}
        </dl>
      </div>

      {event.mentions.length > 0 && (
        <section>
          <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wider mb-3">
            Mentioned In
          </h2>
          <ul className="space-y-2">
            {event.mentions.map((mention) => (
              <li key={mention.id}>
                <Link
                  href={'/journal/' + mention.entry.id}
                  className="block bg-white border border-slate-200 rounded-lg px-4 py-3 hover:border-indigo-300 transition-colors"
                >
                  <p className="text-xs text-slate-500 mb-1">
                    {new Date(mention.entry.createdAt).toLocaleDateString('en-GB', {
                      weekday: 'short', day: 'numeric', month: 'short', year: 'numeric',
                    })}
                  </p>
                  {mention.context && (
                    <p className="text-sm text-slate-700 italic">&ldquo;{mention.context}&rdquo;</p>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
