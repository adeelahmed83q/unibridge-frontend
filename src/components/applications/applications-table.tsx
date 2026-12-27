'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { ArrowUpRight, Building2, Inbox, Mail, Phone } from 'lucide-react';
import type { Application, Role } from '@/types';
import { formatDate } from '@/lib/utils';
import { StatusBadge } from '@/components/ui/status-badge';
import { StudentAvatar } from '@/components/ui/student-avatar';
import { Skeleton } from '@/components/ui/form-controls';

interface ApplicationsTableProps {
  applications: Application[];
  role: Role;
  loading?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyAction?: React.ReactNode;
}

export function ApplicationsTable({
  applications,
  role,
  loading = false,
  emptyTitle = 'No applications found',
  emptyDescription = 'Try adjusting your search or filter criteria.',
  emptyAction,
}: ApplicationsTableProps) {
  const router = useRouter();
  const isUniversity = role === 'UNIVERSITY';

  if (loading) {
    return (
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
        <div className="divide-y divide-slate-100">
          {Array.from({ length: 5 }).map((_, idx) => (
            <div key={idx} className="flex items-center gap-4 px-5 py-4">
              <Skeleton className="h-10 w-10 rounded-full" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-44" />
                <Skeleton className="h-3 w-32" />
              </div>
              <Skeleton className="hidden sm:block h-4 w-40" />
              <Skeleton className="h-6 w-24 rounded-full" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (applications.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
          <Inbox className="h-6 w-6" />
        </div>
        <h3 className="mt-4 text-sm font-semibold text-slate-900">{emptyTitle}</h3>
        <p className="mt-1 max-w-sm text-sm text-slate-500">{emptyDescription}</p>
        {emptyAction && <div className="mt-5">{emptyAction}</div>}
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
      {/* Mobile Card List */}
      <div className="divide-y divide-slate-100 md:hidden">
        {applications.map((app) => (
          <button
            key={app.id}
            type="button"
            onClick={() => router.push(`/applications/${app.id}`)}
            className="w-full p-4 text-left transition-colors hover:bg-indigo-50/40 active:bg-indigo-50/60 cursor-pointer"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <StudentAvatar
                  src={app.pictureUrl}
                  firstName={app.firstName}
                  lastName={app.lastName}
                  size="md"
                />
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold text-slate-900">
                    {app.firstName} {app.lastName}
                  </div>
                  <div className="truncate text-xs text-slate-500">{app.email}</div>
                </div>
              </div>
              <StatusBadge status={app.status} />
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1 tabular-nums">
                <Phone className="h-3 w-3 text-slate-400" />
                {app.phone}
              </span>
              {isUniversity && (
                <span className="inline-flex items-center gap-1 truncate max-w-full">
                  <Building2 className="h-3 w-3 text-slate-400 shrink-0" />
                  <span className="truncate font-medium text-slate-700">
                    {app.agent?.name ?? 'Unknown Agent'}
                  </span>
                </span>
              )}
              <span className="ml-auto inline-flex items-center gap-1 text-indigo-600 font-medium">
                {formatDate(app.createdAt)}
                <ArrowUpRight className="h-3.5 w-3.5" />
              </span>
            </div>
          </button>
        ))}
      </div>

      {/* Desktop / Tablet Table */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <th className="px-4 py-3">Student</th>
              <th className="px-3 py-3">Contact</th>
              {isUniversity && <th className="px-3 py-3">Agent Name</th>}
              <th className="px-3 py-3">Status</th>
              <th className="px-3 py-3">Submitted</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {applications.map((app) => (
              <tr
                key={app.id}
                onClick={() => router.push(`/applications/${app.id}`)}
                className="group cursor-pointer transition-colors hover:bg-indigo-50/40"
              >
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2.5">
                    <StudentAvatar
                      src={app.pictureUrl}
                      firstName={app.firstName}
                      lastName={app.lastName}
                      size="md"
                    />
                    <div className="min-w-0">
                      <div className="truncate text-sm font-semibold text-slate-900 group-hover:text-indigo-700 transition-colors">
                        {app.firstName} {app.lastName}
                      </div>
                      <div className="text-[11px] text-slate-400 font-mono uppercase">
                        #{app.id.slice(-6)}
                      </div>
                    </div>
                  </div>
                </td>
                <td className="px-3 py-3">
                  <div className="space-y-0.5 text-xs text-slate-600">
                    <div className="flex items-center gap-1.5">
                      <Mail className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                      <span className="truncate max-w-[175px]">{app.email}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Phone className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                      <span className="tabular-nums whitespace-nowrap">{app.phone}</span>
                    </div>
                  </div>
                </td>
                {isUniversity && (
                  <td className="px-3 py-3">
                    <div className="flex items-center gap-2">
                      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
                        <Building2 className="h-3.5 w-3.5" />
                      </div>
                      <div className="min-w-0">
                        <div className="truncate max-w-[165px] text-xs font-semibold text-slate-800">
                          {app.agent?.name ?? 'Unknown Agent'}
                        </div>
                        <div className="truncate max-w-[165px] text-[11px] text-slate-400">
                          {app.agent?.email}
                        </div>
                      </div>
                    </div>
                  </td>
                )}
                <td className="px-3 py-3">
                  <StatusBadge status={app.status} />
                </td>
                <td className="px-3 py-3 text-xs text-slate-500 tabular-nums whitespace-nowrap">
                  {formatDate(app.createdAt)}
                </td>
                <td className="px-4 py-3 text-right whitespace-nowrap">
                  <span className="inline-flex items-center gap-1 rounded-lg border border-transparent px-2 py-1 text-xs font-medium text-indigo-600 transition-colors group-hover:border-indigo-200 group-hover:bg-white">
                    {isUniversity ? 'Review' : 'View / Edit'}
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
