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
  /** Optional 1-based starting part if user asked e.g. "đọc từ phẩm 5" */
  startIndex: number;
}

/**
 * Returns true if the user is asking Thầy to read/recite a sutra or book aloud
 * (especially "đọc hết", "đọc trọn bộ", "đọc toàn bộ", "từ đầu đến cuối", "đọc tiếp").
 */
export function isRecitationIntent(query: string): boolean {
  const norm = normalizeVietnamese(query);
  if (!norm) return false;
  return (
    /(doc het|doc tron bo|doc toan bo|doc tat ca|doc tu dau|doc ca bo|doc nguyen bo|doc het bo|doc het kinh|doc het cuon|doc het sach|doc cho con nghe|doc giup con|doc kinh|tung kinh|doc bai kinh|doc pham|tung het|doc tiep)/.test(
      norm
    ) ||
    (/(doc|tung)/.test(norm) &&
      /(dia tang|tam kinh|pho mon|duoc su|vu lan|dai bi|sam hoi|hoi huong|a di da|dao duc kinh|luan ngu|lieu pham|trang tu|liet tu|dai hoc|trung dung|manh tu|kinh dich|hieu kinh)/.test(
        norm
      ))
  );
}

export function isStopRecitationIntent(query: string): boolean {
  const norm = normalizeVietnamese(query);
  if (!norm || norm.length > 48) return false;
  return /^(dung|dung lai|dung doc|thoi|thoi dung|nghi|tam dung|ngung|ngung doc|tat|du roi)\b/.test(
    norm
  );
}

export function isReadNextPartIntent(query: string): boolean {
  const norm = normalizeVietnamese(query);
  if (!norm || norm.length > 48) return false;
  return /(doc tiep|phan tiep|pham tiep|chuong tiep|tiep tuc doc|tiep di)/.test(norm);
}

export function isRestartFromBeginningIntent(query: string): boolean {
  const norm = normalizeVietnamese(query);
  if (!norm) return false;
  return /(doc lai|tu dau|pham 1|phan 1|bat dau lai|doc tu pham|doc tu phan)/.test(norm);
}

/**
 * Detects if a mic-transcribed utterance during active recitation is likely phone speaker echo
 * (high word overlap or substring match with the currently recited sutra text).
 */
export function isLikelyEchoOfText(userText: string, recitingText: string): boolean {
  const uNorm = normalizeVietnamese(userText).replace(/[^\w\s]/g, ' ').replace(/\s+/g, ' ').trim();
  const rNorm = normalizeVietnamese(recitingText).replace(/[^\w\s]/g, ' ').replace(/\s+/g, ' ').trim();
  if (!uNorm || !rNorm || uNorm.length < 4) return false;
  if (rNorm.includes(uNorm) && uNorm.length >= 8) return true;
  const uWords = uNorm.split(' ').filter((w) => w.length >= 2);
  if (uWords.length < 3) return false;
  const rSet = new Set(rNorm.split(' '));
  let hits = 0;
  for (const w of uWords) {
    if (rSet.has(w)) hits += 1;
  }
  return hits / uWords.length >= 0.65;
}

/**
 * Resolves any recitation request ("đọc hết bộ kinh Địa Tạng", "đọc hết Đạo Đức Kinh",
 * "đọc Kinh Phổ Môn", "đọc từ phẩm 5 Kinh Địa Tạng", etc.) into an ordered queue of ALL parts.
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

  // Optional requested starting chapter/phẩm ("phẩm 5", "phần 3")
  const partMatch = norm.match(/(?:pham|phan|chuong)\s*(\d{1,2})/);
  const requestedStart = partMatch ? Math.max(0, Number(partMatch[1]) - 1) : 0;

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

  // 3. Default when user says "đọc kinh" without naming one, respect active focusArea if a sutra exists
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
            startIndex: 0,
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
        startIndex: 0,
      };
    }
  }

  return null;
}

/**
 * Formats a full sutra/book queue into complete Markdown for display in Vấn Đạo text chat.
 */
export function formatFullRecitationMarkdown(queue: RecitationQueueResult): string {
  const sectionsText = queue.parts
    .map((p) => `**${p.title}**\n${p.content}`)
    .join('\n\n');
  const noteLine = queue.editionNote ? `\n*${queue.editionNote}*\n` : '';
  const bookLabel =
    queue.bookId === 'kinh_tung'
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

  return `**Nam Mô A Di Đà Phật.**

Con hãy ngồi yên, thả lỏng vai và lắng lòng nghe Thầy đọc **trọn bộ ${queue.title}** (${queue.parts.length} phần):${noteLine}

${sectionsText}

*(Trích: ${bookLabel} - ${citationChapterTitle})*

**Lời Nhắn Nhủ Sau Khi Nghe Trọn Bộ:**
Con có thể bấm nút **loa** ở tin nhắn này để nghe đọc liên tục trọn bộ, hoặc vào **Nói chuyện với Thầy** nói *"Thầy đọc hết bộ ${queue.shortTitle}"* để Thầy đọc liền mạch từng phần cho đến hết bằng giọng nam **Charon**.`;
}
