import { jsPDF } from 'jspdf';
import {
  ENROLLMENT_STEPS,
  MENTAL_CONDITIONING_FEATURE,
  METHODOLOGY_ITEMS,
  MONK_FAMILY_PHOTOS,
  NEAREST_POINTS,
  OFFERINGS,
  PACKING_ITEMS,
  PROMISES_18,
  REFUND_POLICY,
  RULES_CONTRASTS,
  SOCIAL_LINKS,
} from '../data/brochure';
import { isSafeExternalUrl, isSafeImageUrl, type ManagedBatch } from './cms';

interface LoadedImage {
  dataUrl: string;
  format: 'JPEG' | 'PNG';
  width: number;
  height: number;
  element?: HTMLImageElement;
}

export interface BrochurePdfPayload {
  batches: ManagedBatch[];
  texts: Record<string, string>;
  images: Record<string, string>;
}

// Brand palette (matches web app)
const BG = [16, 11, 10] as const;       // #100B0A
const CARD = [26, 19, 17] as const;     // #1A1311
const CRIMSON = [130, 29, 42] as const; // #821D2A
const BRASS = [229, 179, 82] as const;  // #E5B352
const IVORY = [245, 241, 234] as const; // #F5F1EA
const MUTED = [196, 185, 173] as const; // #C4B9AD
const DIM = [148, 136, 124] as const;   // #94887C
const LINE = [56, 46, 41] as const;     // subtle border

const PAGE_W = 210; // A4 portrait mm
const PAGE_H = 297;
const MARGIN = 14;
const CONTENT_W = PAGE_W - MARGIN * 2;

function sanitizeAscii(text: string): string {
  return text
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\u2026/g, '...')
    .replace(/\u00B7/g, ' | ')
    .replace(/\u2192/g, '->')
    .replace(/\u00A0/g, ' ');
}

function hasNonLatin(text: string): boolean {
  return /[\u0900-\u097F]/.test(text);
}

function renderTextToPng(
  text: string,
  opts: { color: string; fontSizePx: number; fontWeight?: string; maxWidthPx: number; align?: CanvasTextAlign }
): LoadedImage | null {
  try {
    const scale = 2;
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    const font = `${opts.fontWeight || '600'} ${opts.fontSizePx * scale}px "Plus Jakarta Sans", system-ui, sans-serif`;
    ctx.font = font;

    // Simple word wrap
    const words = text.split(/\s+/);
    const lines: string[] = [];
    let current = '';
    for (const w of words) {
      const test = current ? `${current} ${w}` : w;
      if (ctx.measureText(test).width > opts.maxWidthPx * scale && current) {
        lines.push(current);
        current = w;
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);

    const lineHeight = opts.fontSizePx * 1.4 * scale;
    canvas.width = Math.ceil(opts.maxWidthPx * scale);
    canvas.height = Math.ceil(Math.max(1, lines.length) * lineHeight + 8 * scale);

    ctx.font = font;
    ctx.fillStyle = opts.color;
    ctx.textBaseline = 'top';
    ctx.textAlign = opts.align || 'left';

    const x =
      opts.align === 'center'
        ? canvas.width / 2
        : opts.align === 'right'
          ? canvas.width
          : 0;
    lines.forEach((line, idx) => {
      ctx.fillText(line, x, 4 * scale + idx * lineHeight);
    });

    return {
      dataUrl: canvas.toDataURL('image/png'),
      format: 'PNG',
      width: canvas.width,
      height: canvas.height,
    };
  } catch {
    return null;
  }
}

async function loadImageAsset(src: string, preservePng = false, maxDim = 960): Promise<LoadedImage | null> {
  if (!src || !isSafeImageUrl(src)) return null;

  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    const timer = window.setTimeout(() => resolve(null), 6500);

    img.onload = () => {
      window.clearTimeout(timer);
      try {
        const natW = img.naturalWidth || 1;
        const natH = img.naturalHeight || 1;
        const ratio = Math.min(1, maxDim / Math.max(natW, natH));
        const w = Math.max(1, Math.round(natW * ratio));
        const h = Math.max(1, Math.round(natH * ratio));

        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(null);
          return;
        }
        if (!preservePng) {
          ctx.fillStyle = '#100B0A';
          ctx.fillRect(0, 0, w, h);
        }
        ctx.drawImage(img, 0, 0, w, h);
        const format: 'JPEG' | 'PNG' = preservePng ? 'PNG' : 'JPEG';
        const dataUrl = preservePng
          ? canvas.toDataURL('image/png')
          : canvas.toDataURL('image/jpeg', 0.84);
        resolve({ dataUrl, format, width: w, height: h, element: img });
      } catch {
        resolve(null);
      }
    };

    img.onerror = () => {
      window.clearTimeout(timer);
      resolve(null);
    };

    img.src = src;
  });
}

function drawContainedImage(
  doc: jsPDF,
  img: LoadedImage | null,
  x: number,
  y: number,
  boxW: number,
  boxH: number,
  radius = 0
) {
  if (!img) return;
  if (radius > 0) {
    doc.setFillColor(...CARD);
    doc.roundedRect(x, y, boxW, boxH, radius, radius, 'F');
  }
  const scale = Math.min(boxW / img.width, boxH / img.height);
  const w = img.width * scale;
  const h = img.height * scale;
  const dx = x + (boxW - w) / 2;
  const dy = y + (boxH - h) / 2;
  doc.addImage(img.dataUrl, img.format, dx, dy, w, h, undefined, 'FAST');
}

function drawCroppedCoverImage(
  doc: jsPDF,
  img: LoadedImage | null,
  x: number,
  y: number,
  boxW: number,
  boxH: number,
  alignTop = false
) {
  if (!img) {
    doc.setFillColor(...CARD);
    doc.rect(x, y, boxW, boxH, 'F');
    return;
  }
  const boxRatio = boxW / boxH;
  const imgRatio = img.width / img.height;

  // Use offscreen crop via canvas so jsPDF never distorts or overflows the frame
  try {
    const source = img.element;
    if (source && source.naturalWidth > 0) {
      const temp = document.createElement('canvas');
      const ctx = temp.getContext('2d');
      if (ctx) {
        let sx = 0;
        let sy = 0;
        let sw = source.naturalWidth;
        let sh = source.naturalHeight;
        if (imgRatio > boxRatio) {
          sw = sh * boxRatio;
          sx = (source.naturalWidth - sw) / 2;
        } else {
          sh = sw / boxRatio;
          sy = alignTop ? 0 : (source.naturalHeight - sh) / 2;
        }
        temp.width = Math.min(900, Math.max(120, Math.round(boxW * 6)));
        temp.height = Math.min(900, Math.max(120, Math.round(boxH * 6)));
        ctx.fillStyle = '#100B0A';
        ctx.fillRect(0, 0, temp.width, temp.height);
        ctx.drawImage(source, sx, sy, sw, sh, 0, 0, temp.width, temp.height);
        const croppedUrl = temp.toDataURL('image/jpeg', 0.85);
        doc.addImage(croppedUrl, 'JPEG', x, y, boxW, boxH, undefined, 'FAST');
        return;
      }
    }
  } catch {
    // Fallback to contained draw below
  }
  drawContainedImage(doc, img, x, y, boxW, boxH);
}

function paintPageBackground(doc: jsPDF) {
  doc.setFillColor(...BG);
  doc.rect(0, 0, PAGE_W, PAGE_H, 'F');
}

function drawPageChrome(
  doc: jsPDF,
  logo: LoadedImage | null,
  brandName: string,
  pageNum: number,
  totalPages: number
) {
  // Subtle header line + brand
  if (logo) {
    drawContainedImage(doc, logo, MARGIN, 9, 8.5, 8.5);
  }
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(...IVORY);
  doc.text(sanitizeAscii(brandName).toUpperCase(), logo ? MARGIN + 11 : MARGIN, 14.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(...DIM);
  doc.text('MENTORSHIP PROGRAMME', PAGE_W - MARGIN, 14.5, { align: 'right' });

  doc.setDrawColor(...LINE);
  doc.setLineWidth(0.3);
  doc.line(MARGIN, 20, PAGE_W - MARGIN, 20);

  // Footer
  doc.line(MARGIN, PAGE_H - 14, PAGE_W - MARGIN, PAGE_H - 14);
  doc.setFontSize(7.5);
  doc.setTextColor(...DIM);
  doc.text('BELIEVE YOU CAN', MARGIN, PAGE_H - 9);
  doc.text(
    `${String(pageNum).padStart(2, '0')} / ${String(totalPages).padStart(2, '0')}`,
    PAGE_W - MARGIN,
    PAGE_H - 9,
    { align: 'right' }
  );
}

function drawSectionHeader(doc: jsPDF, kicker: string, title: string, y: number): number {
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(...BRASS);
  doc.text(sanitizeAscii(kicker).toUpperCase(), MARGIN, y);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(...IVORY);
  doc.text(sanitizeAscii(title).toUpperCase(), MARGIN, y + 7.5);

  doc.setFillColor(...BRASS);
  doc.rect(MARGIN, y + 10.5, 18, 1.1, 'F');

  return y + 16;
}

export async function generateBrochurePdf({
  batches,
  texts,
  images,
}: BrochurePdfPayload): Promise<void> {
  const brandName = texts.brandName || 'Soldier Unplugged';
  const liveBatches = batches.slice(0, 3);
  const contactPrimary = texts.contactPrimary || '9518175109';
  const contactSecondary = texts.contactSecondary || '7696583847';
  const contactCaption = texts.contactCaption || 'Col. Rajeev Bharwan @ Mumma Sir (WhatsApp Only, Please)';
  const instagramHandle = texts.socialInstagramHandle || SOCIAL_LINKS.instagramHandle;
  const instagramUrl = isSafeExternalUrl(texts.socialInstagramUrl || '')
    ? texts.socialInstagramUrl
    : SOCIAL_LINKS.instagram;
  const youtubeUrl = isSafeExternalUrl(texts.socialYoutubeUrl || '')
    ? texts.socialYoutubeUrl
    : SOCIAL_LINKS.youtubeChannel;
  const videoUrl = isSafeExternalUrl(texts.socialVideoUrl || '')
    ? texts.socialVideoUrl
    : SOCIAL_LINKS.youtubeVideo;
  const mapsUrl = isSafeExternalUrl(texts.googleMapsUrl || '')
    ? texts.googleMapsUrl
    : SOCIAL_LINKS.googleMaps;

  // Load all images in parallel (keep PNG alpha for logo and crisp QR code)
  const [
    logo,
    heroPortrait,
    emblemCard,
    compassCard,
    visionPortrait,
    videoThumbnail,
    loveKush,
    batchFogBanner,
    monkChildDog,
    offeringsBanner,
    methodPersonal,
    methodReflective,
    methodExamples,
    methodMilitary,
    rulesSilhouette,
    monkFamily1,
    monkFamily2,
    monkFamily3,
    paymentQr,
    campusMountain,
    aadhyaPainting,
  ] = await Promise.all([
    loadImageAsset(images.logo || '/assets/brochure/logo.png', true, 320),
    loadImageAsset(images.heroPortrait || '/assets/brochure/hero_portrait.jpg', false, 1100),
    loadImageAsset(images.emblemCard || '/assets/brochure/emblem_card.jpg', false, 520),
    loadImageAsset(images.compassCard || '/assets/brochure/compass_card.jpg', false, 520),
    loadImageAsset(images.visionPortrait || '/assets/brochure/vision_portrait.jpg', false, 800),
    loadImageAsset(images.videoThumbnail || '/assets/brochure/video_thumbnail.jpg', false, 760),
    loadImageAsset(images.loveKush || '/assets/brochure/love_kush.jpg', false, 680),
    loadImageAsset(images.batchFogBanner || '/assets/brochure/batch_fog_banner.jpg', false, 1000),
    loadImageAsset(images.monkChildDog || '/assets/brochure/monk_child_dog.jpg', false, 680),
    loadImageAsset(images.offeringsBanner || '/assets/brochure/offerings_banner.jpg', false, 1000),
    loadImageAsset(images.methodPersonal || '/assets/brochure/method_personal.jpg', false, 700),
    loadImageAsset(images.methodReflective || '/assets/brochure/method_reflective.jpg', false, 700),
    loadImageAsset(images.methodExamples || '/assets/brochure/method_examples.jpg', false, 700),
    loadImageAsset(images.methodMilitary || '/assets/brochure/method_military.jpg', false, 700),
    loadImageAsset(images.rulesSilhouette || '/assets/brochure/rules_silhouette.jpg', false, 820),
    loadImageAsset(images.monkFamily1 || '/assets/brochure/monk_family_1.jpg', false, 600),
    loadImageAsset(images.monkFamily2 || '/assets/brochure/monk_family_2.jpg', false, 600),
    loadImageAsset(images.monkFamily3 || '/assets/brochure/monk_family_3.jpg', false, 600),
    loadImageAsset(images.paymentQr || '/assets/brochure/payment_qr.png', true, 640),
    loadImageAsset(images.campusMountain || '/assets/brochure/campus_mountain.jpg', false, 1000),
    loadImageAsset(images.aadhyaPainting || '/assets/brochure/aadhya_painting.jpg', false, 520),
  ]);

  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const TOTAL_PAGES = 7;

  // =========================================================================
  // PAGE 1: COVER / HERO + LIVE UPCOMING BATCHES (TOP 3)
  // =========================================================================
  paintPageBackground(doc);
  // Deep crimson gradient-like top wash
  doc.setFillColor(44, 15, 19);
  doc.rect(0, 0, PAGE_W, 128, 'F');
  doc.setFillColor(28, 12, 13);
  doc.rect(0, 128, PAGE_W, 38, 'F');

  // Hero portrait right side
  drawCroppedCoverImage(doc, heroPortrait, 78, 18, 124, 150, true);

  // Dark vertical blend mask over bottom of portrait so title pops
  doc.setFillColor(...BG);
  doc.rect(0, 166, PAGE_W, PAGE_H - 166, 'F');

  // Top-left logo + emblem/compass cards
  if (logo) {
    drawContainedImage(doc, logo, MARGIN, 14, 22, 22);
  }
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(...BRASS);
  doc.text('BELIEVE YOU CAN', MARGIN, 41);

  drawCroppedCoverImage(doc, emblemCard, MARGIN, 48, 56, 33);
  doc.setDrawColor(...LINE);
  doc.setLineWidth(0.4);
  doc.rect(MARGIN, 48, 56, 33);

  drawCroppedCoverImage(doc, compassCard, MARGIN, 86, 56, 33);
  doc.rect(MARGIN, 86, 56, 33);

  // Crimson accent rule above title
  doc.setFillColor(...CRIMSON);
  doc.rect(MARGIN, 174, 26, 1.8, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(34);
  doc.setTextColor(...IVORY);
  doc.text(sanitizeAscii(texts.heroTitle || brandName).toUpperCase(), PAGE_W / 2, 189, {
    align: 'center',
  });

  doc.setFontSize(15);
  doc.setTextColor(...BRASS);
  doc.text(sanitizeAscii(texts.heroSubtitle || 'Mentorship Programme').toUpperCase(), PAGE_W / 2, 198, {
    align: 'center',
  });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(...MUTED);
  doc.text(
    sanitizeAscii(texts.heroTagline || 'Not just for SSB but for holistic life training').toUpperCase(),
    PAGE_W / 2,
    206,
    { align: 'center' }
  );

  // Live Top 3 Upcoming Batches
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(...BRASS);
  doc.text('UPCOMING BATCHES', PAGE_W / 2, 218, { align: 'center' });

  const bGap = 4;
  if (liveBatches.length === 0) {
    doc.setFillColor(...CARD);
    doc.setDrawColor(...BRASS);
    doc.setLineWidth(0.35);
    doc.roundedRect(MARGIN, 222, CONTENT_W, 25, 2, 2, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(...BRASS);
    doc.text('NEXT BATCH DATES TO BE ANNOUNCED SOON', PAGE_W / 2, 236, { align: 'center' });
  }
  const count = Math.max(1, liveBatches.length);
  const bW = (CONTENT_W - bGap * (count - 1)) / count;
  liveBatches.forEach((b, idx) => {
    const bx = MARGIN + idx * (bW + bGap);
    doc.setFillColor(...CARD);
    doc.setDrawColor(...BRASS);
    doc.setLineWidth(0.35);
    doc.roundedRect(bx, 222, bW, 25, 2, 2, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(...DIM);
    doc.text(sanitizeAscii(b.label).toUpperCase(), bx + bW / 2, 229.5, { align: 'center' });

    doc.setFontSize(11);
    doc.setTextColor(...BRASS);
    doc.text(sanitizeAscii(b.dates), bx + bW / 2, 237, { align: 'center' });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(...MUTED);
    doc.text(sanitizeAscii(b.duration || '21 Days Residential'), bx + bW / 2, 243, {
      align: 'center',
    });
  });

  // Contact footer block on Cover
  doc.setDrawColor(...LINE);
  doc.setLineWidth(0.3);
  doc.line(MARGIN, 256, PAGE_W - MARGIN, 256);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(...DIM);
  doc.text('CONTACT (WHATSAPP ONLY)', PAGE_W / 2, 263, { align: 'center' });

  doc.setFontSize(13);
  doc.setTextColor(...BRASS);
  doc.text(`${contactPrimary},  ${contactSecondary}`, PAGE_W / 2, 270.5, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(...IVORY);
  doc.text(sanitizeAscii(contactCaption), PAGE_W / 2, 276.5, { align: 'center' });

  doc.setFontSize(8);
  doc.setTextColor(...MUTED);
  doc.text(
    sanitizeAscii(texts.heroDescription || 'Physical, Mental, Emotional, Social & Spiritual Self-Growth & Self-Healing.'),
    PAGE_W / 2,
    284,
    { align: 'center' }
  );
  doc.setTextColor(...BRASS);
  doc.text(
    sanitizeAscii(texts.heroHighlight || 'Transforming for life - one complete "YOU"'),
    PAGE_W / 2,
    289.5,
    { align: 'center' }
  );

  // =========================================================================
  // PAGE 2: VISION + GLIMPSE & SOCIAL MEDIA
  // =========================================================================
  doc.addPage();
  paintPageBackground(doc);
  drawPageChrome(doc, logo, brandName, 2, TOTAL_PAGES);

  let y = drawSectionHeader(doc, '02. The Man Behind The Mission', 'Vision', 30);

  // Vision portrait left, copy right
  drawCroppedCoverImage(doc, visionPortrait, MARGIN, y, 56, 74, true);
  doc.setDrawColor(...LINE);
  doc.rect(MARGIN, y, 56, 74);

  const tx = MARGIN + 62;
  const tw = CONTENT_W - 62;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(...BRASS);
  doc.text(sanitizeAscii(texts.visionGreeting || 'Jai Hind!'), tx, y + 6);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.2);
  doc.setTextColor(...IVORY);
  const p1Lines = doc.splitTextToSize(sanitizeAscii(texts.visionP1 || ''), tw);
  doc.text(p1Lines, tx, y + 13);

  const p2Start = y + 13 + p1Lines.length * 4.5 + 4;
  doc.setTextColor(...MUTED);
  const p2Lines = doc.splitTextToSize(sanitizeAscii(texts.visionP2 || ''), tw);
  doc.text(p2Lines, tx, p2Start);

  const signY = Math.max(y + 66, p2Start + p2Lines.length * 4.5 + 5);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(...BRASS);
  doc.text(sanitizeAscii(texts.visionSignOff || 'Col Rajeev Bharwan'), tx, signY);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(...DIM);
  doc.text(sanitizeAscii(texts.visionHandle || '@ Mumma Sir'), tx, signY + 4.5);

  y = Math.max(y + 84, signY + 14);
  y = drawSectionHeader(doc, '03. See It Before You Live It', 'Glimpse & Social Media', y);

  // Video Thumbnail + CTA
  drawCroppedCoverImage(doc, videoThumbnail, MARGIN, y, 92, 52);
  doc.setDrawColor(...LINE);
  doc.rect(MARGIN, y, 92, 52);

  const vx = MARGIN + 98;
  const vw = CONTENT_W - 98;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(...BRASS);
  doc.text('WATCH THE VIDEO', vx, y + 7);
  doc.setFontSize(11);
  doc.setTextColor(...IVORY);
  const vHeadLines = doc.splitTextToSize(
    sanitizeAscii(texts.socialVideoHeadline || 'Who & what we are, what we stand for & the impact we strive to create.'),
    vw
  );
  doc.text(vHeadLines, vx, y + 14);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(...BRASS);
  doc.textWithLink(videoUrl.replace(/^https?:\/\//, ''), vx, y + 40, { url: videoUrl });

  y += 60;

  // Social Handle cards
  const scW = (CONTENT_W - 6) / 2;
  doc.setFillColor(...CARD);
  doc.setDrawColor(...LINE);
  doc.roundedRect(MARGIN, y, scW, 24, 2, 2, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(...BRASS);
  doc.text('INSTAGRAM', MARGIN + 5, y + 7);
  doc.setFontSize(11);
  doc.setTextColor(...IVORY);
  doc.textWithLink(sanitizeAscii(instagramHandle), MARGIN + 5, y + 14, { url: instagramUrl });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(...DIM);
  doc.text(instagramUrl, MARGIN + 5, y + 19.5);

  const rx = MARGIN + scW + 6;
  doc.setFillColor(...CARD);
  doc.roundedRect(rx, y, scW, 24, 2, 2, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(...BRASS);
  doc.text('YOUTUBE CHANNEL', rx + 5, y + 7);
  doc.setFontSize(11);
  doc.setTextColor(...IVORY);
  doc.textWithLink(sanitizeAscii(brandName), rx + 5, y + 14, { url: youtubeUrl });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(...DIM);
  doc.text(youtubeUrl, rx + 5, y + 19.5);

  y += 32;

  // Love & Kush Family Quote Card
  doc.setFillColor(...CARD);
  doc.roundedRect(MARGIN, y, CONTENT_W, 44, 2, 2, 'FD');
  drawCroppedCoverImage(doc, loveKush, MARGIN + 3, y + 3, 62, 38);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(...BRASS);
  doc.text('FROM THE FAMILY', MARGIN + 70, y + 10);

  doc.setFont('helvetica', 'italic');
  doc.setFontSize(9.5);
  doc.setTextColor(...IVORY);
  const fLines = doc.splitTextToSize(sanitizeAscii(texts.familyQuote || ''), CONTENT_W - 76);
  doc.text(fLines, MARGIN + 70, y + 17);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(...BRASS);
  doc.text(sanitizeAscii(texts.familyQuoteAuthor || 'Love & Kush | Batch 34').toUpperCase(), MARGIN + 70, y + 38);

  // =========================================================================
  // PAGE 3: WHO CAN JOIN + 16 TRAINING OFFERINGS
  // =========================================================================
  doc.addPage();
  paintPageBackground(doc);
  drawPageChrome(doc, logo, brandName, 3, TOTAL_PAGES);

  drawCroppedCoverImage(doc, batchFogBanner, MARGIN, 26, CONTENT_W, 38);
  y = drawSectionHeader(doc, '04. Everyone Is Welcome Home', 'Who Can Join?', 71);

  // Two headline stats
  doc.setFillColor(...CARD);
  doc.setDrawColor(...LINE);
  doc.roundedRect(MARGIN, y, 54, 18, 2, 2, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(...BRASS);
  doc.text('2 -> 90 YEARS', MARGIN + 4, y + 8);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(...MUTED);
  doc.text('ages of monks we have trained', MARGIN + 4, y + 13.5);

  doc.setFillColor(...CARD);
  doc.roundedRect(MARGIN + 58, y, 56, 18, 2, 2, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(...BRASS);
  doc.text('45 -> 240 KG', MARGIN + 62, y + 8);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(...MUTED);
  doc.text('body weights that walked in', MARGIN + 62, y + 13.5);

  // Monk child & dog photo right
  drawCroppedCoverImage(doc, monkChildDog, PAGE_W - MARGIN - 62, y, 62, 54, true);
  doc.setDrawColor(...LINE);
  doc.rect(PAGE_W - MARGIN - 62, y, 62, 54);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.8);
  doc.setTextColor(...IVORY);
  const joinCopy =
    'This home is not bound by any age, gender, or profession group. Age does not define you. Weight does not limit you. Past failures do not decide your future. Children, school/college students, defence aspirants, working professionals, families, and elderly people — everyone is welcome HOME.';
  const jLines = doc.splitTextToSize(sanitizeAscii(joinCopy), 114);
  doc.text(jLines, MARGIN, y + 25);

  y += 61;
  doc.setFillColor(...CRIMSON);
  doc.roundedRect(MARGIN, y, CONTENT_W, 13, 2, 2, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(...IVORY);
  doc.text('Think beyond 5 days. Train for a lifetime.', PAGE_W / 2, y + 8.3, { align: 'center' });

  y += 20;
  drawCroppedCoverImage(doc, offeringsBanner, MARGIN, y, CONTENT_W, 30);
  y = drawSectionHeader(doc, '05. What You Will Work On', 'My Training Offerings', y + 36);

  const half = 8;
  const colW = (CONTENT_W - 8) / 2;
  OFFERINGS.forEach((off, idx) => {
    const col = idx < half ? 0 : 1;
    const row = idx < half ? idx : idx - half;
    const ox = MARGIN + col * (colW + 8);
    const oy = y + row * 10.2;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(...BRASS);
    doc.text(off.number, ox, oy);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.3);
    doc.setTextColor(...IVORY);
    const oLines = doc.splitTextToSize(sanitizeAscii(off.title), colW - 9);
    doc.text(oLines.slice(0, 2), ox + 7, oy);

    doc.setDrawColor(...LINE);
    doc.setLineWidth(0.2);
    doc.line(ox, oy + 6.5, ox + colW, oy + 6.5);
  });

  const mcY = y + 84;
  doc.setFillColor(...CARD);
  doc.setDrawColor(...BRASS);
  doc.setLineWidth(0.35);
  doc.roundedRect(MARGIN, mcY, CONTENT_W, 19, 2, 2, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(...BRASS);
  doc.text(
    `${MENTAL_CONDITIONING_FEATURE.number} / ${MENTAL_CONDITIONING_FEATURE.title}`,
    MARGIN + 5,
    mcY + 6.5
  );
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.2);
  doc.setTextColor(...IVORY);
  doc.text(
    doc.splitTextToSize(sanitizeAscii(MENTAL_CONDITIONING_FEATURE.description), CONTENT_W - 10),
    MARGIN + 5,
    mcY + 12
  );

  // =========================================================================
  // PAGE 4: TRAINING METHODOLOGY (2x2 GRID WITH LIVE PHOTOS)
  // =========================================================================
  doc.addPage();
  paintPageBackground(doc);
  drawPageChrome(doc, logo, brandName, 4, TOTAL_PAGES);

  y = drawSectionHeader(doc, '06. Real And Raw', 'My Training Methodology', 32);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(...MUTED);
  doc.text(
    'Provide clarity of perception by giving a broader perspective not from the books but from experience (Real and Raw).',
    MARGIN,
    y + 2,
    { maxWidth: CONTENT_W }
  );

  y += 14;
  const methodImgs = [methodPersonal, methodReflective, methodExamples, methodMilitary];
  const mGapX = 8;
  const mGapY = 12;
  const mW = (CONTENT_W - mGapX) / 2;
  const mImgH = 74;

  METHODOLOGY_ITEMS.forEach((item, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const mx = MARGIN + col * (mW + mGapX);
    const my = y + row * (mImgH + 22 + mGapY);

    drawCroppedCoverImage(doc, methodImgs[idx], mx, my, mW, mImgH, true);
    doc.setDrawColor(...LINE);
    doc.setLineWidth(0.35);
    doc.rect(mx, my, mW, mImgH);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(...BRASS);
    doc.text(sanitizeAscii(item.title), mx, my + mImgH + 6.5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.2);
    doc.setTextColor(...MUTED);
    doc.text(doc.splitTextToSize(sanitizeAscii(item.caption), mW), mx, my + mImgH + 12);
  });

  // =========================================================================
  // PAGE 5: RULES OF THIS GROUND + 18 PROMISES
  // =========================================================================
  doc.addPage();
  paintPageBackground(doc);
  drawPageChrome(doc, logo, brandName, 5, TOTAL_PAGES);

  y = drawSectionHeader(doc, '07. No Shortcuts Here', 'Rules Of This Ground', 30);

  // Silhouette image on the right
  drawCroppedCoverImage(doc, rulesSilhouette, PAGE_W - MARGIN - 54, y - 4, 54, 72, true);
  doc.setDrawColor(...LINE);
  doc.rect(PAGE_W - MARGIN - 54, y - 4, 54, 72);

  const rTextW = CONTENT_W - 62;
  RULES_CONTRASTS.forEach((row, idx) => {
    const ry = y + idx * 11;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(...IVORY);
    doc.text(sanitizeAscii(row.avoid), MARGIN, ry + 4);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(...BRASS);
    doc.text(`-> ${sanitizeAscii(row.demand)}`, MARGIN + rTextW, ry + 4, { align: 'right' });

    doc.setDrawColor(...LINE);
    doc.setLineWidth(0.25);
    doc.line(MARGIN, ry + 7.5, MARGIN + rTextW, ry + 7.5);
  });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(...BRASS);
  doc.text('ADVISORY & FINAL ORDER', MARGIN, y + 39);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.4);
  doc.setTextColor(...MUTED);
  const advisoryText =
    'This training is for those ready to take ownership of their life, kill excuses, build character before career, and become strong before becoming successful. I do not promise selection. I promise TRANSFORMATION.';
  doc.text(doc.splitTextToSize(sanitizeAscii(advisoryText), rTextW), MARGIN, y + 45);

  y += 74;
  doc.setFillColor(...CRIMSON);
  doc.roundedRect(MARGIN, y, CONTENT_W, 13, 2, 2, 'F');
  doc.setFont('helvetica', 'bolditalic');
  doc.setFontSize(9.8);
  doc.setTextColor(...IVORY);
  doc.text(
    sanitizeAscii(texts.rulesQuoteHindi || '"Yahan comfort nahi milega. Yahan aapko khud se milaya jayega..."'),
    PAGE_W / 2,
    y + 8.3,
    { align: 'center', maxWidth: CONTENT_W - 10 }
  );

  y += 22;
  y = drawSectionHeader(doc, '08. 18 Promises We Keep', 'Why The Monk Family?', y);

  const pColW = (CONTENT_W - 8) / 2;
  PROMISES_18.forEach((p, idx) => {
    const col = idx < 9 ? 0 : 1;
    const row = idx < 9 ? idx : idx - 9;
    const px = MARGIN + col * (pColW + 8);
    const py = y + row * 10.6;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.2);
    doc.setTextColor(...BRASS);
    doc.text(p.num, px, py);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(...IVORY);
    doc.text(doc.splitTextToSize(sanitizeAscii(p.text), pColW - 8).slice(0, 2), px + 6.5, py);
  });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(...BRASS);
  doc.text(
    sanitizeAscii(texts.monkClosingLine || 'We walk with you, not above you.'),
    PAGE_W / 2,
    PAGE_H - 22,
    { align: 'center' }
  );

  // =========================================================================
  // PAGE 6: MONK FAMILY PHOTOS + PACKING GUIDELINES
  // =========================================================================
  doc.addPage();
  paintPageBackground(doc);
  drawPageChrome(doc, logo, brandName, 6, TOTAL_PAGES);

  y = drawSectionHeader(doc, '09. Not A Coaching Program', 'Why The Monk Family?', 30);

  const famImgs = [monkFamily1, monkFamily2, monkFamily3];
  const fGap = 4;
  const fW = (CONTENT_W - fGap * 2) / 3;
  MONK_FAMILY_PHOTOS.forEach((_, idx) => {
    const fx = MARGIN + idx * (fW + fGap);
    drawCroppedCoverImage(doc, famImgs[idx], fx, y, fW, 38, true);
    doc.setDrawColor(...LINE);
    doc.rect(fx, y, fW, 38);
  });

  y += 45;
  doc.setFillColor(...CRIMSON);
  doc.roundedRect(MARGIN, y, CONTENT_W, 22, 2, 2, 'F');
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(...IVORY);
  doc.text(
    doc.splitTextToSize(
      "I don't mentor you for five days of SSB. I mentor you for a lifetime of battles, not to build bodies with medals, but souls with meaning, minds with maturity & character with moral strength. This is not a coaching program. This is a battlefield of self-mastery.",
      CONTENT_W - 10
    ),
    MARGIN + 5,
    y + 6.5
  );

  y += 30;
  y = drawSectionHeader(doc, '10. Pack Like You Mean It', 'Administrative Guidelines', y);

  const packColW = (CONTENT_W - 8) / 2;
  let pyL = y;
  let pyR = y;
  PACKING_ITEMS.forEach((item, idx) => {
    const isLeft = idx < 8;
    const xPos = isLeft ? MARGIN : MARGIN + packColW + 8;
    const curY = isLeft ? pyL : pyR;

    doc.setDrawColor(...BRASS);
    doc.setLineWidth(0.35);
    doc.rect(xPos, curY - 2.6, 3, 3);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.8);
    doc.setTextColor(...IVORY);
    const lines = doc.splitTextToSize(sanitizeAscii(item.text), packColW - 6);
    doc.text(lines, xPos + 5, curY);
    const delta = Math.max(7.2, lines.length * 3.7 + 2.5);
    if (isLeft) pyL += delta;
    else pyR += delta;
  });

  const infoY = Math.max(pyL, pyR) + 6;
  const iW = (CONTENT_W - 6) / 2;
  doc.setFillColor(...CARD);
  doc.setDrawColor(...LINE);
  doc.roundedRect(MARGIN, infoY, iW, 24, 2, 2, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(...BRASS);
  doc.text('ONE WEEK BEFORE', MARGIN + 4, infoY + 6.5);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.6);
  doc.setTextColor(...MUTED);
  doc.text(
    doc.splitTextToSize(
      'A Google Meet will be conducted with enrolled students for travel coordination and further instructions.',
      iW - 8
    ),
    MARGIN + 4,
    infoY + 12
  );

  doc.setFillColor(...CARD);
  doc.roundedRect(MARGIN + iW + 6, infoY, iW, 24, 2, 2, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(...BRASS);
  doc.text('ARRIVAL & DISPERSAL', MARGIN + iW + 10, infoY + 6.5);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.6);
  doc.setTextColor(...MUTED);
  doc.text(
    doc.splitTextToSize(
      'Arrival Date is the 1st day of the course. Dispersal will be done by 9:00 am on the last day of that course.',
      iW - 8
    ),
    MARGIN + iW + 10,
    infoY + 12
  );

  // =========================================================================
  // PAGE 7: ENROLLMENT, REFUND POLICY & TRAVEL DIRECTIONS
  // =========================================================================
  doc.addPage();
  paintPageBackground(doc);
  drawPageChrome(doc, logo, brandName, 7, TOTAL_PAGES);

  y = drawSectionHeader(doc, '11. Four Steps To Your Seat', 'Enrollment Procedure', 28);

  // QR code white box
  doc.setFillColor(255, 255, 255);
  doc.roundedRect(MARGIN, y, 42, 42, 2, 2, 'F');
  drawContainedImage(doc, paymentQr, MARGIN + 2, y + 2, 38, 38);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(...BRASS);
  doc.text('SCAN TO PAY', MARGIN + 21, y + 47, { align: 'center' });

  // Steps + live fees right of QR
  const ex = MARGIN + 48;
  const ew = CONTENT_W - 48;
  let sy = y + 3;
  ENROLLMENT_STEPS.forEach((step) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(...BRASS);
    doc.text(`${step.step}.`, ex, sy);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.8);
    doc.setTextColor(...IVORY);
    const sLines = doc.splitTextToSize(sanitizeAscii(step.text), ew - 6);
    doc.text(sLines, ex + 5, sy);
    sy += sLines.length * 3.6 + 2.2;
  });

  // Fee mini cards
  const feeY = Math.max(sy + 2, y + 34);
  const fCardW = (ew - 4) / 2;
  doc.setFillColor(...CARD);
  doc.setDrawColor(...LINE);
  doc.roundedRect(ex, feeY, fCardW, 18, 2, 2, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(6.8);
  doc.setTextColor(...DIM);
  doc.text('REGISTRATION FEE', ex + 4, feeY + 5);
  doc.setFontSize(12);
  doc.setTextColor(...BRASS);
  doc.text(sanitizeAscii(texts.registrationFee || '2,000 /-'), ex + 4, feeY + 11.5);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6.5);
  doc.setTextColor(...MUTED);
  doc.text(sanitizeAscii(texts.registrationNote || 'Balance 30k on arrival.'), ex + 4, feeY + 15.8);

  doc.setFillColor(...CARD);
  doc.roundedRect(ex + fCardW + 4, feeY, fCardW, 18, 2, 2, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(6.8);
  doc.setTextColor(...DIM);
  doc.text('COURSE FEE', ex + fCardW + 8, feeY + 5);
  doc.setFontSize(12);
  doc.setTextColor(...BRASS);
  doc.text(sanitizeAscii(texts.courseFee || '32,000 /-'), ex + fCardW + 8, feeY + 11.5);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6.5);
  doc.setTextColor(...MUTED);
  doc.text(
    doc.splitTextToSize(sanitizeAscii(texts.courseFeeNote || 'Stay, meals & GST included'), fCardW - 6).slice(0, 1),
    ex + fCardW + 8,
    feeY + 15.8
  );

  y = Math.max(feeY + 24, y + 54);

  // Crimson notice bar
  doc.setFillColor(...CRIMSON);
  doc.roundedRect(MARGIN, y, CONTENT_W, 12, 2, 2, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.6);
  doc.setTextColor(...IVORY);
  doc.text(
    sanitizeAscii(
      texts.enrollNotice ||
        `Check seat availability via WhatsApp: ${contactPrimary}, ${contactSecondary}`
    ),
    PAGE_W / 2,
    y + 7.2,
    { align: 'center', maxWidth: CONTENT_W - 8 }
  );

  y += 18;
  // Compact Refund Policy (Page 12)
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(...BRASS);
  doc.text('12. REFUND POLICY', MARGIN, y);
  y += 4;
  REFUND_POLICY.forEach((rule) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.6);
    doc.setTextColor(...CRIMSON);
    doc.text(`${rule.num}.`, MARGIN, y + 2);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(...MUTED);
    const rLines = doc.splitTextToSize(sanitizeAscii(rule.text), CONTENT_W - 6);
    doc.text(rLines, MARGIN + 5, y + 2);
    y += rLines.length * 3.4 + 1.6;
  });

  // Travel Directions (Page 13)
  y += 4;
  drawCroppedCoverImage(doc, campusMountain, MARGIN, y, CONTENT_W, 29);
  y = drawSectionHeader(doc, '13. The Road Home', 'Travel Directions', y + 34);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.8);
  doc.setTextColor(...IVORY);
  const addrLines = doc.splitTextToSize(
    sanitizeAscii(
      texts.campusAddress ||
        'Primary School Laghech Ghat, 200m from Koro Treehouse Resort on Koro Kaintahli Road, Kumarhatti.'
    ),
    CONTENT_W
  );
  doc.text(addrLines, MARGIN, y);
  y += addrLines.length * 4 + 2;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.8);
  doc.setTextColor(...BRASS);
  doc.textWithLink(`Google Maps: ${mapsUrl}`, MARGIN, y, { url: mapsUrl });
  y += 6;

  // 4 Nearest Points row
  const npGap = 3;
  const npW = (CONTENT_W - npGap * 3) / 4;
  NEAREST_POINTS.forEach((pt, idx) => {
    const nx = MARGIN + idx * (npW + npGap);
    doc.setFillColor(...CARD);
    doc.setDrawColor(...LINE);
    doc.roundedRect(nx, y, npW, 15, 1.5, 1.5, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.2);
    doc.setTextColor(...DIM);
    doc.text(pt.type, nx + 3, y + 4.5);
    doc.setFontSize(9);
    doc.setTextColor(...IVORY);
    doc.text(pt.name, nx + 3, y + 9.5);
    doc.setFontSize(7.8);
    doc.setTextColor(...BRASS);
    doc.text(pt.distance, nx + 3, y + 13.3);
  });

  y += 20;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(...MUTED);
  doc.text(
    'Route: Ambala -> Chandigarh -> Kalka -> Dharampur -> Kumarhatti -> Koro -> Kaithali (From Kumarhatti: Walk 7.5 km or take taxi).',
    MARGIN,
    y,
    { maxWidth: CONTENT_W }
  );

  y += 8;
  // Aadhya Painting Card
  doc.setFillColor(...CARD);
  doc.setDrawColor(...LINE);
  doc.roundedRect(MARGIN, y, CONTENT_W, 28, 2, 2, 'FD');
  drawCroppedCoverImage(doc, aadhyaPainting, MARGIN + 3, y + 3, 18, 22, true);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7);
  doc.setTextColor(...BRASS);
  doc.text('GHAR', MARGIN + 26, y + 7);

  const aadhyaQuote = texts.aadhyaQuote || '“यह स्कूल (school) भी है, और घर (ghar) भी है”';
  if (hasNonLatin(aadhyaQuote)) {
    const rendered = renderTextToPng(aadhyaQuote, {
      color: '#F5F1EA',
      fontSizePx: 14,
      fontWeight: '600',
      maxWidthPx: 420,
    });
    if (rendered) {
      drawContainedImage(doc, rendered, MARGIN + 26, y + 9, CONTENT_W - 32, 11);
    }
  } else {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(...IVORY);
    doc.text(sanitizeAscii(aadhyaQuote), MARGIN + 26, y + 15, { maxWidth: CONTENT_W - 32 });
  }

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.8);
  doc.setTextColor(...MUTED);
  doc.text(sanitizeAscii(texts.aadhyaAuthor || '- Aadhya (a 3 yr old, Batch 35)'), MARGIN + 26, y + 23.5);

  const safeSlug = brandName.replace(/[^a-zA-Z0-9]+/g, '_').replace(/^_|_$/g, '') || 'Soldier_Unplugged';
  doc.save(`${safeSlug}_Mentorship_Programme.pdf`);
}
