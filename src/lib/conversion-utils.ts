import {
  FILE_TYPES,
  FileTypeKey,
  APP_NAME,
  PUPPETEER_LAUNCH_OPTIONS,
  PDF_PAGE_OPTIONS,
  HTML_TO_PDF_STYLES,
} from './constants';
import { NextResponse } from 'next/server';
import { Document, Paragraph, TextRun } from 'docx';
import { PDFDocument } from 'pdf-lib';
import puppeteer from 'puppeteer';

// Conversion helper functions (server-only)
export const parsePdf = async (buffer: Buffer): Promise<{ text: string }> => {
  const pdfParseModule = await import('pdf-parse');
  const parser =
    (pdfParseModule as unknown as { default?: (buffer: Buffer) => Promise<{ text: string }> })
      .default ?? (pdfParseModule as unknown as (buffer: Buffer) => Promise<{ text: string }>);

  if (typeof parser === 'function') {
    return parser(buffer);
  }
  throw new Error('Failed to load pdf-parse');
};

export const getFileTypeInfo = (targetFormat: FileTypeKey) => ({
  mimeType: FILE_TYPES[targetFormat].mime,
  fileExtension: FILE_TYPES[targetFormat].extensions[0],
});

export const createErrorResponse = (message: string, status: number = 400) =>
  NextResponse.json({ success: false, error: message }, { status });

export const createDocxFromText = (text: string): Document =>
  new Document({
    sections: [
      {
        children: [
          new Paragraph({
            children: [new TextRun(text)],
          }),
        ],
      },
    ],
  });

export const addPdfMetadata = async (
  pdfBuffer: Buffer,
  title: string,
  sourceFormat: FileTypeKey
): Promise<Buffer> => {
  const pdfDoc = await PDFDocument.load(pdfBuffer);
  pdfDoc.setTitle(title);
  pdfDoc.setSubject(`Converted from ${sourceFormat}`);
  pdfDoc.setCreator(APP_NAME);
  pdfDoc.setProducer(APP_NAME);
  const pdfBytes = await pdfDoc.save();
  return Buffer.from(pdfBytes);
};

export const createPdfFromHtml = async (htmlContent: string): Promise<Buffer> => {
  const browser = await puppeteer.launch(PUPPETEER_LAUNCH_OPTIONS);
  const page = await browser.newPage();
  await page.setContent(htmlContent, { waitUntil: 'networkidle0' });
  const pdfBuffer = await page.pdf(PDF_PAGE_OPTIONS);
  await browser.close();
  return Buffer.from(pdfBuffer);
};

export const createHtmlDocument = (html: string, title: string): string => `
  <!DOCTYPE html>
  <html>
    <head>
      <meta charset="UTF-8">
      <title>${title}</title>
      <style>${HTML_TO_PDF_STYLES}</style>
    </head>
    <body>${html}</body>
  </html>
`;

