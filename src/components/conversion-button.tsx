'use client';

import * as React from 'react';
import { Download, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Card, CardContent } from '@/components/ui/card';
import { downloadFile } from '@/lib/file-utils';
import { getFileNameWithoutExtension } from '@/lib/file-utils';
import { FILE_TYPES, type FileTypeKey } from '@/lib/constants';

interface ConversionButtonProps {
  file: File | null;
  sourceFormat: FileTypeKey | null;
  targetFormat: FileTypeKey | null;
  isConverting: boolean;
  progress: number;
  onConvert: () => void;
  convertedFile: Blob | null;
  error: string | null;
}

export const ConversionButton = ({
  file,
  sourceFormat,
  targetFormat,
  isConverting,
  progress,
  onConvert,
  convertedFile,
  error,
}: ConversionButtonProps) => {
  const canConvert = file && sourceFormat && targetFormat && !isConverting;

  const handleDownload = () => {
    if (!convertedFile || !file || !targetFormat) return;

    const baseFileName = getFileNameWithoutExtension(file.name);
    const targetExtension = FILE_TYPES[targetFormat].extensions[0];
    const newFileName = `${baseFileName}${targetExtension}`;

    downloadFile(convertedFile, newFileName);
  };

  return (
    <div className='flex flex-col gap-4'>
      <Button
        onClick={onConvert}
        disabled={!canConvert}
        size='lg'
        className='w-full'
        aria-label='Convert file'
      >
        {isConverting ? (
          <>
            <Loader2 className='size-4 animate-spin' />
            Đang chuyển đổi...
          </>
        ) : (
          'Chuyển đổi File'
        )}
      </Button>

      {isConverting && (
        <Card>
          <CardContent className='p-4'>
            <div className='flex flex-col gap-2'>
              <div className='flex items-center justify-between text-sm'>
                <span className='text-muted-foreground'>Tiến trình</span>
                <span className='font-medium'>{progress}%</span>
              </div>
              <Progress value={progress} />
            </div>
          </CardContent>
        </Card>
      )}

      {convertedFile && !isConverting && (
        <Card>
          <CardContent className='p-4'>
            <div className='flex flex-col gap-3'>
              <p className='text-sm font-medium text-green-600 dark:text-green-400'>
                Chuyển đổi thành công!
              </p>
              <Button
                onClick={handleDownload}
                variant='outline'
                className='w-full'
                aria-label='Download converted file'
              >
                <Download className='size-4' />
                Tải file đã chuyển đổi
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {error && !isConverting && (
        <Card>
          <CardContent className='p-4'>
            <p className='text-sm text-destructive'>{error}</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
