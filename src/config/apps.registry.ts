/**
 * Vanhna Hub — Registry trung tâm của toàn bộ ứng dụng trong hệ sinh thái Vanhna.
 * Để tích hợp thêm dự án mới trong tương lai (Pocketcore_3C, Shenhe-Translate, Hosheno...),
 * chỉ cần thêm 1 entry tại đây và đồng bộ thư mục tương ứng vào public/apps/<id>/.
 */

export type AppIconName =
  | 'vanhmico'
  | 'cleanbox'
  | 'mic'
  | 'hand'
  | 'grid'
  | 'sparkles'
  | 'type'
  | 'note'
  | 'search'
  | 'list'
  | 'diff'
  | 'filter'
  | 'key'
  | 'image'
  | 'resize'
  | 'pdf'
  | 'crop'
  | 'stamp'
  | 'blur'
  | 'layout'
  | 'shield'
  | 'palette'
  | 'qr'
  | 'bank'
  | 'code'
  | 'lock'
  | 'clock'
  | 'ruler'
  | 'zip'
  | 'wallet'
  | 'book'
  | 'translate'
  | 'sunCloud'
  | 'play'
  | 'chat'
  | 'cloud';

export interface AppShortcut {
  id: string;
  label: string;
  description: string;
  keywords: string[];
  /** Đường dẫn tương đối bên trong app (hỗ trợ cả đa trang lẫn URL hash) */
  path: string;
  icon: AppIconName;
  category: string;
  defaultPinned?: boolean;
}

export interface EcosystemApp {
  id: string;
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  version: string;
  status: 'installed' | 'planned';
  accentVar: string;
  softBgVar: string;
  borderVar: string;
  icon: AppIconName;
  /** Đường dẫn ảnh avatar chính thức của ứng dụng con (same-origin) */
  avatarUrl?: string;
  repoUrl?: string;
  /** Slug dạng owner/repo để kiểm tra cập nhật tự động qua GitHub API */
  repoSlug?: string;
  /** Commit SHA ổn định đã ghim trong apps-lock.json */
  pinnedCommit?: string;
  entryUrl: string;
  fallbackUrl?: string;
  allowPermissions: string;
  storageKeys: {
    localStorageKeys: string[];
    localStoragePrefixes: string[];
    indexedDbs: Array<{ name: string; store: string }>;
  };
  shortcuts: AppShortcut[];
}

export const INSTALLED_APPS: EcosystemApp[] = [
  {
    id: 'vanhmico',
    name: 'VANHMICO',
    shortName: 'VANHMICO',
    tagline: 'Luyện phát âm, ký hiệu tay & bảng giao tiếp AAC',
    description:
      'Không gian luyện nói dịu nhẹ, theo dõi khẩu hình & bàn tay trực tiếp trên thiết bị và bảng thẻ AAC ghép câu — 180 mục hướng dẫn, hỗ trợ VI / EN / JA.',
    version: 'v1.0.9',
    status: 'installed',
    accentVar: 'var(--app-vanhmico)',
    softBgVar: 'var(--app-vanhmico-soft)',
    borderVar: 'var(--app-vanhmico-border)',
    icon: 'vanhmico',
    avatarUrl: './apps/vanhmico/assets/icons/icon-192.png',
    repoUrl: 'https://github.com/vietanhnguyenkhac29-tech/Vanhmico',
    repoSlug: 'vietanhnguyenkhac29-tech/Vanhmico',
    pinnedCommit: 'e4d0c5940d3bd1699fbe50ea8be2b51d957c92b5',
    entryUrl: './apps/vanhmico/index.html',
    fallbackUrl: 'https://vietanhnguyenkhac29-tech.github.io/Vanhmico/',
    allowPermissions: 'camera; microphone; clipboard-read; clipboard-write; autoplay; fullscreen',
    storageKeys: {
      localStorageKeys: ['vanhmico.settings.v1'],
      localStoragePrefixes: ['vanhmico.'],
      indexedDbs: [{ name: 'vanhmico_aac_db', store: 'custom_cards' }]
    },
    shortcuts: [
      {
        id: 'pronunciation',
        label: 'Luyện phát âm',
        description: '60 bài âm đơn, từ quen thuộc, câu ngắn kèm thu âm & gương khẩu hình',
        keywords: ['phat am', 'luyen noi', 'khau hinh', 'thu am', 'pronunciation', 'speech'],
        path: 'pronunciation.html',
        icon: 'mic',
        category: 'VANHMICO',
        defaultPinned: true
      },
      {
        id: 'sign-language',
        label: 'Ký hiệu tay',
        description: '60 ký hiệu sinh hoạt & xã hội với theo dõi bàn tay MediaPipe',
        keywords: ['ky hieu', 'thu ngu', 'ban tay', 'mediapipe', 'sign language'],
        path: 'sign-language.html',
        icon: 'hand',
        category: 'VANHMICO',
        defaultPinned: true
      },
      {
        id: 'aac-board',
        label: 'Bảng giao tiếp AAC',
        description: '60 thẻ màu pastel ghép câu & thẻ ảnh thật tự thêm lưu cục bộ',
        keywords: ['aac', 'giao tiep', 'the anh', 'ghep cau', 'board'],
        path: 'aac-board.html',
        icon: 'grid',
        category: 'VANHMICO',
        defaultPinned: true
      }
    ]
  },
  {
    id: 'cleanbox',
    name: 'CleanBox',
    shortName: 'CleanBox',
    tagline: '24 công cụ văn bản, ảnh, PDF, VietQR & dữ liệu cục bộ',
    description:
      'Hộp công cụ xử lý nhanh chạy hoàn toàn trên trình duyệt — không gửi dữ liệu ra máy chủ, không CDN, dán ảnh bằng Ctrl+V và tìm nhanh bằng Ctrl+K.',
    version: 'v3.2.1',
    status: 'installed',
    accentVar: 'var(--app-cleanbox)',
    softBgVar: 'var(--app-cleanbox-soft)',
    borderVar: 'var(--app-cleanbox-border)',
    icon: 'cleanbox',
    avatarUrl: './apps/cleanbox/assets/icon-192.png',
    repoUrl: 'https://github.com/vietanhnguyenkhac29-tech/CleanBox',
    repoSlug: 'vietanhnguyenkhac29-tech/CleanBox',
    pinnedCommit: '26d4e95c4265e9329a76d68ec116afaebffd38c1',
    entryUrl: './apps/cleanbox/index.html',
    fallbackUrl: 'https://vietanhnguyenkhac29-tech.github.io/CleanBox/',
    allowPermissions: 'clipboard-read; clipboard-write; fullscreen',
    storageKeys: {
      localStorageKeys: ['cleanbox-theme', 'cleanbox-quick-note', 'cb-sidebar-collapsed'],
      localStoragePrefixes: ['cleanbox-', 'cb-'],
      indexedDbs: []
    },
    shortcuts: [
      // --- Nhóm Văn bản (8 công cụ) ---
      {
        id: 'text-cleaner',
        label: 'Dọn rác văn bản',
        description: 'Gộp dòng lỗi PDF, xóa ký tự ẩn & chuẩn hóa khoảng trắng',
        keywords: ['don rac', 'van ban', 'pdf', 'clean text', 'khoang trang'],
        path: 'index.html#text-cleaner',
        icon: 'sparkles',
        category: 'Văn bản'
      },
      {
        id: 'case-converter',
        label: 'Chuyển kiểu chữ',
        description: 'IN HOA, in thường, Title Case, camelCase, snake_case, slug',
        keywords: ['kieu chu', 'hoa thuong', 'slug', 'camel', 'case'],
        path: 'index.html#case-converter',
        icon: 'type',
        category: 'Văn bản'
      },
      {
        id: 'quick-note',
        label: 'Ghi chú nhanh',
        description: 'Nhiều ghi chú .txt/.md tự động lưu cục bộ kèm hoàn tác',
        keywords: ['ghi chu', 'note', 'txt', 'markdown', 'so tay'],
        path: 'index.html#quick-note',
        icon: 'note',
        category: 'Văn bản',
        defaultPinned: true
      },
      {
        id: 'find-replace',
        label: 'Tìm & Thay thế',
        description: 'Hỗ trợ tìm thường hoặc Regex, tô sáng vị trí khớp',
        keywords: ['tim', 'thay the', 'regex', 'find replace'],
        path: 'index.html#find-replace',
        icon: 'search',
        category: 'Văn bản'
      },
      {
        id: 'line-tools',
        label: 'Lọc & Sắp xếp dòng',
        description: 'Xóa trùng, sắp xếp tiếng Việt A→Z, đánh số thứ tự',
        keywords: ['loc dong', 'sap xep', 'xoa trung', 'sort lines'],
        path: 'index.html#line-tools',
        icon: 'list',
        category: 'Văn bản'
      },
      {
        id: 'text-diff',
        label: 'So sánh văn bản',
        description: 'Chế độ Diff gộp hoặc 2 cột song song, tô từng từ khác nhau',
        keywords: ['so sanh', 'diff', 'khac biet', 'compare'],
        path: 'index.html#text-diff',
        icon: 'diff',
        category: 'Văn bản'
      },
      {
        id: 'data-extractor',
        label: 'Trích xuất dữ liệu',
        description: 'Rút tự động Email, SĐT VN, URL, Hashtag, Số/Tiền',
        keywords: ['trich xuat', 'email', 'sdt', 'so dien thoai', 'url', 'extract'],
        path: 'index.html#data-extractor',
        icon: 'filter',
        category: 'Văn bản'
      },
      {
        id: 'password-gen',
        label: 'Tạo mật khẩu mạnh',
        description: 'Sinh mật khẩu an toàn & Passphrase bằng Web Crypto API',
        keywords: ['mat khau', 'password', 'bao mat', 'passphrase'],
        path: 'index.html#password-gen',
        icon: 'key',
        category: 'Văn bản'
      },
      // --- Nhóm Ảnh & PDF (9 công cụ) ---
      {
        id: 'image-compress',
        label: 'Nén & Đổi đuôi ảnh',
        description: 'Chuyển hàng loạt WebP/JPG/PNG kèm thanh so sánh trước/sau',
        keywords: ['nen anh', 'doi duoi', 'webp', 'jpg', 'png', 'compress'],
        path: 'index.html#image-compress',
        icon: 'image',
        category: 'Ảnh & PDF',
        defaultPinned: true
      },
      {
        id: 'image-resize',
        label: 'Đổi kích thước ảnh',
        description: 'Resize theo pixel hoặc preset phổ biến, khóa tỷ lệ gốc',
        keywords: ['kich thuoc', 'resize', 'thu nho anh'],
        path: 'index.html#image-resize',
        icon: 'resize',
        category: 'Ảnh & PDF'
      },
      {
        id: 'image-to-pdf',
        label: 'Gộp ảnh thành PDF',
        description: 'Kéo thả sắp xếp trang, xoay 90°, khổ A4 hoặc vừa khít',
        keywords: ['pdf', 'gop anh', 'xuat pdf', 'image to pdf'],
        path: 'index.html#image-to-pdf',
        icon: 'pdf',
        category: 'Ảnh & PDF'
      },
      {
        id: 'image-crop',
        label: 'Cắt & Xoay ảnh',
        description: '8 tay nắm kéo thả, ảnh thẻ 3:4 / 4:6, xoay góc tự do',
        keywords: ['cat anh', 'xoay anh', 'anh the', 'crop'],
        path: 'index.html#image-crop',
        icon: 'crop',
        category: 'Ảnh & PDF'
      },
      {
        id: 'image-watermark',
        label: 'Đóng dấu ảnh',
        description: 'Watermark chữ hoặc logo PNG lặp chéo, độ mờ tùy chỉnh',
        keywords: ['dong dau', 'watermark', 'logo', 'ban quyen'],
        path: 'index.html#image-watermark',
        icon: 'stamp',
        category: 'Ảnh & PDF'
      },
      {
        id: 'image-redact',
        label: 'Che mờ nhạy cảm',
        description: 'Pixelate / Blur / Hộp màu che CCCD, SĐT, mặt và xóa metadata',
        keywords: ['che mo', 'cccd', 'cmnd', 'redact', 'blur', 'bao mat'],
        path: 'index.html#image-redact',
        icon: 'blur',
        category: 'Ảnh & PDF'
      },
      {
        id: 'image-stitch',
        label: 'Ghép ảnh / CCCD A4',
        description: 'Ghép 2–6 ảnh hoặc preset CCCD 2 mặt canh giữa khổ A4',
        keywords: ['ghep anh', 'cccd', 'a4', 'stitch'],
        path: 'index.html#image-stitch',
        icon: 'layout',
        category: 'Ảnh & PDF'
      },
      {
        id: 'image-exif',
        label: 'Xóa Metadata / EXIF',
        description: 'Kiểm tra và loại bỏ GPS, EXIF, XMP trước khi chia sẻ ảnh',
        keywords: ['exif', 'metadata', 'gps', 'xoa thong tin anh'],
        path: 'index.html#image-exif',
        icon: 'shield',
        category: 'Ảnh & PDF'
      },
      {
        id: 'color-picker',
        label: 'Lấy mã màu từ ảnh',
        description: 'Kính lúp soi pixel, trích bảng màu 6 sắc, HEX/RGB/HSL',
        keywords: ['lay mau', 'color picker', 'hex', 'rgb', 'palette'],
        path: 'index.html#color-picker',
        icon: 'palette',
        category: 'Ảnh & PDF'
      },
      // --- Nhóm Tiện ích & Dữ liệu (7 công cụ) ---
      {
        id: 'qr-generator',
        label: 'Tạo mã QR tĩnh',
        description: 'Link, văn bản hoặc Wi-Fi offline kèm cảnh báo tương phản',
        keywords: ['qr', 'wifi', 'ma vach', 'tao qr'],
        path: 'index.html#qr-generator',
        icon: 'qr',
        category: 'Tiện ích'
      },
      {
        id: 'vietqr-generator',
        label: 'Tạo mã VietQR',
        description: 'QR chuyển khoản 24 ngân hàng VN theo chuẩn EMVCo offline',
        keywords: ['vietqr', 'ngan hang', 'chuyen khoan', 'qr bank'],
        path: 'index.html#vietqr-generator',
        icon: 'bank',
        category: 'Tiện ích',
        defaultPinned: true
      },
      {
        id: 'json-csv',
        label: 'Chuyển đổi JSON / CSV',
        description: 'Làm đẹp, báo lỗi dòng/cột, xem bảng và copy Markdown',
        keywords: ['json', 'csv', 'excel', 'bang', 'du lieu'],
        path: 'index.html#json-csv',
        icon: 'code',
        category: 'Tiện ích'
      },
      {
        id: 'crypto-tools',
        label: 'Mã hóa / Hash / JWT',
        description: 'Base64 UTF-8, URL Encode, giải mã JWT và băm SHA-256/512',
        keywords: ['base64', 'hash', 'sha', 'jwt', 'ma hoa', 'url encode'],
        path: 'index.html#crypto-tools',
        icon: 'lock',
        category: 'Tiện ích'
      },
      {
        id: 'date-time',
        label: 'Thời gian & Ngày tháng',
        description: 'Unix Timestamp ↔ giờ VN (UTC+7) và đếm ngày làm việc',
        keywords: ['thoi gian', 'ngay thang', 'timestamp', 'unix', 'dem ngay'],
        path: 'index.html#date-time',
        icon: 'clock',
        category: 'Tiện ích'
      },
      {
        id: 'unit-converter',
        label: 'Chuyển đổi đơn vị',
        description: 'KiB/KB, CSS px/rem, Nhiệt độ và Độ dài nhanh chóng',
        keywords: ['don vi', 'chuyen doi', 'byte', 'rem', 'nhiet do', 'do dai'],
        path: 'index.html#unit-converter',
        icon: 'ruler',
        category: 'Tiện ích'
      },
      {
        id: 'zip-tool',
        label: 'Nén & Xem file ZIP',
        description: 'Đóng gói nhiều tệp thành .zip hoặc giải nén lẻ offline',
        keywords: ['zip', 'nen file', 'giai nen', 'archive'],
        path: 'index.html#zip-tool',
        icon: 'zip',
        category: 'Tiện ích'
      }
    ]
  },
  {
    id: 'shenhe-translate',
    name: 'Shenhe Translate',
    shortName: 'Shenhe',
    tagline: 'Dịch thuật đa ngôn ngữ, OCR ảnh, tài liệu & Flashcard',
    description:
      'Ứng dụng dịch thuật phong cách Shenhe nhẹ nhàng: quản lý từ điển thuật ngữ riêng, đối chiếu 2 nguồn dịch, dịch ngược kiểm chứng, phiên âm Pinyin/Romaji và ôn tập Flashcard.',
    version: 'v1.0.0',
    status: 'installed',
    accentVar: 'var(--app-shenhe)',
    softBgVar: 'var(--app-shenhe-soft)',
    borderVar: 'var(--app-shenhe-border)',
    icon: 'translate',
    avatarUrl: './apps/shenhe-translate/assets/icon-192.png',
    repoUrl: 'https://github.com/vietanhnguyenkhac29-tech/Shenhe-Translate',
    repoSlug: 'vietanhnguyenkhac29-tech/Shenhe-Translate',
    pinnedCommit: '60f2fb29aa2e522493d2b1f5191d676439d3e0cb',
    entryUrl: './apps/shenhe-translate/index.html',
    fallbackUrl: 'https://vietanhnguyenkhac29-tech.github.io/Shenhe-Translate/',
    allowPermissions: 'camera; microphone; clipboard-read; clipboard-write; autoplay; fullscreen',
    storageKeys: {
      localStorageKeys: ['shenheHistory', 'shenheSettings', 'shenheStats'],
      localStoragePrefixes: ['shenhe'],
      indexedDbs: []
    },
    shortcuts: [
      {
        id: 'translate-text',
        label: 'Dịch văn bản',
        description: 'Dịch đa ngôn ngữ, phiên âm & đối chiếu 2 nguồn dịch',
        keywords: ['dich', 'translate', 'ngon ngu', 'pinyin', 'romaji', 'shenhe'],
        path: 'index.html',
        icon: 'translate',
        category: 'Shenhe Translate',
        defaultPinned: true
      }
    ]
  },
  {
    id: 'yibohuy',
    name: 'YIBOHUY',
    shortName: 'YIBOHUY',
    tagline: 'Thời tiết 34 tỉnh thành VN & 18 thành phố thế giới cho trẻ em',
    description:
      'Ứng dụng thời tiết trực quan phong cách pastel: đầy đủ 34 tỉnh thành Việt Nam (2025), 18 thành phố quốc tế theo đúng múi giờ địa phương, kèm 16 bài học khí tượng và đố vui.',
    version: 'v1.0.2',
    status: 'installed',
    accentVar: 'var(--app-yibohuy)',
    softBgVar: 'var(--app-yibohuy-soft)',
    borderVar: 'var(--app-yibohuy-border)',
    icon: 'sunCloud',
    avatarUrl: './apps/yibohuy/icon-192.png',
    repoUrl: 'https://github.com/vietanhnguyenkhac29-tech/YIBOHUY-the-weather-app-for-children',
    repoSlug: 'vietanhnguyenkhac29-tech/YIBOHUY-the-weather-app-for-children',
    pinnedCommit: '6db82e001e5f22b5721177ee59a57514067c7d37',
    entryUrl: './apps/yibohuy/index.html',
    fallbackUrl: 'https://vietanhnguyenkhac29-tech.github.io/YIBOHUY-the-weather-app-for-children/',
    allowPermissions: 'geolocation; fullscreen',
    storageKeys: {
      localStorageKeys: ['pwa-dismissed'],
      localStoragePrefixes: ['yibohuy'],
      indexedDbs: []
    },
    shortcuts: [
      {
        id: 'weather-home',
        label: 'Xem thời tiết',
        description: 'Dự báo thời tiết vui nhộn & trực quan cho trẻ em',
        keywords: ['thoi tiet', 'weather', 'nang', 'mua', 'tre em', 'yibohuy'],
        path: 'index.html',
        icon: 'sunCloud',
        category: 'YIBOHUY'
      }
    ]
  },
  {
    id: 'hosheno',
    name: 'Hosheno',
    shortName: 'Hosheno',
    tagline: 'Cẩm nang & cuốn sách web 3D nhập môn lập trình',
    description:
      'Cẩm nang lập trình mở dạng sách lật trang toàn màn hình với 8 chủ đề đọc dịu mắt, tổng hợp 63 công nghệ thuộc 10 danh mục cốt lõi và lưu trang yêu thích cục bộ.',
    version: 'v1.0.2',
    status: 'installed',
    accentVar: 'var(--app-hosheno)',
    softBgVar: 'var(--app-hosheno-soft)',
    borderVar: 'var(--app-hosheno-border)',
    icon: 'book',
    avatarUrl: './apps/hosheno/assets/icon-192.png',
    repoUrl: 'https://github.com/vietanhnguyenkhac29-tech/Hosheno-a-book-programmers',
    repoSlug: 'vietanhnguyenkhac29-tech/Hosheno-a-book-programmers',
    pinnedCommit: '13257958361215f33befc17c99b6d6a13ccfd086',
    entryUrl: './apps/hosheno/index.html',
    fallbackUrl: 'https://vietanhnguyenkhac29-tech.github.io/Hosheno-a-book-programmers/',
    allowPermissions: 'clipboard-read; clipboard-write; fullscreen',
    storageKeys: {
      localStorageKeys: ['hosheno_bookmarks', 'hosheno_theme'],
      localStoragePrefixes: ['hosheno_'],
      indexedDbs: []
    },
    shortcuts: [
      {
        id: 'book-home',
        label: 'Sách lập trình',
        description: 'Tra cứu 63 tài nguyên học lập trình theo từng chương',
        keywords: ['sach', 'lap trinh', 'tu dien', 'code', 'hoc code', 'hosheno'],
        path: 'index.html',
        icon: 'book',
        category: 'Hosheno'
      }
    ]
  }
];

export interface SearchableEntry {
  key: string; // `${appId}:${shortcutId || 'home'}`
  appId: string;
  appName: string;
  title: string;
  description: string;
  path: string;
  icon: AppIconName;
  category: string;
  accentVar: string;
  softBgVar: string;
  keywords: string[];
  isAppRoot?: boolean;
}

export function normalizeVietnamese(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/\s+/g, ' ')
    .trim();
}

export function getAppById(id: string): EcosystemApp | undefined {
  return INSTALLED_APPS.find((app) => app.id === id);
}

function appendQueryParam(url: string, key: string, value?: string): string {
  if (!value) return url;
  const hashIdx = url.indexOf('#');
  const beforeHash = hashIdx === -1 ? url : url.slice(0, hashIdx);
  const hashPart = hashIdx === -1 ? '' : url.slice(hashIdx);
  const sep = beforeHash.includes('?') ? '&' : '?';
  return `${beforeHash}${sep}${encodeURIComponent(key)}=${encodeURIComponent(value)}${hashPart}`;
}

export function buildAppUrl(
  app: EcosystemApp,
  subPath?: string,
  useLiveFallback = false,
  cacheBuster?: string
): string {
  const entry = useLiveFallback && app.fallbackUrl ? app.fallbackUrl : app.entryUrl;
  if (!subPath) return appendQueryParam(entry, 'v', cacheBuster);
  const baseDir = entry.endsWith('/') ? entry : entry.replace(/[^/]+$/, '');
  // Chặn path traversal hoặc giao thức ngoài
  const cleaned = subPath.replace(/^\/+/, '');
  if (/^[a-z]+:/i.test(cleaned) || cleaned.includes('..')) {
    return appendQueryParam(entry, 'v', cacheBuster);
  }
  return appendQueryParam(`${baseDir}${cleaned}`, 'v', cacheBuster);
}

export function getAllSearchableEntries(): SearchableEntry[] {
  const entries: SearchableEntry[] = [];
  for (const app of INSTALLED_APPS) {
    entries.push({
      key: `${app.id}:__root__`,
      appId: app.id,
      appName: app.name,
      title: `Mở ${app.name}`,
      description: app.tagline,
      path: '',
      icon: app.icon,
      category: 'Ứng dụng',
      accentVar: app.accentVar,
      softBgVar: app.softBgVar,
      keywords: [app.id, app.name, app.tagline, 'ung dung', 'app'],
      isAppRoot: true
    });

    for (const sc of app.shortcuts) {
      entries.push({
        key: `${app.id}:${sc.id}`,
        appId: app.id,
        appName: app.name,
        title: sc.label,
        description: sc.description,
        path: sc.path,
        icon: sc.icon,
        category: sc.category,
        accentVar: app.accentVar,
        softBgVar: app.softBgVar,
        keywords: [app.name, sc.category, ...sc.keywords]
      });
    }
  }
  return entries;
}

export function searchEntries(query: string, entries = getAllSearchableEntries()): SearchableEntry[] {
  const q = normalizeVietnamese(query);
  if (!q) return entries;
  const tokens = q.split(' ').filter(Boolean);

  return entries
    .map((entry) => {
      const haystack = normalizeVietnamese(
        [entry.title, entry.description, entry.appName, entry.category, ...entry.keywords].join(' ')
      );
      const titleNorm = normalizeVietnamese(entry.title);
      const matchesAll = tokens.every((t) => haystack.includes(t));
      if (!matchesAll) return null;

      let score = 0;
      if (entry.isAppRoot) score += 20;
      if (titleNorm.startsWith(q)) score += 50;
      else if (titleNorm.includes(q)) score += 30;
      return { entry, score };
    })
    .filter((item): item is { entry: SearchableEntry; score: number } => item !== null)
    .sort((a, b) => b.score - a.score)
    .map((item) => item.entry);
}

export function getDefaultPinnedKeys(): string[] {
  const keys: string[] = [];
  for (const app of INSTALLED_APPS) {
    for (const sc of app.shortcuts) {
      if (sc.defaultPinned) {
        keys.push(`${app.id}:${sc.id}`);
      }
    }
  }
  return keys;
}
