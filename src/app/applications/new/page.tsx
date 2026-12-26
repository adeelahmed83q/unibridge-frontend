'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, CheckCircle2, ShieldAlert } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/context/auth-context';
import { ApiError, applicationsApi } from '@/lib/api';
import { studentFormSchema, type StudentFormValues } from '@/lib/validators';
import { AppShell } from '@/components/layout/app-shell';
import { PhotoUpload } from '@/components/applications/photo-upload';
import { Button } from '@/components/ui/button';
import { Input, Label } from '@/components/ui/form-controls';

export default function NewApplicationPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState<string | undefined>();
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<StudentFormValues>({
    resolver: zodResolver(studentFormSchema),
  });

  useEffect(() => {
    if (!photoFile) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(photoFile);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [photoFile]);

  const onSubmit = async (values: StudentFormValues) => {
    if (!photoFile) {
      setPhotoError('Please upload a student picture before submitting.');
      return;
    }
    setPhotoError(undefined);
    setSubmitting(true);

    try {
      const formData = new FormData();
      formData.append('firstName', values.firstName);
      formData.append('lastName', values.lastName);
      formData.append('email', values.email);
      formData.append('phone', values.phone);
      formData.append('picture', photoFile);

      const { application } = await applicationsApi.create(formData);
      toast.success('Student application submitted successfully!');
      router.push(`/applications/${application.id}`);
    } catch (err) {
      toast.error(
        err instanceof ApiError ? err.message : 'Could not submit student application.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (!loading && user?.role === 'UNIVERSITY') {
    return (
      <AppShell>
        <div className="mx-auto max-w-lg rounded-2xl border border-amber-200 bg-white p-8 text-center shadow-xs">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-50 text-amber-600">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-lg font-bold text-slate-900">Agent Access Only</h1>
          <p className="mt-1.5 text-sm text-slate-500">
            University admissions accounts review and update application statuses, while educational agents submit new applications.
          </p>
          <div className="mt-6">
            <Link href="/applications">
              <Button>View All Applications</Button>
            </Link>
          </div>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="mx-auto max-w-2xl space-y-6">
        <div>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 mb-3"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to dashboard
          </Link>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Create Student Application
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Complete all 5 required student details to submit directly to the university admissions office.
          </p>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs space-y-6"
        >
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="firstName">
                First Name <span className="text-rose-500">*</span>
              </Label>
              <Input id="firstName" placeholder="e.g., Ayesha" {...register('firstName')} />
              {errors.firstName && (
                <p className="text-xs font-medium text-rose-600">{errors.firstName.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="lastName">
                Last Name <span className="text-rose-500">*</span>
              </Label>
              <Input id="lastName" placeholder="e.g., Malik" {...register('lastName')} />
              {errors.lastName && (
                <p className="text-xs font-medium text-rose-600">{errors.lastName.message}</p>
              )}
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="email">
                Email Address <span className="text-rose-500">*</span>
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="ayesha.malik@student.edu"
                {...register('email')}
              />
              {errors.email && (
                <p className="text-xs font-medium text-rose-600">{errors.email.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="phone">
                Phone Number <span className="text-rose-500">*</span>
              </Label>
              <Input
                id="phone"
                type="tel"
                placeholder="+92 300 5550101"
                {...register('phone')}
              />
              {errors.phone && (
                <p className="text-xs font-medium text-rose-600">{errors.phone.message}</p>
              )}
            </div>
          </div>

          <PhotoUpload
            previewUrl={previewUrl}
            onFileSelect={(file) => {
              setPhotoFile(file);
              if (file) setPhotoError(undefined);
            }}
            error={photoError}
            required
          />

          <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-3 border-t border-slate-100 pt-5">
            <Link href="/applications">
              <Button variant="outline" className="w-full sm:w-auto" disabled={submitting}>
                Cancel
              </Button>
            </Link>
            <Button type="submit" size="lg" className="w-full sm:w-auto" disabled={submitting}>
              <CheckCircle2 className="h-4 w-4" />
              {submitting ? 'Submitting application...' : 'Submit Application'}
            </Button>
          </div>
        </form>
      </div>
    </AppShell>
  );
}
