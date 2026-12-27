'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  ArrowLeft,
  Building2,
  Calendar,
  CheckCircle2,
  History,
  Lock,
  Mail,
  Phone,
  Save,
  Trash2,
  X,
  ZoomIn,
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/context/auth-context';
import { ApiError, applicationsApi } from '@/lib/api';
import { cn, formatDate, formatDateTime, STATUS_META, STATUS_OPTIONS } from '@/lib/utils';
import { studentFormSchema, type StudentFormValues } from '@/lib/validators';
import type { Application, ApplicationStatus } from '@/types';
import { AppShell } from '@/components/layout/app-shell';
import { ConfirmDialog } from '@/components/applications/confirm-dialog';
import { PhotoUpload } from '@/components/applications/photo-upload';
import { Button } from '@/components/ui/button';
import { Input, Label, Skeleton, Textarea } from '@/components/ui/form-controls';
import { StatusBadge } from '@/components/ui/status-badge';
import { StudentAvatar } from '@/components/ui/student-avatar';

export default function ApplicationDetailPage() {
  const { user } = useAuth();
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const appId = params.id;

  const [application, setApplication] = useState<Application | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Agent edit state
  const [newPhotoFile, setNewPhotoFile] = useState<File | null>(null);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string | null>(null);
  const [savingEdit, setSavingEdit] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  // University status state
  const [selectedStatus, setSelectedStatus] = useState<ApplicationStatus>('PENDING');
  const [statusNote, setStatusNote] = useState('');
  const [savingStatus, setSavingStatus] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<StudentFormValues>({
    resolver: zodResolver(studentFormSchema),
  });

  useEffect(() => {
    if (!user || !appId) return;
    let active = true;

    applicationsApi
      .getById(appId)
      .then(({ application: data }) => {
        if (!active) return;
        setApplication(data);
        setSelectedStatus(data.status);
        setPhotoPreviewUrl(data.pictureUrl);
        reset({
          firstName: data.firstName,
          lastName: data.lastName,
          email: data.email,
          phone: data.phone,
        });
      })
      .catch((err) => {
        if (!active) return;
        setErrorMsg(
          err instanceof ApiError ? err.message : 'Unable to load this student application.'
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user, appId, reset]);

  useEffect(() => {
    if (!newPhotoFile) {
      if (application) setPhotoPreviewUrl(application.pictureUrl);
      return;
    }
    const url = URL.createObjectURL(newPhotoFile);
    setPhotoPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [newPhotoFile, application]);

  const handleAgentSave = async (values: StudentFormValues) => {
    if (!application) return;
    setSavingEdit(true);
    try {
      const formData = new FormData();
      formData.append('firstName', values.firstName);
      formData.append('lastName', values.lastName);
      formData.append('email', values.email);
      formData.append('phone', values.phone);
      if (newPhotoFile) {
        formData.append('picture', newPhotoFile);
      }

      const { application: updated } = await applicationsApi.update(application.id, formData);
      setApplication(updated);
      setNewPhotoFile(null);
      setPhotoPreviewUrl(updated.pictureUrl);
      reset({
        firstName: updated.firstName,
        lastName: updated.lastName,
        email: updated.email,
        phone: updated.phone,
      });
      toast.success('Student details updated successfully.');
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Failed to update application.');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDelete = async () => {
    if (!application) return;
    setDeleting(true);
    try {
      await applicationsApi.remove(application.id);
      toast.success('Application deleted.');
      router.replace('/applications');
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Failed to delete application.');
      setDeleting(false);
    }
  };

  const handleUniversityStatusSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!application) return;
    setSavingStatus(true);
    try {
      const { application: updated } = await applicationsApi.updateStatus(application.id, {
        status: selectedStatus,
        note: statusNote.trim() || undefined,
      });
      setApplication(updated);
      setStatusNote('');
      toast.success(`Application marked as ${STATUS_META[updated.status].label}.`);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Failed to update status.');
    } finally {
      setSavingStatus(false);
    }
  };

  const isUniversity = user?.role === 'UNIVERSITY';
  const isLocked =
    !isUniversity &&
    (application?.status === 'ACCEPTED' || application?.status === 'REJECTED');
  const canSaveStatus =
    Boolean(application) &&
    (selectedStatus !== application!.status || statusNote.trim().length > 0);
  const canSaveEdit = isDirty || Boolean(newPhotoFile);

  if (loading) {
    return (
      <AppShell>
        <div className="space-y-6">
          <Skeleton className="h-5 w-36" />
          <Skeleton className="h-36 w-full rounded-2xl" />
          <div className="grid lg:grid-cols-3 gap-6">
            <Skeleton className="lg:col-span-2 h-96 rounded-2xl" />
            <Skeleton className="h-96 rounded-2xl" />
          </div>
        </div>
      </AppShell>
    );
  }

  if (errorMsg || !application) {
    return (
      <AppShell>
        <div className="mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-xs">
          <h1 className="text-lg font-bold text-slate-900">Application Unavailable</h1>
          <p className="mt-1.5 text-sm text-slate-500">
            {errorMsg || 'This application could not be found.'}
          </p>
          <div className="mt-6">
            <Link href="/applications">
              <Button variant="outline">
                <ArrowLeft className="h-4 w-4" />
                Back to Applications
              </Button>
            </Link>
          </div>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <Link
          href="/applications"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to applications
        </Link>

        {/* Student Profile Hero Card */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center gap-5">
            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              title="Click to zoom photo"
              className="group relative shrink-0 rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-500/40 cursor-zoom-in"
            >
              <StudentAvatar
                src={application.pictureUrl}
                firstName={application.firstName}
                lastName={application.lastName}
                size="xl"
                className="rounded-2xl transition-transform group-hover:scale-[1.02]"
              />
              <span className="absolute bottom-1.5 right-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-slate-900/75 text-white opacity-0 transition-opacity group-hover:opacity-100">
                <ZoomIn className="h-3.5 w-3.5" />
              </span>
            </button>
            <div className="flex-1 min-w-0 space-y-2">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                  {application.firstName} {application.lastName}
                </h1>
                <StatusBadge status={application.status} />
              </div>

              <div className="flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-slate-600">
                <span className="inline-flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5 text-slate-400" />
                  {application.email}
                </span>
                <span className="inline-flex items-center gap-1.5 tabular-nums">
                  <Phone className="h-3.5 w-3.5 text-slate-400" />
                  {application.phone}
                </span>
                <span className="inline-flex items-center gap-1.5 tabular-nums">
                  <Calendar className="h-3.5 w-3.5 text-slate-400" />
                  Submitted {formatDate(application.createdAt)}
                </span>
              </div>

              <div className="inline-flex items-center gap-2 rounded-lg bg-slate-50 border border-slate-200/80 px-2.5 py-1 text-xs text-slate-600">
                <Building2 className="h-3.5 w-3.5 text-indigo-500" />
                <span>
                  Agent: <strong className="text-slate-900">{application.agent.name}</strong>
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Main Split Grid */}
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Left Primary Column */}
          <div className="lg:col-span-2 space-y-6">
            {isUniversity ? (
              /* University Review & Status Panel */
              <form
                onSubmit={handleUniversityStatusSave}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-5"
              >
                <div>
                  <h2 className="text-base font-bold text-slate-900">Update Admission Status</h2>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Select a new status for this student. Changes are logged in the audit timeline and visible to the submitting agent.
                  </p>
                </div>

                <div className="grid sm:grid-cols-2 gap-3">
                  {STATUS_OPTIONS.map((status) => {
                    const meta = STATUS_META[status];
                    const selected = selectedStatus === status;
                    return (
                      <button
                        key={status}
                        type="button"
                        onClick={() => setSelectedStatus(status)}
                        className={cn(
                          'flex flex-col items-start rounded-xl border p-3.5 text-left transition-all cursor-pointer',
                          selected
                            ? 'border-indigo-600 bg-indigo-50/50 ring-2 ring-indigo-500/15'
                            : 'border-slate-200 bg-white hover:border-slate-300'
                        )}
                      >
                        <div className="flex w-full items-center justify-between">
                          <span className="text-sm font-semibold text-slate-900">{meta.label}</span>
                          <span
                            className={cn(
                              'h-2.5 w-2.5 rounded-full',
                              meta.dotClass,
                              selected && 'ring-4 ring-indigo-100'
                            )}
                          />
                        </div>
                        <span className="mt-1 text-xs text-slate-500">{meta.description}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="statusNote">Review Note (optional)</Label>
                  <Textarea
                    id="statusNote"
                    rows={3}
                    value={statusNote}
                    onChange={(e) => setStatusNote(e.target.value)}
                    placeholder="Add context for this decision (e.g., documents verified, IELTS score confirmed, etc.)..."
                  />
                </div>

                <div className="flex justify-end border-t border-slate-100 pt-4">
                  <Button type="submit" size="lg" disabled={savingStatus || !canSaveStatus}>
                    <CheckCircle2 className="h-4 w-4" />
                    {savingStatus ? 'Updating status...' : 'Save Status Update'}
                  </Button>
                </div>
              </form>
            ) : isLocked ? (
              /* Read-only view once decision is finalized */
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-5">
                <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white border border-slate-200 text-slate-500">
                    <Lock className="h-4 w-4" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-slate-900">
                      Application {STATUS_META[application.status].label} — Locked
                    </h2>
                    <p className="mt-0.5 text-xs text-slate-500">
                      A final decision has been recorded by the university admissions office, so
                      editing and deletion are disabled.
                    </p>
                  </div>
                </div>

                <dl className="grid sm:grid-cols-2 gap-4 text-sm">
                  <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-3.5">
                    <dt className="text-xs font-medium text-slate-500">First Name</dt>
                    <dd className="mt-1 font-semibold text-slate-900">{application.firstName}</dd>
                  </div>
                  <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-3.5">
                    <dt className="text-xs font-medium text-slate-500">Last Name</dt>
                    <dd className="mt-1 font-semibold text-slate-900">{application.lastName}</dd>
                  </div>
                  <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-3.5">
                    <dt className="text-xs font-medium text-slate-500">Email Address</dt>
                    <dd className="mt-1 font-semibold text-slate-900 break-all">
                      {application.email}
                    </dd>
                  </div>
                  <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-3.5">
                    <dt className="text-xs font-medium text-slate-500">Phone Number</dt>
                    <dd className="mt-1 font-semibold text-slate-900 tabular-nums">
                      {application.phone}
                    </dd>
                  </div>
                </dl>
              </div>
            ) : (
              /* Agent View & Edit Form */
              <form
                onSubmit={handleSubmit(handleAgentSave)}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-5"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h2 className="text-base font-bold text-slate-900">Edit Student Details</h2>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Update any student information or replace their headshot photo.
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setDeleteOpen(true)}
                    className="text-rose-600 border-rose-200 hover:bg-rose-50 hover:text-rose-700"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </Button>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="firstName">First Name</Label>
                    <Input id="firstName" {...register('firstName')} />
                    {errors.firstName && (
                      <p className="text-xs font-medium text-rose-600">
                        {errors.firstName.message}
                      </p>
                    )}
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="lastName">Last Name</Label>
                    <Input id="lastName" {...register('lastName')} />
                    {errors.lastName && (
                      <p className="text-xs font-medium text-rose-600">{errors.lastName.message}</p>
                    )}
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="email">Email Address</Label>
                    <Input id="email" type="email" {...register('email')} />
                    {errors.email && (
                      <p className="text-xs font-medium text-rose-600">{errors.email.message}</p>
                    )}
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input id="phone" type="tel" {...register('phone')} />
                    {errors.phone && (
                      <p className="text-xs font-medium text-rose-600">{errors.phone.message}</p>
                    )}
                  </div>
                </div>

                <PhotoUpload
                  label="Student Picture (replace optional)"
                  previewUrl={photoPreviewUrl}
                  canRemove={Boolean(newPhotoFile)}
                  removeLabel="Revert"
                  onFileSelect={(file) => {
                    setNewPhotoFile(file);
                    if (!file) setPhotoPreviewUrl(application.pictureUrl);
                  }}
                />

                <div className="flex justify-end border-t border-slate-100 pt-4">
                  <Button type="submit" size="lg" disabled={savingEdit || !canSaveEdit}>
                    <Save className="h-4 w-4" />
                    {savingEdit ? 'Saving changes...' : 'Save Changes'}
                  </Button>
                </div>
              </form>
            )}
          </div>

          {/* Right Audit Trail Timeline */}
          <aside className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs h-fit space-y-4">
            <div className="flex items-center gap-2">
              <History className="h-4 w-4 text-indigo-600" />
              <h2 className="text-base font-bold text-slate-900">Status History</h2>
            </div>

            {application.statusHistory && application.statusHistory.length > 0 ? (
              <ol className="relative space-y-5 border-l border-slate-200 pl-5 ml-1.5">
                {application.statusHistory.map((entry) => (
                  <li key={entry.id} className="relative">
                    <span
                      className={cn(
                        'absolute -left-[25px] top-1 h-2.5 w-2.5 rounded-full ring-4 ring-white',
                        STATUS_META[entry.toStatus].dotClass
                      )}
                    />
                    <div className="space-y-1">
                      <StatusBadge status={entry.toStatus} />
                      {entry.note && (
                        <p className="text-xs leading-relaxed text-slate-600">{entry.note}</p>
                      )}
                      <p className="text-[11px] text-slate-400 tabular-nums">
                        {entry.changedBy.name} · {formatDateTime(entry.createdAt)}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-xs text-slate-500">No status changes recorded yet.</p>
            )}
          </aside>
        </div>
      </div>

      <ConfirmDialog
        open={deleteOpen}
        title="Delete student application?"
        description={`This will permanently remove ${application.firstName} ${application.lastName}'s application and uploaded photo. This action cannot be undone.`}
        confirmLabel="Delete Application"
        loading={deleting}
        onClose={() => setDeleteOpen(false)}
        onConfirm={() => void handleDelete()}
      />

      {/* Full-size Photo Lightbox */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-xs"
          onClick={() => setLightboxOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Student photo preview"
        >
          <div
            className="relative max-w-lg w-full rounded-2xl bg-white p-3 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              aria-label="Close photo preview"
              className="absolute right-5 top-5 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-slate-900/70 text-white hover:bg-slate-900 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={application.pictureUrl}
              alt={`${application.firstName} ${application.lastName}`}
              className="max-h-[75vh] w-full rounded-xl object-contain bg-slate-50"
            />
            <p className="mt-2.5 px-1 text-center text-sm font-semibold text-slate-800">
              {application.firstName} {application.lastName}
            </p>
          </div>
        </div>
      )}
    </AppShell>
  );
}
