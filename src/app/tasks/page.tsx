import prisma from '@/lib/prisma'
import { TaskCard } from '@/components/tasks/TaskCard'

// Local type matching TaskCard's expected shape (uses null, not undefined)
interface SerializedTask {
  id: string
  type: string
  status: string
  prompt: string | null
  tempContactId: string | null
  tempEventId: string | null
  sourceEntryId: string
  resolvedAt: string | null
  createdAt: string
  updatedAt: string
  tempContact: {
    id: string
    name: string
    aliases: string[]
    email: string | null
    phone: string | null
    notes: string | null
    isTemp: boolean
    createdAt: string
    updatedAt: string
  } | null
  tempEvent: {
    id: string
    title: string
    description: string | null
    startDate: string
    endDate: string | null
    allDay: boolean
    location: string | null
    isTemp: boolean
    createdAt: string
    updatedAt: string
  } | null
}

export default async function TasksPage() {
  const rawTasks = await prisma.task.findMany({
    where: { status: 'pending' },
    include: {
      tempContact: true,
      tempEvent: true,
    },
    orderBy: { createdAt: 'desc' },
  })

  // Serialize Prisma Date objects to strings to match the component's expected types
  const tasks: SerializedTask[] = rawTasks.map((t) => ({
    id: t.id,
    type: t.type,
    status: t.status,
    prompt: t.prompt,
    tempContactId: t.tempContactId,
    tempEventId: t.tempEventId,
    sourceEntryId: t.sourceEntryId,
    resolvedAt: t.resolvedAt ? t.resolvedAt.toISOString() : null,
    createdAt: t.createdAt.toISOString(),
    updatedAt: t.updatedAt.toISOString(),
    tempContact: t.tempContact
      ? {
          id: t.tempContact.id,
          name: t.tempContact.name,
          aliases: t.tempContact.aliases ? JSON.parse(t.tempContact.aliases) : [],
          email: t.tempContact.email,
          phone: t.tempContact.phone,
          notes: t.tempContact.notes,
          isTemp: t.tempContact.isTemp,
          createdAt: t.tempContact.createdAt.toISOString(),
          updatedAt: t.tempContact.updatedAt.toISOString(),
        }
      : null,
    tempEvent: t.tempEvent
      ? {
          id: t.tempEvent.id,
          title: t.tempEvent.title,
          description: t.tempEvent.description,
          startDate: t.tempEvent.startDate.toISOString(),
          endDate: t.tempEvent.endDate ? t.tempEvent.endDate.toISOString() : null,
          allDay: t.tempEvent.allDay,
          location: t.tempEvent.location,
          isTemp: t.tempEvent.isTemp,
          createdAt: t.tempEvent.createdAt.toISOString(),
          updatedAt: t.tempEvent.updatedAt.toISOString(),
        }
      : null,
  }))

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Tasks</h1>
        <span className="text-sm text-slate-500">
          {tasks.length} pending {tasks.length === 1 ? 'task' : 'tasks'}
        </span>
      </div>

      {tasks.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-slate-500 text-sm">No pending tasks.</p>
          <p className="text-xs text-slate-400 mt-1">
            Tasks are created when AI finds new contacts or events in your journal entries.
          </p>
        </div>
      ) : (
        <ul className="space-y-4">
          {tasks.map((task) => (
            <li key={task.id}>
              <TaskCard task={task} />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
