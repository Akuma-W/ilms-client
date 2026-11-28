'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Clock, ExternalLink, Mail, MapPin, Phone } from 'lucide-react';
import { motion } from 'motion/react';
import { ContactSection } from '@/components/common/contact-section';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  SocialBrandIcon,
  SOCIAL_PLATFORM_META,
} from '@/features/site-settings/components/social-brand-icon';
import { useSiteSettings } from '@/features/site-settings/components/site-settings-provider';
import { cn } from '@/lib/utils';

// Renders contact details, social channel brand cards, feedback form, and dynamic Google Maps
export function ContactClient() {
  const { brand, contact } = useSiteSettings();
  const locations = contact.mapLocations;
  const [selectedLocationId, setSelectedLocationId] = useState<string>(
    contact.defaultMapLocationId || locations[0]?.id || '',
  );

  const activeLocation =
    locations.find((loc) => loc.id === selectedLocationId) ??
    locations.find((loc) => loc.id === contact.defaultMapLocationId) ??
    locations[0];

  const encodedQuery = encodeURIComponent(
    activeLocation?.query || 'Vũng Tàu, Bà Rịa - Vũng Tàu, Việt Nam',
  );
  const embedSrc = `https://maps.google.com/maps?q=${encodedQuery}&t=&z=13&ie=UTF8&iwloc=&output=embed`;
  const externalMapUrl = `https://www.google.com/maps/search/?api=1&query=${encodedQuery}`;

  const socialLinks = (contact.socialLinks || []).filter((item) => item.enabled !== false);

  const contactCards = [
    {
      key: 'phone',
      icon: Phone,
      title: 'Điện thoại',
      color: 'bg-blue-100 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400',
      label: 'Hotline',
      value: contact.phone,
      href: `tel:${contact.phone.replace(/\s+/g, '')}`,
    },
    {
      key: 'email',
      icon: Mail,
      title: 'Email',
      color: 'bg-purple-100 text-purple-600 dark:bg-purple-950/60 dark:text-purple-400',
      label: 'Support',
      value: contact.email,
      href: `mailto:${contact.email}`,
    },
    {
      key: 'address',
      icon: MapPin,
      title: 'Địa chỉ',
      color: 'bg-orange-100 text-orange-600 dark:bg-orange-950/60 dark:text-orange-400',
      value: contact.address,
    },
    {
      key: 'working-time',
      icon: Clock,
      title: 'Giờ làm việc',
      color: 'bg-emerald-100 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400',
      value: contact.workingTime,
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-10 sm:px-6 lg:px-8">
      <div className="text-center mb-12">
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-4xl md:text-5xl font-bold text-foreground mb-4"
        >
          Liên hệ với <span className="text-galaxy-blue dark:text-blue-400">{brand.name}</span>
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto"
        >
          Chúng tôi luôn sẵn sàng lắng nghe và hỗ trợ bạn. Hãy gửi tin nhắn cho chúng tôi nếu bạn có
          bất kỳ thắc mắc nào.
        </motion.p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="grid sm:grid-cols-2 lg:grid-cols-1 gap-5 lg:col-span-1 items-stretch">
          {contactCards.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.key}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.15 + idx * 0.08 }}
              >
                <Card className="border-border bg-card shadow-sm h-full">
                  <CardContent className="px-6 flex gap-4 items-start">
                    <div className={cn('p-3 rounded-xl shrink-0', item.color)}>
                      <Icon className="w-6 h-6" />
                    </div>

                    <div className="flex flex-col justify-between min-w-0">
                      <h3 className="font-semibold text-base text-foreground">{item.title}</h3>
                      <p className="text-muted-foreground text-sm sm:text-base mt-1 break-words">
                        {item.href ? (
                          <Link href={item.href} className="hover:underline">
                            {item.label ? `${item.label}: ` : ''}
                            {item.value}
                          </Link>
                        ) : (
                          item.value
                        )}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45 }}
          className="lg:col-span-2"
        >
          <ContactSection defaultType="contact" />
        </motion.div>
      </div>

      {/* Social Media & External Websites Showcase */}
      {socialLinks.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mt-10 rounded-3xl border border-border bg-card p-6 shadow-sm space-y-4"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-foreground">Kênh mạng xã hội &amp; Liên kết</h2>
              <p className="text-sm text-muted-foreground">
                Theo dõi các kênh chính thức của {brand.name} để nhận cập nhật học liệu và thông báo
                mới nhất.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {socialLinks.map((item, idx) => {
              const key = item.platform.toLowerCase();
              const meta = SOCIAL_PLATFORM_META[key] || SOCIAL_PLATFORM_META.website;
              const displayName = item.label || meta.name;

              return (
                <a
                  key={`${item.platform}-${idx}`}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(
                    'flex items-center justify-between gap-3 p-3.5 rounded-2xl border border-border bg-muted/30 transition-all',
                    meta.badgeClass,
                  )}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <SocialBrandIcon
                      platform={item.platform}
                      iconUrl={item.iconUrl}
                      label={displayName}
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-foreground truncate">{displayName}</p>
                      <p className="text-xs text-muted-foreground truncate">{item.href}</p>
                    </div>
                  </div>
                  <ExternalLink className="size-4 text-muted-foreground shrink-0" />
                </a>
              );
            })}
          </div>
        </motion.div>
      )}

      {/* Interactive Google Map Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.55 }}
        className="mt-10 rounded-3xl overflow-hidden shadow-sm border border-border bg-card"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-6 py-4 border-b border-border/80 bg-muted/30">
          <div className="flex items-center gap-2.5">
            <div className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <MapPin className="size-4.5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-foreground">Bản đồ vị trí {brand.name}</h2>
              <p className="text-xs text-muted-foreground">{activeLocation?.query}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {locations.map((loc) => (
              <Button
                key={loc.id}
                type="button"
                size="sm"
                variant={activeLocation?.id === loc.id ? 'default' : 'outline'}
                onClick={() => setSelectedLocationId(loc.id)}
                className="h-8 rounded-lg text-xs"
              >
                {loc.label}
              </Button>
            ))}

            <Button
              asChild
              type="button"
              size="sm"
              variant="ghost"
              className="h-8 rounded-lg text-xs"
            >
              <a
                href={externalMapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="gap-1.5"
              >
                <span>Mở Google Maps</span>
                <ExternalLink className="size-3.5" />
              </a>
            </Button>
          </div>
        </div>

        <div className="relative h-96 w-full bg-muted">
          <iframe
            title={`Bản đồ ${activeLocation?.label || brand.name}`}
            src={embedSrc}
            className="h-full w-full border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        </div>
      </motion.div>
    </div>
  );
}
