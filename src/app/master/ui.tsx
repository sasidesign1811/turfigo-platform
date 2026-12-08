import React from 'react'
import { Badge } from '../components/ui/badge'
import { cn } from '../components/ui/utils'
import type { InvoiceStatus, MasterUser, TurfStatus } from '../platform/types'

export const TURF_STATUS: Record<TurfStatus, { label: string; cls: string }> = {
  pending: { label: 'Pending approval', cls: 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30' },
  approved: { label: 'Live', cls: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30' },
  inactive: { label: 'Inactive', cls: 'bg-slate-500/15 text-slate-600 dark:text-slate-300 border-slate-500/30' },
  rejected: { label: 'Rejected', cls: 'bg-red-500/15 text-red-600 dark:text-red-400 border-red-500/30' },
}

export const PAY_STATUS: Record<InvoiceStatus | 'free', { label: string; cls: string }> = {
  paid: { label: 'Paid', cls: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30' },
  unpaid: { label: 'Unpaid', cls: 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30' },
  overdue: { label: 'Overdue', cls: 'bg-red-500/15 text-red-600 dark:text-red-400 border-red-500/30' },
  free: { label: 'Free plan', cls: 'bg-slate-500/15 text-slate-600 dark:text-slate-300 border-slate-500/30' },
}

export const StatusBadge: React.FC<{ status: TurfStatus }> = ({ status }) => (
  <Badge variant="outline" className={cn('font-medium', TURF_STATUS[status].cls)}>{TURF_STATUS[status].label}</Badge>
)

export const PayBadge: React.FC<{ status: InvoiceStatus | 'free' }> = ({ status }) => (
  <Badge variant="outline" className={cn('font-medium', PAY_STATUS[status].cls)}>{PAY_STATUS[status].label}</Badge>
)

export const Kpi: React.FC<{
  label: string
  value: React.ReactNode
  sub?: React.ReactNode
  icon?: React.ElementType
  tone?: 'default' | 'good' | 'warn' | 'bad'
  onClick?: () => void
}> = ({ label, value, sub, icon: Icon, tone = 'default', onClick }) => {
  const toneCls = {
    default: 'text-primary bg-primary/10',
    good: 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10',
    warn: 'text-amber-600 dark:text-amber-400 bg-amber-500/10',
    bad: 'text-red-600 dark:text-red-400 bg-red-500/10',
  }[tone]
  const Comp: any = onClick ? 'button' : 'div'
  return (
    <Comp
      onClick={onClick}
      className={cn(
        'rounded-xl border bg-card p-4 text-left min-w-0',
        onClick && 'hover:border-primary/50 active:scale-[0.99] transition',
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <p className="text-xs text-muted-foreground font-medium">{label}</p>
        {Icon && (
          <span className={cn('w-8 h-8 rounded-lg flex items-center justify-center shrink-0', toneCls)}>
            <Icon className="w-4 h-4" />
          </span>
        )}
      </div>
      <p className="mt-2 text-2xl font-bold tracking-tight truncate">{value}</p>
      {sub && <p className="mt-0.5 text-xs text-muted-foreground">{sub}</p>}
    </Comp>
  )
}

export const SectionHeader: React.FC<{ title: string; sub?: string; actions?: React.ReactNode }> = ({ title, sub, actions }) => (
  <div className="flex flex-wrap items-end justify-between gap-3 mb-4">
    <div className="min-w-0">
      <h1 className="text-xl sm:text-2xl font-bold tracking-tight">{title}</h1>
      {sub && <p className="text-sm text-muted-foreground mt-0.5">{sub}</p>}
    </div>
    {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
  </div>
)

export const Empty: React.FC<{ title: string; hint?: string }> = ({ title, hint }) => (
  <div className="rounded-xl border border-dashed p-8 text-center">
    <p className="font-medium">{title}</p>
    {hint && <p className="text-sm text-muted-foreground mt-1">{hint}</p>}
  </div>
)

export const ChipTabs: React.FC<{
  value: string
  onChange: (v: string) => void
  items: { id: string; label: string; count?: number }[]
}> = ({ value, onChange, items }) => (
  <div className="flex gap-2 overflow-x-auto scrollbar-none -mx-1 px-1 pb-1">
    {items.map(i => (
      <button
        key={i.id}
        onClick={() => onChange(i.id)}
        className={cn(
          'shrink-0 rounded-full border px-3.5 py-1.5 text-sm font-medium transition',
          value === i.id ? 'bg-primary text-primary-foreground border-primary' : 'bg-card hover:bg-accent',
        )}
      >
        {i.label}
        {i.count !== undefined && (
          <span className={cn('ml-1.5 text-xs', value === i.id ? 'opacity-90' : 'text-muted-foreground')}>{i.count}</span>
        )}
      </button>
    ))}
  </div>
)

export type Actor = MasterUser
export const fmtDate = (iso?: string) =>
  iso ? new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'
export const fmtDateTime = (iso?: string) =>
  iso ? new Date(iso).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) : '—'
