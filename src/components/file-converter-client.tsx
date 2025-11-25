'use client';

import * as React from 'react';
import { FileUpload } from '@/components/file-upload';
import { FormatSelector } from '@/components/format-selector';
import { ConversionButton } from '@/components/conversion-button';
import { useFileConversion } from '@/hooks/use-file-conversion';
import { getFileType, validateFile } from '@/lib/file-utils';
import { type FileTypeKey } from '@/lib/constants';

export const FileConverterClient = () => {
  const [file, setFile] = React.useState<File | null>(null);
  const [sourceFormat, setSourceFormat] = React.useState<FileTypeKey | null>(null);
  const [targetFormat, setTargetFormat] = React.useState<FileTypeKey | null>(null);
  const [fileError, setFileError] = React.useState<string | null>(null);

  const {
    isConverting,
    progress,
    error: conversionError,
    convertedFile,
    convert,
    reset,
  } = useFileConversion();

  const handleFileSelect = (selectedFile: File | null) => {
    setFile(selectedFile);
    setFileError(null);

    if (selectedFile) {
      const validation = validateFile(selectedFile);
      if (!validation.valid) {
        setFileError(validation.error || 'Invalid file');
        setSourceFormat(null);
        setTargetFormat(null);
        return;
      }

      const detectedType = getFileType(selectedFile);
      setSourceFormat(detectedType);

      // Reset target format when file changes
      setTargetFormat(null);
    } else {
      setSourceFormat(null);
      setTargetFormat(null);
    }

    // Reset conversion state when file changes
    reset();
  };

  const handleFileTypeDetected = (fileType: FileTypeKey | null) => {
    setSourceFormat(fileType);
    if (fileType) {
      setTargetFormat(null);
    }
  };

  const handleConvert = async () => {
    if (!file || !sourceFormat || !targetFormat) return;
    await convert(file, sourceFormat, targetFormat);
  };

  return (
    <div className='space-y-6'>
      {/* File Upload */}
      <FileUpload
        file={file}
        onFileSelect={handleFileSelect}
        onFileTypeDetected={handleFileTypeDetected}
        error={fileError}
      />

      {/* Format Selector */}
      {file && sourceFormat && (
        <FormatSelector
          sourceFormat={sourceFormat}
          targetFormat={targetFormat}
          onSourceFormatChange={setSourceFormat}
          onTargetFormatChange={setTargetFormat}
          disabled={isConverting}
        />
      )}

      {/* Conversion Button */}
      {file && sourceFormat && targetFormat && (
        <ConversionButton
          file={file}
          sourceFormat={sourceFormat}
          targetFormat={targetFormat}
          isConverting={isConverting}
          progress={progress}
          onConvert={handleConvert}
          convertedFile={convertedFile}
          error={conversionError}
        />
      )}
    </div>
  );
};
