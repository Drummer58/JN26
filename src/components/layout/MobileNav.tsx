'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'

const navItems = [
  { href: '/journal', label: 'Journal', icon: '📓' },
  { href: '/contacts', label: 'Contacts', icon: '👤' },
  { href: '/calendar', label: 'Calendar', icon: '📅' },
  { href: '/fleeting-notes', label: 'Notes', icon: '💡' },
  { href: '/tasks', label: 'Tasks', icon: '✅', showBadge: true },
]

export default function MobileNav() {
  const pathname = usePathname()
  const [taskCount, setTaskCount] = useState(0)

  useEffect(() => {
    fetch('/api/tasks?status=pending&count=true')
      .then((r) => r.json())
      .then((d) => setTaskCount(d.count ?? 0))
      .catch(() => {})
  }, [pathname])

  return (
    <div className="bg-white border-t border-slate-200 px-2 py-1 flex items-center justify-around shadow-lg">
      {navItems.map((item) => {
        const isActive = pathname.startsWith(item.href)
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-lg relative transition-colors ${
              isActive ? 'text-indigo-600' : 'text-slate-500'
            }`}
          >
            <span className="text-xl leading-none">{item.icon}</span>
            <span className="text-[10px] font-medium leading-none">{item.label}</span>
            {item.showBadge && taskCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 bg-amber-500 text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                {taskCount > 9 ? '9+' : taskCount}
              </span>
            )}
          </Link>
        )
      })}
    </div>
  )
}
