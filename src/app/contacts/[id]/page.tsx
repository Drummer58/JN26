import Link from 'next/link'
import { notFound } from 'next/navigation'
import prisma from '@/lib/prisma'
import { Badge } from '@/components/ui/Badge'
import { parseJsonField } from '@/lib/utils/jsonFields'

export default async function ContactDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  const contact = await prisma.contact.findUnique({
    where: { id },
    include: {
      comments: { orderBy: { createdAt: 'desc' } },
      mentions: { include: { entry: true }, orderBy: { createdAt: 'desc' } },
    },
  })

  if (!contact) notFound()

  const aliases = parseJsonField<string[]>(contact.aliases)

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="mb-4">
        <Link href="/contacts" className="text-sm text-indigo-600 hover:underline">
          &larr; Back to Contacts
        </Link>
      </div>

      {contact.isTemp && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-6 flex items-start justify-between gap-4">
          <div>
            <p className="text-amber-800 font-medium text-sm">This is a temporary contact</p>
            <p className="text-amber-700 text-xs mt-1">
              Review and save to keep this contact, or delete to remove it.
            </p>
          </div>
          <div className="flex gap-2 shrink-0">
            <form action={'/api/contacts/' + id} method="post">
              <Link
                href={'/tasks'}
                className="inline-flex items-center px-3 py-1.5 bg-green-600 text-white text-xs font-medium rounded hover:bg-green-700"
              >
                Review in Tasks
              </Link>
            </form>
          </div>
        </div>
      )}

      <div className="bg-white border border-slate-200 rounded-lg p-6 mb-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold text-lg">
              {contact.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900">{contact.name}</h1>
              {aliases.length > 0 && (
                <p className="text-xs text-slate-500 mt-0.5">
                  Also known as: {aliases.join(', ')}
                </p>
              )}
            </div>
          </div>
          {contact.isTemp && <Badge variant="temp">TEMP</Badge>}
        </div>

        <dl className="space-y-3">
          {contact.email && (
            <div className="flex gap-3">
              <dt className="text-xs font-medium text-slate-500 w-16 pt-0.5">Email</dt>
              <dd className="text-sm text-slate-700">
                <a href={'mailto:' + contact.email} className="text-indigo-600 hover:underline">
                  {contact.email}
                </a>
              </dd>
            </div>
          )}
          {contact.phone && (
            <div className="flex gap-3">
              <dt className="text-xs font-medium text-slate-500 w-16 pt-0.5">Phone</dt>
              <dd className="text-sm text-slate-700">{contact.phone}</dd>
            </div>
          )}
          {contact.notes && (
            <div className="flex gap-3">
              <dt className="text-xs font-medium text-slate-500 w-16 pt-0.5">Notes</dt>
              <dd className="text-sm text-slate-700 whitespace-pre-wrap">{contact.notes}</dd>
            </div>
          )}
        </dl>
      </div>

      {contact.comments.length > 0 && (
        <section className="mb-6">
          <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wider mb-3">
            Comments
          </h2>
          <ul className="space-y-2">
            {contact.comments.map((comment) => (
              <li key={comment.id} className="bg-white border border-slate-200 rounded-lg p-3">
                <p className="text-sm text-slate-700">{comment.content}</p>
                <p className="text-xs text-slate-400 mt-1">
                  {new Date(comment.createdAt).toLocaleDateString('en-GB', {
                    day: 'numeric', month: 'short', year: 'numeric',
                  })}
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {contact.mentions.length > 0 && (
        <section>
          <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wider mb-3">
            Mentioned In
          </h2>
          <ul className="space-y-2">
            {contact.mentions.map((mention) => (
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
