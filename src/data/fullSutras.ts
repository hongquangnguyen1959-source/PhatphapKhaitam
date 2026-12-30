import { SCRIPTURES_DATA } from './scriptures';
import { BookId, FocusArea } from '../types';
import { normalizeVietnamese } from '../utils/scriptureMatcher';

export interface SutraRecitationPart {
  index: number;
  title: string;
  content: string;
}

export interface FullSutraEntry {
  id: string;
  title: string;
  shortTitle: string;
  bookId: BookId;
  chapterId: string;
  editionNote: string;
  parts: SutraRecitationPart[];
}

export interface SutraMeta {
  id: string;
  shortTitle: string;
  chapterId: string;
  bookId: BookId;
  partCount: number;
  patterns: RegExp[];
  loader: () => Promise<FullSutraEntry>;
}

export const FULL_SUTRAS_META: SutraMeta[] = [
  {
    id: 'dia-tang',
    shortTitle: 'Kinh Địa Tạng (13 Phẩm)',
    chapterId: 'kinh-tung-1',
    bookId: 'kinh_tung',
    partCount: 13,
    patterns: [/\bdia tang\b/, /dia tang bon nguyen/, /kinh dia tang/],
    loader: async () => (await import('./sutras/dia-tang')).DIA_TANG_FULL_SUTRA,
  },
  {
    id: 'bat-nha-tam-kinh',
    shortTitle: 'Bát Nhã Tâm Kinh (3 Phần)',
    chapterId: 'kinh-tung-2',
    bookId: 'kinh_tung',
    partCount: 3,
    patterns: [/tam kinh/, /bat nha ba la mat/, /kinh bat nha/],
    loader: async () => (await import('./sutras/tam-kinh-dai-bi-sam-hoi')).TAM_KINH_FULL_SUTRA,
  },
  {
    id: 'chu-dai-bi',
    shortTitle: 'Đại Bi & Tán Phật (3 Phần)',
    chapterId: 'kinh-tung-5',
    bookId: 'kinh_tung',
    partCount: 3,
    patterns: [/chu dai bi/, /muoi tam dai bi/, /tan phat a di da/],
    loader: async () => (await import('./sutras/tam-kinh-dai-bi-sam-hoi')).CHU_DAI_BI_FULL_SUTRA,
  },
  {
    id: 'pho-mon',
    shortTitle: 'Kinh Phổ Môn (5 Phần)',
    chapterId: 'kinh-tung-3',
    bookId: 'kinh_tung',
    partCount: 5,
    patterns: [/\bpho mon\b/, /kinh pho mon/, /quan the am/],
    loader: async () => (await import('./sutras/pho-mon')).PHO_MON_FULL_SUTRA,
  },
  {
    id: 'duoc-su',
    shortTitle: 'Kinh Dược Sư (4 Phần)',
    chapterId: 'kinh-tung-4',
    bookId: 'kinh_tung',
    partCount: 4,
    patterns: [/\bduoc su\b/, /kinh duoc su/, /luu ly quang/],
    loader: async () => (await import('./sutras/duoc-su')).DUOC_SU_FULL_SUTRA,
  },
  {
    id: 'vu-lan',
    shortTitle: 'Kinh Vu Lan (4 Phần)',
    chapterId: 'kinh-tung-4',
    bookId: 'kinh_tung',
    partCount: 4,
    patterns: [/\bvu lan\b/, /kinh vu lan/, /muc kien lien/],
    loader: async () => (await import('./sutras/vu-lan')).VU_LAN_FULL_SUTRA,
  },
  {
    id: 'sam-hoi',
    shortTitle: 'Sám Hối & Hồi Hướng (4 Phần)',
    chapterId: 'kinh-tung-6',
    bookId: 'kinh_tung',
    partCount: 4,
    patterns: [/sam hoi/, /tam quy/, /ngu gioi/, /ke hoi huong/, /hoi huong/],
    loader: async () => (await import('./sutras/tam-kinh-dai-bi-sam-hoi')).SAM_HOI_FULL_SUTRA,
  },
  {
    id: 'a-di-da',
    shortTitle: 'Kinh A Di Đà (5 Phần)',
    chapterId: 'a-di-da-2',
    bookId: 'a_di_da',
    partCount: 5,
    patterns: [/kinh a di da/, /phat thuyet a di da/, /\ba di da\b/],
    loader: async () => (await import('./sutras/a-di-da')).A_DI_DA_FULL_SUTRA,
  },
];

const cachedSutras = new Map<string, FullSutraEntry>();

export async function loadFullSutra(sutraId: string): Promise<FullSutraEntry | null> {
  if (cachedSutras.has(sutraId)) return cachedSutras.get(sutraId)!;
  const meta = FULL_SUTRAS_META.find((m) => m.id === sutraId);
  if (!meta) return null;
  const entry = await meta.loader();
  cachedSutras.set(sutraId, entry);
  return entry;
}

export function getFullSutrasForChapter(chapterId: string): SutraMeta[] {
  return FULL_SUTRAS_META.filter((m) => m.chapterId === chapterId);
}

export interface RecitationQueueResult {
  title: string;
  shortTitle: string;
  bookId: BookId;
  chapterId: string;
  editionNote?: string;
  parts: SutraRecitationPart[];
  /** Optional 0-based starting part if user asked e.g. "đọc từ phẩm 5" */
  startIndex: number;
}

const BOOK_SHELF_ORDER: BookId[] = [
  'lieu_pham',
  'du_tinh_y',
  'a_di_da',
  'kinh_dien',
  'kinh_tung',
  'dao_hoc',
  'khong_tu',
];

const BOOK_SHORT_LABELS: Record<BookId, string> = {
  lieu_pham: 'Liễu Phàm Tứ Huấn',
  du_tinh_y: 'Du Tịnh Ý Công',
  a_di_da: 'Tịnh Độ & A Di Đà',
  kinh_dien: 'Kinh Điển Phật Pháp',
  kinh_tung: 'Kinh Tụng Hằng Ngày',
  dao_hoc: 'Lão Tử & Đạo Học',
  khong_tu: 'Khổng Tử & Nho Học',
};

const NAMED_BOOK_PATTERNS: RegExp[] = [
  /\bdia tang\b/,
  /tam kinh/,
  /bat nha/,
  /chu dai bi/,
  /tan phat/,
  /\bpho mon\b/,
  /quan the am/,
  /\bduoc su\b/,
  /\bvu lan\b/,
  /sam hoi/,
  /tam quy/,
  /ngu gioi/,
  /hoi huong/,
  /\ba di da\b/,
  /vo luong tho/,
  /tinh do/,
  /dao duc kinh/,
  /luan ngu/,
  /dai hoc/,
  /trung dung/,
  /manh tu/,
  /kinh dich/,
  /hieu kinh/,
  /lieu pham/,
  /du tinh y/,
  /tao than/,
  /trang tu/,
  /nam hoa/,
  /liet tu/,
  /thanh tinh kinh/,
  /cam ung thien/,
  /de tu quy/,
  /phap cu/,
  /thap thien/,
  /kim cang/,
  /lang nghiem/,
  /bao an cha me/,
  /kinh tu bi/,
  /khong tu/,
  /nho hoc/,
  /lao tu/,
  /dao hoc/,
  /sach ve dao/,
  /tu dieu de/,
  /bat chanh dao/,
  /kinh dien phat phap/,
];

function hasSpecificBookName(norm: string): boolean {
  return NAMED_BOOK_PATTERNS.some((re) => re.test(norm));
}

/**
 * Returns true if the user is asking to read ALL documents/books/sutras in the app from start to finish.
 */
export function isReadAllDocumentsIntent(query: string): boolean {
  const norm = normalizeVietnamese(query);
  if (!norm) return false;
  if (isAskingCurrentPartIntent(query)) return false;
  return (
    /(doc|tung|nghe)\s+(?:het|tat ca|toan bo|ca|nguyen)?\s*(?:cac\s+|moi\s+|het\s+|toan bo\s+|tat ca\s+)?(?:tai lieu|sach|kinh sach|kinh dien|tu sach|bai kinh|bai hoc|noi dung|moi thu|thu vien|kho sach)\b/.test(
      norm
    ) ||
    /(?:het|tat ca|toan bo)\s+(?:cac\s+)?(?:tai lieu|kinh sach|tu sach|sach trong app|kinh trong app)/.test(
      norm
    ) ||
    /(doc|tung)\s+(?:het\s+)?(?:7|bay)\s+tu\s+sach/.test(norm) ||
    (/(tu dau den cuoi|tu dau toi cuoi|from start to finish)/.test(norm) &&
      /(doc|tung|nghe|tai lieu|sach|kinh|tat ca|toan bo|het)/.test(norm))
  );
}

/**
 * Builds a complete sequential recitation queue spanning ALL 7 bookshelves (33 chapters),
 * substituting the 8 lazy-loaded full sutra editions so nothing is truncated or duplicated.
 */
export async function buildFullLibraryQueue(startIndex = 0): Promise<RecitationQueueResult> {
  const parts: SutraRecitationPart[] = [];

  for (const bookId of BOOK_SHELF_ORDER) {
    const chapters = SCRIPTURES_DATA.filter((c) => c.bookId === bookId);
    const shelfLabel = BOOK_SHORT_LABELS[bookId];

    for (const ch of chapters) {
      const fullMetas = getFullSutrasForChapter(ch.id);
      if (fullMetas.length > 0) {
        for (const meta of fullMetas) {
          const entry = await loadFullSutra(meta.id);
          if (!entry) continue;
          const shortEntryName = entry.shortTitle.replace(/\s*\([^)]*\)\s*$/, '');
          for (const p of entry.parts) {
            parts.push({
              index: parts.length + 1,
              title: `${shortEntryName} — ${p.title}`,
              content: p.content,
            });
          }
        }
        continue;
      }

      const shortChapterName = ch.title.split(':')[0].trim();
      for (const sec of ch.sections) {
        parts.push({
          index: parts.length + 1,
          title: `${shelfLabel} · ${shortChapterName} — ${sec.heading}`,
          content: sec.quote ? `${sec.content}\n\nLời vàng trích yếu: ${sec.quote}` : sec.content,
        });
      }
    }
  }

  return {
    title: 'Toàn Bộ 7 Tủ Sách & Kinh Điển Trong Ứng Dụng (33 Chương)',
    shortTitle: `Toàn Bộ Tài Liệu (${parts.length} Phần)`,
    bookId: 'kinh_tung',
    chapterId: 'full-library',
    editionNote: `Gồm trọn bộ 33 chương thuộc 7 tủ sách (bao gồm đủ 8 bản kinh đọc dài như Kinh Địa Tạng 13 phẩm, Phổ Môn, A Di Đà, Dược Sư, Vu Lan, Bát Nhã Tâm Kinh, Đại Bi, Sám Hối/Hồi Hướng). Các bộ kinh dài là bản lược đọc tham khảo.`,
    parts,
    startIndex: Math.min(Math.max(0, startIndex), Math.max(0, parts.length - 1)),
  };
}

/**
 * Returns true if the user is asking Thầy to read/recite a sutra, chapter, book, or entire library aloud.
 */
export function isRecitationIntent(query: string): boolean {
  const norm = normalizeVietnamese(query);
  if (!norm) return false;
  if (isAskingCurrentPartIntent(query)) return false;
  if (isReadAllDocumentsIntent(query)) return true;
  if (isReadNextPartIntent(query) || isReadPrevPartIntent(query) || isRepeatCurrentPartIntent(query)) {
    return true;
  }
  const isStoryOrExplainQuestion =
    /(ke (?:cho )?(?:con )?nghe|ke ve|noi ve|giai thich|chia se ve|tim hieu ve|la gi|day gi|nghia la|cho con hoi)/.test(
      norm
    ) && !/\b(doc|tung)\b/.test(norm);
  if (isStoryOrExplainQuestion) return false;

  return (
    /(doc het|doc tron bo|doc toan bo|doc tat ca|doc tu dau|doc ca bo|doc nguyen bo|doc het bo|doc het kinh|doc het cuon|doc het sach|doc cho con nghe|doc giup con|doc kinh|tung kinh|doc bai kinh|doc pham|doc phan|doc chuong|tung het|chuyen sang pham|chuyen sang chuong|chuyen sang phan|qua pham|qua chuong|sang chuong|nhay den pham|nhay den chuong|doc lai pham|doc lai chuong)/.test(
      norm
    ) ||
    (/\b(doc|tung|nghe doc|nghe tung|mo doc|mo tung|mo kinh|chuyen sang|qua|sang)\b/.test(norm) &&
      hasSpecificBookName(norm)) ||
    (extractRequestedPartIndex(query) !== null &&
      /(doc|tung|nghe|mo|chuyen|qua|sang|cho con|tiep)/.test(norm))
  );
}

export function isAskingCurrentPartIntent(query: string): boolean {
  const norm = normalizeVietnamese(query);
  if (!norm || norm.length > 84) return false;
  return /(dang doc (?:pham|phan|chuong|bai|cuon|sach) (?:thu )?may|(?:pham|phan|chuong) (?:thu )?may roi|doc toi dau roi|dang doc (?:pham|phan|chuong|bai|cuon|sach) nao|den (?:pham|phan|chuong|bai) nao roi|day la (?:pham|phan|chuong|bai) (?:thu )?may)/.test(
    norm
  );
}

export function isStopRecitationIntent(query: string): boolean {
  const norm = normalizeVietnamese(query);
  if (!norm || norm.length > 56) return false;
  return /^(?:thay oi\s+)?(?:dung|dung lai|dung doc|thoi|thoi dung|nghi|tam dung|ngung|ngung doc|tat|im lang|du roi|khong doc nua)\b/.test(
    norm
  );
}

/**
 * Matches natural Vietnamese requests to advance to the next chapter/part/section:
 * "đọc tiếp", "đọc tiếp chương mới", "qua chương mới", "sang phần sau", "bài tiếp theo", etc.
 * Returns false if an explicit chapter number is specified (e.g. "đọc phẩm 5") or a specific book is named.
 */
export function isReadNextPartIntent(query: string): boolean {
  const norm = normalizeVietnamese(query)
    .replace(/[.!?]+$/g, '')
    .trim();
  if (!norm || norm.length > 96) return false;
  if (isAskingCurrentPartIntent(query)) return false;
  if (extractRequestedPartIndex(query) !== null) return false;
  if (hasSpecificBookName(norm)) return false;
  if (isReadAllDocumentsIntent(query)) return false;
  if (/(cong viec|nghe nghiep|buoc tiep theo|nen lam gi|phai lam sao|moi quan he|tinh cam)/.test(norm)) {
    return false;
  }
  return (
    /(doc tiep|tiep tuc doc|doc sang|qua chuong|sang chuong|chuong moi|chuong tiep|chuong sau|qua pham|sang pham|pham moi|pham tiep|pham sau|qua phan|sang phan|phan moi|phan tiep|phan sau|bai moi|bai tiep|bai sau|cuon moi|cuon tiep|sach moi|sach tiep|chuyen sang (?:chuong|pham|phan|bai|cuon|sach)|toi (?:phan|chuong|pham|bai) tiep)/.test(
      norm
    ) ||
    /^(?:thay oi\s+)?(?:tiep theo|tiep di|doc tiep di|qua tiep)(?:\s+(?:thay|nhe|di|a|giup con|gium con|di thay))*$/.test(
      norm
    )
  );
}

export function isReadPrevPartIntent(query: string): boolean {
  const norm = normalizeVietnamese(query)
    .replace(/[.!?]+$/g, '')
    .trim();
  if (!norm || norm.length > 80) return false;
  if (extractRequestedPartIndex(query) !== null) return false;
  return (
    /(phan truoc|chuong truoc|pham truoc|bai truoc|doc lui|(?:quay lai|tro lai|ve|lui lai)\s+(?:phan|chuong|pham|bai|doan|trang)\b)/.test(
      norm
    ) ||
    /^(?:thay oi\s+)?(?:quay lai|lui lai)(?:\s+(?:thay|nhe|di|a|giup con|gium con|di thay))*$/.test(
      norm
    )
  );
}

export function isRepeatCurrentPartIntent(query: string): boolean {
  const norm = normalizeVietnamese(query);
  if (!norm || norm.length > 80) return false;
  if (isRestartFromBeginningIntent(query)) return false;
  if (extractRequestedPartIndex(query) !== null) return false;
  if (hasSpecificBookName(norm)) return false;
  return /(doc lai (?:phan|chuong|pham|bai|doan|khuc) (?:nay|vua roi|hien tai)|nhac lai (?:phan|chuong|pham|bai|doan) (?:nay|vua roi)|doc lai doan do|doc lai cai nay|doc lai nhe|doc lai di)/.test(
    norm
  );
}

export function isRestartFromBeginningIntent(query: string): boolean {
  const norm = normalizeVietnamese(query);
  if (!norm) return false;
  return /(doc lai tu dau|tu dau den cuoi|tu dau|bat dau lai|(?:pham|phan|chuong|bai)\s*(?:thu\s*)?(?:1|nhat|mot)\b)/.test(
    norm
  );
}

/**
 * Extracts an exact phrase when the user explicitly commands Thầy to say/repeat verbatim words
 * (e.g. "Thầy nói: ...", "Hãy nói câu ...", "Nhắc lại câu ...", "Đọc đúng câu ...").
 * Returns null if the message appears to name a sutra/book or is a normal question.
 */
export function extractDirectSayText(query: string): string | null {
  const raw = (query || '').trim();
  if (!raw || raw.length < 6 || raw.length > 600) return null;
  const norm = normalizeVietnamese(raw);
  const mentionsBookRecitation =
    hasSpecificBookName(norm) &&
    !(
      /\ba di da\b/.test(norm) &&
      !/(kinh a di da|phat thuyet a di da|tron bo|het bo|doc het|doc toan bo|doc tu dau)/.test(norm)
    );
  if (
    mentionsBookRecitation ||
    isReadAllDocumentsIntent(raw) ||
    isReadNextPartIntent(raw) ||
    isReadPrevPartIntent(raw) ||
    isRepeatCurrentPartIntent(raw) ||
    isAskingCurrentPartIntent(raw) ||
    isStopRecitationIntent(raw) ||
    extractRequestedPartIndex(raw) !== null
  ) {
    return null;
  }

  // Colon form: "Thầy nói: A Di Đà Phật" / "Nói giúp con: ..." / "Đọc câu: ..."
  const colonMatch = raw.match(
    /^(?:thầy\s+ơi[,\s]+)?(?:hãy\s+|xin\s+|thầy\s+|giúp\s+con\s+|làm\s+ơn\s+)*(?:nói|đọc|nhắc\s+lại|lặp\s+lại|phát\s+âm)(?:\s+(?:nguyên\s+văn|đúng|theo\s+con|giúp\s+con|cho\s+con\s+nghe|lại|câu|lời|đoạn|chữ|từ|sau\s+đây))*\s*[:：]\s*(.+)$/i
  );
  if (colonMatch?.[1]) {
    const cleaned = colonMatch[1].trim().replace(/^["“”'‘’]+|["“”'‘’]+$/g, '').trim();
    if (cleaned.length >= 2) return cleaned;
  }

  // Quoted form: 'Thầy nói câu "Tâm bình thế giới bình"'
  const quoteMatch = raw.match(
    /^(?:thầy\s+ơi[,\s]+)?(?:hãy\s+|xin\s+|thầy\s+)*(?:nói|đọc|nhắc\s+lại|lặp\s+lại)(?:\s+(?:nguyên\s+văn|đúng|theo\s+con|giúp\s+con|cho\s+con\s+nghe|lại|câu|lời|đoạn|chữ|từ))*\s+["“'‘]([^"”'’]{2,400})["”'’]/i
  );
  if (quoteMatch?.[1]) {
    return quoteMatch[1].trim();
  }

  // Direct phrase without colon/quotes: "Hãy nói câu ..." / "Thầy hãy nói ..." / "Nhắc lại câu ..."
  const phraseMatch = raw.match(
    /^(?:thầy\s+ơi[,\s]+)?(?:hãy|thầy\s+hãy|xin\s+thầy|thầy\s+nói\s+đúng|nói\s+đúng|nhắc\s+lại|lặp\s+lại|nói\s+theo\s+con)\s+(?:nói\s+|đọc\s+)?(?:nguyên\s+văn\s+)?(?:câu|đoạn|lời|chữ|từ)?\s+(.{2,300})$/i
  );
  if (phraseMatch?.[1]) {
    const stripped = phraseMatch[1]
      .replace(/\s*(?:cho\s+con\s+nghe|giúp\s+con|giùm\s+con|đi\s+thầy|nhé\s+thầy|đi|nhé|ạ)\s*[.!?]*$/i, '')
      .trim()
      .replace(/^["“”'‘’]+|["“”'‘’]+$/g, '')
      .trim();
    const sNorm = normalizeVietnamese(stripped);
    if (
      stripped.length >= 2 &&
      !/(la gi|nhu the nao|tai sao|vi sao|co nen|co duoc|khong|may gio|may|sao lai)/.test(sNorm)
    ) {
      return stripped;
    }
  }

  return null;
}

/**
 * Parses a 0-based chapter/part index from Vietnamese text such as:
 * "phẩm 2", "phẩm thứ 2", "phẩm thứ 2, 3", "phẩm thứ hai", "phẩm thứ ba",
 * "phẩm mười ba", "phần 4", "chương thứ nhất", "phần 45".
 * Returns null if no explicit part number is present.
 */
export function extractRequestedPartIndex(query: string): number | null {
  const lower = (query || '')
    .toLowerCase()
    .replace(/[,;/]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const norm = normalizeVietnamese(query)
    .replace(/[,;/]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!norm) return null;

  // Ignore questions asking "phẩm thứ mấy"
  if (/(?:pham|phan|chuong|bai)\s*(?:thu\s*)?may\b/.test(norm)) return null;

  // 1. Arabic digits: "pham 2", "pham thu 2", "phan thu 13", "chuong 4", "phan 45"
  const digitMatch = norm.match(/(?:pham|phan|chuong|bai)\s*(?:so\s*|thu\s*)?(\d{1,3})\b/);
  if (digitMatch) {
    const n = Number(digitMatch[1]);
    if (Number.isFinite(n) && n >= 1) return n - 1;
  }

  // 2. Diacritic-safe Vietnamese ordinals ("sáu" != "sau", "tám" != "tâm", "tư" != "tự")
  const accentedMatch = lower.match(
    /(?:phẩm|phần|chương|bài|pham|phan|chuong|bai)\s+(?:số\s+|thứ\s+|so\s+|thu\s+)?(mười ba|mười hai|mười một|mười nhất|mười|chín|tám|bảy|bẩy|sáu|năm|bốn|tư|ba|hai|nhì|nhất|một)(?=$|\s|[.,!?])/
  );
  if (accentedMatch) {
    const accentedMap: Record<string, number> = {
      'nhất': 1,
      'một': 1,
      'hai': 2,
      'nhì': 2,
      'ba': 3,
      'bốn': 4,
      'tư': 4,
      'năm': 5,
      'sáu': 6,
      'bảy': 7,
      'bẩy': 7,
      'tám': 8,
      'chín': 9,
      'mười': 10,
      'mười một': 11,
      'mười nhất': 11,
      'mười hai': 12,
      'mười ba': 13,
    };
    const num = accentedMap[accentedMatch[1]];
    if (num) return num - 1;
  }

  // 3. Unaccented ASCII fallback ONLY when explicitly qualified by "thu"/"so" (e.g. "pham thu sau")
  const wordMatch = norm.match(
    /(?:pham|phan|chuong|bai)\s+(?:so|thu)\s+(muoi ba|muoi hai|muoi mot|muoi nhat|muoi|chin|tam|bay|sau|nam|bon|tu|ba|hai|nhi|nhat|mot)\b/
  );
  if (wordMatch) {
    const map: Record<string, number> = {
      nhat: 1,
      mot: 1,
      hai: 2,
      nhi: 2,
      ba: 3,
      bon: 4,
      tu: 4,
      nam: 5,
      sau: 6,
      bay: 7,
      tam: 8,
      chin: 9,
      muoi: 10,
      'muoi mot': 11,
      'muoi nhat': 11,
      'muoi hai': 12,
      'muoi ba': 13,
    };
    const num = map[wordMatch[1]];
    if (num) return num - 1;
  }

  return null;
}

/**
 * Detects if a mic-transcribed utterance during active recitation is likely phone speaker echo
 * (high word overlap or substring match with the currently recited sutra text).
 */
export function isLikelyEchoOfText(userText: string, recitingText: string): boolean {
  const uNorm = normalizeVietnamese(userText).replace(/[^\w\s]/g, ' ').replace(/\s+/g, ' ').trim();
  const rNorm = normalizeVietnamese(recitingText).replace(/[^\w\s]/g, ' ').replace(/\s+/g, ' ').trim();
  if (!uNorm || !rNorm || uNorm.length < 4) return false;
  if (rNorm.includes(uNorm) && uNorm.length >= 10) return true;
  const uWords = uNorm.split(' ').filter((w) => w.length >= 2);
  if (uWords.length < 4) return false;
  const rSet = new Set(rNorm.split(' '));
  let hits = 0;
  for (const w of uWords) {
    if (rSet.has(w)) hits += 1;
  }
  return hits / uWords.length >= 0.7;
}

/**
 * Resolves any recitation request ("đọc hết các tài liệu từ đầu đến cuối",
 * "đọc hết bộ kinh Địa Tạng", "đọc phẩm thứ 2, 3 kinh Địa Tạng", "đọc Kinh Phổ Môn", etc.)
 * into an ordered queue of ALL parts.
 */
export async function resolveRecitationQueue(
  query: string,
  focusArea: FocusArea = 'all'
): Promise<RecitationQueueResult | null> {
  const norm = normalizeVietnamese(query);
  if (!norm) return null;

  // Exclude pure "có biết sách..." / "có kinh..." questions without a read command
  const askingExistenceOnly =
    /(co biet|co nhung|cac cuon|nhung cuon|ke ten|trong app co|co kinh .* khong)/.test(norm) &&
    !/(doc|tung)/.test(norm);
  if (askingExistenceOnly) return null;

  const parsedStart = extractRequestedPartIndex(query);
  const requestedStart = parsedStart ?? 0;

  // 1. Check dedicated full-text classical sutras FIRST (e.g. 13-phẩm Kinh Địa Tạng!)
  for (const meta of FULL_SUTRAS_META) {
    if (meta.patterns.some((re) => re.test(norm))) {
      const entry = await loadFullSutra(meta.id);
      if (entry) {
        return {
          title: entry.title,
          shortTitle: entry.shortTitle,
          bookId: entry.bookId,
          chapterId: entry.chapterId,
          editionNote: entry.editionNote,
          parts: entry.parts,
          startIndex: Math.min(requestedStart, entry.parts.length - 1),
        };
      }
    }
  }

  // 2. Check multi-chapter classical books when user says "đọc hết..."
  const bookMatches: Array<{ re: RegExp; title: string; shortTitle: string; bookId: BookId; chapterFilter?: (id: string) => boolean }> = [
    {
      re: /dao duc kinh/,
      title: 'Đạo Đức Kinh — Lão Tử (Trọn 4 Phần Trong Ứng Dụng)',
      shortTitle: 'Đạo Đức Kinh (4 Chương)',
      bookId: 'dao_hoc',
      chapterFilter: (id) => ['dao-hoc-1', 'dao-hoc-2', 'dao-hoc-5', 'dao-hoc-6'].includes(id),
    },
    {
      re: /luan ngu/,
      title: 'Luận Ngữ — Khổng Tử (Trọn 2 Phần Trong Ứng Dụng)',
      shortTitle: 'Luận Ngữ (2 Chương)',
      bookId: 'khong_tu',
      chapterFilter: (id) => ['khong-tu-1', 'khong-tu-2'].includes(id),
    },
    {
      re: /dai hoc/,
      title: 'Sách Đại Học (Khổng Tử)',
      shortTitle: 'Đại Học',
      bookId: 'khong_tu',
      chapterFilter: (id) => id === 'khong-tu-3',
    },
    {
      re: /trung dung/,
      title: 'Sách Trung Dung (Khổng Tử)',
      shortTitle: 'Trung Dung',
      bookId: 'khong_tu',
      chapterFilter: (id) => id === 'khong-tu-4',
    },
    {
      re: /manh tu/,
      title: 'Sách Mạnh Tử',
      shortTitle: 'Mạnh Tử',
      bookId: 'khong_tu',
      chapterFilter: (id) => id === 'khong-tu-5',
    },
    {
      re: /kinh dich|hieu kinh/,
      title: 'Kinh Dịch & Hiếu Kinh',
      shortTitle: 'Kinh Dịch & Hiếu Kinh',
      bookId: 'khong_tu',
      chapterFilter: (id) => id === 'khong-tu-6',
    },
    {
      re: /lieu pham/,
      title: 'Liễu Phàm Tứ Huấn (Trọn 4 Thiên)',
      shortTitle: 'Liễu Phàm Tứ Huấn (4 Thiên)',
      bookId: 'lieu_pham',
    },
    {
      re: /du tinh y|tao than/,
      title: 'Du Tịnh Ý Công Ngộ Táo Thần Ký',
      shortTitle: 'Du Tịnh Ý Công',
      bookId: 'du_tinh_y',
    },
    {
      re: /trang tu|nam hoa/,
      title: 'Nam Hoa Kinh (Trang Tử)',
      shortTitle: 'Trang Tử',
      bookId: 'dao_hoc',
      chapterFilter: (id) => id === 'dao-hoc-3',
    },
    {
      re: /liet tu|thanh tinh kinh/,
      title: 'Liệt Tử & Thái Thượng Thanh Tịnh Kinh',
      shortTitle: 'Liệt Tử & Thanh Tịnh',
      bookId: 'dao_hoc',
      chapterFilter: (id) => id === 'dao-hoc-7',
    },
    {
      re: /cam ung thien|de tu quy/,
      title: 'Thái Thượng Cảm Ứng Thiên & Đệ Tử Quy',
      shortTitle: 'Cảm Ứng Thiên & Đệ Tử Quy',
      bookId: 'dao_hoc',
      chapterFilter: (id) => id === 'dao-hoc-4',
    },
    {
      re: /phap cu/,
      title: 'Kinh Pháp Cú Tuyển Chọn',
      shortTitle: 'Kinh Pháp Cú',
      bookId: 'kinh_dien',
      chapterFilter: (id) => id === 'kinh-dien-6',
    },
    {
      re: /thap thien/,
      title: 'Kinh Điển Căn Bản & Thập Thiện',
      shortTitle: 'Kinh Thập Thiện',
      bookId: 'kinh_dien',
      chapterFilter: (id) => id === 'kinh-dien-1',
    },
    {
      re: /kim cang/,
      title: 'Bát Nhã Tâm Kinh & Kinh Kim Cang',
      shortTitle: 'Tâm Kinh & Kim Cang',
      bookId: 'kinh_dien',
      chapterFilter: (id) => id === 'kinh-dien-3',
    },
    {
      re: /lang nghiem/,
      title: 'Kinh Lăng Nghiêm & Kinh Địa Tạng',
      shortTitle: 'Kinh Lăng Nghiêm',
      bookId: 'kinh_dien',
      chapterFilter: (id) => id === 'kinh-dien-4',
    },
    {
      re: /bao an cha me|kinh tu bi/,
      title: 'Kinh Báo Ân Cha Mẹ & Kinh Từ Bi',
      shortTitle: 'Báo Ân & Từ Bi',
      bookId: 'kinh_dien',
      chapterFilter: (id) => id === 'kinh-dien-5',
    },
    {
      re: /khong tu|nho hoc/,
      title: 'Tủ Sách Khổng Tử & Nho Học (Trọn 6 Chương)',
      shortTitle: 'Khổng Tử (6 Chương)',
      bookId: 'khong_tu',
    },
    {
      re: /lao tu|dao hoc|sach ve dao/,
      title: 'Tủ Sách Lão Tử & Đạo Học (Trọn 7 Chương)',
      shortTitle: 'Lão Tử & Đạo Học (7 Chương)',
      bookId: 'dao_hoc',
    },
    {
      re: /vo luong tho|tam phuoc/,
      title: 'Kinh Vô Lượng Thọ & Tam Phước Tịnh Nghiệp',
      shortTitle: 'Kinh Vô Lượng Thọ',
      bookId: 'a_di_da',
      chapterFilter: (id) => id === 'a-di-da-3',
    },
    {
      re: /tinh do/,
      title: 'Tủ Sách Tịnh Độ & Đức Phật A Di Đà (Trọn 3 Chương)',
      shortTitle: 'Tịnh Độ & A Di Đà (3 Chương)',
      bookId: 'a_di_da',
    },
    {
      re: /tu dieu de|bat chanh dao/,
      title: 'Tứ Diệu Đế & Bát Chánh Đạo',
      shortTitle: 'Tứ Diệu Đế & Bát Chánh Đạo',
      bookId: 'kinh_dien',
      chapterFilter: (id) => id === 'kinh-dien-2',
    },
    {
      re: /kinh dien phat phap/,
      title: 'Tủ Kinh Điển Phật Pháp (Trọn 6 Chương)',
      shortTitle: 'Kinh Điển Phật Pháp (6 Chương)',
      bookId: 'kinh_dien',
    },
  ];

  for (const bm of bookMatches) {
    if (!bm.re.test(norm)) continue;
    const chapters = SCRIPTURES_DATA.filter(
      (c) => c.bookId === bm.bookId && (!bm.chapterFilter || bm.chapterFilter(c.id))
    );
    if (chapters.length === 0) continue;
    const parts: SutraRecitationPart[] = [];
    for (const ch of chapters) {
      for (const sec of ch.sections) {
        parts.push({
          index: parts.length + 1,
          title: chapters.length > 1 ? `${ch.title.split(':')[0]} — ${sec.heading}` : sec.heading,
          content: sec.quote ? `${sec.content}\n\nLời vàng trích yếu: ${sec.quote}` : sec.content,
        });
      }
    }
    return {
      title: bm.title,
      shortTitle: bm.shortTitle,
      bookId: bm.bookId,
      chapterId: chapters[0].id,
      parts,
      startIndex: Math.min(requestedStart, parts.length - 1),
    };
  }

  // 3. Read ALL 7 bookshelves / 33 chapters from start to finish!
  if (isReadAllDocumentsIntent(query)) {
    return buildFullLibraryQueue(requestedStart);
  }

  // 4. Default when user says "đọc kinh" without naming one, respect active focusArea if a sutra exists
  if (focusArea !== 'all') {
    const firstChapter = SCRIPTURES_DATA.find((c) => c.bookId === focusArea);
    if (firstChapter) {
      const fullMatch = getFullSutrasForChapter(firstChapter.id)[0];
      if (fullMatch) {
        const entry = await loadFullSutra(fullMatch.id);
        if (entry) {
          return {
            title: entry.title,
            shortTitle: entry.shortTitle,
            bookId: entry.bookId,
            chapterId: entry.chapterId,
            editionNote: entry.editionNote,
            parts: entry.parts,
            startIndex: Math.min(requestedStart, entry.parts.length - 1),
          };
        }
      }
      const parts = firstChapter.sections.map((sec, idx) => ({
        index: idx + 1,
        title: sec.heading,
        content: sec.quote ? `${sec.content}\n\nLời vàng trích yếu: ${sec.quote}` : sec.content,
      }));
      return {
        title: firstChapter.title,
        shortTitle: firstChapter.title.split(':')[0],
        bookId: firstChapter.bookId,
        chapterId: firstChapter.id,
        parts,
        startIndex: Math.min(requestedStart, parts.length - 1),
      };
    }
  }

  return null;
}

/**
 * Formats a full sutra/book queue into complete Markdown for display in Vấn Đạo text chat.
 * For the huge full-library queue (all 33 chapters), shows a clean TOC + first batch to keep mobile rendering crisp.
 */
export function formatFullRecitationMarkdown(queue: RecitationQueueResult): string {
  const isFullLibrary = queue.chapterId === 'full-library';
  const batchSize = isFullLibrary ? 3 : queue.parts.length;
  const start = Math.min(Math.max(0, queue.startIndex), Math.max(0, queue.parts.length - 1));
  const end = Math.min(queue.parts.length, start + batchSize);
  const displayParts = queue.parts.slice(start, end);
  const sectionsText = displayParts
    .map((p) => `**${p.index}/${queue.parts.length} · ${p.title}**\n${p.content}`)
    .join('\n\n');
  const noteLine = queue.editionNote ? `\n*${queue.editionNote}*\n` : '';
  const startLabel =
    isFullLibrary
      ? `phần ${start + 1}–${end}/${queue.parts.length}`
      : start > 0
      ? `từ phần ${start + 1}/${queue.parts.length}`
      : `(${queue.parts.length} phần)`;
  const bookLabel =
    isFullLibrary
      ? 'Toàn Bộ 7 Tủ Sách (33 Chương)'
      : queue.bookId === 'kinh_tung'
      ? 'Kinh Tụng Hằng Ngày'
      : queue.bookId === 'khong_tu'
      ? 'Khổng Tử & Nho Học'
      : queue.bookId === 'dao_hoc'
      ? 'Lão Tử & Đạo Học'
      : queue.bookId === 'a_di_da'
      ? 'A Di Đà & Tịnh Độ'
      : queue.bookId === 'lieu_pham'
      ? 'Liễu Phàm Tứ Huấn'
      : queue.bookId === 'du_tinh_y'
      ? 'Du Tịnh Ý Công'
      : 'Kinh Điển Phật Pháp';

  const citationChapterTitle = SCRIPTURES_DATA.find((c) => c.id === queue.chapterId)?.title || queue.title;
  const moreHint =
    isFullLibrary && end < queue.parts.length
      ? `\n\n*Còn tiếp từ phần ${end + 1}/${queue.parts.length}: gõ **"đọc tiếp chương mới"** để đọc tiếp đúng phần sau (không lặp lại), hoặc bấm **Nói chuyện với Thầy** để nghe đọc liền mạch từ đầu đến cuối.*`
      : `\n\nCon có thể bấm nút **loa** ở tin nhắn này để nghe đọc liên tục, hoặc vào **Nói chuyện với Thầy** nói *"Thầy đọc hết bộ ${queue.shortTitle}"* để Thầy đọc liền mạch từng phần cho đến hết bằng giọng nam **Charon**.`;

  return `**Nam Mô A Di Đà Phật.**

Con hãy ngồi yên, thả lỏng vai và lắng lòng nghe Thầy đọc **${queue.title}** ${startLabel}:${noteLine}

${sectionsText}

*(Trích: ${bookLabel} - ${citationChapterTitle})*

**Lời Nhắn Nhủ:**${moreHint}`;
}

/**
 * Formats a single part (for "đọc tiếp chương mới", "phần trước", "đọc lại phần này") in text chat.
 */
export function formatSinglePartMarkdown(queue: RecitationQueueResult, index: number): string {
  const safeIdx = Math.min(Math.max(0, index), queue.parts.length - 1);
  const p = queue.parts[safeIdx];
  const isLast = safeIdx >= queue.parts.length - 1;
  return `**Nam Mô A Di Đà Phật.**

Thầy đọc tiếp **${queue.shortTitle} — Phần ${safeIdx + 1}/${queue.parts.length}:**

**${p.title}**
${p.content}

*(${isLast ? 'Đây là phần cuối cùng.' : `Gõ "đọc tiếp chương mới" để sang phần ${safeIdx + 2}/${queue.parts.length}, hoặc "đọc lại phần này" nếu muốn nghe lại.`})*`;
}
