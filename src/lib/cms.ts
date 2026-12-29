export interface ManagedBatch {
  id: string;
  batchNumber: string;
  label: string;
  dates: string;
  startDate: string; // YYYY-MM-DD
  endDate: string;   // YYYY-MM-DD
  duration: string;
  archived: boolean;
  isDefaultFallback?: boolean;
}

export interface SiteContentData {
  texts: Record<string, string>;
  images: Record<string, string>;
}

export interface UserReview {
  id: string;
  authorUid: string;
  authorName: string;
  batchLabel: string;
  rating: number;
  message: string;
  status: 'pending' | 'approved' | 'rejected';
  reviewedBy?: string;
  createdAt?: { seconds: number; nanoseconds: number } | null;
}

export interface AdminRecord {
  email: string;
  displayName?: string;
  addedBy: string;
  isPrimary?: boolean;
}

export interface GalleryPhoto {
  id: string;
  imageUrl: string;
  caption: string;
  message: string;
  batchLabel: string;
  createdBy?: string;
  createdAt?: { seconds: number; nanoseconds: number } | null;
}

export type NoticeTag = 'info' | 'batch' | 'event' | 'urgent';

export interface NoticeItem {
  id: string;
  title: string;
  message: string;
  tag: NoticeTag;
  pinned: boolean;
  createdBy?: string;
  createdAt?: { seconds: number; nanoseconds: number } | null;
}

export function sortNotices(list: NoticeItem[]): NoticeItem[] {
  return [...list].sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
    return (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0);
  });
}

export interface EditableFieldMeta {
  key: string;
  label: string;
  section: string;
  multiline?: boolean;
}

export const DEFAULT_TEXTS: Record<string, string> = {
  brandName: 'Soldier Unplugged',
  heroKicker: 'Believe You Can · Kaithali, Himachal Pradesh',
  heroTitle: 'Soldier Unplugged',
  heroSubtitle: 'Mentorship Programme',
  heroTagline: 'Not just for SSB but for holistic life training',
  heroDescription:
    'Physical, Mental, Emotional, Social & Spiritual Self-Growth & Self-Healing.',
  heroHighlight: 'Transforming for life – one complete “YOU”',
  contactPrimary: '9518175109',
  contactSecondary: '7696583847',
  contactCaption: 'Col. Rajeev Bharwan @ Mumma Sir (WhatsApp Only, Please)',

  visionGreeting: 'Jai Hind!',
  visionP1:
    'I am Col Rajeev Bharwan @ Mumma Sir – a young, proud veteran with 29 years of experience and the heart of a 21-year-old soldier. I served as a hardcore Infantry officer, commissioned into the Gorkha Rifles, and had the honour of commanding an elite Airborne Regiment. Soldiering is not just my profession; it is my identity.',
  visionP2:
    'I am a thinker who questions, a learner who never stops, a doer who believes in action, and an explorer of human potential. Above all, I am deeply passionate about shaping lives and awakening the warrior within every individual.',
  visionSignOff: 'Col Rajeev Bharwan',
  visionHandle: '@ Mumma Sir',

  socialVideoHeadline:
    'Who & what we are, what we stand for & the impact we strive to create.',
  socialVideoUrl: 'https://youtu.be/Gfiz3MR0b2c',
  socialInstagramHandle: '@col_bharwan_',
  socialInstagramUrl: 'https://www.instagram.com/col_bharwan_/',
  socialYoutubeUrl: 'https://youtube.com/@soldierunplugged9791',
  familyQuote:
    '“After these 21 days, I was left with no regrets at all. My confidence increased a lot, and I built many new and meaningful bonds with amazing people.”',
  familyQuoteAuthor: 'Love & Kush · Batch 34',

  rulesQuoteHindi:
    '“Yahan comfort nahi milega. Yahan aapko khud se milaya jayega…”',
  monkClosingLine: 'We walk with you, not above you.',

  registrationFee: '2,000 /-',
  registrationNote: 'Balance 30k to be submitted on arrival.',
  courseFee: '32,000 /-',
  courseFeeNote: '(Including stay, meals, administrative charges, training & GST)',
  enrollNotice:
    'Kindly check seat availability prior to registration through the given WhatsApp numbers: 09518175109, 07696583847',

  campusAddress:
    'Primary School Laghech Ghat, 200m from Koro Treehouse Resort on Koro Kaintahli Road, Kumarhatti.',
  googleMapsUrl: 'https://maps.app.goo.gl/zAvjgykJv26c22ko8?g_st=ic',
  aadhyaQuote: '“यह स्कूल (school) भी है, और घर (ghar) भी है”',
  aadhyaAuthor: '– Aadhya (a 3 yr old, Batch 35)',
};

export const DEFAULT_IMAGES: Record<string, string> = {
  logo: '/assets/brochure/logo.png',
  heroPortrait: '/assets/brochure/hero_portrait.jpg',
  emblemCard: '/assets/brochure/emblem_card.jpg',
  compassCard: '/assets/brochure/compass_card.jpg',
  visionPortrait: '/assets/brochure/vision_portrait.jpg',
  videoThumbnail: '/assets/brochure/video_thumbnail.jpg',
  loveKush: '/assets/brochure/love_kush.jpg',
  batchFogBanner: '/assets/brochure/batch_fog_banner.jpg',
  monkChildDog: '/assets/brochure/monk_child_dog.jpg',
  offeringsBanner: '/assets/brochure/offerings_banner.jpg',
  methodPersonal: '/assets/brochure/method_personal.jpg',
  methodReflective: '/assets/brochure/method_reflective.jpg',
  methodExamples: '/assets/brochure/method_examples.jpg',
  methodMilitary: '/assets/brochure/method_military.jpg',
  rulesSilhouette: '/assets/brochure/rules_silhouette.jpg',
  monkFamily1: '/assets/brochure/monk_family_1.jpg',
  monkFamily2: '/assets/brochure/monk_family_2.jpg',
  monkFamily3: '/assets/brochure/monk_family_3.jpg',
  paymentQr: '/assets/brochure/payment_qr.png',
  campusMountain: '/assets/brochure/campus_mountain.jpg',
  aadhyaPainting: '/assets/brochure/aadhya_painting.jpg',
};

export const EDITABLE_TEXT_FIELDS: EditableFieldMeta[] = [
  { key: 'brandName', label: 'Brand Name', section: 'Header & Hero' },
  { key: 'heroTitle', label: 'Hero Headline', section: 'Header & Hero' },
  { key: 'heroSubtitle', label: 'Hero Subtitle', section: 'Header & Hero' },
  { key: 'heroTagline', label: 'Hero Tagline', section: 'Header & Hero' },
  { key: 'heroDescription', label: 'Hero Description', section: 'Header & Hero', multiline: true },
  { key: 'heroHighlight', label: 'Hero Highlight Line', section: 'Header & Hero' },
  { key: 'contactPrimary', label: 'WhatsApp Number 1 (10 digits)', section: 'Header & Hero' },
  { key: 'contactSecondary', label: 'WhatsApp Number 2 (10 digits)', section: 'Header & Hero' },
  { key: 'contactCaption', label: 'Contact Caption', section: 'Header & Hero' },
  { key: 'visionGreeting', label: 'Vision Greeting', section: 'Vision' },
  { key: 'visionP1', label: 'Vision Paragraph 1', section: 'Vision', multiline: true },
  { key: 'visionP2', label: 'Vision Paragraph 2', section: 'Vision', multiline: true },
  { key: 'socialVideoHeadline', label: 'Video Headline', section: 'Social & Proof', multiline: true },
  { key: 'socialVideoUrl', label: 'YouTube Video URL', section: 'Social & Proof' },
  { key: 'socialInstagramHandle', label: 'Instagram Handle', section: 'Social & Proof' },
  { key: 'socialInstagramUrl', label: 'Instagram URL', section: 'Social & Proof' },
  { key: 'socialYoutubeUrl', label: 'YouTube Channel URL', section: 'Social & Proof' },
  { key: 'familyQuote', label: 'Featured Batch Quote', section: 'Social & Proof', multiline: true },
  { key: 'familyQuoteAuthor', label: 'Featured Quote Attribution', section: 'Social & Proof' },
  { key: 'rulesQuoteHindi', label: 'Rules Crimson Banner Quote', section: 'Rules & Monk Family', multiline: true },
  { key: 'monkClosingLine', label: '18 Promises Closing Line', section: 'Rules & Monk Family' },
  { key: 'registrationFee', label: 'Registration Fee Label', section: 'Enrollment & Fees' },
  { key: 'registrationNote', label: 'Balance Fee Note', section: 'Enrollment & Fees' },
  { key: 'courseFee', label: 'Course Fee Label', section: 'Enrollment & Fees' },
  { key: 'courseFeeNote', label: 'Course Fee Note', section: 'Enrollment & Fees' },
  { key: 'enrollNotice', label: 'Seat Availability Notice', section: 'Enrollment & Fees', multiline: true },
  { key: 'campusAddress', label: 'Campus Address', section: 'Travel', multiline: true },
  { key: 'googleMapsUrl', label: 'Google Maps URL', section: 'Travel' },
  { key: 'aadhyaQuote', label: 'Ghar Quote', section: 'Travel' },
  { key: 'aadhyaAuthor', label: 'Ghar Quote Attribution', section: 'Travel' },
];

export const EDITABLE_IMAGE_FIELDS: EditableFieldMeta[] = [
  { key: 'logo', label: 'Brand Logo Badge', section: 'Brand & Hero' },
  { key: 'heroPortrait', label: 'Hero Background Portrait', section: 'Brand & Hero' },
  { key: 'emblemCard', label: 'Col Rajeev Bharwan Emblem Card', section: 'Brand & Hero' },
  { key: 'compassCard', label: 'Compass Quote Card', section: 'Brand & Hero' },
  { key: 'visionPortrait', label: 'Vision Section Portrait', section: 'Vision' },
  { key: 'videoThumbnail', label: 'YouTube Video Thumbnail', section: 'Social & Proof' },
  { key: 'loveKush', label: 'Love & Kush Testimonial Photo', section: 'Social & Proof' },
  { key: 'batchFogBanner', label: 'Who Can Join Banner', section: 'Who Can Join' },
  { key: 'monkChildDog', label: 'Who Can Join Photo', section: 'Who Can Join' },
  { key: 'offeringsBanner', label: 'Training Offerings Banner', section: 'Training' },
  { key: 'methodPersonal', label: 'Personal Interactions Photo', section: 'Training' },
  { key: 'methodReflective', label: 'Reflective Sessions Photo', section: 'Training' },
  { key: 'methodExamples', label: 'Real-Life Examples Photo', section: 'Training' },
  { key: 'methodMilitary', label: 'Military Real Stories Photo', section: 'Training' },
  { key: 'rulesSilhouette', label: 'Rules Section Silhouette', section: 'Rules & Monk Family' },
  { key: 'monkFamily1', label: 'Monk Family Photo 1', section: 'Rules & Monk Family' },
  { key: 'monkFamily2', label: 'Monk Family Photo 2', section: 'Rules & Monk Family' },
  { key: 'monkFamily3', label: 'Monk Family Photo 3', section: 'Rules & Monk Family' },
  { key: 'paymentQr', label: 'UPI Payment QR Code', section: 'Enrollment' },
  { key: 'campusMountain', label: 'Travel Campus Banner', section: 'Travel' },
  { key: 'aadhyaPainting', label: 'Aadhya Ghar Painting', section: 'Travel' },
];

export const DEFAULT_MANAGED_BATCHES: ManagedBatch[] = [
  {
    id: 'batch_45',
    batchNumber: '45',
    label: 'BATCH 45',
    dates: '02nd FEB – 22nd FEB',
    startDate: '2027-02-02',
    endDate: '2027-02-22',
    duration: '21 Days Residential',
    archived: false,
    isDefaultFallback: true,
  },
  {
    id: 'batch_46',
    batchNumber: '46',
    label: 'BATCH 46',
    dates: '25th FEB – 17th MAR',
    startDate: '2027-02-25',
    endDate: '2027-03-17',
    duration: '21 Days Residential',
    archived: false,
    isDefaultFallback: true,
  },
  {
    id: 'batch_47',
    batchNumber: '47',
    label: 'BATCH 47',
    dates: '14th APR – 04th MAY',
    startDate: '2027-04-14',
    endDate: '2027-05-04',
    duration: '21 Days Residential',
    archived: false,
    isDefaultFallback: true,
  },
];

export function countWords(text: string): number {
  return text
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}

export function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function partitionBatches(allBatches: ManagedBatch[]): {
  displayed: ManagedBatch[];
  queued: ManagedBatch[];
  pastOrArchived: ManagedBatch[];
} {
  const today = getTodayIso();
  const sorted = [...allBatches].sort((a, b) => a.startDate.localeCompare(b.startDate));
  const upcomingActive = sorted.filter((b) => !b.archived && b.endDate >= today);
  const pastOrArchived = sorted.filter((b) => b.archived || b.endDate < today);
  return {
    displayed: upcomingActive.slice(0, 3),
    queued: upcomingActive.slice(3),
    pastOrArchived,
  };
}

export const URL_TEXT_KEYS = [
  'socialVideoUrl',
  'socialInstagramUrl',
  'socialYoutubeUrl',
  'googleMapsUrl',
] as const;

const SAFE_LOCAL_ASSET_RE = /^\/assets\/[a-zA-Z0-9._\-\/]+$/;

export function isSafeImageUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed || trimmed.length > 2048) return false;
  if (trimmed.startsWith('/assets/')) {
    return SAFE_LOCAL_ASSET_RE.test(trimmed) && !trimmed.includes('..') && !trimmed.includes('//');
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function isSafeExternalUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed || trimmed.length > 2048) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function mergeTexts(overrides?: Record<string, string>): Record<string, string> {
  const merged = { ...DEFAULT_TEXTS };
  if (overrides) {
    Object.entries(overrides).forEach(([k, v]) => {
      if (typeof v !== 'string') return;
      const trimmed = v.trim();
      if (!trimmed) return;
      if ((URL_TEXT_KEYS as readonly string[]).includes(k)) {
        if (isSafeExternalUrl(trimmed)) {
          merged[k] = trimmed;
        }
      } else {
        merged[k] = trimmed;
      }
    });
  }
  return merged;
}

export function mergeImages(overrides?: Record<string, string>): Record<string, string> {
  const merged = { ...DEFAULT_IMAGES };
  if (overrides) {
    Object.entries(overrides).forEach(([k, v]) => {
      if (typeof v === 'string' && isSafeImageUrl(v)) {
        merged[k] = v.trim();
      }
    });
  }
  return merged;
}

export function isSafeGalleryImageUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed || trimmed.length < 8 || trimmed.length > 500000) return false;
  if (/^data:image\/(jpeg|jpg|png|webp);base64,[a-zA-Z0-9+/=]+$/i.test(trimmed)) return true;
  return isSafeImageUrl(trimmed);
}

export async function compressImageToDataUrl(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please select a valid image file (JPG, PNG, or WebP).');
  }
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Could not read the selected image.'));
      el.src = objectUrl;
    });

    const attempts = [
      { maxDim: 1200, quality: 0.8 },
      { maxDim: 1000, quality: 0.72 },
      { maxDim: 820, quality: 0.65 },
      { maxDim: 680, quality: 0.58 },
    ];

    for (const { maxDim, quality } of attempts) {
      const natW = img.naturalWidth || 1;
      const natH = img.naturalHeight || 1;
      const ratio = Math.min(1, maxDim / Math.max(natW, natH));
      const w = Math.max(1, Math.round(natW * ratio));
      const h = Math.max(1, Math.round(natH * ratio));

      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Image compression is not supported in this browser.');
      ctx.fillStyle = '#100B0A';
      ctx.fillRect(0, 0, w, h);
      ctx.drawImage(img, 0, 0, w, h);

      const dataUrl = canvas.toDataURL('image/jpeg', quality);
      if (dataUrl.length <= 440000) {
        return dataUrl;
      }
    }

    throw new Error('This image is too large. Please pick a smaller photo or paste an HTTPS link.');
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export async function downloadImageFile(src: string, title = 'soldier-unplugged-photo'): Promise<void> {
  const trimmed = src.trim();
  if (!isSafeGalleryImageUrl(trimmed)) return;

  const safeBase =
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 60) || 'soldier-unplugged-photo';

  const triggerDownload = (href: string, filename: string, newTab = false) => {
    const a = document.createElement('a');
    a.href = href;
    a.rel = 'noopener noreferrer';
    if (newTab) {
      a.target = '_blank';
    } else {
      a.download = filename;
    }
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  if (src.startsWith('data:image/')) {
    const ext = src.startsWith('data:image/png')
      ? 'png'
      : src.startsWith('data:image/webp')
        ? 'webp'
        : 'jpg';
    triggerDownload(src, `${safeBase}.${ext}`);
    return;
  }

  if (src.startsWith('/assets/')) {
    const extMatch = src.match(/\.(png|jpe?g|webp)(\?|$)/i);
    const ext = extMatch ? extMatch[1].toLowerCase() : 'jpg';
    triggerDownload(src, `${safeBase}.${ext}`);
    return;
  }

  // External URL: attempt blob download for seamless save; fall back to opening image tab if CORS blocks fetch
  try {
    const res = await fetch(src, { mode: 'cors' });
    if (!res.ok) throw new Error('Fetch failed');
    const blob = await res.blob();
    const ext = blob.type.includes('png')
      ? 'png'
      : blob.type.includes('webp')
        ? 'webp'
        : 'jpg';
    const blobUrl = URL.createObjectURL(blob);
    triggerDownload(blobUrl, `${safeBase}.${ext}`);
    window.setTimeout(() => URL.revokeObjectURL(blobUrl), 2500);
  } catch {
    triggerDownload(src, `${safeBase}.jpg`, true);
  }
}

export function formatIsoDateRange(startIso: string, endIso: string): string {
  const fmt = (iso: string) => {
    const [y, m, d] = iso.split('-').map(Number);
    if (!y || !m || !d) return iso;
    const date = new Date(Date.UTC(y, m - 1, d));
    const day = date.getUTCDate();
    const suffix =
      day % 10 === 1 && day !== 11
        ? 'st'
        : day % 10 === 2 && day !== 12
          ? 'nd'
          : day % 10 === 3 && day !== 13
            ? 'rd'
            : 'th';
    const mon = date
      .toLocaleString('en-US', { month: 'short', timeZone: 'UTC' })
      .toUpperCase();
    return `${String(day).padStart(2, '0')}${suffix} ${mon}`;
  };
  return `${fmt(startIso)} – ${fmt(endIso)}`;
}
