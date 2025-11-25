import { FileTypeKey } from '@/lib/constants';

export interface FileConversionState {
  file: File | null;
  sourceFormat: FileTypeKey | null;
  targetFormat: FileTypeKey | null;
  isConverting: boolean;
  progress: number;
  error: string | null;
  convertedFile: File | null;
  downloadUrl: string | null;
}

export interface ConversionResponse {
  success: boolean;
  file?: Blob;
  error?: string;
  fileName?: string;
}

export interface FileInfo {
  name: string;
  size: number;
  type: string;
  lastModified: number;
}
