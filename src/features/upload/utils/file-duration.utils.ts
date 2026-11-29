export interface EstimatedFileDuration {
  pageCount: number | null;
  requiredDurationSeconds: number | null;
}

const SECONDS_PER_PAGE = 60;
const MIN_ESTIMATED_SECONDS = 60;
const MAX_ESTIMATED_SECONDS = 3600;
const MAX_INSPECT_BYTES = 15 * 1024 * 1024;

// Clamps inferred page/slide reading duration into [60s..3600s]
function secondsFromPageCount(pages: number): number {
  return Math.min(MAX_ESTIMATED_SECONDS, Math.max(MIN_ESTIMATED_SECONDS, pages * SECONDS_PER_PAGE));
}

// Counts PDF page leaf markers (/Type /Page) directly from raw file bytes
function countPdfPages(rawLatin1: string): number | null {
  const matches = rawLatin1.match(/\/Type\s*\/Page\b(?!s)/g);
  return matches && matches.length > 0 ? matches.length : null;
}

// Counts unique slide XML entries inside PPTX ZIP headers without external ZIP dependencies
function countPptxSlides(rawLatin1: string): number | null {
  const matches = rawLatin1.match(/ppt\/slides\/slide(\d+)\.xml/g);
  if (!matches || matches.length === 0) return null;
  return new Set(matches).size;
}

// Estimates required reading/viewing seconds from PDF page count or PPTX slide count in browser
export async function estimateFileReadingDuration(file: File): Promise<EstimatedFileDuration> {
  const name = file.name.toLowerCase();
  const isPdf = name.endsWith('.pdf');
  const isPptx = name.endsWith('.pptx');

  if ((!isPdf && !isPptx) || file.size === 0 || file.size > MAX_INSPECT_BYTES) {
    return { pageCount: null, requiredDurationSeconds: null };
  }

  try {
    const buffer = await file.arrayBuffer();
    const decoder = new TextDecoder('latin1');
    const text = decoder.decode(buffer);
    const pageCount = isPdf ? countPdfPages(text) : countPptxSlides(text);
    if (!pageCount || pageCount <= 0) {
      return { pageCount: null, requiredDurationSeconds: null };
    }
    return {
      pageCount,
      requiredDurationSeconds: secondsFromPageCount(pageCount),
    };
  } catch {
    return { pageCount: null, requiredDurationSeconds: null };
  }
}
