'use client';

import Link from 'next/link';
import { Clock, Mail, MapPin, Phone } from 'lucide-react';
import { LEGAL_LINKS, QUICK_LINKS } from '@/config';
import { SocialBrandIcon } from '@/features/site-settings/components/social-brand-icon';
import { useSiteSettings } from '@/features/site-settings/components/site-settings-provider';
import { Logo } from '../common/logo';

// Renders footer with dev-managed routes and CMS brand, contact details, and social logos
export function Footer() {
  const { brand, footer, contact } = useSiteSettings();
  const headingStyle = 'text-white font-bold mb-4 uppercase tracking-wider text-xs';

  const socialLinks = (contact.socialLinks || footer.socialLinks || []).filter(
    (item) => item.enabled !== false,
  );
  const copyrightText = brand.copyrightText || footer.copyrightText;

  const contactLines = [
    {
      icon: Phone,
      title: 'Điện thoại',
      value: contact.phone,
      href: `tel:${contact.phone.replace(/\s+/g, '')}`,
    },
    {
      icon: Mail,
      title: 'Email',
      value: contact.email,
      href: `mailto:${contact.email}`,
    },
    {
      icon: MapPin,
      title: 'Địa chỉ',
      value: contact.address,
    },
    {
      icon: Clock,
      title: 'Giờ làm việc',
      value: contact.workingTime,
    },
  ];

  return (
    <footer className="bg-slate-900 border-t border-slate-800 text-slate-300 pt-12 pb-8">
      <div className="container mx-auto px-4 max-w-7xl">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 mb-10">
          <div className="lg:col-span-2 space-y-3">
            <Logo size="lg" variant="dark" withSlogan={true} />
            <p className="text-sm text-slate-400 leading-relaxed max-w-sm">
              <span className="font-bold text-white">{brand.name}</span> {brand.introduction}
            </p>
          </div>

          <div>
            <h4 className={headingStyle}>Khám phá</h4>
            <ul className="text-sm space-y-3">
              {QUICK_LINKS.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="hover:text-cyan-400 transition-colors">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className={headingStyle}>Pháp lý &amp; Quy chế</h4>
            <ul className="text-sm space-y-3">
              {LEGAL_LINKS.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="hover:text-cyan-400 transition-colors">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-4">
            <h4 className={headingStyle}>Thông tin liên hệ</h4>
            <ul className="text-sm space-y-2 text-slate-400">
              {contactLines.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <item.icon className="w-4 h-4 text-cyan-400 mt-0.5 shrink-0" />
                  <div>
                    <span className="font-medium text-slate-300">{item.title}: </span>
                    {item.href ? (
                      <Link href={item.href} className="hover:text-white transition-colors">
                        {item.value}
                      </Link>
                    ) : (
                      <span>{item.value}</span>
                    )}
                  </div>
                </li>
              ))}
            </ul>

            <div className="pt-2">
              <div className="flex flex-wrap items-center gap-2">
                {socialLinks.map((item, idx) => (
                  <a
                    key={`${item.platform}-${idx}`}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={item.label || item.platform}
                    aria-label={item.label || item.platform}
                    className="hover:scale-105 transition-transform"
                  >
                    <SocialBrandIcon
                      platform={item.platform}
                      iconUrl={item.iconUrl}
                      label={item.label}
                      size="sm"
                    />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>
            &#169; {new Date().getFullYear()} {brand.name}. {copyrightText}
          </p>
          <div className="flex items-center gap-4">
            <Link href="/terms" className="hover:text-cyan-400 transition-colors">
              Điều khoản
            </Link>
            <span>•</span>
            <Link href="/privacy" className="hover:text-cyan-400 transition-colors">
              Bảo mật
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
