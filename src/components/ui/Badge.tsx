export function Badge({
  children,
  variant = 'default',
}: {
  children: React.ReactNode
  variant?: 'default' | 'temp' | 'pending' | 'done' | 'error' | 'processing'
}) {
  const styles = {
    default: 'bg-slate-100 text-slate-700',
    temp: 'bg-amber-100 text-amber-800 border border-amber-300',
    pending: 'bg-blue-100 text-blue-700',
    done: 'bg-green-100 text-green-700',
    error: 'bg-red-100 text-red-700',
    processing: 'bg-purple-100 text-purple-700',
  }
  return (
    <span
      className={
        'inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ' +
        styles[variant]
      }
    >
      {children}
    </span>
  )
}
