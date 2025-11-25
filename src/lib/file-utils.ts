import { FILE_TYPES, FileTypeKey, MAX_FILE_SIZE } from './constants';

export const getFileType = (file: File): FileTypeKey | null => {
  const extension = getFileExtension(file.name);

  for (const [key, type] of Object.entries(FILE_TYPES)) {
    if (type.extensions.some((ext) => ext.toLowerCase() === extension.toLowerCase())) {
      return key as FileTypeKey;
    }
  }

  // Fallback to MIME type check
  for (const [key, type] of Object.entries(FILE_TYPES)) {
    if (type.mime === file.type) {
      return key as FileTypeKey;
    }
  }

  return null;
};

export const getFileExtension = (fileName: string): string => {
  const lastDot = fileName.lastIndexOf('.');
  return lastDot !== -1 ? fileName.substring(lastDot) : '';
};

export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';

  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
};

export const validateFile = (file: File): { valid: boolean; error?: string } => {
  if (file.size > MAX_FILE_SIZE) {
    return {
      valid: false,
      error: `File size exceeds maximum limit of ${formatFileSize(MAX_FILE_SIZE)}`,
    };
  }

  const fileType = getFileType(file);
  if (!fileType) {
    return {
      valid: false,
      error: 'Unsupported file type. Please select a supported file format.',
    };
  }

  return { valid: true };
};

export const createDownloadUrl = (blob: Blob): string => {
  const url = URL.createObjectURL(blob);
  return url;
};

export const downloadFile = (blob: Blob, fileName: string): void => {
  const url = createDownloadUrl(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export const getFileNameWithoutExtension = (fileName: string): string => {
  const lastDot = fileName.lastIndexOf('.');
  return lastDot !== -1 ? fileName.substring(0, lastDot) : fileName;
};
