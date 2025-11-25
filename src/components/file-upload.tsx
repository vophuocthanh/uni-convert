'use client';

import * as React from 'react';
import { Upload, File, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { formatFileSize, validateFile, getFileType } from '@/lib/file-utils';
import { ACCEPTED_FILE_TYPES, MAX_FILE_SIZE } from '@/lib/constants';
import type { FileTypeKey } from '@/lib/constants';

interface FileUploadProps {
  file: File | null;
  onFileSelect: (file: File | null) => void;
  onFileTypeDetected?: (fileType: FileTypeKey | null) => void;
  error?: string | null;
}

export const FileUpload = ({ file, onFileSelect, onFileTypeDetected, error }: FileUploadProps) => {
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = React.useState(false);

  const handleFileChange = (selectedFile: File | null) => {
    if (!selectedFile) {
      onFileSelect(null);
      onFileTypeDetected?.(null);
      return;
    }

    const validation = validateFile(selectedFile);
    if (!validation.valid) {
      onFileSelect(null);
      onFileTypeDetected?.(null);
      return;
    }

    const fileType = getFileType(selectedFile);
    onFileSelect(selectedFile);
    onFileTypeDetected?.(fileType);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile) {
      handleFileChange(droppedFile);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0] || null;
    handleFileChange(selectedFile);
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation();
    onFileSelect(null);
    onFileTypeDetected?.(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <Card>
      <CardContent className='p-6'>
        <div
          className={cn(
            'relative flex flex-col items-center justify-center rounded-lg border-2 border-dashed transition-colors',
            isDragging ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50',
            error && 'border-destructive',
            file && 'border-primary bg-primary/5'
          )}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <input
            ref={fileInputRef}
            type='file'
            accept={ACCEPTED_FILE_TYPES}
            onChange={handleInputChange}
            className='hidden'
            aria-label='File upload input'
          />

          {file ? (
            <div className='flex w-full items-center justify-between p-6'>
              <div className='flex items-center gap-4'>
                <div className='flex size-12 items-center justify-center rounded-lg bg-primary/10'>
                  <File className='size-6 text-primary' />
                </div>
                <div className='flex flex-col'>
                  <p className='text-sm font-medium'>{file.name}</p>
                  <p className='text-xs text-muted-foreground'>{formatFileSize(file.size)}</p>
                </div>
              </div>
              <Button
                type='button'
                variant='ghost'
                size='icon'
                onClick={handleRemove}
                aria-label='Remove file'
              >
                <X className='size-4' />
              </Button>
            </div>
          ) : (
            <div className='flex flex-col items-center gap-4 p-12 text-center'>
              <div className='flex size-16 items-center justify-center rounded-full bg-primary/10'>
                <Upload className='size-8 text-primary' />
              </div>
              <div className='flex flex-col gap-2'>
                <p className='text-sm font-medium'>Kéo thả file vào đây hoặc click để chọn</p>
                <p className='text-xs text-muted-foreground'>
                  Tối đa {formatFileSize(MAX_FILE_SIZE)}
                </p>
              </div>
              <Button
                type='button'
                variant='outline'
                onClick={handleClick}
                aria-label='Select file'
              >
                Chọn File
              </Button>
            </div>
          )}

          {error && <div className='mt-2 text-sm text-destructive'>{error}</div>}
        </div>
      </CardContent>
    </Card>
  );
};
