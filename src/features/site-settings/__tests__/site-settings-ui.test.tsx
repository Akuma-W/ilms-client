import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ContactClient } from '@/app/(main)/contact/contact-client';
import { ThemeToggle } from '@/components/common/theme-toggle';
import { SiteSettingsProvider } from '../components/site-settings-provider';
import {
  DEFAULT_SITE_SETTINGS,
  mergeSiteSettings,
  resolveCmsImageUrl,
} from '../utils/site-settings-defaults';

const mockSetTheme = vi.fn();

vi.mock('next-themes', () => ({
  useTheme: () => ({ theme: 'light', resolvedTheme: 'light', setTheme: mockSetTheme }),
}));

describe('SiteSettings CMS, Contact Map & ThemeToggle', () => {
  it('merges partial remote settings including home features/steps and socialLinks', () => {
    const merged = mergeSiteSettings({
      brand: { ...DEFAULT_SITE_SETTINGS.brand, name: 'CustomSchool' },
    });
    expect(merged.brand.name).toBe('CustomSchool');
    expect(merged.home.features).toHaveLength(6);
    expect(merged.home.steps).toHaveLength(5);
    expect(merged.contact.socialLinks.length).toBeGreaterThanOrEqual(4);
    expect(resolveCmsImageUrl('/images/logo.svg')).toBe('/images/logo.svg');
    expect(resolveCmsImageUrl('appearance/banner.png')).toContain('/storage/file?path=');
  });

  it('switches theme via ThemeToggle dropdown', async () => {
    const user = userEvent.setup();
    render(<ThemeToggle />);

    await user.click(screen.getByRole('button', { name: /Chuyển đổi giao diện/i }));
    await user.click(await screen.findByText('Giao diện Tối'));

    expect(mockSetTheme).toHaveBeenCalledWith('dark');
  });

  it('renders CMS contact details, social cards, and switches Google Maps iframe location', async () => {
    const user = userEvent.setup();
    const customSettings = mergeSiteSettings({
      contact: {
        phone: '+84 999 888 777',
        email: 'support@test.edu.vn',
        address: 'TP. Vũng Tàu',
        workingTime: '08:00 - 17:00',
        defaultMapLocationId: 'vung-tau',
        mapLocations: [
          { id: 'vung-tau', label: 'Vũng Tàu', query: 'Vung Tau, Vietnam' },
          { id: 'hcm', label: 'Hồ Chí Minh', query: 'Ho Chi Minh City, Vietnam' },
        ],
        socialLinks: [
          {
            platform: 'facebook',
            label: 'Facebook Khoa',
            href: 'https://fb.com/test',
            enabled: true,
          },
          { platform: 'website', label: 'Cổng SV', href: 'https://sv.test.edu.vn', enabled: true },
        ],
      },
    });

    render(
      <SiteSettingsProvider initialSettings={customSettings}>
        <ContactClient />
      </SiteSettingsProvider>,
    );

    expect(screen.getByText(/84 999 888 777/)).toBeInTheDocument();
    expect(screen.getByText('Facebook Khoa')).toBeInTheDocument();
    expect(screen.getByText('Cổng SV')).toBeInTheDocument();

    const iframe = screen.getByTitle('Bản đồ Vũng Tàu') as HTMLIFrameElement;
    expect(iframe.src).toContain('Vung%20Tau');

    await user.click(screen.getByRole('button', { name: 'Hồ Chí Minh' }));
    const updatedIframe = screen.getByTitle('Bản đồ Hồ Chí Minh') as HTMLIFrameElement;
    expect(updatedIframe.src).toContain('Ho%20Chi%20Minh');
  });
});
