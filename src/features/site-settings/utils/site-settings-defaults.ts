import {
  Award,
  BookOpen,
  ClipboardCheck,
  Dices,
  DoorOpen,
  FileText,
  Globe,
  GraduationCap,
  HelpCircle,
  Home,
  MessageCircle,
  MessageSquare,
  PenLine,
  Phone,
  Sparkles,
  Trophy,
  UserPlus,
  Users,
  type LucideIcon,
} from 'lucide-react';
import { resolveStorageUrl } from '@/features/upload/utils/file.utils';
import type { SiteSettingsMap } from '@/types/site-settings';

// Built-in client defaults used as immediate SSR/CSR fallback when backend is unreachable
export const DEFAULT_SITE_SETTINGS: SiteSettingsMap = {
  brand: {
    name: 'KEIVerse',
    fullName: 'KEIVerse - Nền tảng học tập thông minh',
    slogan: 'Kết nối tri thức. Khám phá hành trình học tập!',
    logo: '/images/logo.svg',
    introduction:
      'là nền tảng học tập trực tuyến hiện đại, giúp sinh viên và giảng viên kết nối với nhau và khám phá hành trình học tập một cách hiệu quả nhất.',
    copyrightText: 'Nền tảng học tập trực tuyến thông minh.',
  },
  header: {
    navItems: [
      { label: 'Trang chủ', href: '/', icon: 'Home', enabled: true },
      { label: 'Lớp học', href: '/classes', icon: 'GraduationCap', enabled: true },
      { label: 'Bài trắc nghiệm', href: '/quizzes', icon: 'BookOpen', enabled: true },
      { label: 'Công cụ', href: '/tools', icon: 'Dices', enabled: true },
      { label: 'Liên hệ', href: '/contact', icon: 'HelpCircle', enabled: true },
    ],
  },
  footer: {
    quickLinks: [
      { label: 'Trang chủ', href: '/', enabled: true },
      { label: 'Lớp học trực tuyến', href: '/classes', enabled: true },
      { label: 'Trắc nghiệm & Ôn tập', href: '/quizzes', enabled: true },
      { label: 'Liên hệ & Hỗ trợ', href: '/contact', enabled: true },
    ],
    legalLinks: [
      { label: 'Điều khoản sử dụng', href: '/terms', enabled: true },
      { label: 'Chính sách bảo mật', href: '/privacy', enabled: true },
    ],
    socialLinks: [
      { platform: 'facebook', label: 'Facebook', href: 'https://www.facebook.com', enabled: true },
      { platform: 'linkedin', label: 'LinkedIn', href: 'https://www.linkedin.com', enabled: true },
      { platform: 'github', label: 'GitHub', href: 'https://www.github.com', enabled: true },
      { platform: 'youtube', label: 'YouTube', href: 'https://www.youtube.com', enabled: true },
    ],
    copyrightText: 'Nền tảng học tập trực tuyến thông minh.',
  },
  banners: {
    slides: [
      {
        id: '1',
        title: 'Lớp Học Tương Tác Không Giới Hạn',
        subtitle:
          'Tạo lớp học, xem bài giảng, giao bài tập, chấm điểm và họp trực tuyến — tất cả trên một nền tảng duy nhất.',
        image: '/images/banner-class.png',
        cta: 'Khám phá lớp học',
        href: '/classes',
      },
      {
        id: '2',
        title: 'Đấu Trường Quiz — Học Mà Chơi, Chơi Mà Học',
        subtitle:
          'Tham gia bài trắc nghiệm tương tác trực tuyến, bảng xếp hạng thời gian thực và phân tích kết quả chi tiết.',
        image: '/images/banner-quiz.png',
        cta: 'Làm Quiz ngay',
        href: '/quizzes',
      },
      {
        id: '3',
        title: 'Trợ Lý AI — Gia Sư Thông Minh Luôn Bên Bạn',
        subtitle:
          'Hỏi đáp bài học tức thì, tự động sinh đề ôn tập cá nhân và nhận lộ trình học tập được AI cá nhân hóa.',
        image: '/images/banner-ai.png',
        cta: 'Trải nghiệm AI',
        href: '/tools/assistant',
      },
    ],
  },
  home: {
    featuresBadge: 'Hệ sinh thái số',
    featuresHeading: 'Chức năng cốt lõi',
    featuresSubheading:
      'Cung cấp trọn bộ công cụ học tập, bài giảng tương tác và trợ lý AI thông minh đồng hành suốt quá trình rèn luyện.',
    features: [
      {
        id: 'f1',
        title: 'Không gian lớp học số',
        description:
          'Tạo lớp học trực tuyến, tổ chức bài giảng theo chủ đề, quản lý thành viên và sinh mã lớp để học sinh tham gia chỉ với một lần nhập mã hoặc quét QR.',
        icon: 'GraduationCap',
        color: 'bg-blue-500',
      },
      {
        id: 'f2',
        title: 'Học liệu đa phương tiện',
        description:
          'Hỗ trợ bài giảng dạng video nhúng trực tiếp, tài liệu PDF, slide trình chiếu và liên kết tham khảo — tất cả được tổ chức gọn gàng theo từng chủ đề bài học.',
        icon: 'BookOpen',
        color: 'bg-emerald-500',
      },
      {
        id: 'f3',
        title: 'Bài tập & chấm điểm',
        description:
          'Giảng viên giao bài tập có hạn nộp, sinh viên nộp bài trực tuyến, nhận phản hồi chi tiết và theo dõi điểm số trên sổ điểm điện tử minh bạch.',
        icon: 'ClipboardCheck',
        color: 'bg-amber-500',
      },
      {
        id: 'f4',
        title: 'Đấu trường Quiz tương tác',
        description:
          'Kiểm tra trắc nghiệm hỗ trợ 2 chế độ: tự luyện Online và thi trực tiếp Live với mã PIN, bảng xếp hạng realtime và thống kê phổ điểm chi tiết.',
        icon: 'Trophy',
        color: 'bg-rose-500',
      },
      {
        id: 'f5',
        title: 'Diễn đàn & chat thời gian thực',
        description:
          'Thảo luận môn học trên diễn đàn hỗ trợ bình luận ẩn danh, trò chuyện nhóm lớp học và nhắn tin 1-1 với biểu tượng cảm xúc — tất cả đồng bộ tức thì.',
        icon: 'MessageSquare',
        color: 'bg-violet-500',
      },
      {
        id: 'f6',
        title: 'Trợ lý AI thông minh',
        description:
          'AI giải đáp thắc mắc bài học tức thì dựa trên tài liệu lớp (RAG), tự động sinh đề trắc nghiệm ôn tập, soạn slide bài giảng và xây dựng lộ trình học tập cá nhân hóa.',
        icon: 'Sparkles',
        color: 'bg-indigo-500',
      },
    ],
    stepsBadge: 'Lộ trình tiếp cận',
    stepsHeading: 'Quy trình học tập hiện đại',
    stepsSubheading:
      'Chỉ với vài thao tác trực quan, bạn đã sẵn sàng tham gia lớp học, làm bài tập và trao đổi trực tiếp cùng giảng viên.',
    steps: [
      {
        id: 's1',
        title: 'Đăng ký tài khoản',
        description:
          'Tạo tài khoản bằng email hoặc đăng nhập nhanh với Google. Chọn trường học và hoàn thiện hồ sơ cá nhân để bắt đầu.',
        icon: 'UserPlus',
      },
      {
        id: 's2',
        title: 'Tham gia lớp học',
        description:
          'Nhập mã lớp hoặc quét mã QR để tham gia lớp học do giảng viên tạo. Giảng viên có thể tự khởi tạo lớp mới chỉ trong vài giây.',
        icon: 'DoorOpen',
      },
      {
        id: 's3',
        title: 'Khám phá học liệu',
        description:
          'Truy cập bài giảng video, tài liệu PDF, slide trình chiếu được giảng viên tổ chức theo từng chủ đề bài học rõ ràng.',
        icon: 'BookOpen',
      },
      {
        id: 's4',
        title: 'Làm bài & kiểm tra',
        description:
          'Nộp bài tập trực tuyến, tham gia kiểm tra trắc nghiệm tương tác và theo dõi kết quả điểm số ngay tức thì trên bảng điểm điện tử.',
        icon: 'PenLine',
      },
      {
        id: 's5',
        title: 'Tương tác & nhận hỗ trợ AI',
        description:
          'Trao đổi trên diễn đàn, chat nhóm lớp học và hỏi đáp AI thông minh bất cứ lúc nào — trợ lý học tập 24/7 luôn sẵn sàng đồng hành.',
        icon: 'Sparkles',
      },
    ],
    about: {
      badge: 'Về chúng tôi',
      title: 'Kiến tạo tương lai',
      highlightTitle: 'Học tập tương tác không giới hạn',
      description:
        'KEIVerse ra đời với sứ mệnh xây dựng một hệ sinh thái giáo dục số toàn diện, nơi giảng viên có thể tổ chức lớp học, giao bài tập, soạn đề thi và chấm điểm trên cùng một nền tảng — đồng thời sinh viên được tiếp cận bài giảng đa phương tiện, kiểm tra trắc nghiệm tương tác và nhận hỗ trợ từ Trợ lý AI thông minh 24/7.',
      image: '/images/about.png',
      stats: [
        { value: '10k+', label: 'Học sinh & Giảng viên tin dùng' },
        { value: '500+', label: 'Lớp học & Khóa học đa dạng' },
      ],
      feedbackHighlight: {
        enabled: false,
        count: '0',
        label: 'Phản hồi từ người học',
      },
      primaryCta: { label: 'Khám phá lớp học', href: '/classes' },
      secondaryCta: { label: 'Liên hệ hỗ trợ', href: '/contact' },
    },
  },
  contact: {
    phone: '+84 961 243 758',
    email: 'keiverse41@gmail.com',
    address: 'Vũng Tàu & Thành phố Hồ Chí Minh, Việt Nam',
    workingTime: 'Thứ 2 - Thứ 6: 08:00 - 18:00',
    defaultMapLocationId: 'vung-tau',
    mapLocations: [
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
    ],
    socialLinks: [
      { platform: 'facebook', label: 'Facebook', href: 'https://www.facebook.com', enabled: true },
      { platform: 'linkedin', label: 'LinkedIn', href: 'https://www.linkedin.com', enabled: true },
      { platform: 'github', label: 'GitHub', href: 'https://www.github.com', enabled: true },
      { platform: 'youtube', label: 'YouTube', href: 'https://www.youtube.com', enabled: true },
    ],
    feedbackService: {
      provider: 'web3forms',
      web3formsAccessKey: '',
      formspreeEndpoint: '',
      externalFormUrl: '',
      inboxEmail: 'keiverse41@gmail.com',
      dashboardUrl: 'https://web3forms.com',
    },
  },
  terms: {
    badge: 'Pháp lý & Quy chế',
    title: 'Điều khoản sử dụng nền tảng KEIVerse',
    subtitle:
      'Chào mừng bạn đến với KEIVerse. Bằng việc truy cập hoặc sử dụng hệ thống, bạn đồng ý tuân thủ toàn bộ các điều khoản và quy định học tập dưới đây.',
    updatedLabel: 'Cập nhật lần cuối: Tháng 11/2026 • Áp dụng cho toàn bộ Giảng viên và Sinh viên',
    sections: [
      {
        title: '1. Tài khoản và Trách nhiệm Người dùng',
        items: [
          'Mỗi người dùng chỉ được sở hữu một tài khoản định danh duy nhất tương ứng với mã số sinh viên hoặc mã số giảng viên được cấp bởi nhà trường.',
          'Bạn có trách nhiệm bảo mật tuyệt đối thông tin đăng nhập, mã xác thực OTP và mật khẩu. Không chia sẻ phiên đăng nhập cho bên thứ ba.',
          'Mọi hoạt động phát sinh từ tài khoản của bạn sẽ do bạn chịu trách nhiệm hoàn toàn trước quy chế nhà trường và pháp luật.',
        ],
      },
      {
        title: '2. Quy chế Liêm chính Học thuật (Academic Integrity)',
        items: [
          'Người học cam kết thực hiện các bài thi trắc nghiệm, bài tập cá nhân và đồ án với tinh thần trung thực, liêm chính.',
          'Nghiêm cấm mọi hành vi gian lận thi cử, sao chép mã nguồn trái phép, can thiệp vào mã client/API nhằm thao túng điểm số.',
        ],
      },
      {
        title: '3. Bản quyền Bài giảng & Học liệu',
        items: [
          'Toàn bộ bài giảng, tài liệu tham khảo, ngân hàng câu hỏi và video được lưu trữ trên KEIVerse thuộc quyền sở hữu trí tuệ của Giảng viên và Nhà trường.',
        ],
      },
      {
        title: '4. Xử lý Vi phạm & Chấm dứt Quyền truy cập',
        items: [
          'Hệ thống có quyền tạm khóa hoặc thu hồi vĩnh viễn quyền truy cập của bất kỳ tài khoản nào có dấu hiệu tấn công mạng hoặc vi phạm nghiêm trọng quy chế học tập.',
        ],
      },
    ],
  },
  privacy: {
    badge: 'Bảo mật thông tin',
    title: 'Chính sách bảo mật thông tin KEIVerse',
    subtitle:
      'KEIVerse cam kết bảo vệ sự riêng tư, thông tin cá nhân và dữ liệu học tập của toàn thể Giảng viên và Sinh viên theo tiêu chuẩn an toàn cao nhất.',
    updatedLabel: 'Có hiệu lực từ: Tháng 11/2026 • Tuân thủ các quy định về an toàn dữ liệu số',
    sections: [
      {
        title: '1. Dữ liệu Thu thập',
        items: [
          'Thông tin định danh: Họ và tên, email, mã số sinh viên/giảng viên, đơn vị trường học.',
          'Dữ liệu quá trình học tập: Điểm số, lịch sử làm bài trắc nghiệm, bài tập nộp, tỷ lệ xem học liệu, điểm danh trực tuyến.',
        ],
      },
      {
        title: '2. Mục đích Sử dụng Dữ liệu',
        items: [
          'Cung cấp dịch vụ quản lý học tập, tổ chức thi trắc nghiệm, thống kê tiến độ học và tính điểm tự động.',
          'Tuyệt đối không bán, cho thuê hay thương mại hóa dữ liệu cá nhân của người dùng cho bất kỳ bên thứ ba nào.',
        ],
      },
      {
        title: '3. Cơ chế Bảo mật và Lưu trữ',
        items: [
          'Mật khẩu được băm một chiều an toàn; phiên đăng nhập dùng HttpOnly Cookie với Silent Token Rotation.',
          'Dữ liệu tệp đính kèm được lưu trữ biệt lập trên máy chủ chuẩn S3 MinIO.',
        ],
      },
    ],
  },
};

export const HOME_ICON_MAP: Record<string, LucideIcon> = {
  Home,
  GraduationCap,
  BookOpen,
  ClipboardCheck,
  Trophy,
  MessageSquare,
  Sparkles,
  UserPlus,
  DoorOpen,
  PenLine,
  Dices,
  HelpCircle,
  Award,
  Users,
  Globe,
  FileText,
  MessageCircle,
  Phone,
};

export const HOME_ICON_OPTIONS = Object.keys(HOME_ICON_MAP);

export const FEATURE_COLOR_OPTIONS = [
  { label: 'Xanh dương', value: 'bg-blue-500' },
  { label: 'Ngọc lục bảo', value: 'bg-emerald-500' },
  { label: 'Hổ phách', value: 'bg-amber-500' },
  { label: 'Hoa hồng', value: 'bg-rose-500' },
  { label: 'Tím Violet', value: 'bg-violet-500' },
  { label: 'Chàm Indigo', value: 'bg-indigo-500' },
  { label: 'Xanh Cyan', value: 'bg-cyan-500' },
] as const;

// Safely merges remote CMS payload with built-in defaults for resilient rendering
export function mergeSiteSettings(remote?: Partial<SiteSettingsMap> | null): SiteSettingsMap {
  if (!remote) {
    return DEFAULT_SITE_SETTINGS;
  }

  return {
    brand: { ...DEFAULT_SITE_SETTINGS.brand, ...(remote.brand || {}) },
    header: {
      navItems: remote.header?.navItems?.length
        ? remote.header.navItems
        : DEFAULT_SITE_SETTINGS.header.navItems,
    },
    footer: { ...DEFAULT_SITE_SETTINGS.footer, ...(remote.footer || {}) },
    banners: {
      slides: remote.banners?.slides?.length
        ? remote.banners.slides
        : DEFAULT_SITE_SETTINGS.banners.slides,
    },
    home: {
      ...DEFAULT_SITE_SETTINGS.home,
      ...(remote.home || {}),
      features: remote.home?.features?.length
        ? remote.home.features
        : DEFAULT_SITE_SETTINGS.home.features,
      steps: remote.home?.steps?.length ? remote.home.steps : DEFAULT_SITE_SETTINGS.home.steps,
      about: {
        ...DEFAULT_SITE_SETTINGS.home.about,
        ...(remote.home?.about || {}),
        feedbackHighlight: {
          ...DEFAULT_SITE_SETTINGS.home.about.feedbackHighlight!,
          ...(remote.home?.about?.feedbackHighlight || {}),
        },
      },
    },
    contact: {
      ...DEFAULT_SITE_SETTINGS.contact,
      ...(remote.contact || {}),
      feedbackService: {
        ...DEFAULT_SITE_SETTINGS.contact.feedbackService!,
        ...(remote.contact?.feedbackService || {}),
      },
      mapLocations: remote.contact?.mapLocations?.length
        ? remote.contact.mapLocations
        : DEFAULT_SITE_SETTINGS.contact.mapLocations,
      socialLinks: remote.contact?.socialLinks?.length
        ? remote.contact.socialLinks
        : remote.footer?.socialLinks?.length
          ? remote.footer.socialLinks
          : DEFAULT_SITE_SETTINGS.contact.socialLinks,
    },
    terms: {
      ...DEFAULT_SITE_SETTINGS.terms,
      ...(remote.terms || {}),
      sections: remote.terms?.sections?.length
        ? remote.terms.sections
        : DEFAULT_SITE_SETTINGS.terms.sections,
    },
    privacy: {
      ...DEFAULT_SITE_SETTINGS.privacy,
      ...(remote.privacy || {}),
      sections: remote.privacy?.sections?.length
        ? remote.privacy.sections
        : DEFAULT_SITE_SETTINGS.privacy.sections,
    },
  };
}

// Preserves Next.js public assets while resolving uploaded MinIO keys or external URLs
export function resolveCmsImageUrl(src?: string | null, fallback = '/images/logo.svg'): string {
  if (!src || !src.trim()) {
    return fallback;
  }
  const trimmed = src.trim();
  if (trimmed.startsWith('/images/') || trimmed.startsWith('/assets/')) {
    return trimmed;
  }
  return resolveStorageUrl(trimmed) || fallback;
}

// Increments the numeric prefix in a formatted feedback stat string like "48+" -> "49+"
export function incrementFeedbackCountText(raw: string): string {
  const match = /^(\d+)(.*)$/.exec(raw.trim());
  if (!match) return '1';
  const nextNum = parseInt(match[1], 10) + 1;
  return `${nextNum}${match[2]}`;
}
