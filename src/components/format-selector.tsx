'use client';

import * as React from 'react';
import { ArrowRight } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent } from '@/components/ui/card';
import { FILE_TYPES, CONVERSION_MAPPINGS, type FileTypeKey } from '@/lib/constants';

interface FormatSelectorProps {
  sourceFormat: FileTypeKey | null;
  targetFormat: FileTypeKey | null;
  onSourceFormatChange: (format: FileTypeKey | null) => void;
  onTargetFormatChange: (format: FileTypeKey | null) => void;
  disabled?: boolean;
}

export const FormatSelector = ({
  sourceFormat,
  targetFormat,
  onSourceFormatChange,
  onTargetFormatChange,
  disabled,
}: FormatSelectorProps) => {
  const availableTargetFormats = React.useMemo(() => {
    if (!sourceFormat) return [];
    return CONVERSION_MAPPINGS[sourceFormat] || [];
  }, [sourceFormat]);

  const handleSourceChange = (value: string) => {
    const format = value as FileTypeKey;
    onSourceFormatChange(format);

    // Reset target format if it's not available for new source
    if (targetFormat && !CONVERSION_MAPPINGS[format]?.includes(targetFormat)) {
      onTargetFormatChange(null);
    }
  };

  const handleTargetChange = (value: string) => {
    onTargetFormatChange(value as FileTypeKey);
  };

  return (
    <Card>
      <CardContent className='p-6'>
        <div className='flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between'>
          <div className='flex flex-1 flex-col gap-2'>
            <label className='text-sm font-medium text-muted-foreground'>Định dạng nguồn</label>
            <Select
              value={sourceFormat || ''}
              onValueChange={handleSourceChange}
              disabled={disabled}
            >
              <SelectTrigger className='w-full'>
                <SelectValue placeholder='Chọn định dạng nguồn' />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(FILE_TYPES).map(([key, type]) => (
                  <SelectItem key={key} value={key}>
                    {type.label} ({key})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className='flex items-center justify-center'>
            <ArrowRight className='size-5 text-muted-foreground' />
          </div>

          <div className='flex flex-1 flex-col gap-2'>
            <label className='text-sm font-medium text-muted-foreground'>Định dạng đích</label>
            <Select
              value={targetFormat || ''}
              onValueChange={handleTargetChange}
              disabled={disabled || !sourceFormat || availableTargetFormats.length === 0}
            >
              <SelectTrigger className='w-full'>
                <SelectValue placeholder='Chọn định dạng đích' />
              </SelectTrigger>
              <SelectContent>
                {availableTargetFormats.length > 0 ? (
                  availableTargetFormats.map((formatKey) => {
                    const type = FILE_TYPES[formatKey];
                    return (
                      <SelectItem key={formatKey} value={formatKey}>
                        {type.label} ({formatKey})
                      </SelectItem>
                    );
                  })
                ) : (
                  <div className='px-2 py-1.5 text-sm text-muted-foreground'>
                    Chọn định dạng nguồn trước
                  </div>
                )}
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
