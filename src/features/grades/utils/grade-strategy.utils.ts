import type { CompositeGradeItemConfig, CompositeGradeStrategy } from '@/types/grade';

// Maps backend grade calculation strategy keys to human-readable Vietnamese labels
export function getCompositeStrategyLabel(strategy?: string | null): string {
  switch (strategy) {
    case 'highest':
      return 'Lấy điểm cao nhất';
    case 'composite_weighted':
      return 'Theo trọng số từng bài';
    case 'attendance_threshold':
    case 'progress_unified':
      return 'Chuyên cần theo trọng số';
    case 'manual':
      return 'Nhập tay bởi Giảng viên';
    case 'average':
    case 'composite_average':
    default:
      return 'Trung bình cộng';
  }
}

// Normalizes stored category strategy into supported composite sync selector strategies
export function resolveCompositeStrategy(strategy?: string | null): CompositeGradeStrategy {
  if (strategy === 'highest') return 'highest';
  if (strategy === 'composite_weighted') return 'composite_weighted';
  return 'average';
}

// Builds clean composite item payloads preserving weights only when weighted strategy is active
export function buildNormalizedCompositeItems(
  items: CompositeGradeItemConfig[],
  strategy: CompositeGradeStrategy,
): CompositeGradeItemConfig[] {
  return items.map((item) => ({
    id: item.id,
    type: item.type,
    ...(item.title ? { title: item.title } : {}),
    ...(strategy === 'composite_weighted' ? { weight: item.weight ?? 1 } : {}),
  }));
}
