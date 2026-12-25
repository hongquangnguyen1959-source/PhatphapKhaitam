import { ALL_SUGGESTED_QUESTIONS, SCRIPTURES_DATA } from '../data/scriptures';
import { BookId, FocusArea, SuggestedQuestionItem } from '../types';

export interface MatchedScriptureSection {
  bookId: BookId;
  bookTitle: string;
  chapterId: string;
  chapterTitle: string;
  chapterSubTitle: string;
  sectionHeading: string;
  originalStory?: string;
  content: string;
  quote?: string;
  practicalLesson: string;
  score?: number;
}

const BOOK_TITLES: Record<BookId, string> = {
  lieu_pham: 'Liễu Phàm Tứ Huấn',
  du_tinh_y: 'Du Tịnh Ý Công Ngộ Táo Thần Ký',
  a_di_da: 'Tịnh Độ Tông & Phật A Di Đà',
  kinh_dien: 'Tam Tạng Kinh Điển Phật Pháp',
  kinh_tung: 'Kinh Tụng Hằng Ngày',
  dao_hoc: 'Lão Tử, Trang Tử, Liệt Tử & Đạo Học',
  khong_tu: 'Khổng Tử & Nho Học (Tứ Thư, Kinh Dịch, Hiếu Kinh)',
};

const VIETNAMESE_STOPWORDS = new Set([
  'la', 'va', 'cua', 'cho', 'voi', 'trong', 'ngoai', 'nay', 'kia', 'do',
  'lam', 'nhu', 'the', 'nao', 'sao', 'tai', 'vi', 'khi', 'neu', 'thi',
  'ma', 'nhung', 'hoac', 'hay', 'cac', 'nhung', 'mot', 'nhieu', 'co',
  'khong', 'duoc', 'bi', 'boi', 'tu', 'den', 've', 'gi', 'ai', 'dau',
  'con', 'toi', 'minh', 'thay', 'ban', 'da', 'dang', 'se', 'rat', 'qua',
  'nhat', 'hon', 'chi', 'cung', 'van', 'de', 'xin', 'hoi', 'giang', 'noi',
  'ra', 'vao', 'len', 'xuong', 'lai', 'di', 'theo', 'tren', 'duoi', 'nguoi',
  'nha', 'ta', 'minh', 'chung', 'hay', 'bi', 'de', 'o', 'boi', 'vi', 'day',
  'cuon', 'quyen', 'sach', 'app', 'ung', 'dung', 'ten', 'ke',
]);

/**
 * Normalizes Vietnamese text for accent-insensitive and punctuation-insensitive matching.
 */
export function normalizeVietnamese(text: string): string {
  return (text || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Extracts meaningful tokens (accent-folded, stopwords removed).
 */
export function extractMeaningfulTokens(text: string): string[] {
  const normalized = normalizeVietnamese(text);
  if (!normalized) return [];
  const rawTokens = normalized.split(' ').filter((w) => w.length >= 2);
  const filtered = rawTokens.filter((w) => !VIETNAMESE_STOPWORDS.has(w));
  return Array.from(new Set(filtered.length > 0 ? filtered : rawTokens));
}

function getAllSections(): MatchedScriptureSection[] {
  const allSections: MatchedScriptureSection[] = [];
  for (const chapter of SCRIPTURES_DATA) {
    for (const section of chapter.sections) {
      allSections.push({
        bookId: chapter.bookId,
        bookTitle: BOOK_TITLES[chapter.bookId] || chapter.bookId,
        chapterId: chapter.id,
        chapterTitle: chapter.title,
        chapterSubTitle: chapter.subTitle,
        sectionHeading: section.heading,
        originalStory: section.originalStory,
        content: section.content,
        quote: section.quote,
        practicalLesson: section.practicalLesson,
      });
    }
  }
  return allSections;
}

/**
 * Maps a citation string (e.g. "Liễu Phàm Tứ Huấn - Thiên 3") to the exact book & chapter id.
 */
export function getChapterForCitation(citationText: string): {
  bookId: BookId;
  chapterId: string;
} {
  const norm = normalizeVietnamese(citationText);

  // Kinh Tụng Hằng Ngày
  if ((norm.includes('kinh dia tang') || norm.includes('dia tang bon nguyen') || norm.includes('dia nguc vi khong')) && !norm.includes('lang nghiem')) {
    return { bookId: 'kinh_tung', chapterId: 'kinh-tung-1' };
  }
  if ((norm.includes('bat nha ba la mat da tam kinh') || norm.includes('tam kinh') || norm.includes('yet de')) && !norm.includes('kim cang')) {
    return { bookId: 'kinh_tung', chapterId: 'kinh-tung-2' };
  }
  if (norm.includes('pho mon') || norm.includes('quan the am')) {
    return { bookId: 'kinh_tung', chapterId: 'kinh-tung-3' };
  }
  if (norm.includes('duoc su') || norm.includes('vu lan') || norm.includes('muc kien lien')) {
    return { bookId: 'kinh_tung', chapterId: 'kinh-tung-4' };
  }
  if (norm.includes('chu dai bi') || norm.includes('muoi tam dai bi') || norm.includes('tan phat')) {
    return { bookId: 'kinh_tung', chapterId: 'kinh-tung-5' };
  }
  if (norm.includes('sam hoi') || norm.includes('tam quy') || norm.includes('ngu gioi') || norm.includes('ke hoi huong')) {
    return { bookId: 'kinh_tung', chapterId: 'kinh-tung-6' };
  }

  // Lão Tử & Đạo Học (checked before Khổng Tử so "tự thắng" doesn't collide with "tu thân")
  if (norm.includes('liet tu') || norm.includes('tai ong') || norm.includes('ngu cong') || norm.includes('thanh tinh kinh')) {
    return { bookId: 'dao_hoc', chapterId: 'dao-hoc-7' };
  }
  if (
    norm.includes('dao duc kinh') ||
    norm.includes('lao tu') ||
    norm.includes('thuong thien nhuoc thuy') ||
    norm.includes('vo vi')
  ) {
    if (norm.includes('tam bao') || norm.includes('chuong 67') || norm.includes('chuong 16') || norm.includes('chuong 25') || norm.includes('dao phap tu nhien') || norm.includes('phan 3')) {
      return { bookId: 'dao_hoc', chapterId: 'dao-hoc-5' };
    }
    if (norm.includes('chuong 63') || norm.includes('chuong 64') || norm.includes('chuong 81') || norm.includes('thien ly chi hanh') || norm.includes('tin ngon') || norm.includes('viec lon tu viec nho') || norm.includes('phan 4')) {
      return { bookId: 'dao_hoc', chapterId: 'dao-hoc-6' };
    }
    if (norm.includes('tri tuc') || norm.includes('tu thang') || norm.includes('nhu nhuoc') || norm.includes('chuong 33') || norm.includes('chuong 44') || norm.includes('phan 2')) {
      return { bookId: 'dao_hoc', chapterId: 'dao-hoc-2' };
    }
    return { bookId: 'dao_hoc', chapterId: 'dao-hoc-1' };
  }
  if (norm.includes('trang tu') || norm.includes('nam hoa') || norm.includes('tieu dao') || norm.includes('te vat') || norm.includes('nhuoc kinh')) {
    return { bookId: 'dao_hoc', chapterId: 'dao-hoc-3' };
  }
  if (norm.includes('cam ung thien') || norm.includes('thai thuong') || norm.includes('de tu quy')) {
    return { bookId: 'dao_hoc', chapterId: 'dao-hoc-4' };
  }

  // Khổng Tử & Nho Học
  if (norm.includes('luan ngu') || norm.includes('khong tu') || norm.includes('ky so bat duc') || norm.includes('hoc nhi') || norm.includes('tam tinh')) {
    if (norm.includes('quan tu') || norm.includes('tam nhan hanh') || norm.includes('sac nan') || norm.includes('hoa vi quy') || norm.includes('phan 2')) {
      return { bookId: 'khong_tu', chapterId: 'khong-tu-2' };
    }
    return { bookId: 'khong_tu', chapterId: 'khong-tu-1' };
  }
  if (norm.includes('dai hoc') || norm.includes('minh duc') || /\btu than\b/.test(norm)) {
    return { bookId: 'khong_tu', chapterId: 'khong-tu-3' };
  }
  if (norm.includes('trung dung') || norm.includes('than doc') || norm.includes('trung hoa')) {
    return { bookId: 'khong_tu', chapterId: 'khong-tu-4' };
  }
  if (norm.includes('manh tu') || norm.includes('tu doan') || norm.includes('trac an')) {
    return { bookId: 'khong_tu', chapterId: 'khong-tu-5' };
  }
  if (norm.includes('kinh dich') || norm.includes('hieu kinh') || norm.includes('tu cuong') || norm.includes('hau duc')) {
    return { bookId: 'khong_tu', chapterId: 'khong-tu-6' };
  }

  if (
    norm.includes('lieu pham') ||
    norm.includes('van coc') ||
    norm.includes('khong tien sinh') ||
    norm.includes('cong qua') ||
    norm.includes('thien 1') ||
    norm.includes('thien 2') ||
    norm.includes('thien 3') ||
    norm.includes('thien 4')
  ) {
    if (norm.includes('thien 2') || norm.includes('cai qua') || norm.includes('sua loi') || norm.includes('si tam') || norm.includes('tuy tam')) {
      return { bookId: 'lieu_pham', chapterId: 'lieu-pham-2' };
    }
    if (norm.includes('thien 3') || norm.includes('tich thien') || norm.includes('am duc') || norm.includes('chan thien') || norm.includes('man thien') || norm.includes('nan thien')) {
      return { bookId: 'lieu_pham', chapterId: 'lieu-pham-3' };
    }
    if (norm.includes('thien 4') || norm.includes('khiem') || norm.includes('kinh dich')) {
      return { bookId: 'lieu_pham', chapterId: 'lieu-pham-4' };
    }
    return { bookId: 'lieu_pham', chapterId: 'lieu-pham-1' };
  }

  if (norm.includes('du tinh y') || norm.includes('du do') || norm.includes('tao than') || norm.includes('tinh y dao nhan') || norm.includes('a coi')) {
    return { bookId: 'du_tinh_y', chapterId: 'du-tinh-y-1' };
  }

  if (
    norm.includes('a di da') ||
    norm.includes('vo luong tho') ||
    norm.includes('an quang') ||
    norm.includes('tinh do') ||
    norm.includes('cuc lac') ||
    norm.includes('cuu pham') ||
    norm.includes('ngau ich') ||
    norm.includes('thap niem') ||
    norm.includes('tam phuoc')
  ) {
    if (norm.includes('thap niem') || norm.includes('ky so') || norm.includes('nhat tam bat loan')) {
      return { bookId: 'a_di_da', chapterId: 'a-di-da-2' };
    }
    if (norm.includes('vo luong tho') || norm.includes('tam phuoc') || norm.includes('tin hanh nguyen')) {
      return { bookId: 'a_di_da', chapterId: 'a-di-da-3' };
    }
    return { bookId: 'a_di_da', chapterId: 'a-di-da-1' };
  }

  if (norm.includes('tu dieu de') || norm.includes('bat chanh dao') || norm.includes('loc uyen')) {
    return { bookId: 'kinh_dien', chapterId: 'kinh-dien-2' };
  }
  if (norm.includes('bat nha') || norm.includes('tam kinh') || norm.includes('kim cang') || norm.includes('vo so tru')) {
    return { bookId: 'kinh_dien', chapterId: 'kinh-dien-3' };
  }
  if (norm.includes('lang nghiem') || norm.includes('dia tang') || norm.includes('khach tran')) {
    return { bookId: 'kinh_dien', chapterId: 'kinh-dien-4' };
  }
  if (norm.includes('bao an') || norm.includes('cha me') || norm.includes('tu bi') || norm.includes('metta')) {
    return { bookId: 'kinh_dien', chapterId: 'kinh-dien-5' };
  }
  if (norm.includes('ke 222') || norm.includes('ke 5') || norm.includes('ke 103') || norm.includes('ke 204') || norm.includes('tu thang')) {
    return { bookId: 'kinh_dien', chapterId: 'kinh-dien-6' };
  }

  return { bookId: 'kinh_dien', chapterId: 'kinh-dien-1' };
}

/**
 * Intelligent engine that finds the top 1-2 most relevant scripture passages
 * directly from SCRIPTURES_DATA using accent-insensitive semantic & token scoring.
 */
export function findRelevantScripturePassages(
  userQuery: string,
  responseText?: string,
  focusArea?: string
): MatchedScriptureSection[] {
  const normQuery = normalizeVietnamese(userQuery);
  const normCombined = normalizeVietnamese(`${userQuery || ''} ${responseText || ''}`);
  const queryTokens = extractMeaningfulTokens(userQuery);

  const allSections = getAllSections();

  const scoredSections = allSections.map((sec) => {
    let score = 0;

    if (focusArea && focusArea !== 'all' && sec.bookId === focusArea) {
      score += 5;
    }

    const secHeading = normalizeVietnamese(sec.sectionHeading);
    const secChapter = normalizeVietnamese(`${sec.chapterTitle} ${sec.chapterSubTitle}`);
    const secQuote = normalizeVietnamese(sec.quote || '');
    const secContent = normalizeVietnamese(sec.content);
    const secStory = normalizeVietnamese(sec.originalStory || '');
    const secLesson = normalizeVietnamese(sec.practicalLesson);

    const has = (...terms: string[]) => terms.some((t) => normCombined.includes(normalizeVietnamese(t)));

    // 1. Số mệnh / Cải mệnh / Khổng tiên sinh / Vân Cốc
    if (has('so menh', 'van menh', 'dinh menh', 'khong tien sinh', 'van coc', 'lap menh', 'hoang cuc', 'bao di', '3000 viec thien', '3 000 viec thien', 'boi toan', 'tu vi', 'so phan')) {
      if (secHeading.includes('van coc') || secHeading.includes('khong tien sinh') || secHeading.includes('3000 viec thien')) score += 12;
      if (sec.chapterId === 'lieu-pham-1') score += 4;
    }

    // 2. Sửa lỗi / Cải quá / Ba tâm / Ba bậc / Hổ thẹn / Sân giận / Công quá cách
    if (has('sua loi', 'cai qua', 'si tam', 'uy tam', 'dung tam', 'ho then', 'tuy tam', 'tuy ly', 'tuy su', 'cong qua cach', 'kiem diem', 'thoi quen xau')) {
      if (secHeading.includes('ba loai tam') || secHeading.includes('ba tang bac')) score += 14;
      if (sec.chapterId === 'lieu-pham-2') score += 4;
    }

    // 3. Thiện ác / Chân giả / Âm đức / Bố thí / Mãn bán thiện / 10 phương pháp
    if (has('chan thien', 'gia thien', 'am duc', 'duong thien', 'bo thi', 'lam viec thien', 'man thien', 'ban thien', 'dai thien', 'nan thien', '10 phuong phap', 'muoi phuong phap', 'tu thien', 'lam lanh', 'cong duc', 'phuoc duc')) {
      if (secHeading.includes('phan biet cac loai thien') || secHeading.includes('muoi phuong phap')) score += 14;
      if (sec.chapterId === 'lieu-pham-3') score += 4;
    }

    // 4. Khiêm tốn / Khiêm nhường / Tự mãn / Quẻ Khiêm
    if (has('khiem', 'tu man', 'kieu ngao', 'kieu cang', 'kinh dich', 'khoe khoang', 'cong so', 'dong nghiep', 'thi phi')) {
      if (secHeading.includes('khiem')) score += 14;
    }

    // 5. Du Tịnh Ý / Táo Thần / Khẩu nghiệp / Ý ác / A Côi / Mắt mù / Tật đố / Oán trời
    if (has('du tinh y', 'du do', 'du luong than', 'tao than', 'truong nhat', 'y ac', 'khau nghiep', 'a coi', 'mat mu', 'oan troi', 'tat do', 'ghen ti', 'ganh ghet', 'cau danh', 'phong sinh gia tao', 'ta niem', 'dam ta', '88 tuoi')) {
      if (sec.bookId === 'du_tinh_y') score += 10;
      if (has('oan troi', 'tham canh', '9 con', 'ngheo') && secHeading.includes('tham canh')) score += 10;
      if (has('y ac', 'khau nghiep', 'ta niem', 'tat do', 'ghen ti', 'ganh ghet', 'phong sinh gia') && secHeading.includes('tao than hien linh')) score += 12;
      if (has('sam hoi', 'tinh y dao nhan', '3 nam') && secHeading.includes('dai sam hoi')) score += 12;
      if (has('a coi', 'mat mu', '88 tuoi', 'doan tu', 'truong cu chinh') && secHeading.includes('ky tich')) score += 12;
    }

    // 6. Niệm Phật / A Di Đà / Vãng sinh / Tịnh Độ / Ấn Quang / Thập Niệm / Lâm chung
    if (has('a di da', 'niem phat', 'vang sinh', 'cuc lac', 'an quang', 'tinh do', 'bon nguyen', 'thap niem', 'lam chung', 'hoi huong', 'doi nghiep', 'chin pham', 'cuu pham', 'hoai nghi')) {
      if (sec.bookId === 'a_di_da') score += 10;
      if (has('bon nguyen', 'nguyen 18', 'nguyen thu 18', '48', 'niem phat', 'vang sinh', 'doi nghiep', 'chin pham') && secHeading.includes('bon nguyen')) score += 10;
      if (has('an quang', 'tinh nghiep', 'tinh khong', 'thap niem', 'lam chung', 'lien he') && secHeading.includes('an quang')) score += 10;
    }

    // 7. Kinh Pháp Cú / Ý dẫn đầu / Thập Thiện / Tứ Diệu Đế / Bát Nhã / Kim Cang / Lăng Nghiêm / Địa Tạng / Báo Ân
    if (has('phap cu', 'y dan dau', 'song yeu', 'thap thien', 'nghiep lanh', 'than khau y', 'sat sinh', 'an chay', 'phong sinh', 'noi doi', 'nhan qua', 'karma', 'nghiep', 'tu dieu de', 'bat chanh dao', 'vo thuong', 'luc do', 'hieu', 'cha me', 'bao an', 'bat nha', 'tam kinh', 'kim cang', 'vo so tru', 'lang nghiem', 'khach tran', 'dia tang', 'tu bi', 'metta', 'ke 222', 'ke 103', 'ke 204', 'ke 5', 'biet du')) {
      if (sec.bookId === 'kinh_dien') score += 10;
      if (has('phap cu', 'y dan dau', 'song yeu', 'buon', 'dau kho', 'lo au', 'mat ngu', 'gian', 'san', 'tam', 'tinh y') && secHeading.includes('song yeu')) score += 10;
      if (has('thap thien', 'sat sinh', 'khau', 'y nghiep', 'an chay', 'phong sinh', 'noi xau', 'thi phi') && secHeading.includes('thap thien')) score += 10;
      if (has('tu dieu de', 'bat chanh dao', 'loc uyen', 'kho de', 'tap de', 'diet de') && secChapter.includes('tu dieu de')) score += 14;
      if (has('bat nha', 'tam kinh', 'kim cang', 'vo so tru', 'vo quai ngai', 'mong huyen') && secChapter.includes('bat nha')) score += 14;
      if (has('lang nghiem', 'dia tang', 'khach tran', 'cuong tam', 'sam hoi') && secChapter.includes('lang nghiem')) score += 14;
      if (has('bao an', 'cha me', 'tu bi', 'metta', 'han thu', 'tu trong an') && secChapter.includes('bao an')) score += 14;
      if (has('ke 222', 'ke 5', 'ke 103', 'ke 204', 'tu thang', 'biet du') && secChapter.includes('tuyen chon')) score += 14;
    }

    // 7b. Lão Tử & Đạo học: Đạo Đức Kinh (4 phần), Trang Tử, Liệt Tử, Thanh Tịnh Kinh, Cảm Ứng Thiên, Đệ Tử Quy
    if (has('dao duc kinh', 'lao tu', 'thuong thien nhuoc thuy', 'nhu nuoc', 'vo vi', 'tri tuc', 'nhu nhuoc', 'tam bao', 'dao phap tu nhien', 'thien ly chi hanh', 'ngan dam', 'tin ngon', 'trang tu', 'nam hoa', 'tieu dao', 'te vat', 'nhuoc kinh', 'mat guong', 'liet tu', 'tai ong', 'ngu cong', 'thanh tinh kinh', 'cam ung thien', 'thai thuong', 'de tu quy', 'hoa phuc vo mon', 'dao lam nguoi')) {
      if (sec.bookId === 'dao_hoc') score += 12;
      if (has('thuong thien nhuoc thuy', 'nhu nuoc', 'vo vi', 'chuong 8') && secChapter.includes('thuong thien')) score += 14;
      if (has('tri tuc', 'tu thang', 'nhu nhuoc', 'chuong 33', 'chuong 44') && secChapter.includes('tri tuc')) score += 14;
      if (has('tam bao', 'chuong 67', 'chuong 16', 'chuong 25', 'dao phap tu nhien', 'tri hu cuc') && secChapter.includes('tam bao')) score += 15;
      if (has('ngan dam', 'thien ly chi hanh', 'chuong 63', 'chuong 64', 'chuong 81', 'tin ngon', 'buoc chan') && secChapter.includes('viec lon')) score += 15;
      if (has('liet tu', 'tai ong', 'ngu cong', 'thanh tinh kinh') && sec.chapterId === 'dao-hoc-7') score += 16;
      if (has('trang tu', 'nam hoa', 'tieu dao', 'te vat', 'nhuoc kinh', 'mat guong') && secChapter.includes('trang tu')) score += 14;
      if (has('cam ung thien', 'thai thuong', 'de tu quy', 'dao lam nguoi', 'hoa phuc vo mon') && secChapter.includes('cam ung')) score += 14;
    }

    // 7c. Khổng Tử & Nho học: Luận Ngữ, Đại Học, Trung Dung, Mạnh Tử, Kinh Dịch, Hiếu Kinh
    if (has('khong tu', 'nho hoc', 'nho giao', 'luan ngu', 'hoc nhi', 'tam tinh', 'ky so bat duc', 'dao thu', 'quan tu', 'tam nhan hanh', 'sac nan', 'hoa vi quy', 'dai hoc', 'minh duc', 'tu than', 'te gia', 'trung dung', 'trung hoa', 'than doc', 'manh tu', 'tu doan', 'trac an', 'hao nhien', 'kinh dich', 'tu cuong', 'hau duc', 'hieu kinh')) {
      if (sec.bookId === 'khong_tu') score += 14;
      if (has('ky so bat duc', 'hoc nhi', 'tam tinh', 'dao thu') && sec.chapterId === 'khong-tu-1') score += 14;
      if (has('quan tu', 'tam nhan hanh', 'sac nan', 'hoa vi quy') && sec.chapterId === 'khong-tu-2') score += 14;
      if (has('dai hoc', 'minh duc', 'tu than', 'te gia', 'tri chi') && sec.chapterId === 'khong-tu-3') score += 15;
      if (has('trung dung', 'trung hoa', 'than doc') && sec.chapterId === 'khong-tu-4') score += 15;
      if (has('manh tu', 'tu doan', 'trac an', 'hao nhien', 'tinh thien') && sec.chapterId === 'khong-tu-5') score += 15;
      if (has('kinh dich', 'tu cuong', 'hau duc', 'hieu kinh', 'than the da toc') && sec.chapterId === 'khong-tu-6') score += 15;
    }

    // 7d. Kinh Tụng Hằng Ngày (ưu tiên khi nhờ đọc kinh phổ biến)
    if (has('doc kinh', 'tung kinh', 'dia tang', 'tam kinh', 'bat nha tam kinh', 'pho mon', 'quan the am', 'duoc su', 'vu lan', 'muc kien lien', 'chu dai bi', 'muoi tam dai bi', 'tan phat', 'sam hoi', 'tam quy', 'ngu gioi', 'hoi huong')) {
      if (sec.bookId === 'kinh_tung') score += 16;
      if (has('dia tang', 'dia nguc vi khong', 'quang muc') && sec.chapterId === 'kinh-tung-1') score += 16;
      if (has('tam kinh', 'bat nha', 'yet de', 'sac tuc thi khong') && sec.chapterId === 'kinh-tung-2') score += 16;
      if (has('pho mon', 'quan the am', 'tam thanh cuu kho') && sec.chapterId === 'kinh-tung-3') score += 16;
      if (has('duoc su', 'luu ly', 'vu lan', 'muc kien lien') && sec.chapterId === 'kinh-tung-4') score += 16;
      if (has('chu dai bi', 'dai bi', 'tan phat') && sec.chapterId === 'kinh-tung-5') score += 16;
      if (has('sam hoi', 'tam quy', 'ngu gioi', 'hoi huong', 'vang tich') && sec.chapterId === 'kinh-tung-6') score += 16;
    }

    // 8. Cơn giận / Sân hận / Nóng nảy / Bị vu khống / Tổn thương / Gia đình / Tình yêu
    if (has('gian', 'san', 'buc', 'nong nay', 'vu khong', 'bat cong', 'ghet', 'han', 'cai nhau', 'vo chong', 'chia tay', 'that tinh', 'tinh yeu')) {
      if (secHeading.includes('song yeu')) score += 7;
      if (secHeading.includes('ba tang bac')) score += 6;
      if (secHeading.includes('tao than hien linh')) score += 5;
      if (secChapter.includes('tuyen chon') || secChapter.includes('thuong thien')) score += 5;
    }

    // 9. Thiền định / Lo âu / Trầm cảm / Mất ngủ / Hơi thở / Hiện tại
    if (has('thien', 'hoi tho', 'te chan', 'buon ngu', 'lo au', 'tram cam', 'mat ngu', 'ap luc', 'stress', 'met moi', 'hien tai', 'vong tuong')) {
      if (secHeading.includes('ba tang bac') || secHeading.includes('song yeu') || secHeading.includes('van coc')) score += 6;
      if (secHeading.includes('an quang') || secChapter.includes('bat nha') || secChapter.includes('trang tu')) score += 5;
    }

    // 10. Tài lộc / Sự nghiệp / Làm ăn / Nợ nần
    if (has('tien', 'tai loc', 'no nan', 'pha san', 'that nghiep', 'lam an', 'su nghiep', 'cong viec', 'kinh doanh', 'giau')) {
      if (secHeading.includes('3000 viec thien') || secHeading.includes('muoi phuong phap') || secHeading.includes('khiem')) score += 7;
      if (secHeading.includes('van coc') || secChapter.includes('tri tuc')) score += 5;
    }

    // 11. Direct meaningful token overlap across heading, quote, story, content, lesson
    for (const tok of queryTokens) {
      if (secHeading.includes(tok)) score += 4;
      if (secChapter.includes(tok)) score += 3;
      if (secQuote.includes(tok)) score += 3;
      if (secLesson.includes(tok)) score += 2;
      if (secStory.includes(tok)) score += 1.5;
      if (secContent.includes(tok)) score += 1;
    }

    // Phrase bonus if exact 2-word phrase from query appears in heading/quote
    if (normQuery.length >= 6) {
      if (secHeading.includes(normQuery)) score += 15;
      if (secQuote.includes(normQuery)) score += 10;
    }

    return { section: { ...sec, score }, score };
  });

  scoredSections.sort((a, b) => b.score - a.score);

  const topMatches = scoredSections.filter((item) => item.score > 2).slice(0, 2);

  if (topMatches.length === 0) {
    // Pick sensible default grounded in active focus area
    if (focusArea === 'du_tinh_y') {
      return allSections.filter((s) => s.bookId === 'du_tinh_y').slice(1, 3);
    }
    if (focusArea === 'a_di_da') {
      return allSections.filter((s) => s.bookId === 'a_di_da').slice(0, 2);
    }
    if (focusArea === 'kinh_dien') {
      return allSections.filter((s) => s.bookId === 'kinh_dien').slice(0, 2);
    }
    if (focusArea === 'kinh_tung') {
      return allSections.filter((s) => s.bookId === 'kinh_tung').slice(0, 2);
    }
    if (focusArea === 'dao_hoc') {
      return allSections.filter((s) => s.bookId === 'dao_hoc').slice(0, 2);
    }
    if (focusArea === 'khong_tu') {
      return allSections.filter((s) => s.bookId === 'khong_tu').slice(0, 2);
    }
    return [allSections[1], allSections.find((s) => s.chapterId === 'kinh-dien-1') || allSections[0]].filter(Boolean);
  }

  return topMatches.map((m) => m.section);
}

/**
 * Finds the best matching curated question from ALL_SUGGESTED_QUESTIONS (accent-insensitive).
 * Only returns a match when similarity is high enough to be genuinely relevant.
 */
export function findBestSuggestedQuestion(
  userQuery: string,
  focusArea?: string
): SuggestedQuestionItem | null {
  const normQuery = normalizeVietnamese(userQuery);
  if (!normQuery || normQuery.length < 4) return null;

  const queryTokens = extractMeaningfulTokens(userQuery);
  if (queryTokens.length === 0) return null;

  let best: { item: SuggestedQuestionItem; score: number } | null = null;

  for (const item of ALL_SUGGESTED_QUESTIONS) {
    const normItemQ = normalizeVietnamese(item.question);
    const normBadge = normalizeVietnamese(item.badge || '');

    if (normQuery === normItemQ) {
      return item;
    }

    const itemTokens = extractMeaningfulTokens(item.question);
    const badgeTokens = extractMeaningfulTokens(item.badge || '');
    const allItemTokens = new Set([...itemTokens, ...badgeTokens]);

    let overlap = 0;
    for (const t of queryTokens) {
      if (allItemTokens.has(t)) overlap += 1;
    }

    if (overlap === 0) continue;

    const queryCoverage = overlap / queryTokens.length;
    const itemCoverage = overlap / Math.max(itemTokens.length, 1);
    const badgeBonus = normBadge && normQuery.includes(normBadge) ? 0.35 : 0;
    const focusBonus = focusArea && focusArea !== 'all' && item.focusArea === focusArea ? 0.08 : 0;

    const score = queryCoverage * 0.55 + itemCoverage * 0.45 + badgeBonus + focusBonus;

    if (!best || score > best.score) {
      best = { item, score };
    }
  }

  if (best && best.score >= 0.62) {
    return best.item;
  }
  return null;
}

/**
 * Finds top related suggested questions for deeper exploration inside the app.
 */
export function findRelatedQuestions(
  userQuery: string,
  focusArea?: FocusArea | string,
  limit = 3
): SuggestedQuestionItem[] {
  const normQuery = normalizeVietnamese(userQuery);
  const queryTokens = extractMeaningfulTokens(userQuery);

  const scored = ALL_SUGGESTED_QUESTIONS.map((item) => {
    const normItemQ = normalizeVietnamese(item.question);
    if (normItemQ === normQuery) return { item, score: -1 };

    let score = 0;
    if (focusArea && focusArea !== 'all' && item.focusArea === focusArea) score += 1.5;

    const itemTokens = new Set([
      ...extractMeaningfulTokens(item.question),
      ...extractMeaningfulTokens(item.badge || ''),
      ...extractMeaningfulTokens(item.category || ''),
    ]);

    for (const t of queryTokens) {
      if (itemTokens.has(t)) score += 2;
    }
    return { item, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored
    .filter((s) => s.score > 0)
    .slice(0, limit)
    .map((s) => s.item);
}
