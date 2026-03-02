import Link from 'next/link'
import prisma from '@/lib/prisma'
import { Badge } from '@/components/ui/Badge'

export default async function ContactsPage() {
  const contacts = await prisma.contact.findMany({
    orderBy: { name: 'asc' },
  })

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Contacts</h1>
        <span className="text-sm text-slate-500">{contacts.length} total</span>
      </div>

      {contacts.length === 0 ? (
        <p className="text-slate-500 text-sm">
          No contacts yet. They will appear here after AI processes your journal entries.
        </p>
      ) : (
        <ul className="space-y-2">
          {contacts.map((contact) => (
            <li key={contact.id}>
              <Link
                href={'/contacts/' + contact.id}
                className="flex items-center justify-between bg-white border border-slate-200 rounded-lg px-4 py-3 hover:border-indigo-300 hover:shadow-sm transition-all"
              >
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-semibold text-sm">
                    {contact.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <span className="text-sm font-medium text-slate-900">{contact.name}</span>
                    {contact.email && (
                      <p className="text-xs text-slate-500">{contact.email}</p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {contact.isTemp && <Badge variant="temp">TEMP</Badge>}
                  <svg className="h-4 w-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
