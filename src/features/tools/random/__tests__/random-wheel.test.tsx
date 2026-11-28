import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { RandomClient } from '@/app/(main)/tools/(tools)/random/random-client';
import { RandomWheelCanvas } from '../components/random-wheel-canvas';
import { RandomWinnerDialog } from '../components/random-winner-dialog';
import { RANDOM_WHEEL_TTL_MS, useRandomWheelStore } from '../stores/random-wheel.store';
import {
  buildSampleWeightedCsv,
  computeWeightedSlices,
  computeWinnerIndex,
  createWheelItem,
  describeSectorPath,
  formatStudentLabel,
  parseBulkWeightedItems,
  parseCsvWeightedItems,
} from '../utils/wheel-geometry.util';
import type { ClassMember } from '@/types/member';

vi.mock('canvas-confetti', () => ({
  default: vi.fn(),
}));

vi.mock('@/features/user/hooks/use-current-user', () => ({
  useCurrentUser: () => ({ user: null, isLoading: false }),
}));

describe('Random Wheel Store, Weighted Geometry & UI', () => {
  beforeEach(() => {
    window.localStorage.clear();
    useRandomWheelStore.getState().resetToDefault();
    useRandomWheelStore.getState().toggleRemoveWinner(false);
    useRandomWheelStore.getState().toggleWeightMode(false);
  });

  it('computes proportional slices, bulk weights, and CSV weighted parsing', () => {
    const items = [createWheelItem('A', 1), createWheelItem('B', 3)];
    const slices = computeWeightedSlices(items, true);
    expect(slices[0].probabilityPercent).toBe(25);
    expect(slices[1].probabilityPercent).toBe(75);
    expect(computeWinnerIndex(315, items, true)).toBe(0);
    expect(computeWinnerIndex(180, items, true)).toBe(1);
    expect(describeSectorPath(180, 180, 160, 0, 180)).toContain('A 160 160 0 0 0');

    const bulk = parseBulkWeightedItems('An\t3\nBình * 2\nCường');
    expect(bulk.map((b) => [b.label, b.weight])).toEqual([
      ['An', 3],
      ['Bình', 2],
      ['Cường', 1],
    ]);

    const csvParsed = parseCsvWeightedItems(buildSampleWeightedCsv());
    expect(csvParsed).toHaveLength(4);
    expect(csvParsed[0]).toMatchObject({ label: 'Nguyễn Văn An', weight: 2 });
    expect(csvParsed[2]).toMatchObject({ label: 'Lê Minh Cường', weight: 3 });

    const member: ClassMember = {
      id: 'm1',
      userId: 'u1',
      identityCode: 'SV001',
      role: 'student' as ClassMember['role'],
      status: 'approved' as ClassMember['status'],
      joinedAt: '2026-11-01',
      user: {
        id: 'u1',
        email: 'an@example.com',
        fullName: 'Nguyễn Văn An',
        role: 'student' as ClassMember['role'],
        status: 'active' as NonNullable<ClassMember['user']['status']>,
        schoolId: 's1',
        createdAt: new Date('2026-11-01'),
      },
    };
    expect(formatStudentLabel(member, 'name')).toBe('Nguyễn Văn An');
    expect(formatStudentLabel(member, 'name_code')).toBe('Nguyễn Văn An (SV001)');
  });

  it('purges Zustand wheel items automatically when 2-hour TTL expires', () => {
    useRandomWheelStore.getState().replaceItems([createWheelItem('CustomOnly', 5)]);
    useRandomWheelStore.setState({ expiresAt: Date.now() - RANDOM_WHEEL_TTL_MS });

    useRandomWheelStore.getState().purgeIfExpired();

    expect(useRandomWheelStore.getState().items).toHaveLength(4);
    expect(useRandomWheelStore.getState().items[0].label).toBe('Nhóm 1');
  });

  it('shows only Remove & Close button when autoRemoveEnabled is true', async () => {
    const user = userEvent.setup();
    const onKeep = vi.fn();
    const onRemove = vi.fn();

    render(
      <RandomWinnerDialog
        winner="Ý kiến A"
        autoRemoveEnabled={true}
        onCloseKeep={onKeep}
        onRemoveAndClose={onRemove}
      />,
    );

    expect(screen.queryByRole('button', { name: /Giữ lại/i })).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Loại và đóng/i }));
    expect(onRemove).toHaveBeenCalledTimes(1);
    expect(onKeep).not.toHaveBeenCalled();
  });

  it('renders weighted wheel SVG and adds items via RandomClient UI', () => {
    const items = [createWheelItem('Alpha', 2), createWheelItem('Beta', 1)];
    const { container } = render(
      <RandomWheelCanvas
        items={items}
        weightModeEnabled={true}
        rotation={0}
        isSpinning={false}
        onSpin={vi.fn()}
      />,
    );
    expect(container.querySelectorAll('svg path').length).toBeGreaterThanOrEqual(2);
    expect(screen.getByText('Alpha (2x)')).toBeInTheDocument();

    render(<RandomClient />);
    const input = screen.getByPlaceholderText('Nhập lựa chọn hoặc ý kiến mới...');
    fireEvent.change(input, { target: { value: 'Trần Thị Hoa' } });
    fireEvent.submit(input.closest('form') as HTMLFormElement);

    expect(screen.getAllByText('Trần Thị Hoa').length).toBeGreaterThan(0);
    expect(screen.getByText('Tự loại lựa chọn')).toBeInTheDocument();
  });

  it('keeps bulk import textarea fixed-height and applies pasted items cleanly', async () => {
    const user = userEvent.setup();
    render(<RandomClient />);

    await user.click(screen.getByRole('tab', { name: /Hàng loạt \/ CSV/i }));
    const textarea = screen.getByPlaceholderText(/Mỗi dòng một lựa chọn/i);
    expect(textarea).toHaveClass('resize-none');
    expect(textarea).toHaveClass('field-sizing-fixed');

    fireEvent.change(textarea, { target: { value: 'Mục X * 2\nMục Y' } });
    await user.click(screen.getByRole('button', { name: /Thay thế danh sách/i }));

    await user.click(screen.getByRole('tab', { name: /Danh sách \(2\)/i }));
    expect(screen.getAllByText('Mục X').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Mục Y').length).toBeGreaterThan(0);
  });
});
