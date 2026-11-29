import { describe, it, expect } from 'vitest';
import { getYouTubeEmbedUrl, getMaterialBadgeConfig } from '../utils/resource.utils';
import { formatDateVi } from '@/lib/formatters';
import { FileType } from '@/types/enum';

describe('resource.utils Unit Tests', () => {
  describe('getYouTubeEmbedUrl', () => {
    it('should parse standard YouTube watch URL correctly', () => {
      const url = 'https://www.youtube.com/watch?v=dQw4w9WgXcQ';
      expect(getYouTubeEmbedUrl(url)).toBe('https://www.youtube.com/embed/dQw4w9WgXcQ');
    });

    it('should parse short youtu.be URL correctly', () => {
      const url = 'https://youtu.be/dQw4w9WgXcQ';
      expect(getYouTubeEmbedUrl(url)).toBe('https://www.youtube.com/embed/dQw4w9WgXcQ');
    });

    it('should return null for null or non-youtube URLs', () => {
      expect(getYouTubeEmbedUrl(null)).toBeNull();
      expect(getYouTubeEmbedUrl('https://google.com')).toBeNull();
    });
  });

  describe('formatDateVi', () => {
    it('should format date string into DD/MM/YYYY format', () => {
      const date = new Date('2026-11-20T00:00:00.000Z');
      const formatted = formatDateVi(date);
      expect(formatted).toMatch(/\d{2}\/\d{2}\/\d{4}/);
    });

    it('should return empty string for null or empty input', () => {
      expect(formatDateVi(null)).toBe('');
      expect(formatDateVi('')).toBe('');
    });
  });

  describe('getMaterialBadgeConfig', () => {
    it('should return Video badge configuration for video file type', () => {
      const config = getMaterialBadgeConfig(FileType.video);
      expect(config.label).toBe('Video');
      expect(config.bg).toContain('blue');
    });

    it('should return PDF badge configuration for pdf file type', () => {
      const config = getMaterialBadgeConfig(FileType.pdf);
      expect(config.label).toBe('PDF');
      expect(config.bg).toContain('red');
    });
  });
});
