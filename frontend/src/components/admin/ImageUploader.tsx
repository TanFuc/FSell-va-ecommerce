'use client';

import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { X, Upload, Loader2 } from 'lucide-react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { uploadApi, type UploadFolder } from '@/lib/api/upload.api';
import { cn } from '@/lib/utils/cn';

interface ImageUploaderProps {
  value: string[];
  onChange: (urls: string[]) => void;
  maxFiles?: number;
  folder: UploadFolder;
  className?: string;
}

export function ImageUploader({
  value,
  onChange,
  maxFiles = 10,
  folder,
  className,
}: ImageUploaderProps): React.JSX.Element {
  const [isUploading, setIsUploading] = useState(false);

  const onDrop = useCallback(
    async (acceptedFiles: File[]) => {
      if (acceptedFiles.length === 0) return;

      const remainingSlots = maxFiles - value.length;
      const filesToUpload = acceptedFiles.slice(0, remainingSlots);

      setIsUploading(true);
      try {
        const uploadPromises = filesToUpload.map((file) =>
          uploadApi.uploadImage(file, folder)
        );
        const results = await Promise.all(uploadPromises);
        const newUrls = results.map((r) => r.url);
        onChange([...value, ...newUrls]);
      } catch (error) {
        console.error('Upload failed:', error);
      } finally {
        setIsUploading(false);
      }
    },
    [value, onChange, maxFiles, folder]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.png', '.jpg', '.jpeg', '.gif', '.webp'],
    },
    maxFiles: maxFiles - value.length,
    disabled: isUploading || value.length >= maxFiles,
  });

  const removeImage = (index: number): void => {
    const newValue = [...value];
    newValue.splice(index, 1);
    onChange(newValue);
  };

  return (
    <div className={cn('space-y-4', className)}>
      {/* Preview */}
      {value.length > 0 && (
        <div className="grid grid-cols-4 gap-4">
          {value.map((url, index) => (
            <div
              key={index}
              className="relative aspect-square overflow-hidden rounded-lg border"
            >
              <Image
                src={url}
                alt={`Image ${index + 1}`}
                fill
                sizes="150px"
                className="object-cover"
              />
              <Button
                type="button"
                variant="destructive"
                size="icon"
                className="absolute right-1 top-1 h-6 w-6"
                onClick={() => removeImage(index)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>
      )}

      {/* Dropzone */}
      {value.length < maxFiles && (
        <div
          {...getRootProps()}
          className={cn(
            'flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed p-6 transition-colors',
            isDragActive
              ? 'border-primary bg-primary/5'
              : 'border-muted-foreground/25 hover:border-primary',
            isUploading && 'pointer-events-none opacity-50'
          )}
        >
          <input {...getInputProps()} />
          {isUploading ? (
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          ) : (
            <>
              <Upload className="mb-2 h-8 w-8 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">
                Kéo thả hình ảnh hoặc click để chọn
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Tối đa {maxFiles} hình ảnh
              </p>
            </>
          )}
        </div>
      )}
    </div>
  );
}
