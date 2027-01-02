/**
 * Vanhna Hub — Registry trung tâm của toàn bộ ứng dụng trong hệ sinh thái Vanhna.
 * Kiến trúc cắm-là-chạy: để tích hợp thêm app mới sau v1.0.3, chỉ cần:
 *   1) Khai báo repo trong `apps-lock.json` và chạy `npm run sync-apps`
 *   2) Thêm 1 entry vào `INSTALLED_APPS` dưới đây
 * Toàn bộ Trang chủ, Sidebar, App Switcher, Tìm kiếm, Split View, Sao lưu v2,
 * Đo dung lượng, Kiểm tra cập nhật và Đồng bộ giao diện sẽ tự hoạt động!
 */

export const HUB_VERSION = '1.0.3';
export const HUB_REPO_SLUG = 'vietanhnguyenkhac29-tech/Vanhna-Hub';
export const HUB_RELEASES_URL = `https://github.com/${HUB_REPO_SLUG}/releases`;

export type AppCategory =
  | 'accessibility'
  | 'utilities'
  | 'language'
  | 'kids'
  | 'learning'
  | 'health'
  | 'other';

export const APP_CATEGORY_LABELS: Record<AppCategory, string> = {
  accessibility: 'Giao tiếp & Trợ năng',
  utilities: 'Tiện ích hằng ngày',
  language: 'Ngôn ngữ & Dịch thuật',
  kids: 'Trẻ em & Gia đình',
  learning: 'Học tập & Lập trình',
  health: 'Sức khỏe & Nhận thức',
  other: 'Khác'
};

export type WorkspaceMode = 'all' | 'work' | 'family';

export interface WorkspaceModeSpec {
  id: WorkspaceMode;
  label: string;
  description: string;
  categories: AppCategory[];
}

export const WORKSPACE_MODES: WorkspaceModeSpec[] = [
  {
    id: 'all',
    label: 'Tất cả',
    description: 'Hiển thị đầy đủ toàn bộ ứng dụng',
    categories: ['accessibility', 'utilities', 'language', 'kids', 'learning', 'health', 'other']
  },
  {
    id: 'work',
    label: 'Học & Làm việc',
    description: 'Tập trung tiện ích, dịch thuật và tài liệu',
    categories: ['utilities', 'language', 'learning']
  },
  {
    id: 'family',
    label: 'Gia đình & Sức khỏe',
    description: 'Không gian dịu nhẹ cho trẻ nhỏ và luyện tập',
    categories: ['accessibility', 'kids', 'health']
  }
];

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
  | 'cloud'
  | 'guana'
  | 'zap'
  | 'brain'
  | 'wind'
  | 'eye';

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
  category: AppCategory;
  offlineMode: 'full' | 'partial';
  offlineNote?: string;
  accentVar: string;
  softBgVar: string;
  borderVar: string;
  icon: AppIconName;
  /** Đường dẫn ảnh avatar chính thức của ứng dụng con (same-origin) */
  avatarUrl?: string;
  repoUrl?: string;
  /** Slug dạng owner/repo để kiểm tra cập nhật tự động qua GitHub API */
  repoSlug?: string;
  /** Nhánh upstream dùng để kiểm tra cập nhật (mặc định: main) */
  branch?: string;
  /** Commit SHA ổn định đã ghim trong apps-lock.json */
  pinnedCommit?: string;
  entryUrl: string;
  fallbackUrl?: string;
  allowPermissions: string;
  themeAdapter?: 'vanhmico' | 'cleanbox' | 'shenhe' | 'hosheno' | 'guana';
  embed?: {
    extraCss?: string;
  };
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
    category: 'accessibility',
    offlineMode: 'partial',
    offlineNote: 'Giao diện & bảng thẻ AAC chạy offline; theo dõi bàn tay MediaPipe cần mạng lần đầu tải mô hình AI.',
    accentVar: 'var(--app-vanhmico)',
    softBgVar: 'var(--app-vanhmico-soft)',
    borderVar: 'var(--app-vanhmico-border)',
    icon: 'vanhmico',
    avatarUrl: './apps/vanhmico/assets/icons/icon-192.png',
    repoUrl: 'https://github.com/vietanhnguyenkhac29-tech/Vanhmico',
    repoSlug: 'vietanhnguyenkhac29-tech/Vanhmico',
    branch: 'main',
    pinnedCommit: 'e4d0c5940d3bd1699fbe50ea8be2b51d957c92b5',
    entryUrl: './apps/vanhmico/index.html',
    fallbackUrl: 'https://vietanhnguyenkhac29-tech.github.io/Vanhmico/',
    allowPermissions: 'camera; microphone; clipboard-read; clipboard-write; autoplay; fullscreen',
    themeAdapter: 'vanhmico',
    embed: {
      extraCss: '#installBar, .install-bar { display: none !important; }'
    },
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
    category: 'utilities',
    offlineMode: 'full',
    accentVar: 'var(--app-cleanbox)',
    softBgVar: 'var(--app-cleanbox-soft)',
    borderVar: 'var(--app-cleanbox-border)',
    icon: 'cleanbox',
    avatarUrl: './apps/cleanbox/assets/icon-192.png',
    repoUrl: 'https://github.com/vietanhnguyenkhac29-tech/CleanBox',
    repoSlug: 'vietanhnguyenkhac29-tech/CleanBox',
    branch: 'main',
    pinnedCommit: '26d4e95c4265e9329a76d68ec116afaebffd38c1',
    entryUrl: './apps/cleanbox/index.html',
    fallbackUrl: 'https://vietanhnguyenkhac29-tech.github.io/CleanBox/',
    allowPermissions: 'clipboard-read; clipboard-write; fullscreen',
    themeAdapter: 'cleanbox',
    embed: {
      extraCss: [
        '.mobile-bottom-nav { display: none !important; }',
        '.main-area { padding-bottom: 24px !important; }'
      ].join('\n')
    },
    storageKeys: {
      localStorageKeys: ['cleanbox-theme', 'cleanbox-quick-note', 'cb-sidebar-collapsed'],
      localStoragePrefixes: ['cleanbox-', 'cb-'],
      indexedDbs: []
    },
    shortcuts: [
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
    version: 'v1.1.0',
    status: 'installed',
    category: 'language',
    offlineMode: 'partial',
    offlineNote: 'Lịch sử & từ điển chạy offline; dịch mạng, OCR ảnh, đọc PDF/DOCX và icon CDN cần kết nối Internet.',
    accentVar: 'var(--app-shenhe)',
    softBgVar: 'var(--app-shenhe-soft)',
    borderVar: 'var(--app-shenhe-border)',
    icon: 'translate',
    avatarUrl: './apps/shenhe-translate/assets/icon-192.png',
    repoUrl: 'https://github.com/vietanhnguyenkhac29-tech/Shenhe-Translate',
    repoSlug: 'vietanhnguyenkhac29-tech/Shenhe-Translate',
    branch: 'main',
    pinnedCommit: 'f8f0a7fdf95921acd810b817c42584022a671e4a',
    entryUrl: './apps/shenhe-translate/index.html',
    fallbackUrl: 'https://vietanhnguyenkhac29-tech.github.io/Shenhe-Translate/',
    allowPermissions: 'camera; microphone; clipboard-read; clipboard-write; autoplay; fullscreen',
    themeAdapter: 'shenhe',
    embed: {
      extraCss: '#installAppBtn, .install-app-btn { display: none !important; }'
    },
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
        keywords: ['dich', 'translate', 'ngon ngu', 'pinyin', 'romaji', 'shenhe', 'ocr', 'flashcard', 'tai lieu'],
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
    category: 'kids',
    offlineMode: 'partial',
    offlineNote: 'Cần Internet để cập nhật dữ liệu thời tiết & font chữ; giao diện luôn sẵn sàng.',
    accentVar: 'var(--app-yibohuy)',
    softBgVar: 'var(--app-yibohuy-soft)',
    borderVar: 'var(--app-yibohuy-border)',
    icon: 'sunCloud',
    avatarUrl: './apps/yibohuy/icon-192.png',
    repoUrl: 'https://github.com/vietanhnguyenkhac29-tech/YIBOHUY-the-weather-app-for-children',
    repoSlug: 'vietanhnguyenkhac29-tech/YIBOHUY-the-weather-app-for-children',
    branch: 'main',
    pinnedCommit: '6db82e001e5f22b5721177ee59a57514067c7d37',
    entryUrl: './apps/yibohuy/index.html',
    fallbackUrl: 'https://vietanhnguyenkhac29-tech.github.io/YIBOHUY-the-weather-app-for-children/',
    allowPermissions: 'geolocation; fullscreen',
    embed: {
      extraCss: [
        'html body #pwa-banner, html body .pwa-banner { display: none !important; }',
        '@media (max-width: 768px) {',
        '  html body nav.bottom-nav#bottom-nav, html body .bottom-nav {',
        '    position: sticky !important;',
        '    top: 0 !important;',
        '    bottom: auto !important;',
        '    left: 0 !important;',
        '    right: 0 !important;',
        '    width: 100% !important;',
        '    border-top: 0 !important;',
        '    border-bottom: 2px solid rgba(255,217,61,0.45) !important;',
        '    padding: 0.25rem 0.5rem !important;',
        '    box-shadow: 0 2px 10px rgba(0,0,0,0.06) !important;',
        '    z-index: 120 !important;',
        '  }',
        '  html body .bottom-nav-item { flex-direction: row !important; min-height: 40px !important; gap: 6px !important; }',
        '  html body .bottom-nav-icon { font-size: 1.05rem !important; }',
        '  html body .bottom-nav-label { font-size: 0.82rem !important; }',
        '  html body { padding-bottom: 18px !important; }',
        '}'
      ].join('\n')
    },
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
        keywords: ['thoi tiet', 'weather', 'nang', 'mua', 'tre em', 'yibohuy', 'trang phuc'],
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
    version: 'v1.1.0',
    status: 'installed',
    category: 'learning',
    offlineMode: 'full',
    offlineNote: 'Toàn bộ sách & bookmark lưu offline (chỉ font chữ tùy chọn tải khi có mạng).',
    accentVar: 'var(--app-hosheno)',
    softBgVar: 'var(--app-hosheno-soft)',
    borderVar: 'var(--app-hosheno-border)',
    icon: 'book',
    avatarUrl: './apps/hosheno/assets/icon-192.png',
    repoUrl: 'https://github.com/vietanhnguyenkhac29-tech/Hosheno-a-book-programmers',
    repoSlug: 'vietanhnguyenkhac29-tech/Hosheno-a-book-programmers',
    branch: 'main',
    pinnedCommit: '1ce5626527bf6486c363c2918a797557ff52cfee',
    entryUrl: './apps/hosheno/index.html',
    fallbackUrl: 'https://vietanhnguyenkhac29-tech.github.io/Hosheno-a-book-programmers/',
    allowPermissions: 'clipboard-read; clipboard-write; fullscreen',
    themeAdapter: 'hosheno',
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
        keywords: ['sach', 'lap trinh', 'tu dien', 'code', 'hoc code', 'hosheno', 'tai nguyen'],
        path: 'index.html',
        icon: 'book',
        category: 'Hosheno'
      }
    ]
  },
  {
    id: 'guana',
    name: 'Guana',
    shortName: 'Guana',
    tagline: '30 trò chơi y tế, nhận thức, phản xạ & hơi thở offline',
    description:
      'Không gian 30 trò chơi nhẹ nhàng dựa trên khoa học: phản xạ, trí nhớ làm việc, tập trung, tư duy điều hành, hơi thở điều hòa và giác quan — hỗ trợ 8 ngôn ngữ & 5 chủ đề, lưu hoàn toàn cục bộ.',
    version: 'v1.0.2',
    status: 'installed',
    category: 'health',
    offlineMode: 'full',
    accentVar: 'var(--app-guana)',
    softBgVar: 'var(--app-guana-soft)',
    borderVar: 'var(--app-guana-border)',
    icon: 'guana',
    avatarUrl: './apps/guana/web-app-manifest-192x192.png',
    repoUrl: 'https://github.com/vietanhnguyenkhac29-tech/Guana---Free-medical-gaming-software',
    repoSlug: 'vietanhnguyenkhac29-tech/Guana---Free-medical-gaming-software',
    branch: 'main',
    pinnedCommit: 'ee3e3c0709a2d47dd797c341492bbf0c44ea6c8b',
    entryUrl: './apps/guana/index.html',
    fallbackUrl: 'https://vietanhnguyenkhac29-tech.github.io/Guana---Free-medical-gaming-software/',
    allowPermissions: 'clipboard-write; autoplay; fullscreen',
    themeAdapter: 'guana',
    embed: {
      extraCss: 'html { scroll-padding-top: 84px; }'
    },
    storageKeys: {
      localStorageKeys: [
        'guana_lang_v1',
        'guana_theme_v1',
        'guana_vol_v1',
        'guana_muted_v1',
        'guana_disclaimer_v1',
        'guana_scores_v1',
        'guana_prefs_v1',
        'guana_favorites_v1',
        'guana_recent_v1',
        'guana_activity_v1'
      ],
      localStoragePrefixes: ['guana_'],
      indexedDbs: []
    },
    shortcuts: [
      {
        id: 'srt',
        label: 'Phản xạ đơn giản',
        description: 'Đo tốc độ phản xạ thị giác theo chuẩn thí nghiệm SRT',
        keywords: ['phan xa', 'reaction', 'srt', 'toc do', 'guana'],
        path: 'index.html#/game/srt',
        icon: 'zap',
        category: 'Guana · Phản xạ'
      },
      {
        id: 'corsi',
        label: 'Chuỗi khối Corsi',
        description: 'Luyện trí nhớ làm việc không gian với chuỗi khối phát sáng',
        keywords: ['tri nho', 'corsi', 'memory', 'khong gian', 'guana'],
        path: 'index.html#/game/corsi',
        icon: 'grid',
        category: 'Guana · Trí nhớ'
      },
      {
        id: 'stroop',
        label: 'Hiệu ứng Stroop',
        description: 'Rèn luyện tập trung và kiểm soát xung đột màu sắc – chữ viết',
        keywords: ['stroop', 'tap trung', 'attention', 'mau sac', 'guana'],
        path: 'index.html#/game/stroop',
        icon: 'brain',
        category: 'Guana · Tập trung'
      },
      {
        id: 'hanoi',
        label: 'Tháp Hà Nội',
        description: 'Luyện tư duy lập kế hoạch và giải quyết vấn đề từng bước',
        keywords: ['thap ha noi', 'hanoi', 'tu duy', 'logic', 'guana'],
        path: 'index.html#/game/hanoi',
        icon: 'layout',
        category: 'Guana · Tư duy'
      },
      {
        id: 'boxbreath',
        label: 'Hơi Thở Vuông',
        description: 'Bài tập hít thở 4–4–4–4 giúp thư giãn và điều hòa nhịp tim',
        keywords: ['hoi tho', 'box breathing', 'thu gian', 'calm', 'thien', 'guana'],
        path: 'index.html#/game/boxbreath',
        icon: 'wind',
        category: 'Guana · Hơi thở',
        defaultPinned: true
      },
      {
        id: 'huesort',
        label: 'Sắp xếp sắc màu',
        description: 'Luyện phân biệt sắc độ và cảm nhận thị giác dịu nhẹ',
        keywords: ['sac mau', 'hue sort', 'giac quan', 'mau sac', 'guana'],
        path: 'index.html#/game/huesort',
        icon: 'eye',
        category: 'Guana · Giác quan'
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

/**
 * Trả về danh sách ứng dụng theo thứ tự người dùng đã tùy chỉnh;
 * mọi ứng dụng mới thêm sau này tự động xuất hiện ở cuối danh sách.
 */
export function getOrderedApps(
  appOrder: string[] = [],
  options?: { hiddenAppIds?: string[]; mode?: WorkspaceMode }
): EcosystemApp[] {
  const map = new Map(INSTALLED_APPS.map((a) => [a.id, a]));
  const result: EcosystemApp[] = [];
  const seen = new Set<string>();

  for (const id of appOrder) {
    const app = map.get(id);
    if (app && !seen.has(id)) {
      seen.add(id);
      result.push(app);
    }
  }
  for (const app of INSTALLED_APPS) {
    if (!seen.has(app.id)) {
      result.push(app);
    }
  }

  const hiddenSet = new Set(options?.hiddenAppIds || []);
  const modeSpec = WORKSPACE_MODES.find((m) => m.id === (options?.mode || 'all')) || WORKSPACE_MODES[0];

  return result.filter((app) => {
    if (options?.hiddenAppIds && hiddenSet.has(app.id)) return false;
    if (options?.mode && options.mode !== 'all' && !modeSpec.categories.includes(app.category)) {
      return false;
    }
    return true;
  });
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
      keywords: [app.id, app.name, app.tagline, APP_CATEGORY_LABELS[app.category], 'ung dung', 'app'],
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

function isSubsequence(needle: string, haystack: string): boolean {
  if (needle.length < 3) return false;
  let i = 0;
  for (let j = 0; j < haystack.length && i < needle.length; j += 1) {
    if (haystack[j] === needle[i]) i += 1;
  }
  return i === needle.length;
}

export function searchEntries(query: string, entries = getAllSearchableEntries()): SearchableEntry[] {
  const q = normalizeVietnamese(query);
  if (!q) return entries;
  const tokens = q.split(' ').filter(Boolean);

  return entries
    .map((entry) => {
      const titleNorm = normalizeVietnamese(entry.title);
      const haystack = normalizeVietnamese(
        [entry.title, entry.description, entry.appName, entry.category, ...entry.keywords].join(' ')
      );
      const matchesAll = tokens.every((t) => haystack.includes(t));
      const fuzzyMatch = !matchesAll && tokens.length === 1 && isSubsequence(q, titleNorm);
      if (!matchesAll && !fuzzyMatch) return null;

      let score = fuzzyMatch ? 5 : 10;
      if (entry.isAppRoot) score += 20;
      if (titleNorm.startsWith(q)) score += 50;
      else if (titleNorm.includes(q)) score += 30;
      else if (normalizeVietnamese(entry.appName).includes(q)) score += 12;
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

export function matchesAppStorageKey(app: EcosystemApp, key: string): boolean {
  if (app.storageKeys.localStorageKeys.includes(key)) return true;
  return app.storageKeys.localStoragePrefixes.some((prefix) => key.startsWith(prefix));
}
