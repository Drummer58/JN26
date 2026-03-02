'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'

const navItems = [
  { href: '/journal', label: 'Journal', icon: '📓' },
  { href: '/contacts', label: 'Contacts', icon: '👤' },
  { href: '/calendar', label: 'Calendar', icon: '📅' },
  { href: '/fleeting-notes', label: 'Fleeting Notes', icon: '💡' },
  { href: '/tasks', label: 'Tasks', icon: '✅', showBadge: true },
]

export default function Sidebar() {
  const pathname = usePathname()
  const [taskCount, setTaskCount] = useState(0)

  useEffect(() => {
    fetch('/api/tasks?status=pending&count=true')
      .then((r) => r.json())
      .then((d) => setTaskCount(d.count ?? 0))
      .catch(() => {})

    // Refresh every 30 seconds
    const interval = setInterval(() => {
      fetch('/api/tasks?status=pending&count=true')
        .then((r) => r.json())
        .then((d) => setTaskCount(d.count ?? 0))
        .catch(() => {})
    }, 30000)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="flex flex-col h-full bg-white border-r border-slate-200 shadow-sm">
      {/* Logo */}
      <div className="flex items-center gap-2 px-5 py-5 border-b border-slate-100">
        <span className="text-2xl">📔</span>
        <div>
          <h1 className="text-base font-bold text-slate-800 leading-tight">Journal App</h1>
          <p className="text-xs text-slate-400">Zettelkasten powered</p>
        </div>
      </div>

      {/* Nav links */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map((item) => {
          const isActive = pathname.startsWith(item.href)
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-indigo-50 text-indigo-700'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <span className="text-base">{item.icon}</span>
              <span className="flex-1">{item.label}</span>
              {item.showBadge && taskCount > 0 && (
                <span className="bg-amber-500 text-white text-xs font-bold px-1.5 py-0.5 rounded-full min-w-[20px] text-center">
                  {taskCount > 99 ? '99+' : taskCount}
                </span>
              )}
            </Link>
          )
        })}
      </nav>

      {/* Footer */}
      <div className="px-5 py-3 border-t border-slate-100">
        <p className="text-xs text-slate-400">AI-powered journaling</p>
      </div>
    </div>
  )
}
