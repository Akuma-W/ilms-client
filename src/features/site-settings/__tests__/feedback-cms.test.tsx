import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fireEvent, waitFor } from '@testing-library/react';
import { render, screen } from '@/tests/test-utils';
import { ContactSection } from '@/components/common/contact-section';
import { SiteSettingsProvider } from '@/features/site-settings/components/site-settings-provider';
import { DEFAULT_SITE_SETTINGS } from '@/features/site-settings/utils/site-settings-defaults';
import { feedbackMetricsService } from '@/features/site-settings/services/feedback-metrics.service';
import { HomeFeedbackStatBox } from '@/features/admin/components/appearance/home-feedback-stat-box';

describe('Feedback CMS & ContactSection Integration Tests', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('renders external form link button when provider is external_link', () => {
    const customSettings = {
      ...DEFAULT_SITE_SETTINGS,
      contact: {
        ...DEFAULT_SITE_SETTINGS.contact,
        feedbackService: {
          provider: 'external_link' as const,
          externalFormUrl: 'https://forms.gle/test-form',
        },
      },
    };

    render(
      <SiteSettingsProvider initialSettings={customSettings}>
        <ContactSection defaultType="feedback" />
      </SiteSettingsProvider>,
    );

    const externalLink = screen.getByRole('link', { name: /Gửi phản hồi/i });
    expect(externalLink).toHaveAttribute('href', 'https://forms.gle/test-form');
  });

  it('syncs and increments feedback highlight count via helper buttons', async () => {
    vi.spyOn(feedbackMetricsService, 'getMetrics').mockResolvedValue({
      recordedCount: 24,
      lastSubmittedAt: '2026-12-09T03:00:00.000Z',
    });

    const onChange = vi.fn();
    render(
      <HomeFeedbackStatBox
        value={{ enabled: false, count: '10+', label: 'Phản hồi từ người học' }}
        onChange={onChange}
      />,
    );

    await waitFor(() => {
      expect(screen.getByText(/Cập nhật giùm \(24\)/i)).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /Cập nhật giùm \(24\)/i }));
    expect(onChange).toHaveBeenCalledWith({
      enabled: true,
      count: '24',
      label: 'Phản hồi từ người học',
    });

    fireEvent.click(screen.getByRole('button', { name: '1' }));
    expect(onChange).toHaveBeenCalledWith({
      enabled: true,
      count: '11+',
      label: 'Phản hồi từ người học',
    });
  });
});
