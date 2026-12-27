'use client';

import React, { useCallback, useRef, useState } from 'react';
import { ImagePlus, RotateCcw, Trash2, UploadCloud } from 'lucide-react';
import { cn } from '@/lib/utils';

const MAX_FILE_BYTES = 4 * 1024 * 1024; // 4 MB
const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

interface PhotoUploadProps {
  previewUrl: string | null;
  onFileSelect: (file: File | null) => void;
  error?: string;
  label?: string;
  required?: boolean;
  canRemove?: boolean;
  removeLabel?: string;
}

export function PhotoUpload({
  previewUrl,
  onFileSelect,
  error,
  label = 'Student Picture',
  required = false,
  canRemove = true,
  removeLabel = 'Remove',
}: PhotoUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const handleFile = useCallback(
    (file: File | undefined | null) => {
      if (!file) return;
      if (!ACCEPTED_TYPES.includes(file.type)) {
        setLocalError('Please upload a JPG, PNG, or WebP image.');
        return;
      }
      if (file.size > MAX_FILE_BYTES) {
        setLocalError('Image must be smaller than 4 MB.');
        return;
      }
      setLocalError(null);
      onFileSelect(file);
    },
    [onFileSelect]
  );

  const displayError = localError || error;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold tracking-wide text-slate-700">
          {label}
          {required && <span className="ml-0.5 text-rose-500">*</span>}
        </span>
        <span className="text-[11px] text-slate-400">JPG, PNG, WebP · Max 4 MB</span>
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          handleFile(e.dataTransfer.files?.[0]);
        }}
        className={cn(
          'relative flex flex-col sm:flex-row items-center gap-4 rounded-xl border-2 border-dashed p-4 transition-colors',
          dragging
            ? 'border-indigo-500 bg-indigo-50/50'
            : displayError
              ? 'border-rose-300 bg-rose-50/30'
              : 'border-slate-200 bg-slate-50/50 hover:border-slate-300'
        )}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={(e) => handleFile(e.target.files?.[0])}
        />

        {previewUrl ? (
          <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={previewUrl}
              alt="Student preview"
              className="h-full w-full object-cover"
            />
          </div>
        ) : (
          <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-400">
            <ImagePlus className="h-7 w-7" />
          </div>
        )}

        <div className="flex-1 text-center sm:text-left">
          <p className="text-sm font-medium text-slate-800">
            {previewUrl ? 'Photo selected' : 'Drop student photo here, or browse'}
          </p>
          <p className="mt-0.5 text-xs text-slate-500">
            Clear headshot recommended for university admissions records.
          </p>
          <div className="mt-3 flex flex-wrap justify-center sm:justify-start gap-2">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-xs hover:bg-slate-50 cursor-pointer"
            >
              <UploadCloud className="h-3.5 w-3.5" />
              {previewUrl ? 'Change photo' : 'Choose file'}
            </button>
            {previewUrl && canRemove && (
              <button
                type="button"
                onClick={() => {
                  if (inputRef.current) inputRef.current.value = '';
                  setLocalError(null);
                  onFileSelect(null);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-white px-3 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50 cursor-pointer"
              >
                {removeLabel === 'Revert' ? (
                  <RotateCcw className="h-3.5 w-3.5" />
                ) : (
                  <Trash2 className="h-3.5 w-3.5" />
                )}
                {removeLabel}
              </button>
            )}
          </div>
        </div>
      </div>

      {displayError && <p className="text-xs font-medium text-rose-600">{displayError}</p>}
    </div>
  );
}
