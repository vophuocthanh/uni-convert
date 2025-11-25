import { FileText } from 'lucide-react';
import { FileConverterClient } from '@/components/file-converter-client';

export default function Home() {
  return (
    <div className='flex min-h-screen flex-col items-center justify-center bg-background p-4'>
      <main className='w-full max-w-4xl space-y-6'>
        {/* Header */}
        <div className='flex flex-col items-center gap-4 text-center'>
          <div className='flex size-16 items-center justify-center rounded-full bg-primary/10'>
            <FileText className='size-8 text-primary' />
          </div>
          <div className='space-y-2'>
            <h1 className='text-4xl font-bold tracking-tight'>Uni Convert</h1>
            <p className='text-lg text-muted-foreground'>
              Chuyển đổi file từ định dạng này sang định dạng khác một cách dễ dàng
            </p>
          </div>
        </div>

        {/* File Converter Client Component */}
        <FileConverterClient />

        {/* Info Section */}
        <div className='rounded-lg border bg-muted/50 p-6'>
          <h2 className='mb-4 text-lg font-semibold'>Hướng dẫn sử dụng</h2>
          <ol className='list-inside list-decimal space-y-2 text-sm text-muted-foreground'>
            <li>Chọn hoặc kéo thả file cần chuyển đổi vào khu vực upload</li>
            <li>Chọn định dạng nguồn (tự động phát hiện) và định dạng đích</li>
            <li>Nhấn nút &quot;Chuyển đổi File&quot; để bắt đầu quá trình chuyển đổi</li>
            <li>Tải file đã chuyển đổi về máy sau khi hoàn tất</li>
          </ol>
        </div>
      </main>
    </div>
  );
}
