'use client';

import { useState, useCallback } from 'react';
import { type FileTypeKey } from '@/lib/constants';

interface UseFileConversionReturn {
  isConverting: boolean;
  progress: number;
  error: string | null;
  convertedFile: Blob | null;
  downloadUrl: string | null;
  convert: (file: File, sourceFormat: FileTypeKey, targetFormat: FileTypeKey) => Promise<void>;
  reset: () => void;
}

export const useFileConversion = (): UseFileConversionReturn => {
  const [isConverting, setIsConverting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [convertedFile, setConvertedFile] = useState<Blob | null>(null);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);

  const convert = useCallback(
    async (file: File, sourceFormat: FileTypeKey, targetFormat: FileTypeKey) => {
      setIsConverting(true);
      setProgress(0);
      setError(null);
      setConvertedFile(null);
      setDownloadUrl(null);

      try {
        // Simulate progress
        const progressInterval = setInterval(() => {
          setProgress((prev) => {
            if (prev >= 90) {
              clearInterval(progressInterval);
              return 90;
            }
            return prev + 10;
          });
        }, 200);

        const formData = new FormData();
        formData.append('file', file);
        formData.append('sourceFormat', sourceFormat);
        formData.append('targetFormat', targetFormat);

        const response = await fetch('/api/convert', {
          method: 'POST',
          body: formData,
        });

        clearInterval(progressInterval);
        setProgress(100);

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({ error: 'Conversion failed' }));
          throw new Error(errorData.error || 'Conversion failed');
        }

        const blob = await response.blob();
        setConvertedFile(blob);

        const url = URL.createObjectURL(blob);
        setDownloadUrl(url);

        // Clean up URL after a delay
        setTimeout(() => {
          if (url) {
            URL.revokeObjectURL(url);
          }
        }, 60000);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An unknown error occurred');
        setProgress(0);
      } finally {
        setIsConverting(false);
      }
    },
    []
  );

  const reset = useCallback(() => {
    setIsConverting(false);
    setProgress(0);
    setError(null);
    setConvertedFile(null);
    if (downloadUrl) {
      URL.revokeObjectURL(downloadUrl);
    }
    setDownloadUrl(null);
  }, [downloadUrl]);

  return {
    isConverting,
    progress,
    error,
    convertedFile,
    downloadUrl,
    convert,
    reset,
  };
};
