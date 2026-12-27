'use client';

import React, { Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import {
  Building2,
  ChevronLeft,
  ChevronRight,
  Download,
  FilePlus2,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/context/auth-context';
import { ApiError, applicationsApi } from '@/lib/api';
import { cn, formatDate, STATUS_META, STATUS_OPTIONS } from '@/lib/utils';
import type {
  AgentSummary,
  Application,
  ApplicationStats,
  ApplicationStatus,
  Pagination,
} from '@/types';
import { AppShell } from '@/components/layout/app-shell';
import { ApplicationsTable } from '@/components/applications/applications-table';
import { Button } from '@/components/ui/button';
import { Input, Skeleton } from '@/components/ui/form-controls';

const EMPTY_STATS: ApplicationStats = {
  total: 0,
  pending: 0,
  underReview: 0,
  accepted: 0,
  rejected: 0,
};

const PAGE_SIZE_OPTIONS = [5, 10, 20] as const;

type SortBy = 'createdAt' | 'firstName' | 'status';
type SortOrder = 'asc' | 'desc';

function parseStatus(raw: string | null): ApplicationStatus | '' {
  if (raw && STATUS_OPTIONS.includes(raw as ApplicationStatus)) {
    return raw as ApplicationStatus;
  }
  return '';
}

function parseLimit(raw: string | null): number {
  const n = Number(raw);
  return PAGE_SIZE_OPTIONS.includes(n as (typeof PAGE_SIZE_OPTIONS)[number]) ? n : 5;
}

function parsePage(raw: string | null): number {
  const n = Number(raw);
  return Number.isInteger(n) && n >= 1 ? n : 1;
}

function parseSortBy(raw: string | null): SortBy {
  return raw === 'firstName' || raw === 'status' || raw === 'createdAt' ? raw : 'createdAt';
}

function parseSortOrder(raw: string | null): SortOrder {
  return raw === 'asc' || raw === 'desc' ? raw : 'desc';
}

function ApplicationsListContent() {
  const { user } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const isAgent = user?.role === 'AGENT';

  const [applications, setApplications] = useState<Application[]>([]);
  const [agents, setAgents] = useState<AgentSummary[]>([]);
  const [stats, setStats] = useState<ApplicationStats>(EMPTY_STATS);
  const [loading, setLoading] = useState(true);

  const [searchInput, setSearchInput] = useState(() => searchParams.get('search') ?? '');
  const [search, setSearch] = useState(() => (searchParams.get('search') ?? '').trim());
  const [statusFilter, setStatusFilter] = useState<ApplicationStatus | ''>(() =>
    parseStatus(searchParams.get('status'))
  );
  const [agentFilter, setAgentFilter] = useState<string>(() => searchParams.get('agentId') ?? '');
  const [sortBy, setSortBy] = useState<SortBy>(() => parseSortBy(searchParams.get('sortBy')));
  const [sortOrder, setSortOrder] = useState<SortOrder>(() =>
    parseSortOrder(searchParams.get('sortOrder'))
  );
  const [page, setPage] = useState<number>(() => parsePage(searchParams.get('page')));
  const [limit, setLimit] = useState<number>(() => parseLimit(searchParams.get('limit')));

  const [pagination, setPagination] = useState<Pagination>({
    page,
    limit,
    total: 0,
    totalPages: 1,
  });

  // Sync active filters & pagination to URL so refresh/share preserves state
  useEffect(() => {
    const qs = new URLSearchParams();
    if (page > 1) qs.set('page', String(page));
    if (limit !== 5) qs.set('limit', String(limit));
    if (search) qs.set('search', search);
    if (statusFilter) qs.set('status', statusFilter);
    if (agentFilter) qs.set('agentId', agentFilter);
    if (sortBy !== 'createdAt') qs.set('sortBy', sortBy);
    if (sortOrder !== 'desc') qs.set('sortOrder', sortOrder);

    const query = qs.toString();
    const nextUrl = query ? `${pathname}?${query}` : pathname;
    router.replace(nextUrl, { scroll: false });
  }, [page, limit, search, statusFilter, agentFilter, sortBy, sortOrder, pathname, router]);

  // Debounce search input to reduce unnecessary API requests
  useEffect(() => {
    const trimmed = searchInput.trim();
    if (trimmed === search) return;
    const timer = setTimeout(() => {
      setSearch(trimmed);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput, search]);

  const fetchList = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const res = await applicationsApi.list({
        page,
        limit,
        search,
        status: statusFilter,
        agentId: !isAgent && agentFilter ? agentFilter : undefined,
        sortBy,
        sortOrder,
      });
      setApplications(res.items);
      if (res.agents) setAgents(res.agents);
      setStats(res.stats);
      setPagination(res.pagination);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Unable to fetch applications');
    } finally {
      setLoading(false);
    }
  }, [user, isAgent, page, limit, search, statusFilter, agentFilter, sortBy, sortOrder]);

  useEffect(() => {
    void fetchList();
  }, [fetchList]);

  const hasFilters = Boolean(search || statusFilter || agentFilter);

  const exportCsv = () => {
    if (applications.length === 0) {
      toast.error('No applications to export.');
      return;
    }
    const escapeCell = (val: string) => `"${val.replaceAll('"', '""')}"`;
    const headers = isAgent
      ? ['First Name', 'Last Name', 'Email', 'Phone', 'Status', 'Submitted']
      : ['First Name', 'Last Name', 'Email', 'Phone', 'Agent', 'Status', 'Submitted'];

    const rows = applications.map((app) => {
      const base = [
        app.firstName,
        app.lastName,
        app.email,
        app.phone,
        ...(isAgent ? [] : [app.agent?.name ?? '']),
        STATUS_META[app.status].label,
        formatDate(app.createdAt),
      ];
      return base.map(escapeCell).join(',');
    });

    const csv = [headers.map(escapeCell).join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `unibridge-applications-page-${pagination.page}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`Exported ${applications.length} rows to CSV.`);
  };

  const pageNumbers = useMemo(() => {
    const total = pagination.totalPages;
    if (total <= 7) {
      return Array.from({ length: total }, (_, i) => i + 1);
    }
    const pages: Array<number | 'ellipsis'> = [1];
    const start = Math.max(2, pagination.page - 1);
    const end = Math.min(total - 1, pagination.page + 1);

    if (start > 2) pages.push('ellipsis');
    for (let p = start; p <= end; p++) pages.push(p);
    if (end < total - 1) pages.push('ellipsis');
    pages.push(total);
    return pages;
  }, [pagination.page, pagination.totalPages]);

  const resetFilters = () => {
    setSearchInput('');
    setSearch('');
    setStatusFilter('');
    setAgentFilter('');
    setPage(1);
  };

  return (
    <AppShell>
      <div className="space-y-5">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              {isAgent ? 'My Applications' : 'All Applications'}
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              {isAgent
                ? 'Search, filter, and click any student to view or edit.'
                : 'Review applications from all agents and update statuses.'}
            </p>
          </div>
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Button
              variant="outline"
              onClick={exportCsv}
              disabled={loading || applications.length === 0}
              className="flex-1 sm:flex-none"
            >
              <Download className="h-4 w-4" />
              Export CSV
            </Button>
            {isAgent && (
              <Link href="/applications/new" className="flex-1 sm:flex-none">
                <Button className="w-full sm:w-auto">
                  <FilePlus2 className="h-4 w-4" />
                  Create Application
                </Button>
              </Link>
            )}
          </div>
        </div>

        {/* Responsive Filter Toolbar */}
        <div className="rounded-xl border border-slate-200 bg-white p-3.5 sm:p-4 shadow-xs space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-3">
            <div className="relative flex-1 min-w-0">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder={
                  isAgent
                    ? 'Search name, email, or phone...'
                    : 'Search student, email, phone, or agent...'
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

            <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
              {!isAgent && agents.length > 0 && (
                <div className="relative flex-1 sm:flex-none sm:w-44">
                  <Building2 className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <select
                    aria-label="Filter by agent"
                    value={agentFilter}
                    onChange={(e) => {
                      setAgentFilter(e.target.value);
                      setPage(1);
                    }}
                    className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-7 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
                  >
                    <option value="">All agents</option>
                    {agents.map((agent) => (
                      <option key={agent.id} value={agent.id}>
                        {agent.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="relative flex-1 sm:flex-none sm:w-44">
                <SlidersHorizontal className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <select
                  aria-label="Sort applications"
                  value={`${sortBy}:${sortOrder}`}
                  onChange={(e) => {
                    const [nextBy, nextOrder] = e.target.value.split(':') as [SortBy, SortOrder];
                    setSortBy(nextBy);
                    setSortOrder(nextOrder);
                    setPage(1);
                  }}
                  className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-7 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
                >
                  <option value="createdAt:desc">Newest first</option>
                  <option value="createdAt:asc">Oldest first</option>
                  <option value="firstName:asc">Name (A–Z)</option>
                  <option value="firstName:desc">Name (Z–A)</option>
                  <option value="status:asc">Status</option>
                </select>
              </div>

              {hasFilters && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={resetFilters}
                  className="h-10 shrink-0 px-3 text-xs text-slate-600"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Reset</span>
                </Button>
              )}
            </div>
          </div>

          {/* Status Filter Pills: single scrollable strip on mobile, wrapped on tablet/desktop */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5 sm:flex-wrap sm:overflow-visible sm:pb-0 -mx-3.5 px-3.5 sm:mx-0 sm:px-0">
            <button
              type="button"
              onClick={() => {
                setStatusFilter('');
                setPage(1);
              }}
              className={cn(
                'shrink-0 whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer tabular-nums',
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
                    'shrink-0 whitespace-nowrap inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer tabular-nums',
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
          </div>
        </div>

        {/* Table (desktop) / Cards (mobile) */}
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
                : 'Applications submitted by agents will show up here.'
          }
          emptyAction={
            isAgent && !hasFilters ? (
              <Link href="/applications/new">
                <Button>
                  <FilePlus2 className="h-4 w-4" />
                  Create Application
                </Button>
              </Link>
            ) : hasFilters ? (
              <Button variant="outline" onClick={resetFilters}>
                Reset filters
              </Button>
            ) : undefined
          }
        />

        {/* Pagination Footer */}
        {!loading && pagination.total > 0 && (
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-600 shadow-xs">
            <div className="flex flex-wrap items-center justify-between sm:justify-start gap-3">
              <span className="tabular-nums">
                Showing{' '}
                <strong className="text-slate-900">
                  {(pagination.page - 1) * pagination.limit + 1}
                </strong>
                –
                <strong className="text-slate-900">
                  {Math.min(pagination.page * pagination.limit, pagination.total)}
                </strong>{' '}
                of <strong className="text-slate-900">{pagination.total}</strong>
              </span>

              <label className="inline-flex items-center gap-1.5 text-slate-500">
                <span>Rows</span>
                <select
                  aria-label="Rows per page"
                  value={limit}
                  onChange={(e) => {
                    setLimit(Number(e.target.value));
                    setPage(1);
                  }}
                  className="h-7 rounded-md border border-slate-200 bg-white px-2 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
                >
                  {PAGE_SIZE_OPTIONS.map((size) => (
                    <option key={size} value={size}>
                      {size}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="flex items-center justify-center sm:justify-end gap-1.5">
              <Button
                variant="outline"
                size="sm"
                disabled={pagination.page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                aria-label="Previous page"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Prev</span>
              </Button>

              <div className="flex items-center gap-1">
                {pageNumbers.map((item, idx) =>
                  item === 'ellipsis' ? (
                    <span key={`e-${idx}`} className="px-1.5 text-slate-400">
                      …
                    </span>
                  ) : (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setPage(item)}
                      aria-current={pagination.page === item ? 'page' : undefined}
                      className={cn(
                        'h-8 min-w-8 rounded-lg border px-2 text-xs font-semibold tabular-nums transition-colors cursor-pointer',
                        pagination.page === item
                          ? 'border-indigo-600 bg-indigo-600 text-white'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      )}
                    >
                      {item}
                    </button>
                  )
                )}
              </div>

              <Button
                variant="outline"
                size="sm"
                disabled={pagination.page >= pagination.totalPages}
                onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
                aria-label="Next page"
              >
                <span className="hidden sm:inline">Next</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}

export default function ApplicationsListPage() {
  return (
    <Suspense
      fallback={
        <AppShell>
          <div className="space-y-5">
            <Skeleton className="h-8 w-52" />
            <Skeleton className="h-24 w-full rounded-xl" />
            <Skeleton className="h-80 w-full rounded-xl" />
          </div>
        </AppShell>
      }
    >
      <ApplicationsListContent />
    </Suspense>
  );
}
