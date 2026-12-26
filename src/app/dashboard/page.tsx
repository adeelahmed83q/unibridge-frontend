'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, FilePlus2, FolderKanban, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/context/auth-context';
import { ApiError, applicationsApi } from '@/lib/api';
import type { Application, ApplicationStats } from '@/types';
import { AppShell } from '@/components/layout/app-shell';
import { KpiCards } from '@/components/applications/kpi-cards';
import { ApplicationsTable } from '@/components/applications/applications-table';
import { Button } from '@/components/ui/button';

const EMPTY_STATS: ApplicationStats = {
  total: 0,
  pending: 0,
  underReview: 0,
  accepted: 0,
  rejected: 0,
};

export default function DashboardPage() {
  const { user } = useAuth();
  const [recent, setRecent] = useState<Application[]>([]);
  const [stats, setStats] = useState<ApplicationStats>(EMPTY_STATS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    let active = true;

    applicationsApi
      .list({ page: 1, limit: 5, sortBy: 'createdAt', sortOrder: 'desc' })
      .then((res) => {
        if (!active) return;
        setRecent(res.items);
        setStats(res.stats);
      })
      .catch((err) => {
        if (!active) return;
        toast.error(err instanceof ApiError ? err.message : 'Failed to load dashboard overview');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user]);

  const isAgent = user?.role === 'AGENT';

  return (
    <AppShell>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700 mb-2">
              <Sparkles className="h-3 w-3" />
              {isAgent ? 'Educational Agent Workspace' : 'University Admissions Workspace'}
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Welcome back, {user?.name?.split(' ')[0]}
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              {isAgent
                ? 'Submit new student applications or manage and edit your existing submissions.'
                : 'Review incoming student applications from all educational agents and update admission statuses.'}
            </p>
          </div>
          {isAgent ? (
            <Link href="/applications/new">
              <Button size="lg">
                <FilePlus2 className="h-4 w-4" />
                Create Application
              </Button>
            </Link>
          ) : (
            <Link href="/applications">
              <Button size="lg">
                <FolderKanban className="h-4 w-4" />
                Review All Applications
              </Button>
            </Link>
          )}
        </div>

        {/* KPI Row */}
        <KpiCards stats={stats} loading={loading} />

        {/* Agent Primary Action Hub (explicitly mirrors the 2 core portal actions) */}
        {isAgent && (
          <div className="grid sm:grid-cols-2 gap-4">
            <Link
              href="/applications/new"
              className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition-all hover:border-indigo-300 hover:shadow-sm"
            >
              <div>
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-xs">
                  <FilePlus2 className="h-5 w-5" />
                </div>
                <h2 className="mt-4 text-lg font-bold text-slate-900 group-hover:text-indigo-700 transition-colors">
                  Create Application
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Submit a new student profile with contact details and a verified headshot photo.
                </p>
              </div>
              <div className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600">
                Start submission
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </div>
            </Link>

            <Link
              href="/applications"
              className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition-all hover:border-indigo-300 hover:shadow-sm"
            >
              <div>
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-900 text-white shadow-xs">
                  <FolderKanban className="h-5 w-5" />
                </div>
                <h2 className="mt-4 text-lg font-bold text-slate-900 group-hover:text-indigo-700 transition-colors">
                  View Applications
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Browse your submitted students in a searchable table, view status updates, and edit details.
                </p>
              </div>
              <div className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900 group-hover:text-indigo-600">
                Open applications table
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </div>
            </Link>
          </div>
        )}

        {/* Recent Applications */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">
              {isAgent ? 'Recent Submissions' : 'Latest Incoming Applications'}
            </h2>
            <Link
              href="/applications"
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
            >
              View all
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <ApplicationsTable
            applications={recent}
            role={user?.role ?? 'AGENT'}
            loading={loading}
            emptyTitle={
              isAgent ? 'No applications submitted yet' : 'No student applications received yet'
            }
            emptyDescription={
              isAgent
                ? 'Submit your first student application to see it tracked right here.'
                : 'Once educational agents submit student applications, they will appear here.'
            }
            emptyAction={
              isAgent ? (
                <Link href="/applications/new">
                  <Button>
                    <FilePlus2 className="h-4 w-4" />
                    Create first application
                  </Button>
                </Link>
              ) : undefined
            }
          />
        </section>
      </div>
    </AppShell>
  );
}
