'use client';

import { useState } from 'react';
import { ContactSection } from '@/components/common/contact-section';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { FOOTER_CONTACTS } from '@/config';
import { cn } from '@/lib/utils';
import { ExternalLink, MapPin } from 'lucide-react';
import { motion } from 'motion/react';
import Link from 'next/link';

const DEFAULT_MAP_LOCATIONS = [
  {
    id: 'vung-tau',
    label: 'Vũng Tàu, Việt Nam',
    query: 'Vũng Tàu, Bà Rịa - Vũng Tàu, Việt Nam',
  },
  {
    id: 'hcm',
    label: 'TP. Hồ Chí Minh, Việt Nam',
    query: 'Thành phố Hồ Chí Minh, Việt Nam',
  },
] as const;

export function ContactClient() {
  const [selectedLocationId, setSelectedLocationId] = useState<'vung-tau' | 'hcm'>('vung-tau');
  const activeLocation =
    DEFAULT_MAP_LOCATIONS.find((loc) => loc.id === selectedLocationId) ?? DEFAULT_MAP_LOCATIONS[0];
  const encodedQuery = encodeURIComponent(activeLocation.query);
  const embedSrc = `https://maps.google.com/maps?q=${encodedQuery}&t=&z=13&ie=UTF8&iwloc=&output=embed`;
  const externalMapUrl = `https://www.google.com/maps/search/?api=1&query=${encodedQuery}`;

  return (
    <div className="max-w-7xl mx-auto px-4 py-10 sm:px-6 lg:px-8">
      {/* Header Section */}
      <div className="text-center mb-12">
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-4xl md:text-5xl font-bold text-foreground mb-4"
        >
          Liên hệ với <span className="text-galaxy-blue">KEI</span>
          <span className="text-galaxy-purple">Verse</span>
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-lg text-muted-foreground max-w-2xl mx-auto"
        >
          Chúng tôi luôn sẵn sàng lắng nghe và hỗ trợ bạn. Hãy gửi tin nhắn cho chúng tôi nếu bạn có
          bất kỳ thắc mắc nào.
        </motion.p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Contact Info Cards */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-1 gap-5 lg:col-span-1 items-stretch">
          {FOOTER_CONTACTS.map((contact, idx) => {
            const Icon = contact.icon;

            return (
              <motion.div
                key={contact.key}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 + idx * 0.1 }}
              >
                <Card className="border-border bg-card shadow-sm">
                  <CardContent className="px-6 flex gap-4">
                    <div className={cn('p-3 rounded-xl', contact.color)}>
                      <Icon className="w-6 h-6" />
                    </div>

                    <div className="flex flex-col justify-between">
                      <h3 className="font-semibold text-foreground">{contact.title}</h3>
                      {contact.items.map((item, idx) => (
                        <p key={idx} className="text-muted-foreground text-sm mt-1">
                          {'href' in item && item.href ? (
                            <Link href={item.href} className="hover:underline">
                              {'label' in item && item.label ? `${item.label}: ` : ''}
                              {item.value}
                            </Link>
                          ) : (
                            <>
                              {'label' in item && item.label ? `${item.label}: ` : ''}
                              {item.value}
                            </>
                          )}
                        </p>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>

        {/* Contact Form */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="lg:col-span-2"
        >
          <ContactSection defaultType="contact" />
        </motion.div>
      </div>

      {/* Interactive Google Map Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
        className="mt-16 rounded-3xl overflow-hidden shadow-sm border border-border bg-card"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-6 py-4 border-b border-border/80 bg-muted/30">
          <div className="flex items-center gap-2.5">
            <div className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <MapPin className="size-4.5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-foreground">Bản đồ vị trí KEIVerse</h2>
              <p className="text-xs text-muted-foreground">{activeLocation.query}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {DEFAULT_MAP_LOCATIONS.map((loc) => (
              <Button
                key={loc.id}
                type="button"
                size="sm"
                variant={selectedLocationId === loc.id ? 'default' : 'outline'}
                onClick={() => setSelectedLocationId(loc.id)}
                className="h-8 rounded-lg text-xs"
              >
                {loc.label}
              </Button>
            ))}

            <Button asChild type="button" size="sm" variant="ghost" className="h-8 rounded-lg text-xs">
              <a href={externalMapUrl} target="_blank" rel="noopener noreferrer" className="gap-1.5">
                <span>Mở Google Maps</span>
                <ExternalLink className="size-3.5" />
              </a>
            </Button>
          </div>
        </div>

        <div className="relative h-96 w-full bg-muted">
          <iframe
            title={`Bản đồ ${activeLocation.label}`}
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
