'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  GraduationCap,
  ShieldCheck,
  UserRound,
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/context/auth-context';
import { ApiError } from '@/lib/api';
import { loginSchema, type LoginFormValues } from '@/lib/validators';
import { Button } from '@/components/ui/button';
import { Input, Label } from '@/components/ui/form-controls';

const DEMO_ACCOUNTS = [
  {
    label: 'University Admissions',
    subtitle: 'View all agents & update statuses',
    email: 'admissions@unibridge.edu',
    password: 'University123!',
    icon: Building2,
    badge: 'UNIVERSITY',
    badgeClass: 'bg-slate-900 text-white',
  },
  {
    label: 'Agent 1 · Sara Khan',
    subtitle: 'GlobalEdu · Submit & edit students',
    email: 'sara.khan@globaledu.com',
    password: 'Agent123!',
    icon: UserRound,
    badge: 'AGENT',
    badgeClass: 'bg-indigo-100 text-indigo-700',
  },
  {
    label: 'Agent 2 · Omar Ali',
    subtitle: 'HorizonPath · Isolated agent view',
    email: 'omar.ali@horizonpath.com',
    password: 'Agent123!',
    icon: UserRound,
    badge: 'AGENT',
    badgeClass: 'bg-indigo-100 text-indigo-700',
  },
];

export default function LoginPage() {
  const { user, loading, login } = useAuth();
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  useEffect(() => {
    if (!loading && user) {
      router.replace('/dashboard');
    }
  }, [loading, user, router]);

  const performLogin = async (email: string, password: string) => {
    setSubmitting(true);
    try {
      const loggedInUser = await login(email, password);
      toast.success(`Welcome back, ${loggedInUser.name}`);
      router.replace('/dashboard');
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Unable to sign in. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const onSubmit = (values: LoginFormValues) => performLogin(values.email, values.password);

  return (
    <div className="min-h-screen grid lg:grid-cols-12 bg-slate-50">
      {/* Left Brand Column */}
      <div className="hidden lg:flex lg:col-span-5 flex-col justify-between bg-slate-900 p-10 xl:p-12 text-white relative overflow-hidden">
        <div className="absolute -top-24 -right-24 h-72 w-72 rounded-full bg-indigo-600/25 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-sky-500/20 blur-3xl pointer-events-none" />

        <div className="relative flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div>
            <div className="text-base font-bold tracking-tight">UniBridge</div>
            <div className="text-xs text-slate-400">Admissions &amp; Agent Portal</div>
          </div>
        </div>

        <div className="relative space-y-6">
          <h1 className="text-3xl xl:text-4xl font-bold tracking-tight leading-[1.15]">
            Connecting educational agents and universities with clarity.
          </h1>
          <p className="text-sm leading-relaxed text-slate-300 max-w-md">
            Submit complete student profiles with photo verification, track every application
            in real time, and review cross-agent admissions pipelines from one unified workspace.
          </p>

          <div className="space-y-3 pt-2">
            {[
              'Role-isolated portals for Agents and University Admissions',
              'Cloud-hosted student photography with instant preview',
              'Complete status audit trail across every admissions decision',
            ].map((item) => (
              <div key={item} className="flex items-start gap-2.5 text-sm text-slate-200">
                <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="relative flex items-center gap-2 text-xs text-slate-400 border-t border-slate-800 pt-5">
          <ShieldCheck className="h-4 w-4 text-indigo-400 shrink-0" />
          <span>Secured with JWT authentication, RBAC &amp; encrypted PostgreSQL storage</span>
        </div>
      </div>

      {/* Right Sign In Column */}
      <div className="flex lg:col-span-7 items-center justify-center px-4 py-10 sm:px-8">
        <div className="w-full max-w-md space-y-6">
          <div className="flex items-center gap-2.5 lg:hidden">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white">
              <GraduationCap className="h-5 w-5" />
            </div>
            <span className="text-lg font-bold tracking-tight text-slate-900">UniBridge</span>
          </div>

          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              Sign in to your portal
            </h2>
            <p className="mt-1.5 text-sm text-slate-500">
              Enter your credentials to access your Agent or University workspace.
            </p>
          </div>

          <form
            onSubmit={handleSubmit(onSubmit)}
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4"
          >
            <div className="space-y-1.5">
              <Label htmlFor="email">Email Address</Label>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="you@agency.com"
                {...register('email')}
              />
              {errors.email && (
                <p className="text-xs font-medium text-rose-600">{errors.email.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                placeholder="••••••••"
                {...register('password')}
              />
              {errors.password && (
                <p className="text-xs font-medium text-rose-600">{errors.password.message}</p>
              )}
            </div>

            <Button type="submit" className="w-full" size="lg" disabled={submitting}>
              {submitting ? 'Signing in...' : 'Sign in'}
              {!submitting && <ArrowRight className="h-4 w-4" />}
            </Button>

            <p className="text-center text-xs text-slate-500 pt-1">
              New educational agent?{' '}
              <Link
                href="/register"
                className="font-semibold text-indigo-600 hover:text-indigo-700"
              >
                Create an agent account
              </Link>
            </p>
          </form>

          {/* 1-Click Demo Logins */}
          <div className="space-y-2.5">
            <div className="flex items-center gap-3">
              <div className="h-px flex-1 bg-slate-200" />
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Quick Demo Access
              </span>
              <div className="h-px flex-1 bg-slate-200" />
            </div>

            <div className="grid gap-2">
              {DEMO_ACCOUNTS.map((demo) => {
                const Icon = demo.icon;
                return (
                  <button
                    key={demo.email}
                    type="button"
                    disabled={submitting}
                    onClick={() => {
                      setValue('email', demo.email);
                      setValue('password', demo.password);
                      void performLogin(demo.email, demo.password);
                    }}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-left transition-all hover:border-indigo-300 hover:bg-indigo-50/30 disabled:opacity-60 cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="truncate text-sm font-semibold text-slate-900">
                          {demo.label}
                        </div>
                        <div className="truncate text-xs text-slate-500">{demo.subtitle}</div>
                      </div>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold tracking-wider ${demo.badgeClass}`}
                    >
                      {demo.badge}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
