'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ChevronLeft,
  ChevronRight,
  FilePlus2,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/context/auth-context';
import { ApiError, applicationsApi } from '@/lib/api';
import { cn, STATUS_META, STATUS_OPTIONS } from '@/lib/utils';
import type { Application, ApplicationStats, ApplicationStatus, Pagination } from '@/types';
import { AppShell } from '@/components/layout/app-shell';
import { ApplicationsTable } from '@/components/applications/applications-table';
import { KpiCards } from '@/components/applications/kpi-cards';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/form-controls';

const EMPTY_STATS: ApplicationStats = {
  total: 0,
  pending: 0,
  underReview: 0,
  accepted: 0,
  rejected: 0,
};

export default function ApplicationsListPage() {
  const { user } = useAuth();
  const isAgent = user?.role === 'AGENT';

  const [applications, setApplications] = useState<Application[]>([]);
  const [stats, setStats] = useState<ApplicationStats>(EMPTY_STATS);
  const [pagination, setPagination] = useState<Pagination>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);

  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<ApplicationStatus | ''>('');
  const [sortBy, setSortBy] = useState<'createdAt' | 'firstName' | 'status'>('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);

  // Debounce search input to reduce unnecessary API requests
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const fetchList = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const res = await applicationsApi.list({
        page,
        limit: 10,
        search,
        status: statusFilter,
        sortBy,
        sortOrder,
      });
      setApplications(res.items);
      setStats(res.stats);
      setPagination(res.pagination);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Unable to fetch applications');
    } finally {
      setLoading(false);
    }
  }, [user, page, search, statusFilter, sortBy, sortOrder]);

  useEffect(() => {
    void fetchList();
  }, [fetchList]);

  const hasFilters = Boolean(search || statusFilter);

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              {isAgent ? 'My Student Applications' : 'All Student Applications'}
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              {isAgent
                ? 'Click any student row to view details or edit submitted information.'
                : 'Showing applications across all educational agents. Click any row to review and update status.'}
            </p>
          </div>
          {isAgent && (
            <Link href="/applications/new">
              <Button>
                <FilePlus2 className="h-4 w-4" />
                Create Application
              </Button>
            </Link>
          )}
        </div>

        {/* KPI Cards */}
        <KpiCards stats={stats} loading={loading && pagination.total === 0} />

        {/* Filter Toolbar */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs space-y-4">
          <div className="flex flex-col md:flex-row md:items-center gap-3">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder={
                  isAgent
                    ? 'Search by student name, email, or phone...'
                    : 'Search by student name, email, phone, or agent name...'
                }
                className="pl-9 pr-9"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={() => setSearchInput('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
                  aria-label="Clear search"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <SlidersHorizontal className="h-4 w-4 text-slate-400" />
              <select
                value={`${sortBy}:${sortOrder}`}
                onChange={(e) => {
                  const [nextBy, nextOrder] = e.target.value.split(':') as [
                    'createdAt' | 'firstName' | 'status',
                    'asc' | 'desc',
                  ];
                  setSortBy(nextBy);
                  setSortOrder(nextOrder);
                  setPage(1);
                }}
                className="h-10 rounded-lg border border-slate-200 bg-white pl-3 pr-7 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
              >
                <option value="createdAt:desc">Newest first</option>
                <option value="createdAt:asc">Oldest first</option>
                <option value="firstName:asc">Name (A–Z)</option>
                <option value="firstName:desc">Name (Z–A)</option>
                <option value="status:asc">Status</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setStatusFilter('');
                setPage(1);
              }}
              className={cn(
                'rounded-full border px-3 py-1 text-xs font-medium transition-colors cursor-pointer',
                statusFilter === ''
                  ? 'border-slate-900 bg-slate-900 text-white'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              )}
            >
              All ({stats.total})
            </button>
            {STATUS_OPTIONS.map((status) => {
              const count =
                status === 'PENDING'
                  ? stats.pending
                  : status === 'UNDER_REVIEW'
                    ? stats.underReview
                    : status === 'ACCEPTED'
                      ? stats.accepted
                      : stats.rejected;
              const active = statusFilter === status;

              return (
                <button
                  key={status}
                  type="button"
                  onClick={() => {
                    setStatusFilter(status);
                    setPage(1);
                  }}
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors cursor-pointer',
                    active
                      ? 'border-indigo-600 bg-indigo-600 text-white'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  )}
                >
                  {!active && (
                    <span className={cn('h-1.5 w-1.5 rounded-full', STATUS_META[status].dotClass)} />
                  )}
                  {STATUS_META[status].label} ({count})
                </button>
              );
            })}
            {hasFilters && (
              <button
                type="button"
                onClick={() => {
                  setSearchInput('');
                  setSearch('');
                  setStatusFilter('');
                  setPage(1);
                }}
                className="ml-auto text-xs font-medium text-indigo-600 hover:text-indigo-700 cursor-pointer"
              >
                Reset filters
              </button>
            )}
          </div>
        </div>

        {/* Table */}
        <ApplicationsTable
          applications={applications}
          role={user?.role ?? 'AGENT'}
          loading={loading}
          emptyTitle={hasFilters ? 'No matching applications' : 'No applications yet'}
          emptyDescription={
            hasFilters
              ? 'No student records matched your current search or status filter.'
              : isAgent
                ? 'Submit your first student application using the Create Application button.'
                : 'Applications submitted by agents will show up in this table.'
          }
          emptyAction={
            isAgent && !hasFilters ? (
              <Link href="/applications/new">
                <Button>
                  <FilePlus2 className="h-4 w-4" />
                  Create Application
                </Button>
              </Link>
            ) : undefined
          }
        />

        {/* Pagination */}
        {!loading && pagination.total > 0 && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-600 shadow-xs">
            <span className="tabular-nums">
              Showing{' '}
              <strong className="text-slate-900">
                {(pagination.page - 1) * pagination.limit + 1}
              </strong>
              –
              <strong className="text-slate-900">
                {Math.min(pagination.page * pagination.limit, pagination.total)}
              </strong>{' '}
              of <strong className="text-slate-900">{pagination.total}</strong> applications
            </span>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={pagination.page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Previous
              </Button>
              <span className="px-2 font-medium text-slate-700 tabular-nums">
                Page {pagination.page} of {pagination.totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={pagination.page >= pagination.totalPages}
                onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
              >
                Next
                <ChevronRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
