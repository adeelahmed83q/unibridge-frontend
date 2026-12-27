import React from 'react';
import { CheckCircle2, Clock3, FileSpreadsheet } from 'lucide-react';
import type { ApplicationStats } from '@/types';
import { cn } from '@/lib/utils';

export function KpiCards({ stats, loading }: { stats: ApplicationStats; loading?: boolean }) {
  const cards = [
    {
      label: 'Total',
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
      label: 'Accepted',
      value: stats.accepted,
      icon: CheckCircle2,
      accent: 'text-emerald-600 bg-emerald-50',
    },
  ];

  return (
    <div className="grid grid-cols-3 gap-3 sm:gap-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-3 sm:px-5 sm:py-4 shadow-xs"
          >
            <div className="min-w-0">
              <span className="block truncate text-xs font-medium text-slate-500">
                {card.label}
              </span>
              {loading ? (
                <div className="mt-1.5 h-6 w-10 animate-pulse rounded bg-slate-200/70" />
              ) : (
                <span className="mt-0.5 block text-xl sm:text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
                  {card.value}
                </span>
              )}
            </div>
            <span
              className={cn(
                'hidden sm:flex h-9 w-9 shrink-0 items-center justify-center rounded-lg',
                card.accent
              )}
            >
              <Icon className="h-4 w-4" />
            </span>
          </div>
        );
      })}
    </div>
  );
}
