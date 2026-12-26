import React from 'react';
import { CheckCircle2, Clock3, FileSpreadsheet, SearchCheck, XCircle } from 'lucide-react';
import type { ApplicationStats } from '@/types';
import { cn } from '@/lib/utils';

export function KpiCards({ stats, loading }: { stats: ApplicationStats; loading?: boolean }) {
  const cards = [
    {
      label: 'Total Applications',
      value: stats.total,
      icon: FileSpreadsheet,
      accent: 'text-indigo-600 bg-indigo-50',
    },
    {
      label: 'Pending',
      value: stats.pending,
      icon: Clock3,
      accent: 'text-amber-600 bg-amber-50',
    },
    {
      label: 'Under Review',
      value: stats.underReview,
      icon: SearchCheck,
      accent: 'text-sky-600 bg-sky-50',
    },
    {
      label: 'Accepted',
      value: stats.accepted,
      icon: CheckCircle2,
      accent: 'text-emerald-600 bg-emerald-50',
    },
    {
      label: 'Rejected',
      value: stats.rejected,
      icon: XCircle,
      accent: 'text-rose-600 bg-rose-50',
    },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs transition-shadow hover:shadow-sm"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">{card.label}</span>
              <span className={cn('flex h-7 w-7 items-center justify-center rounded-lg', card.accent)}>
                <Icon className="h-3.5 w-3.5" />
              </span>
            </div>
            <div className="mt-3">
              {loading ? (
                <div className="h-7 w-12 animate-pulse rounded bg-slate-200/70" />
              ) : (
                <span className="text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
                  {card.value}
                </span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
