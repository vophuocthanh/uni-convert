import { NextRequest, NextResponse } from 'next/server';
import {
  CONVERSION_MAPPINGS,
  type FileTypeKey,
  IMAGE_FORMATS,
  CONVERTIBLE_IMAGE_FORMATS,
  SPREADSHEET_FORMATS,
  PRESENTATION_FORMATS,
  MAMMOTH_STYLE_MAP,
} from '@/lib/constants';
import { getFileExtension, getFileNameWithoutExtension } from '@/lib/file-utils';
import {
  parsePdf,
  getFileTypeInfo,
  createErrorResponse,
  createDocxFromText,
  addPdfMetadata,
  createPdfFromHtml,
  createHtmlDocument,
} from '@/lib/conversion-utils';
import mammoth from 'mammoth';
import { jsPDF } from 'jspdf';
import sharp from 'sharp';
import { Packer } from 'docx';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;
    const sourceFormat = formData.get('sourceFormat') as FileTypeKey;
    const targetFormat = formData.get('targetFormat') as FileTypeKey;

    if (!file || !sourceFormat || !targetFormat) {
      return createErrorResponse('Missing required parameters', 400);
    }

    // Validate conversion is possible
    const availableFormats = CONVERSION_MAPPINGS[sourceFormat];
    if (!availableFormats || !availableFormats.includes(targetFormat)) {
      return createErrorResponse('Conversion not supported', 400);
    }

    // Read file as buffer
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Perform conversion based on formats
    let convertedBuffer: Buffer;
    let mimeType: string;
    let fileExtension: string;

    try {
      // DOCX to PDF
      if (sourceFormat === 'DOCX' && targetFormat === 'PDF') {
        const fileNameWithoutExt = getFileNameWithoutExtension(file.name);
        const result = await mammoth.convertToHtml(
          { buffer },
          {
            styleMap: MAMMOTH_STYLE_MAP,
            includeDefaultStyleMap: true,
            includeEmbeddedStyleMap: true,
          }
        );
        const htmlContent = createHtmlDocument(result.value, fileNameWithoutExt);
        const pdfBuffer = await createPdfFromHtml(htmlContent);
        convertedBuffer = await addPdfMetadata(pdfBuffer, fileNameWithoutExt, sourceFormat);
        const fileInfo = getFileTypeInfo(targetFormat);
        mimeType = fileInfo.mimeType;
        fileExtension = fileInfo.fileExtension;
      }
      // DOC to PDF
      else if (sourceFormat === 'DOC' && targetFormat === 'PDF') {
        return createErrorResponse(
          'DOC to PDF conversion is not yet supported. Please convert to DOCX first.',
          501
        );
      }
      // DOCX to TXT
      else if (sourceFormat === 'DOCX' && targetFormat === 'TXT') {
        const result = await mammoth.extractRawText({ buffer });
        convertedBuffer = Buffer.from(result.value, 'utf-8');
        const fileInfo = getFileTypeInfo(targetFormat);
        mimeType = fileInfo.mimeType;
        fileExtension = fileInfo.fileExtension;
      }
      // DOCX to RTF
      else if (sourceFormat === 'DOCX' && targetFormat === 'RTF') {
        return createErrorResponse('DOCX to RTF conversion is not yet supported.', 501);
      }
      // PDF to DOCX
      else if (sourceFormat === 'PDF' && targetFormat === 'DOCX') {
        const pdfData = await parsePdf(buffer);
        const doc = createDocxFromText(pdfData.text);
        const docxBuffer = await Packer.toBuffer(doc);
        convertedBuffer = Buffer.from(docxBuffer);
        const fileInfo = getFileTypeInfo(targetFormat);
        mimeType = fileInfo.mimeType;
        fileExtension = fileInfo.fileExtension;
      }
      // PDF to TXT
      else if (sourceFormat === 'PDF' && targetFormat === 'TXT') {
        const pdfData = await parsePdf(buffer);
        convertedBuffer = Buffer.from(pdfData.text, 'utf-8');
        const fileInfo = getFileTypeInfo(targetFormat);
        mimeType = fileInfo.mimeType;
        fileExtension = fileInfo.fileExtension;
      }
      // TXT to PDF
      else if (sourceFormat === 'TXT' && targetFormat === 'PDF') {
        const text = buffer.toString('utf-8');
        const doc = new jsPDF();
        const lines = doc.splitTextToSize(text, 180);
        doc.text(lines, 10, 10);
        const pdfBuffer = Buffer.from(doc.output('arraybuffer'));
        convertedBuffer = pdfBuffer;
        const fileInfo = getFileTypeInfo(targetFormat);
        mimeType = fileInfo.mimeType;
        fileExtension = fileInfo.fileExtension;
      }
      // TXT to DOCX
      else if (sourceFormat === 'TXT' && targetFormat === 'DOCX') {
        const text = buffer.toString('utf-8');
        const doc = createDocxFromText(text);
        const docxBuffer = await Packer.toBuffer(doc);
        convertedBuffer = Buffer.from(docxBuffer);
        const fileInfo = getFileTypeInfo(targetFormat);
        mimeType = fileInfo.mimeType;
        fileExtension = fileInfo.fileExtension;
      }
      // TXT to RTF
      else if (sourceFormat === 'TXT' && targetFormat === 'RTF') {
        return createErrorResponse('TXT to RTF conversion is not yet supported.', 501);
      }
      // RTF conversions
      else if (sourceFormat === 'RTF') {
        return createErrorResponse(
          `${sourceFormat} to ${targetFormat} conversion is not yet supported.`,
          501
        );
      }
      // Image to Image conversions
      else if (
        IMAGE_FORMATS.includes(sourceFormat as (typeof IMAGE_FORMATS)[number]) &&
        CONVERTIBLE_IMAGE_FORMATS.includes(
          targetFormat as (typeof CONVERTIBLE_IMAGE_FORMATS)[number]
        )
      ) {
        const sharpImage = sharp(buffer);
        if (targetFormat === 'JPG') {
          convertedBuffer = await sharpImage.jpeg().toBuffer();
        } else if (targetFormat === 'PNG') {
          convertedBuffer = await sharpImage.png().toBuffer();
        } else if (targetFormat === 'WEBP') {
          convertedBuffer = await sharpImage.webp().toBuffer();
        } else {
          throw new Error('Unsupported image target format');
        }
        const fileInfo = getFileTypeInfo(targetFormat);
        mimeType = fileInfo.mimeType;
        fileExtension = fileInfo.fileExtension;
      }
      // Image to PDF
      else if ([...IMAGE_FORMATS, 'SVG'].includes(sourceFormat) && targetFormat === 'PDF') {
        const imageBuffer = await sharp(buffer).jpeg().toBuffer();
        const doc = new jsPDF();
        const imgData = `data:image/jpeg;base64,${imageBuffer.toString('base64')}`;
        doc.addImage(imgData, 'JPEG', 10, 10, 190, 0);
        const pdfBuffer = Buffer.from(doc.output('arraybuffer'));
        convertedBuffer = pdfBuffer;
        const fileInfo = getFileTypeInfo(targetFormat);
        mimeType = fileInfo.mimeType;
        fileExtension = fileInfo.fileExtension;
      }
      // SVG to PNG/JPG
      else if (sourceFormat === 'SVG' && ['PNG', 'JPG'].includes(targetFormat)) {
        const sharpImage = sharp(buffer);
        convertedBuffer =
          targetFormat === 'PNG'
            ? await sharpImage.png().toBuffer()
            : await sharpImage.jpeg().toBuffer();
        const fileInfo = getFileTypeInfo(targetFormat);
        mimeType = fileInfo.mimeType;
        fileExtension = fileInfo.fileExtension;
      }
      // Spreadsheet conversions
      else if (SPREADSHEET_FORMATS.includes(sourceFormat as (typeof SPREADSHEET_FORMATS)[number])) {
        return createErrorResponse(
          'Spreadsheet conversion is not yet implemented. Please install xlsx library.',
          501
        );
      }
      // Presentation conversions
      else if (
        PRESENTATION_FORMATS.includes(sourceFormat as (typeof PRESENTATION_FORMATS)[number])
      ) {
        return createErrorResponse('Presentation conversion is not yet implemented.', 501);
      }
      // Default: return original file (for unsupported conversions)
      else {
        convertedBuffer = buffer;
        const fileInfo = getFileTypeInfo(targetFormat);
        mimeType = fileInfo.mimeType;
        fileExtension = fileInfo.fileExtension;
      }
    } catch (conversionError) {
      const errorMessage =
        conversionError instanceof Error ? conversionError.message : 'Unknown error';
      return createErrorResponse(`Conversion failed: ${errorMessage}`, 500);
    }

    // Return converted file
    const fileName = file.name.replace(getFileExtension(file.name), fileExtension);

    return new NextResponse(convertedBuffer as unknown as BodyInit, {
      status: 200,
      headers: {
        'Content-Type': mimeType,
        'Content-Disposition': `attachment; filename="${fileName}"`,
      },
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
    return createErrorResponse(errorMessage, 500);
  }
}
