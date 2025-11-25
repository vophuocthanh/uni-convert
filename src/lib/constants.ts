export const FILE_TYPES = {
  // Document formats
  DOC: { mime: 'application/msword', extensions: ['.doc'], label: 'Word Document' },
  DOCX: {
    mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    extensions: ['.docx'],
    label: 'Word Document',
  },
  PDF: { mime: 'application/pdf', extensions: ['.pdf'], label: 'PDF Document' },
  TXT: { mime: 'text/plain', extensions: ['.txt'], label: 'Text File' },
  RTF: { mime: 'application/rtf', extensions: ['.rtf'], label: 'Rich Text Format' },

  // Image formats
  JPG: { mime: 'image/jpeg', extensions: ['.jpg', '.jpeg'], label: 'JPEG Image' },
  PNG: { mime: 'image/png', extensions: ['.png'], label: 'PNG Image' },
  WEBP: { mime: 'image/webp', extensions: ['.webp'], label: 'WebP Image' },
  GIF: { mime: 'image/gif', extensions: ['.gif'], label: 'GIF Image' },
  BMP: { mime: 'image/bmp', extensions: ['.bmp'], label: 'BMP Image' },
  SVG: { mime: 'image/svg+xml', extensions: ['.svg'], label: 'SVG Image' },

  // Spreadsheet formats
  XLS: { mime: 'application/vnd.ms-excel', extensions: ['.xls'], label: 'Excel Spreadsheet' },
  XLSX: {
    mime: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    extensions: ['.xlsx'],
    label: 'Excel Spreadsheet',
  },
  CSV: { mime: 'text/csv', extensions: ['.csv'], label: 'CSV File' },

  // Presentation formats
  PPT: {
    mime: 'application/vnd.ms-powerpoint',
    extensions: ['.ppt'],
    label: 'PowerPoint Presentation',
  },
  PPTX: {
    mime: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    extensions: ['.pptx'],
    label: 'PowerPoint Presentation',
  },
} as const;

export type FileTypeKey = keyof typeof FILE_TYPES;

export const CONVERSION_MAPPINGS: Record<FileTypeKey, FileTypeKey[]> = {
  // Document conversions
  DOC: ['PDF', 'DOCX', 'TXT', 'RTF'],
  DOCX: ['PDF', 'DOC', 'TXT', 'RTF'],
  PDF: ['DOCX', 'TXT'],
  TXT: ['PDF', 'DOCX', 'RTF'],
  RTF: ['PDF', 'DOCX', 'TXT'],

  // Image conversions
  JPG: ['PNG', 'WEBP', 'PDF'],
  PNG: ['JPG', 'WEBP', 'PDF'],
  WEBP: ['JPG', 'PNG', 'PDF'],
  GIF: ['PNG', 'JPG', 'WEBP'],
  BMP: ['PNG', 'JPG', 'WEBP'],
  SVG: ['PNG', 'JPG', 'PDF'],

  // Spreadsheet conversions
  XLS: ['XLSX', 'CSV', 'PDF'],
  XLSX: ['XLS', 'CSV', 'PDF'],
  CSV: ['XLSX', 'PDF'],

  // Presentation conversions
  PPT: ['PPTX', 'PDF'],
  PPTX: ['PPT', 'PDF'],
};

export const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

export const ACCEPTED_FILE_TYPES = Object.values(FILE_TYPES)
  .flatMap((type) => type.extensions)
  .join(',');

// Conversion constants
export const APP_NAME = 'Uni-Convert';

export const PUPPETEER_LAUNCH_OPTIONS = {
  headless: true,
  args: ['--no-sandbox', '--disable-setuid-sandbox'],
};

export const PDF_PAGE_OPTIONS = {
  format: 'A4' as const,
  printBackground: true,
  margin: {
    top: '20mm',
    right: '20mm',
    bottom: '20mm',
    left: '20mm',
  },
  displayHeaderFooter: false,
  preferCSSPageSize: false,
};

export const IMAGE_FORMATS = ['JPG', 'PNG', 'WEBP', 'GIF', 'BMP'] as const;
export const CONVERTIBLE_IMAGE_FORMATS = ['JPG', 'PNG', 'WEBP'] as const;
export const SPREADSHEET_FORMATS = ['XLS', 'XLSX', 'CSV'] as const;
export const PRESENTATION_FORMATS = ['PPT', 'PPTX'] as const;

export const MAMMOTH_STYLE_MAP = [
  "p[style-name='Heading 1'] => h1:fresh",
  "p[style-name='Heading 2'] => h2:fresh",
  "p[style-name='Heading 3'] => h3:fresh",
  "p[style-name='Heading 4'] => h4:fresh",
  "p[style-name='Heading 5'] => h5:fresh",
  "p[style-name='Heading 6'] => h6:fresh",
  "r[style-name='Strong'] => strong",
  "p[style-name='Title'] => h1.title:fresh",
  "p[style-name='Subtitle'] => h2.subtitle:fresh",
  "p[style-name='List Paragraph'] => p.list-paragraph:fresh",
  "p[style-name='Quote'] => blockquote:fresh",
  "p[style-name='Intense Quote'] => blockquote.intense-quote:fresh",
];

export const HTML_TO_PDF_STYLES = `
  * {
    box-sizing: border-box;
  }
  body {
    font-family: 'Times New Roman', Times, serif;
    font-size: 12pt;
    line-height: 1.15;
    color: #000;
    margin: 0;
    padding: 0;
  }
  h1, h2, h3, h4, h5, h6 {
    margin-top: 0;
    margin-bottom: 0;
    font-weight: bold;
    page-break-after: avoid;
  }
  h1 { font-size: 18pt; margin-top: 12pt; margin-bottom: 6pt; }
  h2 { font-size: 16pt; margin-top: 10pt; margin-bottom: 6pt; }
  h3 { font-size: 14pt; margin-top: 8pt; margin-bottom: 4pt; }
  h4 { font-size: 12pt; margin-top: 6pt; margin-bottom: 4pt; }
  h5 { font-size: 11pt; margin-top: 6pt; margin-bottom: 4pt; }
  h6 { font-size: 10pt; margin-top: 6pt; margin-bottom: 4pt; }
  p {
    margin: 0;
    padding: 0;
    text-align: left;
    line-height: 1.15;
  }
  p + p {
    margin-top: 6pt;
  }
  p[style*="text-align:center"],
  p[style*="text-align: center"],
  [align="center"] { text-align: center !important; }
  p[style*="text-align:right"],
  p[style*="text-align: right"],
  [align="right"] { text-align: right !important; }
  p[style*="text-align:justify"],
  p[style*="text-align: justify"],
  [align="justify"] { text-align: justify !important; }
  p[style*="text-align:left"],
  p[style*="text-align: left"],
  [align="left"] { text-align: left !important; }
  strong, b { font-weight: bold; }
  em, i { font-style: italic; }
  u { text-decoration: underline; }
  s, strike { text-decoration: line-through; }
  ul, ol {
    margin: 6pt 0;
    padding-left: 36pt;
  }
  li {
    margin: 0;
    padding: 0;
    line-height: 1.15;
  }
  blockquote {
    margin: 6pt 0;
    padding-left: 36pt;
    font-style: italic;
  }
  table {
    border-collapse: collapse;
    width: 100%;
    margin: 6pt 0;
    page-break-inside: avoid;
  }
  table td, table th {
    border: 0.5pt solid #000;
    padding: 3pt 6pt;
    vertical-align: top;
    text-align: left;
  }
  table th {
    background-color: #f2f2f2;
    font-weight: bold;
  }
  img {
    max-width: 100%;
    height: auto;
    page-break-inside: avoid;
    display: block;
    margin: 6pt 0;
  }
  /* Preserve all inline styles from Word - these take highest precedence */
  [style] {
    /* Inline styles will override everything */
  }
  /* Preserve font sizes */
  [style*="font-size"] {
    /* Font size from Word */
  }
  /* Preserve colors */
  [style*="color"] {
    /* Text color from Word */
  }
  /* Preserve background colors */
  [style*="background-color"],
  [style*="background"] {
    /* Background color from Word */
  }
  /* Preserve margins and padding */
  [style*="margin"] {
    /* Margins from Word */
  }
  [style*="padding"] {
    /* Padding from Word */
  }
  /* Preserve text indentation */
  [style*="text-indent"] {
    /* Indentation from Word */
  }
  /* Preserve line height */
  [style*="line-height"] {
    /* Line height from Word */
  }
`;
