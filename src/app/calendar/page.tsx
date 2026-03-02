import Link from 'next/link'
import prisma from '@/lib/prisma'
import { Badge } from '@/components/ui/Badge'

export default async function CalendarPage() {
  const events = await prisma.calendarEvent.findMany({
    orderBy: { startDate: 'asc' },
  })

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Calendar</h1>
        <span className="text-sm text-slate-500">{events.length} events</span>
      </div>

      {events.length === 0 ? (
        <p className="text-slate-500 text-sm">
          No events yet. They will appear here after AI processes your journal entries.
        </p>
      ) : (
        <ul className="space-y-2">
          {events.map((event) => {
            const startDate = new Date(event.startDate).toLocaleDateString('en-GB', {
              weekday: 'short', day: 'numeric', month: 'short', year: 'numeric',
            })
            return (
              <li key={event.id}>
                <Link
                  href={'/calendar/' + event.id}
                  className={
                    'flex items-center justify-between rounded-lg px-4 py-3 hover:shadow-sm transition-all ' +
                    (event.isTemp
                      ? 'bg-white border-2 border-dashed border-amber-300 hover:border-amber-400'
                      : 'bg-white border border-slate-200 hover:border-indigo-300')
                  }
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-slate-900">{event.title}</span>
                      {event.isTemp && <Badge variant="temp">TEMP</Badge>}
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">{startDate}</p>
                    {event.location && (
                      <p className="text-xs text-slate-400 mt-0.5">{event.location}</p>
                    )}
                  </div>
                  <svg className="h-4 w-4 text-slate-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
