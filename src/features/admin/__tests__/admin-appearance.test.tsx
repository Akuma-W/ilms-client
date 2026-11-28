import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AppearanceClient } from '@/app/admin/appearance/appearance-client';
import { adminSettingsService } from '@/features/site-settings/services/admin-settings.service';
import { DEFAULT_SITE_SETTINGS } from '@/features/site-settings/utils/site-settings-defaults';

const mockRefresh = vi.fn();

vi.mock('next/navigation', () => ({
  useRouter: () => ({ refresh: mockRefresh, push: vi.fn() }),
}));

vi.mock('@/features/site-settings/services/admin-settings.service', () => ({
  adminSettingsService: {
    getAllRecords: vi.fn(),
    updateSection: vi.fn(),
    resetSection: vi.fn(),
  },
}));

describe('Admin Appearance CMS Integration', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    const now = '2026-11-28T00:00:00.000Z';
    vi.mocked(adminSettingsService.getAllRecords).mockResolvedValue([
      {
        key: 'brand',
        section: 'brand',
        value: DEFAULT_SITE_SETTINGS.brand,
        updatedBy: null,
        createdAt: now,
        updatedAt: now,
      },
      {
        key: 'banners',
        section: 'banners',
        value: DEFAULT_SITE_SETTINGS.banners,
        updatedBy: null,
        createdAt: now,
        updatedAt: now,
      },
      {
        key: 'home',
        section: 'home',
        value: DEFAULT_SITE_SETTINGS.home,
        updatedBy: null,
        createdAt: now,
        updatedAt: now,
      },
      {
        key: 'contact',
        section: 'contact',
        value: DEFAULT_SITE_SETTINGS.contact,
        updatedBy: null,
        createdAt: now,
        updatedAt: now,
      },
      {
        key: 'terms',
        section: 'terms',
        value: DEFAULT_SITE_SETTINGS.terms,
        updatedBy: null,
        createdAt: now,
        updatedAt: now,
      },
      {
        key: 'privacy',
        section: 'privacy',
        value: DEFAULT_SITE_SETTINGS.privacy,
        updatedBy: null,
        createdAt: now,
        updatedAt: now,
      },
    ]);
  });

  it('renders 6 focused tabs without separate Header/Footer tabs and updates live preview', async () => {
    const user = userEvent.setup();
    vi.mocked(adminSettingsService.updateSection).mockResolvedValue({
      key: 'brand',
      section: 'brand',
      value: { ...DEFAULT_SITE_SETTINGS.brand, name: 'UITVerse' },
      updatedBy: 'admin-1',
      createdAt: '2026-11-28T00:00:00.000Z',
      updatedAt: '2026-11-28T01:00:00.000Z',
    });

    render(<AppearanceClient />);

    expect(await screen.findByText('Xem trước trực tiếp')).toBeInTheDocument();
    expect(screen.queryByRole('tab', { name: /^Header$/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('tab', { name: /^Footer$/i })).not.toBeInTheDocument();

    const nameInput = screen.getByLabelText('Tên thương hiệu ngắn');
    fireEvent.change(nameInput, { target: { value: 'UITVerse' } });
    expect(screen.getAllByText('UITVerse').length).toBeGreaterThan(0);

    await user.click(screen.getByRole('button', { name: /Lưu thay đổi/i }));

    await waitFor(() => {
      expect(adminSettingsService.updateSection).toHaveBeenCalledWith(
        'brand',
        expect.objectContaining({ name: 'UITVerse' }),
      );
    });
    expect(mockRefresh).toHaveBeenCalled();
  });

  it('switches to Home & Contact tabs with features, steps, and social logos', async () => {
    const user = userEvent.setup();
    render(<AppearanceClient />);

    await screen.findByText('Nhận diện thương hiệu & Logo');
    await user.click(screen.getByRole('tab', { name: /Trang chủ/i }));
    expect(await screen.findByText(/1\. Khu vực Chức năng cốt lõi/i)).toBeInTheDocument();
    expect(screen.getByText(/3\. Quy trình học tập hiện đại/i)).toBeInTheDocument();

    // Verify horizontal color stripe on editor card and complete scrollable preview
    const card0 = screen.getByTestId('feature-editor-card-0');
    expect(card0.querySelector('.h-1\\.5.bg-blue-500')).not.toBeNull();

    const previewBody = screen.getByTestId('appearance-preview-scroll-body');
    expect(previewBody).toHaveClass('overflow-y-auto');
    expect(screen.getByText('Trợ lý AI thông minh')).toBeInTheDocument();
    expect(screen.getByText('10k+')).toBeInTheDocument();
    expect(screen.getByText('500+')).toBeInTheDocument();
    expect(screen.getByText('Học tập tương tác không giới hạn')).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: /Liên hệ & MXH/i }));
    expect(await screen.findByText(/Mạng xã hội & Website liên kết/i)).toBeInTheDocument();
    expect(screen.getByDisplayValue('Vũng Tàu, Việt Nam')).toBeInTheDocument();
  });
});
