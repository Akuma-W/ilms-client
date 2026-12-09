export type SiteSettingSection =
  | 'brand'
  | 'header'
  | 'footer'
  | 'banners'
  | 'home'
  | 'contact'
  | 'terms'
  | 'privacy';

export type EditableAppearanceSection =
  | 'brand'
  | 'banners'
  | 'home'
  | 'contact'
  | 'terms'
  | 'privacy';

export interface BrandSetting {
  name: string;
  fullName: string;
  slogan: string;
  logo: string;
  introduction: string;
  copyrightText?: string;
}

export interface HeaderNavItem {
  label: string;
  href: string;
  icon: string;
  enabled?: boolean;
}

export interface HeaderSetting {
  navItems: HeaderNavItem[];
}

export interface FooterLink {
  label: string;
  href: string;
  enabled?: boolean;
}

export interface SocialLinkItem {
  platform: 'facebook' | 'linkedin' | 'github' | 'youtube' | 'tiktok' | 'zalo' | 'website' | string;
  label?: string;
  href: string;
  iconUrl?: string;
  enabled?: boolean;
}

export interface FooterSetting {
  quickLinks: FooterLink[];
  legalLinks: FooterLink[];
  socialLinks: SocialLinkItem[];
  copyrightText: string;
}

export interface BannerSlideItem {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  cta: string;
  href: string;
}

export interface BannersSetting {
  slides: BannerSlideItem[];
}

export interface HomeStatItem {
  value: string;
  label: string;
}

export interface HomeCtaLink {
  label: string;
  href: string;
}

export interface HomeFeatureSetting {
  id: string;
  title: string;
  description: string;
  icon: string;
  color: string;
}

export interface HomeStepSetting {
  id: string;
  title: string;
  description: string;
  icon: string;
}

export interface HomeFeedbackHighlight {
  enabled: boolean;
  count: string;
  label: string;
}

export interface HomeAboutSetting {
  badge: string;
  title: string;
  highlightTitle: string;
  description: string;
  image: string;
  stats: HomeStatItem[];
  feedbackHighlight?: HomeFeedbackHighlight;
  primaryCta: HomeCtaLink;
  secondaryCta: HomeCtaLink;
}

export interface HomeSetting {
  featuresBadge?: string;
  featuresHeading: string;
  featuresSubheading: string;
  features: HomeFeatureSetting[];
  stepsBadge?: string;
  stepsHeading: string;
  stepsSubheading: string;
  steps: HomeStepSetting[];
  about: HomeAboutSetting;
}

export interface MapLocationItem {
  id: string;
  label: string;
  query: string;
}

export type FeedbackServiceProvider = 'web3forms' | 'formspree' | 'external_link';

export interface FeedbackServiceSetting {
  provider: FeedbackServiceProvider;
  web3formsAccessKey?: string;
  formspreeEndpoint?: string;
  externalFormUrl?: string;
  inboxEmail?: string;
  dashboardUrl?: string;
}

export interface FeedbackMetrics {
  recordedCount: number;
  lastSubmittedAt: string | null;
}

export interface ContactSetting {
  phone: string;
  email: string;
  address: string;
  workingTime: string;
  defaultMapLocationId: string;
  mapLocations: MapLocationItem[];
  socialLinks: SocialLinkItem[];
  feedbackService?: FeedbackServiceSetting;
}

export interface LegalSectionItem {
  title: string;
  items: string[];
}

export interface LegalPageSetting {
  badge: string;
  title: string;
  subtitle: string;
  updatedLabel: string;
  sections: LegalSectionItem[];
}

export interface SiteSettingsMap {
  brand: BrandSetting;
  header: HeaderSetting;
  footer: FooterSetting;
  banners: BannersSetting;
  home: HomeSetting;
  contact: ContactSetting;
  terms: LegalPageSetting;
  privacy: LegalPageSetting;
}

export interface SiteSettingRecord {
  key: SiteSettingSection;
  section: SiteSettingSection;
  value: SiteSettingsMap[SiteSettingSection];
  updatedBy: string | null;
  createdAt: string;
  updatedAt: string;
}
