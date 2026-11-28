import Link from 'next/link';
import { CmsImage } from '@/features/site-settings/components/cms-image';
import type { BannerSlideItem } from '@/types/site-settings';
import { Button } from '../ui/button';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '../ui/carousel';

interface BannerCarouselProps {
  banners: BannerSlideItem[];
}

export function BannerCarousel({ banners }: BannerCarouselProps) {
  return (
    <Carousel opts={{ loop: true }} className="relative group">
      <CarouselContent>
        {banners.map((banner, index) => (
          <CarouselItem key={banner.id || index}>
            <BannerSlide banner={banner} isFirst={index === 0} />
          </CarouselItem>
        ))}
      </CarouselContent>
      <CarouselPrevious className="cursor-pointer left-4 top-1/2 -translate-y-1/2 bg-white/20 hover:bg-white/60 rounded-full opacity-0 group-hover:opacity-100 transition-all duration-300" />
      <CarouselNext className="cursor-pointer right-4 top-1/2 -translate-y-1/2 bg-white/20 hover:bg-white/60 rounded-full opacity-0 group-hover:opacity-100 transition-all duration-300" />
    </Carousel>
  );
}

function BannerSlide({ banner, isFirst }: { banner: BannerSlideItem; isFirst: boolean }) {
  return (
    <div className="relative h-125 w-full">
      <CmsImage
        src={banner.image}
        fallback="/images/banner-class.png"
        alt={banner.title}
        fill
        sizes="100vw"
        className="object-cover"
        priority={isFirst}
      />

      <div className="absolute inset-0 bg-black/45 pointer-events-none" />

      <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4">
        <h2 className="text-3xl md:text-5xl font-bold text-slate-100 mb-4 animate-in fade-in slide-in-from-bottom-4 duration-700">
          {banner.title}
        </h2>
        <p className="text-lg md:text-xl text-slate-100/85 mb-8 drop-shadow-lg max-w-3xl animate-in fade-in slide-in-from-bottom-6 duration-700 delay-100">
          {banner.subtitle}
        </p>
        <Link href={banner.href}>
          <Button
            size="lg"
            className="bg-galaxy hover:scale-105 text-white px-8 animate-in fade-in slide-in-from-bottom-8"
          >
            {banner.cta || 'Tìm hiểu thêm'}
          </Button>
        </Link>
      </div>
    </div>
  );
}
