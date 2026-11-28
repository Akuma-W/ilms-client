import type { ClassMember } from '@/types/member';
import type { RandomRosterFormat, RandomWheelItem } from '@/types/random-wheel';

export const WHEEL_PALETTE = [
  '#2563eb',
  '#7c3aed',
  '#db2777',
  '#ea580c',
  '#059669',
  '#0891b2',
  '#4f46e5',
  '#d97706',
  '#e11d48',
  '#0d9488',
] as const;

export interface Point2D {
  x: number;
  y: number;
}

export interface WeightedWheelSlice {
  item: RandomWheelItem;
  index: number;
  startAngle: number;
  endAngle: number;
  midAngle: number;
  probabilityPercent: number;
}

export function normalizeWeight(weight?: number | null): number {
  if (typeof weight !== 'number' || !Number.isFinite(weight) || weight < 1) {
    return 1;
  }
  return Math.min(100, Math.round(weight));
}

export function createWheelItem(label: string, weight = 1): RandomWheelItem {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    label: label.trim(),
    weight: normalizeWeight(weight),
  };
}

// Converts clockwise degrees from 12 o'clock into SVG Cartesian coordinates
export function polarToCartesian(
  cx: number,
  cy: number,
  radius: number,
  angleInDegrees: number,
): Point2D {
  const angleInRadians = ((angleInDegrees - 90) * Math.PI) / 180;
  return {
    x: cx + radius * Math.cos(angleInRadians),
    y: cy + radius * Math.sin(angleInRadians),
  };
}

// Builds an SVG sector path cleanly for any slice angle < 360deg
export function describeSectorPath(
  cx: number,
  cy: number,
  radius: number,
  startAngle: number,
  endAngle: number,
): string {
  const start = polarToCartesian(cx, cy, radius, endAngle);
  const end = polarToCartesian(cx, cy, radius, startAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1';
  return [
    'M',
    cx,
    cy,
    'L',
    start.x.toFixed(3),
    start.y.toFixed(3),
    'A',
    radius,
    radius,
    0,
    largeArcFlag,
    0,
    end.x.toFixed(3),
    end.y.toFixed(3),
    'Z',
  ].join(' ');
}

// Computes proportional angular slices based on item weights (defaults to equal 1x when disabled)
export function computeWeightedSlices(
  items: readonly RandomWheelItem[],
  useWeights = true,
): WeightedWheelSlice[] {
  if (items.length === 0) return [];
  const weights = items.map((item) => (useWeights ? normalizeWeight(item.weight) : 1));
  const totalWeight = weights.reduce((sum, w) => sum + w, 0);

  let currentAngle = 0;
  return items.map((item, index) => {
    const w = weights[index];
    const sweep = (w / totalWeight) * 360;
    const startAngle = currentAngle;
    const endAngle = index === items.length - 1 ? 360 : currentAngle + sweep;
    currentAngle = endAngle;
    return {
      item: { ...item, weight: w },
      index,
      startAngle,
      endAngle,
      midAngle: (startAngle + endAngle) / 2,
      probabilityPercent: (w / totalWeight) * 100,
    };
  });
}

// Resolves slice index positioned under the top 12-o'clock pointer after clockwise rotation
export function computeWinnerIndex(
  finalRotation: number,
  itemsOrCount: readonly RandomWheelItem[] | number,
  useWeights = true,
): number {
  if (typeof itemsOrCount === 'number') {
    if (itemsOrCount <= 1) return 0;
    const normalized = ((finalRotation % 360) + 360) % 360;
    const thetaAtTop = (360 - normalized) % 360;
    const sliceAngle = 360 / itemsOrCount;
    return Math.floor(thetaAtTop / sliceAngle) % itemsOrCount;
  }

  if (itemsOrCount.length <= 1) return 0;
  const slices = computeWeightedSlices(itemsOrCount, useWeights);
  const normalized = ((finalRotation % 360) + 360) % 360;
  const thetaAtTop = (360 - normalized) % 360;

  const hit = slices.find((s) => thetaAtTop >= s.startAngle && thetaAtTop < s.endAngle);
  return hit ? hit.index : slices[slices.length - 1].index;
}

// Computes target rotation while nudging away from exact slice dividers
export function computeNextSpinTarget(
  currentRotation: number,
  itemsOrCount: readonly RandomWheelItem[] | number,
  useWeights = true,
  randomFn: () => number = Math.random,
): number {
  const extraFullTurns = 6 + Math.floor(randomFn() * 4);
  let randomAngle = randomFn() * 360;

  const slices =
    typeof itemsOrCount === 'number'
      ? Array.from({ length: itemsOrCount }, (_, i) => ({
          startAngle: (i * 360) / Math.max(1, itemsOrCount),
          endAngle: ((i + 1) * 360) / Math.max(1, itemsOrCount),
        }))
      : computeWeightedSlices(itemsOrCount, useWeights);

  if (slices.length >= 2) {
    const thetaAtTop = (360 - randomAngle) % 360;
    const nearEdge = slices.some(
      (s) => Math.abs(thetaAtTop - s.startAngle) < 1.2 || Math.abs(thetaAtTop - s.endAngle) < 1.2,
    );
    if (nearEdge) {
      randomAngle = (randomAngle + 2.5) % 360;
    }
  }

  const remainder = ((currentRotation % 360) + 360) % 360;
  const delta = extraFullTurns * 360 + ((randomAngle - remainder + 360) % 360);
  return currentRotation + delta;
}

// Parses pasted multi-line/Excel text supporting "Label\tWeight", "Label * Weight", or "Label | Weight"
export function parseBulkWeightedItems(rawText: string): RandomWheelItem[] {
  const lines = rawText
    .split(/\r\n|\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  const items: RandomWheelItem[] = [];
  for (const line of lines) {
    // Handle tab-separated Excel rows or explicit weight delimiters (* or |)
    const tabMatch = line
      .split('\t')
      .map((s) => s.trim())
      .filter(Boolean);
    if (tabMatch.length >= 2 && /^\d+$/.test(tabMatch[tabMatch.length - 1])) {
      const weight = Number(tabMatch[tabMatch.length - 1]);
      const label = tabMatch.slice(0, -1).join(' ');
      if (label) items.push(createWheelItem(label, weight));
      continue;
    }

    const starPipeMatch = line.match(/^(.+?)\s*[*|]\s*(\d+)\s*$/);
    if (starPipeMatch) {
      items.push(createWheelItem(starPipeMatch[1], Number(starPipeMatch[2])));
      continue;
    }

    // Comma or semicolon separated items in a single line (or "Label, weight" if 2nd part is integer)
    const parts = line
      .split(/[,;]+/)
      .map((p) => p.trim())
      .filter(Boolean);
    if (parts.length === 2 && /^\d+$/.test(parts[1])) {
      items.push(createWheelItem(parts[0], Number(parts[1])));
      continue;
    }

    for (const part of parts) {
      items.push(createWheelItem(part, 1));
    }
  }
  return items;
}

// Parses CSV or TSV file contents with optional header row ("Lựa chọn,Trọng số" / "name,weight")
export function parseCsvWeightedItems(text: string): RandomWheelItem[] {
  const clean = text.replace(/^\uFEFF/, '');
  const lines = clean
    .split(/\r\n|\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length === 0) return [];

  const splitCsvLine = (line: string): string[] => {
    const delimiter = line.includes('\t') && !line.includes(',') ? '\t' : ',';
    const values: string[] = [];
    let inQuotes = false;
    let current = '';
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        inQuotes = !inQuotes;
      } else if (ch === delimiter && !inQuotes) {
        values.push(current.trim().replace(/^"|"$/g, '').replace(/""/g, '"'));
        current = '';
      } else {
        current += ch;
      }
    }
    values.push(current.trim().replace(/^"|"$/g, '').replace(/""/g, '"'));
    return values;
  };

  const firstRow = splitCsvLine(lines[0]).map((c) => c.toLowerCase());
  const looksLikeHeader =
    firstRow.some((h) => ['name', 'label', 'tên', 'lựa chọn', 'mục'].includes(h)) ||
    firstRow.some((h) => ['weight', 'trọng số', 'hệ số'].includes(h));

  let nameIdx = 0;
  let weightIdx = 1;
  let startIdx = 0;

  if (looksLikeHeader) {
    startIdx = 1;
    const foundName = firstRow.findIndex((h) =>
      ['name', 'label', 'tên', 'lựa chọn', 'mục', 'họ và tên'].includes(h),
    );
    const foundWeight = firstRow.findIndex((h) =>
      ['weight', 'trọng số', 'hệ số', 'tỷ lệ'].includes(h),
    );
    nameIdx = foundName >= 0 ? foundName : 0;
    weightIdx = foundWeight;
  }

  const parsed: RandomWheelItem[] = [];
  for (let i = startIdx; i < lines.length; i++) {
    const cols = splitCsvLine(lines[i]);
    const label = (cols[nameIdx] || '').trim();
    if (!label) continue;
    const rawWeight = weightIdx >= 0 ? Number(cols[weightIdx]) : 1;
    parsed.push(createWheelItem(label, Number.isFinite(rawWeight) ? rawWeight : 1));
  }

  return parsed;
}

export function buildSampleWeightedCsv(): string {
  return `\uFEFFLựa chọn,Trọng số\nNguyễn Văn An,2\nTrần Thị Bình,1\nLê Minh Cường,3\nPhạm Thu Dung,1\n`;
}

// Formats approved student member into a wheel entry label
export function formatStudentLabel(member: ClassMember, format: RandomRosterFormat): string {
  const fullName = member.user?.fullName?.trim() || 'Sinh viên';
  const code = (
    member.identityCode ||
    member.studentCode ||
    member.user?.identityCode ||
    ''
  ).trim();
  if (format === 'name_code' && code) {
    return `${fullName} (${code})`;
  }
  return fullName;
}

// Shuffles an array using Fisher-Yates without mutating the source array
export function shuffleItems<T>(list: readonly T[], randomFn: () => number = Math.random): T[] {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(randomFn() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
