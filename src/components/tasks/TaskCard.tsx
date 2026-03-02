'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Badge } from '@/components/ui/Badge'

interface Contact {
  id: string
  name: string
  email: string | null
  phone: string | null
  notes: string | null
  isTemp: boolean
}

interface CalendarEvent {
  id: string
  title: string
  description: string | null
  startDate: string
  endDate: string | null
  location: string | null
  isTemp: boolean
}

interface Task {
  id: string
  type: string
  status: string
  prompt: string | null
  tempContact: Contact | null
  tempEvent: CalendarEvent | null
  createdAt: string
}

interface TaskCardProps {
  task: Task
}

export function TaskCard({ task }: TaskCardProps) {
  const router = useRouter()
  const [loading, setLoading] = useState<'save' | 'delete' | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handleAction = async (action: 'save' | 'delete') => {
    setLoading(action)
    setError(null)
    try {
      const res = await fetch('/api/tasks/' + task.id, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action }),
      })
      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Action failed')
      }
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setLoading(null)
    }
  }

  const record = task.tempContact || task.tempEvent
  const isContact = !!task.tempContact
  const isEvent = !!task.tempEvent

  return (
    <div className="bg-white border border-slate-200 rounded-lg p-4">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <Badge variant="temp">
            {isContact ? 'New Contact' : isEvent ? 'New Event' : task.type}
          </Badge>
          <Badge variant="pending">pending</Badge>
        </div>
        <span className="text-xs text-slate-400">
          {new Date(task.createdAt).toLocaleDateString('en-GB', {
            day: 'numeric', month: 'short',
          })}
        </span>
      </div>

      {task.prompt && (
        <p className="text-xs text-slate-500 italic mb-3">{task.prompt}</p>
      )}

      {isContact && task.tempContact && (
        <div className="bg-slate-50 rounded-lg p-3 mb-3 space-y-1">
          <p className="text-sm font-semibold text-slate-900">{task.tempContact.name}</p>
          {task.tempContact.email && (
            <p className="text-xs text-slate-600">{task.tempContact.email}</p>
          )}
          {task.tempContact.phone && (
            <p className="text-xs text-slate-600">{task.tempContact.phone}</p>
          )}
          {task.tempContact.notes && (
            <p className="text-xs text-slate-500 italic">{task.tempContact.notes}</p>
          )}
        </div>
      )}

      {isEvent && task.tempEvent && (
        <div className="bg-slate-50 rounded-lg p-3 mb-3 space-y-1">
          <p className="text-sm font-semibold text-slate-900">{task.tempEvent.title}</p>
          <p className="text-xs text-slate-600">
            {new Date(task.tempEvent.startDate).toLocaleDateString('en-GB', {
              weekday: 'short', day: 'numeric', month: 'short', year: 'numeric',
            })}
          </p>
          {task.tempEvent.location && (
            <p className="text-xs text-slate-500">{task.tempEvent.location}</p>
          )}
          {task.tempEvent.description && (
            <p className="text-xs text-slate-500 italic">{task.tempEvent.description}</p>
          )}
        </div>
      )}

      {error && (
        <p className="text-xs text-red-600 mb-3">{error}</p>
      )}

      <div className="flex gap-2">
        <button
          onClick={() => handleAction('save')}
          disabled={loading !== null}
          className="flex-1 inline-flex justify-center items-center px-3 py-1.5 bg-green-600 text-white text-xs font-medium rounded hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {loading === 'save' ? 'Saving...' : 'Save'}
        </button>
        <button
          onClick={() => handleAction('delete')}
          disabled={loading !== null}
          className="flex-1 inline-flex justify-center items-center px-3 py-1.5 bg-red-100 text-red-700 text-xs font-medium rounded hover:bg-red-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {loading === 'delete' ? 'Deleting...' : 'Delete'}
        </button>
      </div>
    </div>
  )
}
