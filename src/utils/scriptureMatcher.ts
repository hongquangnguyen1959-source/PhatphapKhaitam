import { SCRIPTURES_DATA } from '../data/scriptures';
import { ScriptureChapter } from '../types';

export interface MatchedScriptureSection {
  bookId: 'lieu_pham' | 'du_tinh_y' | 'a_di_da' | 'kinh_dien';
  bookTitle: string;
  chapterId: string;
  chapterTitle: string;
  sectionHeading: string;
  originalStory?: string;
  content: string;
  quote?: string;
  practicalLesson: string;
}

const BOOK_TITLES: Record<string, string> = {
  lieu_pham: 'Liễu Phàm Tứ Huấn',
  du_tinh_y: 'Du Tịnh Ý Công Ngộ Táo Thần Ký',
  a_di_da: 'Tịnh Độ Tông & Phật A Di Đà',
  kinh_dien: 'Tam Tạng Kinh Điển Căn Bản',
};

/**
 * Intelligent engine that finds the top 1-2 most relevant scripture passages
 * directly from SCRIPTURES_DATA to support the discourse/answer.
 */
export function findRelevantScripturePassages(
  userQuery: string,
  responseText?: string,
  focusArea?: string
): MatchedScriptureSection[] {
  const query = (userQuery || '').toLowerCase();
  const resp = (responseText || '').toLowerCase();
  const combinedText = `${query} ${resp}`;

  const allSections: MatchedScriptureSection[] = [];

  for (const chapter of SCRIPTURES_DATA) {
    for (const section of chapter.sections) {
      allSections.push({
        bookId: chapter.bookId,
        bookTitle: BOOK_TITLES[chapter.bookId] || chapter.bookId,
        chapterId: chapter.id,
        chapterTitle: chapter.title,
        sectionHeading: section.heading,
        originalStory: section.originalStory,
        content: section.content,
        quote: section.quote,
        practicalLesson: section.practicalLesson,
      });
    }
  }

  // Scoring function based on keyword relevance
  const scoredSections = allSections.map((sec) => {
    let score = 0;

    // Bonus if matches active focusArea
    if (focusArea && focusArea !== 'all' && sec.bookId === focusArea) {
      score += 4;
    }

    // Match keywords in heading, quote, content, and originalStory
    const secHeading = sec.sectionHeading.toLowerCase();
    const secQuote = (sec.quote || '').toLowerCase();
    const secContent = sec.content.toLowerCase();
    const secStory = (sec.originalStory || '').toLowerCase();

    // Check specific thematic topics:
    // 1. Số mệnh / Cải mệnh / Khổng tiên sinh / Vân Cốc
    if (combinedText.includes('số mệnh') || combinedText.includes('vận mệnh') || combinedText.includes('khổng tiên sinh') || combinedText.includes('vân cốc') || combinedText.includes('lập mệnh')) {
      if (secHeading.includes('vân cốc') || secHeading.includes('khổng tiên sinh') || secHeading.includes('lập mệnh')) score += 10;
    }

    // 2. Sửa lỗi / Cải quá / Ba tâm / Ba bậc / Hổ thẹn
    if (combinedText.includes('sửa lỗi') || combinedText.includes('cải quá') || combinedText.includes('sỉ tâm') || combinedText.includes('hổ thẹn') || combinedText.includes('tùy tâm')) {
      if (secHeading.includes('ba loại tâm') || secHeading.includes('ba tầng bậc')) score += 10;
    }

    // 3. Thiện ác / Chân giả / Âm đức / Bố thí / Mãn bán thiện
    if (combinedText.includes('chân thiện') || combinedText.includes('giả thiện') || combinedText.includes('âm đức') || combinedText.includes('dương thiện') || combinedText.includes('bố thí') || combinedText.includes('làm việc thiện')) {
      if (secHeading.includes('phân biệt các loại thiện') || secHeading.includes('mười phương pháp')) score += 10;
    }

    // 4. Khiêm tốn / Khiêm nhường / Tự mãn / Quẻ Khiêm
    if (combinedText.includes('khiêm') || combinedText.includes('tự mãn') || combinedText.includes('kiêu ngạo') || combinedText.includes('kinh dịch')) {
      if (secHeading.includes('khiêm')) score += 10;
    }

    // 5. Du Tịnh Ý / Táo Thần / Khẩu nghiệp / Ý ác / A Côi / Mắt mù
    if (combinedText.includes('du tịnh ý') || combinedText.includes('du đô') || combinedText.includes('táo thần') || combinedText.includes('ý ác') || combinedText.includes('khẩu nghiệp') || combinedText.includes('a côi')) {
      if (sec.bookId === 'du_tinh_y') score += 8;
      if (secHeading.includes('táo thần') || secHeading.includes('sám hối')) score += 6;
    }

    // 6. Niệm Phật / A Di Đà / Vãng sinh / Tịnh Độ / Ấn Quang / Thập Niệm
    if (combinedText.includes('a di đà') || combinedText.includes('niệm phật') || combinedText.includes('vãng sinh') || combinedText.includes('cực lạc') || combinedText.includes('ấn quang')) {
      if (sec.bookId === 'a_di_da') score += 8;
      if (secHeading.includes('bổn nguyện') || secHeading.includes('ấn quang')) score += 6;
    }

    // 7. Kinh Pháp Cú / Ý dẫn đầu / Thập Thiện / Thân Khẩu Ý
    if (combinedText.includes('pháp cú') || combinedText.includes('ý dẫn đầu') || combinedText.includes('thập thiện') || combinedText.includes('nghiệp lành')) {
      if (sec.bookId === 'kinh_dien') score += 8;
      if (secHeading.includes('song yếu') || secHeading.includes('thập thiện nghiệp')) score += 6;
    }

    // 8. Cơn giận / Sân hận / Nóng nảy
    if (combinedText.includes('giận') || combinedText.includes('sân') || combinedText.includes('bực')) {
      if (secHeading.includes('song yếu') || secHeading.includes('ba tầng bậc') || secStory.includes('táo thần')) score += 6;
    }

    // 9. Thiền định / Hơi thở / Tê chân / Buồn ngủ
    if (combinedText.includes('thiền') || combinedText.includes('hơi thở') || combinedText.includes('tê chân')) {
      if (secHeading.includes('ba tầng bậc') || secHeading.includes('song yếu') || secHeading.includes('vân cốc')) score += 5;
    }

    // Direct word overlap with heading and quote
    const words = query.split(/\s+/).filter((w) => w.length > 2);
    for (const w of words) {
      if (secHeading.includes(w)) score += 3;
      if (secQuote.includes(w)) score += 2;
      if (secStory.includes(w)) score += 1;
    }

    return { section: sec, score };
  });

  // Sort descending by score
  scoredSections.sort((a, b) => b.score - a.score);

  // Return top 1 or 2 distinct sections
  const topMatches = scoredSections.filter((item) => item.score > 2).slice(0, 2);

  // Fallback if no specific keyword matched strongly: return 1 section from Liễu Phàm or Pháp Cú
  if (topMatches.length === 0) {
    return [allSections[0], allSections[3]]; // Lập Mệnh & Cải Quá
  }

  return topMatches.map((m) => m.section);
}
