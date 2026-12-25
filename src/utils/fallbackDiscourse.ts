// =========================================================================
// Khai Tâm AI - Thư Viện Luận Giải & Đại Tạng Kinh Sách Sâu Sắc
// Trực tiếp dẫn ý & trích dẫn nguyên văn từ 7 tủ sách kinh điển (33 chương) có sẵn trong app:
// 1. Liễu Phàm Tứ Huấn · 2. Du Tịnh Ý Công · 3. Tịnh Độ A Di Đà
// 4. Kinh Điển Phật Pháp · 5. Kinh Tụng Hằng Ngày (đọc nghe)
// 6. Lão Tử & Đạo Học (Đạo Đức Kinh, Trang Tử, Liệt Tử, Thanh Tịnh, Cảm Ứng, Đệ Tử Quy)
// 7. Khổng Tử & Nho Học (Luận Ngữ, Đại Học, Trung Dung, Mạnh Tử, Kinh Dịch, Hiếu Kinh)
// =========================================================================

import { SCRIPTURES_DATA } from '../data/scriptures';
import {
  findBestSuggestedQuestion,
  findRelatedQuestions,
  findRelevantScripturePassages,
  normalizeVietnamese,
} from './scriptureMatcher';

export interface DiscourseHistoryMessage {
  id?: string;
  role: string;
  content: string;
}

const FOLLOW_UP_PATTERNS = [
  'nói rõ hơn',
  'giải thích rõ hơn',
  'giảng sâu hơn',
  'sâu hơn nữa',
  'chi tiết hơn',
  'cụ thể hơn',
  'cho ví dụ',
  'ví dụ thực tế',
  'tóm tắt lại',
  'tóm lại',
  'ý nghĩa là gì',
  'ý đó là sao',
  'phần trên',
  'điều vừa nói',
  'làm sao thực hành',
  'áp dụng thế nào',
  'kể tiếp',
  'nói thêm',
  'tiếp tục',
];

function isFollowUpQuestion(raw: string): boolean {
  const norm = normalizeVietnamese(raw);
  if (norm.length > 90) return false;
  return (
    FOLLOW_UP_PATTERNS.some((p) => norm.includes(normalizeVietnamese(p))) ||
    (norm.split(' ').length <= 5 && ['ro hon', 'them di', 'vi du', 'cu the', 'sau hon', 'tai sao vay', 'vay sao'].some((p) => norm.includes(p)))
  );
}

function findPreviousTopicQuery(history?: DiscourseHistoryMessage[]): string {
  if (!Array.isArray(history) || history.length === 0) return '';
  const userMessages = history.filter(
    (m) => m && m.role === 'user' && typeof m.content === 'string' && m.content.trim().length > 0
  );
  // Skip the current trailing message if it matches the follow-up itself
  for (let i = userMessages.length - 1; i >= 0; i--) {
    const candidate = userMessages[i].content.trim();
    if (!isFollowUpQuestion(candidate)) {
      return candidate;
    }
  }
  return '';
}

function buildGroundedFollowUp(
  raw: string,
  previousQuery: string,
  focusArea?: string
): string {
  const passages = findRelevantScripturePassages(previousQuery, undefined, focusArea);
  const primary = passages[0];
  const secondary = passages[1];
  const related = findRelatedQuestions(previousQuery, focusArea, 3);

  const quotesBlock = passages
    .map((p) => {
      const q = p.quote || p.practicalLesson;
      return `> *"${q}"*\n*(Trích: ${p.bookTitle} - ${p.chapterTitle})*`;
    })
    .join('\n\n');

  const storyBlock = primary?.originalStory
    ? `\n2. **Điển Tích Nguyên Bản Trong Kinh Sách (${primary.sectionHeading}):**\n   - ${primary.originalStory}\n`
    : '';

  const secondBlock = secondary
    ? `\n3. **Góc Nhìn Liên Thông Từ "${secondary.sectionHeading}" (${secondary.bookTitle}):**\n   - ${secondary.content.split('\n').filter(Boolean)[0]}\n   - *Bài học ứng dụng:* ${secondary.practicalLesson}\n`
    : '';

  const relatedBlock =
    related.length > 0
      ? `\n**Câu Hỏi Liên Quan Để Đạo Hữu Đàm Đạo Thêm:**\n${related.map((r) => `- ${r.question}`).join('\n')}`
      : '';

  return `**Nam Mô A Di Đà Phật.**

Để giải thích sâu và cụ thể hơn về vấn đề đạo hữu vừa hỏi (*"${previousQuery}"*), bần đạo xin mở trực tiếp phần kinh văn trong ứng dụng để soi chiếu thêm:

**Trích Đoạn Kinh Điển Soi Chiếu:**
${quotesBlock}

**Luận Giải & Ví Dụ Cụ Thể Từ Kinh Sách Trong App:**
1. **Nội Dung Trọng Tâm — ${primary.sectionHeading} (${primary.chapterTitle}):**
   - ${primary.content.replace(/\n+/g, '\n   - ')}${storyBlock}${secondBlock}

**Lộ Trình Hành Trì Áp Dụng Ngay:**
- **Cốt lõi thực hành:** ${primary.practicalLesson}
- **Bước 1 (Nhận diện):** Ghi nhớ câu nói cốt tủy trên mỗi khi đối diện hoàn cảnh tương tự trong gia đình hoặc công việc.
- **Bước 2 (Chuyển niệm):** Nếu ý niệm cũ trỗi dậy, dừng lại 3 giây, hít thở sâu và niệm thầm *Nam Mô A Di Đà Phật* để thay thế bằng chánh niệm.
- **Bước 3 (Phản tỉnh mỗi tối):** Mở mục **Công Quá Cách** trong app để tự chấm điểm công/quá và theo dõi sự chuyển biến của tâm mình.${relatedBlock}`;
}

export function getTailoredDiscourse(
  userQuery: string,
  focusArea?: string,
  conversationHistory?: DiscourseHistoryMessage[],
  _internalRetry = false
): string {
  const raw = (userQuery || '').trim();
  const query = raw.toLowerCase();
  const normQuery = normalizeVietnamese(raw);
  const rawAlpha = raw.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
  const isUnaccentedInput = normQuery.length > 0 && rawAlpha === normQuery;

  // Check accent-sensitive match first; fall back to accent-folded match for unaccented input or multi-word phrases
  const has = (...keywords: string[]) =>
    keywords.some((k) => {
      const kl = k.toLowerCase();
      if (query.includes(kl)) return true;
      if (isUnaccentedInput) {
        const kn = normalizeVietnamese(k);
        if (kn.length < 4) return false;
        const escaped = kn.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        return new RegExp(`(?:^|\\s)${escaped}(?:$|\\s)`).test(normQuery);
      }
      return false;
    });
  const hasAll = (...keywords: string[]) => keywords.every((k) => has(k));

  // Follow-up question handling grounded in prior conversation + SCRIPTURES_DATA
  if (!_internalRetry && isFollowUpQuestion(raw) && conversationHistory && conversationHistory.length > 0) {
    const previousQuery = findPreviousTopicQuery(conversationHistory);
    if (previousQuery) {
      return buildGroundedFollowUp(raw, previousQuery, focusArea);
    }
  }

  // Empty query safety
  if (!raw) {
    return `**Nam Mô A Di Đà Phật.**

Xin mời đạo hữu gõ câu hỏi hoặc chọn một chuyên đề gợi ý (*Liễu Phàm Tứ Huấn*, *Du Tịnh Ý Công*, *Tịnh Độ A Di Đà*, *Kinh Điển Phật Pháp*, *Kinh Tụng Hằng Ngày*, *Lão Tử & Đạo Học*, *Khổng Tử & Nho Học*). Bần đạo luôn sẵn sàng dựa trên kinh sách trong ứng dụng để giải đáp trọn vẹn cho đạo hữu.`;
  }

  // =========================================================================
  // 0. CHÀO HỎI / GIỚI THIỆU THẦY KHAI TÂM & TỦ KINH SÁCH
  // =========================================================================
  if (
    has('chào', 'hello', 'hi thầy', 'kính chào', 'bạch thầy', 'thầy ơi', 'nam mô') &&
    query.length < 35
  ) {
    return `**Nam Mô A Di Đà Phật.**

Kính chào thiện tri thức. Bần đạo là **Thầy Khai Tâm** – người bạn đồng hành cùng đạo hữu trên bước đường học Phật, phản tỉnh tâm niệm và chuyển hóa vận mệnh.

**Trích Đoạn Kinh Điển Soi Chiếu:**
> *"Ý dẫn đầu các pháp, Ý làm chủ, ý tạo. Nếu với ý thanh tịnh, nói năng hay hành động, an lạc bước theo sau, như bóng không rời hình."*
*(Trích: Kinh Pháp Cú - Kệ số 2, Phẩm Song Yếu)*

> *"Mệnh do ngã tác, phúc tự kỷ cầu. Lời thánh hiền dạy không chút dối trá."*
*(Trích: Liễu Phàm Tứ Huấn - Thiên 1: Lập Mệnh Chi Học)*

**Khai Thị Từ Bần Đạo:**
Cửa thiền luôn rộng mở đón người hữu duyên. Ứng dụng này đã được tích hợp đầy đủ tinh hoa của **7 tủ sách kinh điển (33 chương)**: *Liễu Phàm Tứ Huấn*, *Du Tịnh Ý Công Ngộ Táo Thần Ký*, *Tịnh Độ Tông & Phật A Di Đà*, *Kinh Điển Phật Pháp* (Pháp Cú, Thập Thiện, Tứ Diệu Đế, Tâm Kinh, Kim Cang, Lăng Nghiêm, Địa Tạng, Báo Ân Cha Mẹ), *Kinh Tụng Hằng Ngày* (Địa Tạng, Bát Nhã Tâm Kinh, Phổ Môn, Dược Sư, Vu Lan, Sám Hối, Tam Quy, Ngũ Giới), *Lão Tử & Đạo Học* (Đạo Đức Kinh, Trang Tử, Liệt Tử, Thanh Tịnh Kinh, Cảm Ứng Thiên, Đệ Tử Quy), và *Khổng Tử & Nho Học* (Luận Ngữ, Đại Học, Trung Dung, Mạnh Tử, Kinh Dịch, Hiếu Kinh).

Hôm nay trong lòng đạo hữu đang có trăn trở, ưu tư hay muốn Thầy đọc bài kinh nào, xin cứ tự nhiên giãi bày để Thầy trò ta cùng đàm đạo.`;
  }

  if (has('thầy là ai', 'bạn là ai', 'ứng dụng này', 'khai tâm là gì', 'mục đích của app')) {
    return `**Nam Mô A Di Đà Phật.**

Bần đạo là **Thầy Khai Tâm** – vị giảng sư Phật giáo ảo được xây dựng với tâm nguyện trợ duyên cho quý đạo hữu trên bước đường phản tỉnh nội tâm và xoay chuyển số mệnh.

**Trích Đoạn Kinh Điển Soi Chiếu:**
> *"Tịnh hóa ý niệm chính là gốc rễ của mọi sự tu trì. Tâm thanh tịnh thì vạn nghiệp tự chuyển."*
*(Trích: Du Tịnh Ý Công Ngộ Táo Thần Ký)*

> *"Thập thiện nghiệp là cội rễ của an lạc thế gian và giải thoát xuất thế gian."*
*(Trích: Kinh Thập Thiện Nghiệp Đạo)*

**Bốn Trụ Cột Tâm Linh Của Khai Tâm:**
1. **Vấn Đạo (Hỏi đáp trực tiếp):** Giải tỏa mọi khúc mắc về giáo lý cải mệnh, thiền định, niệm Phật, đạo đức ứng xử, hóa giải oán hận, áp lực cơm áo gạo tiền, và đọc kinh theo yêu cầu.
2. **Kinh Điển (Tủ sách giác ngộ):** Đọc và nghe **7 tủ sách lớn (33 chương)**: *Liễu Phàm Tứ Huấn*, *Du Tịnh Ý Công*, *Tịnh Độ Tông*, *Kinh Điển Phật Pháp*, *Kinh Tụng Hằng Ngày*, *Lão Tử & Đạo Học*, và *Khổng Tử & Nho Học*.
3. **Công Quá Cách (Sổ kiểm điểm ý niệm):** Soi chiếu từng khởi tâm động niệm lành - dữ mỗi ngày theo phương pháp của Viên Liễu Phàm và Du Tịnh Ý.
4. **Thiền Định & Chánh Niệm:** Điều hòa hơi thở an tịnh và lắng lòng chiêm nghiệm.

Nguyện chúc đạo hữu luôn thân an tâm lạc, trí huệ sáng soi!`;
  }

  // 0.15. ĐỌC KINH TRỰC TIẾP KHI NGƯỜI DÙNG NHỜ ĐỌC KINH (Địa Tạng, Tâm Kinh, Phổ Môn, Dược Sư, Vu Lan, Sám Hối...)
  if (
    has('đọc cho con nghe', 'đọc kinh', 'tụng kinh', 'đọc bài kinh', 'đọc giúp con', 'đọc tâm kinh', 'đọc phổ môn', 'đọc địa tạng', 'đọc dược sư', 'đọc vu lan', 'đọc sám hối', 'đọc hồi hướng')
  ) {
    const matched = findRelevantScripturePassages(raw, undefined, 'kinh_tung')[0]
      || findRelevantScripturePassages(raw, undefined, 'all')[0];
    if (matched) {
      const chapter = SCRIPTURES_DATA.find((c) => c.title === matched.chapterTitle);
      const bodyBlock = chapter
        ? chapter.sections
            .map((s) => `**${s.heading}**\n${s.content}`)
            .join('\n\n')
        : matched.content;
      const highlightQuote = chapter?.sections[0]?.quote || matched.quote || matched.practicalLesson;
      const closingLesson = chapter?.sections[chapter.sections.length - 1]?.practicalLesson || matched.practicalLesson;
      return `**Nam Mô A Di Đà Phật.**

Con hãy thả lỏng vai, hít thở thật êm và lắng nghe Thầy đọc trọn bài **${matched.chapterTitle}**:

${bodyBlock}

> *"${highlightQuote}"*
*(Trích: ${matched.bookTitle} - ${matched.chapterTitle})*

**Lời Nhắn Nhủ Sau Khi Nghe Kinh:**
${closingLesson} Con có thể bấm nút **loa** ở góc trên bên phải tin nhắn này để nghe Thầy đọc, hoặc mở **Nói chuyện với Thầy** để nghe đọc trực tiếp bằng giọng nam **Charon**.`;
    }
  }

  // 0.2. HỎI VỀ DANH SÁCH CÁC CUỐN SÁCH VỀ ĐẠO / KHỔNG TỬ / LÃO TỬ / KINH TỤNG / TỦ SÁCH TRONG APP
  const isAskingBookCatalog =
    (has('sách', 'cuốn sách', 'quyển sách', 'bộ sách', 'kinh sách', 'tủ sách', 'kể tên', 'bài kinh', 'có kinh', 'kinh địa tạng', 'kinh phổ môn', 'kinh dược sư', 'kinh vu lan', 'tâm kinh') &&
      has('có biết', 'biết các', 'biết những', 'những cuốn', 'các cuốn', 'những bài', 'các bài', 'có những', 'trong app', 'ứng dụng', 'về đạo', 'đạo học', 'khổng tử', 'lão tử', 'nho học', 'kinh tụng', 'tủ sách', 'có kinh', 'không')) &&
    !has('nghĩa là gì', 'dạy gì', 'giải thích', 'ví dụ', 'áp dụng');

  if (isAskingBookCatalog) {
    if (has('bài kinh', 'kinh tụng', 'có kinh', 'địa tạng', 'phổ môn', 'dược sư', 'vu lan', 'sám hối', 'tâm kinh') && !has('khổng tử', 'lão tử', 'về đạo')) {
      return `**Nam Mô A Di Đà Phật.**

**Có, thưa con.** Tủ **Kinh Tụng Hằng Ngày** (6 bài kinh & nghi thức đọc nghe) hiện đã có trọn trong ứng dụng:

1. **Kinh Địa Tạng Bổn Nguyện:** Tán thán đại hiếu & đại nguyện cứu độ chúng sanh của Đức Địa Tạng Bồ Tát (*"Địa ngục vị không, thệ bất thành Phật"*).
2. **Bát Nhã Ba La Mật Đa Tâm Kinh (trọn bản Việt):** Đọc chậm rãi giúp lắng sạch lo âu, soi tỏ tự tánh không tịch.
3. **Kinh Phổ Môn (Quán Thế Âm Bồ Tát):** Nương hạnh từ bi lắng nghe và ứng cứu giữa mọi nghịch cảnh.
4. **Kinh Dược Sư & Kinh Vu Lan Báo Hiếu:** Cầu an thân tâm tiêu trừ bệnh khổ và tưởng nhớ công ơn sinh thành.
5. **Mười Tâm Đại Bi & Kệ Tán Phật A Di Đà:** Nuôi dưỡng tâm từ rộng lớn và chánh niệm thanh tịnh.
6. **Văn Sám Hối, Tam Quy Y, Ngũ Giới & Kệ Hồi Hướng:** Lắng lòng buông lỗi cũ, hồi hướng công đức bình an cho gia đình và muôn loài.

Con cứ nói **"Thầy đọc cho con nghe Kinh Địa Tạng"** (hoặc bất kỳ bài kinh nào ở trên) là Thầy đọc trọn cho con nghe nhé.`;
    }

    if (has('khổng tử', 'nho học', 'nho giáo', 'luận ngữ', 'mạnh tử')) {
      return `**Nam Mô A Di Đà Phật.**

**Có, thưa con.** Tủ sách **Khổng Tử & Nho Học** (6 chương kinh điển) hiện đã có trọn trong ứng dụng:

1. **Luận Ngữ (Phần 1):** Học nhi thời tập chi, Tam tỉnh ngô thân & Đạo Nhân Thứ.
> *"Kỷ sở bất dục, vật thi ư nhân — điều gì mình không muốn thì đừng đem làm cho người khác."*
*(Trích: Luận Ngữ - Phần 1)*

2. **Luận Ngữ (Phần 2):** Quân tử dụ ư nghĩa, Tam nhân hành tất hữu ngã sư, Đạo hiếu Sắc nan & Hòa vi quý.
> *"Tam nhân hành tất hữu ngã sư yên; trạch kỳ thiện giả nhi tòng chi, kỳ bất thiện giả nhi cải chi."*
*(Trích: Luận Ngữ - Phần 2)*

3. **Đại Học:** Minh minh đức, Tân dân & Tu thân làm gốc.
> *"Tự thiên tử chí ư thứ nhân, nhất thị giai dĩ tu thân vi bản."*
*(Trích: Sách Đại Học)*

4. **Trung Dung:** Trung hòa & Thận độc.
> *"Mạc kiến hồ ẩn, mạc hiển hồ vi; cố quân tử thận kỳ độc dã."*
*(Trích: Sách Trung Dung)*

5. **Mạnh Tử:** Tứ đoan, tính thiện & nghịch cảnh rèn chí.
> *"Thiên tướng giáng đại nhậm ư tư nhân dã, tất tiên khổ kỳ tâm chí, lao kỳ cân cốt."*
*(Trích: Sách Mạnh Tử)*

6. **Kinh Dịch & Hiếu Kinh:** Tự cường bất tức, Hậu đức tải vật & Đại hiếu.
> *"Thân thể da tóc nhận nơi cha mẹ, chẳng dám tổn hại là khởi đầu của chữ Hiếu."*
*(Trích: Kinh Dịch & Hiếu Kinh)*`;
    }

    if (has('về đạo', 'đạo học', 'lão tử', 'trang tử', 'liệt tử', 'đạo đức', 'cảm ứng', 'đệ tử quy')) {
      return `**Nam Mô A Di Đà Phật.**

**Có, thưa con.** Tủ sách **Lão Tử & Đạo Học** hiện đã có **7 chương kinh điển**:

1. **Đạo Đức Kinh (Lão Tử — Phần 1):** Đạo Thường & Thượng Thiện Nhược Thủy.
> *"Đức thiện cao nhất giống như nước: lợi cho muôn loài mà chẳng tranh, ở chỗ thấp nên gần với Đạo."*
*(Trích: Đạo Đức Kinh - Chương 8)*

2. **Đạo Đức Kinh (Phần 2):** Tri Túc, Nhu Nhược & Tự Thắng.
> *"Biết người là trí, biết mình là sáng; thắng người là có sức, tự thắng mình mới thật là mạnh."*
*(Trích: Đạo Đức Kinh - Chương 33)*

3. **Đạo Đức Kinh (Phần 3):** Đạo Pháp Tự Nhiên & Tam Bảo (Từ, Kiệm, Bất Tranh).
> *"Ngã hữu tam bảo, trì nhi bảo chi: nhất viết từ, nhị viết kiệm, tam viết bất cảm vi thiên hạ tiên."*
*(Trích: Đạo Đức Kinh - Chương 67)*

4. **Đạo Đức Kinh (Phần 4):** Việc Lớn Từ Việc Nhỏ & Chân Thật.
> *"Hợp bão chi mộc sinh ư hào mạt; thiên lý chi hành thủy ư túc hạ."*
*(Trích: Đạo Đức Kinh - Chương 64)*

5. **Nam Hoa Kinh (Trang Tử):** Tiêu Dao Du & Tâm Như Gương Sáng.
> *"Bậc trí giữ tâm như mặt gương: việc đến thì soi, việc đi chẳng giữ, ứng xử tự nhiên không vướng bận."*
*(Trích: Trang Tử - Nam Hoa Kinh)*

6. **Liệt Tử & Thái Thượng Thanh Tịnh Kinh:** Ngu Công dời núi, Tái ông thất mã & Tâm thanh tịnh.
> *"Nhân năng thường thanh tịnh, thiên địa tất giai quy."*
*(Trích: Liệt Tử & Thanh Tịnh Kinh)*

7. **Thái Thượng Cảm Ứng Thiên & Đệ Tử Quy:** Nhân quả thiện ác và đạo hiếu lễ đời thường.
> *"Họa phúc không cửa, do người tự mời; báo ứng thiện ác, như bóng theo hình."*
*(Trích: Thái Thượng Cảm Ứng Thiên)*`;
    }

    return `**Nam Mô A Di Đà Phật.**

**Có, thưa con.** Tủ sách trong ứng dụng hiện gồm **7 tủ sách lớn (33 chương)** kết hợp Phật – Đạo – Nho và kinh tụng đọc nghe:

1. **Liễu Phàm Tứ Huấn (4 chương):** Lập Mệnh, Cải Quá, Tích Thiện, Khiêm Đức.
2. **Du Tịnh Ý Công Ngộ Táo Thần Ký (1 chương).**
3. **A Di Đà & Tịnh Độ (3 chương):** 48 Đại Nguyện, *Kinh A Di Đà & Thập Niệm Ký Số*, *Kinh Vô Lượng Thọ & Tam Phước*.
4. **Kinh Điển Phật Pháp (6 chương):** Pháp Cú, Thập Thiện, Tứ Diệu Đế & Bát Chánh Đạo, Tâm Kinh & Kim Cang, Lăng Nghiêm & Địa Tạng, Báo Ân Cha Mẹ & Từ Bi.
5. **Kinh Tụng Hằng Ngày (6 chương — để nghe đọc):** *Kinh Địa Tạng Bổn Nguyện*, *Bát Nhã Tâm Kinh*, *Kinh Phổ Môn*, *Kinh Dược Sư & Vu Lan*, *Mười Tâm Đại Bi & Tán Phật A Di Đà*, *Sám Hối, Tam Quy, Ngũ Giới & Hồi Hướng*.
6. **Lão Tử & Đạo Học (7 chương):** *Đạo Đức Kinh* (4 phần), *Trang Tử*, *Liệt Tử & Thanh Tịnh Kinh*, *Cảm Ứng Thiên & Đệ Tử Quy*.
7. **Khổng Tử & Nho Học (6 chương):** *Luận Ngữ* (2 phần), *Đại Học*, *Trung Dung*, *Mạnh Tử*, *Kinh Dịch & Hiếu Kinh*.

Con muốn Thầy đọc bài kinh nào hay đàm đạo về bộ sách nào trước?`;
  }

  // =========================================================================
  // 0.5. GIẢNG GIẢI TRỰC TIẾP ĐOẠN KINH VĂN ("HỎI THẦY ĐOẠN NÀY" TỪ TỦ SÁCH)
  // =========================================================================
  if (raw.includes('con vừa đọc đoạn') && raw.includes('trong kinh')) {
    const headingMatch = raw.match(/con vừa đọc đoạn "([^"]+)"/);
    const bookMatch = raw.match(/trong kinh ([^(]+)\(([^)]+)\)/);
    const contentMatch = raw.match(/Kinh văn chép: "([^"]+)"/);
    const quoteMatch = raw.match(/Lời vàng kinh sách: "([^"]+)"/);

    const heading = headingMatch ? headingMatch[1].trim() : 'Đoạn kinh văn trọng tâm';
    const bookTitle = bookMatch ? bookMatch[1].trim() : 'Kinh điển Phật giáo';
    const subTitle = bookMatch ? bookMatch[2].trim() : 'Yếu chỉ tu tâm';
    const excerpt = contentMatch ? contentMatch[1].replace(/\.\.\.$/, '').trim() : '';
    const goldenQuote = quoteMatch ? quoteMatch[1].trim() : 'Ý dẫn đầu các pháp, Ý làm chủ, ý tạo. Nếu với ý thanh tịnh, nói năng hay hành động, an lạc bước theo sau, như bóng không rời hình.';

    return `**Nam Mô A Di Đà Phật.**

Lành thay thiện tri thức! Đạo hữu vừa khởi tâm tìm cầu chánh pháp qua mục **"${heading}"** thuộc bộ **${bookTitle}** (*${subTitle}*). Bần đạo xin trích dẫn lại lời vàng kinh điển và dẫn giải thật sâu sắc để đạo hữu thấu suốt cội nguồn:

**Trích Đoạn Kinh Điển Soi Chiếu:**
> *"${goldenQuote}"*
*(Trích: ${bookTitle} - ${subTitle})*

> *"Ý dẫn đầu các pháp, Ý làm chủ, ý tạo. Nếu với ý thanh tịnh, nói năng hay hành động, an lạc bước theo sau, như bóng không rời hình."*
*(Trích: Kinh Pháp Cú - Kệ số 2, Phẩm Song Yếu)*

> *"Mệnh do ngã tác, phúc tự kỷ cầu. Lời thánh hiền dạy không chút dối trá."*
*(Trích: Liễu Phàm Tứ Huấn - Thiên 1: Lập Mệnh Chi Học)*

**Luận Giải & Dẫn Ý Sâu Sắc:**
1. **Cốt Tủy Của Đoạn Kinh Văn "${heading}":**
   - Nguyên văn kinh sách chỉ rõ: *"${excerpt}..."*. Đây không chỉ là một câu chuyện hay lời khuyên đạo đức bề ngoài, mà là **định luật vận hành vi tế của tâm thức và nghiệp quả**.
   - Trong đạo Phật, mọi cảnh giới khổ đau hay an lạc bên ngoài (y báo) đều do nhân tâm bên trong (chánh báo) chiêu cảm mà thành. Khi một niệm lành chân thật phát khởi từ đáy lòng, nó lập tức gieo chủng tử kim cương vào tạng thức A-lại-da, chuyển hóa dòng nghiệp lực tiền kiếp.

2. **Sự Giao Thoa Giữa 4 Bộ Kinh Báu Trong Ứng Dụng:**
   - Đối chiếu với **Liễu Phàm Tứ Huấn**: Thiền sư Vân Cốc dạy rằng số mệnh chỉ trói buộc được người buông xuôi theo tập khí cũ; người biết phát khởi *Sỉ tâm, Úy tâm, Dũng tâm* và âm thầm tích lũy âm đức thì hoàn toàn tự làm chủ vận mệnh.
   - Đối chiếu với **Du Tịnh Ý Công Ngộ Táo Thần Ký**: Táo Thần Trương Nhất cảnh tỉnh chúng ta không được dừng lại ở việc thiện hình thức cầu danh (*"ý ác thâm căn, hư danh lộng lẫy"*), mà phải như Tịnh Ý Đạo Nhân: gột rửa tận gốc từng tia tham lam, đố kỵ, sân hận nơi phòng kín.
   - Đối chiếu với **Tịnh Độ Tông & Tổ Ấn Quang**: Lấy việc *"Đôn luân tận phận, nhàn tà tồn thành, chư ác mạc tác, chúng thiện phụng hành"* làm nền tảng, dùng câu hồng danh *Nam Mô A Di Đà Phật* để nhiếp phục vọng tâm mỗi giờ mỗi khắc.

**Lộ Trình Hành Trì Chuyển Hóa (3 Bước Ứng Dụng Ngay Hôm Nay):**
- **Bước 1 (Quán Chiếu Nội Tâm):** Đem lời dạy trong đoạn *"${heading}"* làm tấm gương soi lại chính mình trong công việc và gia đình hôm nay: tâm mình đã thật sự thuần thiện chưa, hay còn pha tạp tính toán vị kỷ?
- **Bước 2 (Thực Hành Tùy Tâm Nhi Cải):** Mỗi khi một ý niệm trái ngược với lời kinh vừa manh nha khởi lên, lập tức dừng lại 3 giây, hít thở sâu và niệm thầm *Nam Mô A Di Đà Phật* để chuyển hóa ngay từ trong trứng nước.
- **Bước 3 (Ghi Sổ Phản Tỉnh & Hồi Hướng):** Tối nay trước khi nghỉ ngơi, đạo hữu hãy ghi nhận bài học tâm đắc này vào mục **Công Quá Cách (Sổ Tâm)** và hồi hướng công đức lành cho gia quyến cùng muôn loài đồng an lạc.`;
  }

  // =========================================================================
  // 1. LIỄU PHÀM TỨ HUẤN (15 CÂU HỎI TRỌNG TÂM CÓ TRÍCH DẪN NGUYÊN VĂN)
  // =========================================================================

  // 1.1. lp-1: Vân Cốc bảo Liễu Phàm là phàm phu
  if (
    has('vân cốc', 'ngồi yên 3 ngày', 'ngồi 3 ngày', 'chỉ là một phàm phu', 'tưởng là hào kiệt') ||
    (has('liễu phàm') && has('ngồi', 'phàm phu'))
  ) {
    return `**Nam Mô A Di Đà Phật.**

Về nghi vấn vì sao Thiền sư Vân Cốc lại bảo Viên Liễu Phàm chỉ là một phàm phu khi thấy ông ngồi yên ba ngày đêm không khởi một niệm:

**Trích Đoạn Kinh Điển Soi Chiếu:**
> *"Kẻ phàm phu sở dĩ không thành thánh hiền là vì vọng niệm ràng buộc; nhưng người có đại thiện hay đại ác thì số mệnh không trói buộc được."*
*(Trích: Liễu Phàm Tứ Huấn - Thiên 1: Lập Mệnh Chi Học, Lời Thiền Sư Vân Cốc)*

> *"Ta ngỡ ông là bậc hào kiệt thoát tục, hóa ra ông chỉ là một kẻ phàm phu!"*
*(Trích: Liễu Phàm Tứ Huấn - Cuộc đàm đạo tại chùa Thê Hà)*

**Luận Giải & Dẫn Ý Sâu Sắc:**
1. **Phân Biệt Cảnh Giới "Vô Niệm":**
   - Khi Thiền sư Vân Cốc thấy Liễu Phàm ngồi yên 3 ngày đêm không nhúc nhích, thoạt tiên ngỡ ông đã đắc định Thiền tông, tâm thể rỗng rang tịch chiếu.
   - Nhưng khi hỏi ra, Liễu Phàm thú nhận: vì Khổng tiên sinh đã tính sẵn số mệnh đời ông từng bước đi thi, đỗ hạng mấy, làm quan mấy năm, năm 53 tuổi giờ Sửu ngày 14 tháng 8 mất, cả đời không con; trải qua hơn 20 năm mọi sự đều đúng y hệt nên ông thấy có suy nghĩ cũng bằng thừa, tâm trở nên tro nguội buông xuôi.
2. **Bản Chất Của Phàm Phu Dưới Mắt Thiền Sư:**
   - Cái "không khởi niệm" của Liễu Phàm là sự **bất lực, cam chịu và làm nô lệ cho nghiệp số cũ trói buộc**.
   - Thiền sư khai thị: Người phàm bình thường bị số mệnh trói vì họ để tâm vọng tưởng lôi kéo theo thói quen cũ. Nhưng người biết làm đại thiện thì hạt giống phước đức mới trổ sinh, phá vỡ số mệnh cũ; kẻ làm việc đại ác thì phước cũ tiêu tán, số mệnh tốt cũng tan vỡ. Cam chịu số phận chính là hạ sách của kẻ phàm phu.

**Lộ Trình Hành Trì Chuyển Hóa:**
- **Bước 1:** Bỏ ngay tâm lý cam chịu, đổ lỗi cho số mệnh, tướng số hay phong thủy.
- **Bước 2:** Nhận thức rõ ràng: Tương lai chưa hề được đóng đinh, mà đang được kiến tạo bởi chính tâm niệm và hành động của đạo hữu ngay trong giây phút hiện tại.
- **Bước 3:** Lập chí dũng mãnh, học theo Liễu Phàm phát nguyện tích thiện chuyển nghiệp.`;
  }

  // 1.2. lp-2: Khổng tiên sinh & Tại sao đại thiện/đại ác số mệnh không trói buộc được
  if (
    has('khổng tiên sinh', 'hoàng cực số') ||
    (has('đại thiện', 'đại ác') && has('số mệnh', 'trói buộc'))
  ) {
    return `**Nam Mô A Di Đà Phật.**

Về lý do Khổng tiên sinh đoán số chuẩn xác từng li từng tí, nhưng người có đại thiện hay đại ác thì số mệnh không trói buộc được:

**Trích Đoạn Kinh Điển Soi Chiếu:**
> *"Kinh Dịch nói: Họa phúc vô môn, duy nhân tự triệu. Kinh Phật dạy: Cầu phú quý được phú quý, cầu con cái được con cái, cầu trường thọ được trường thọ. Phật há lại nói dối ư?"*
*(Trích: Liễu Phàm Tứ Huấn - Thiên 1: Lập Mệnh Chi Học)*

> *"Mệnh do ngã tác, phúc tự kỷ cầu."*
*(Trích: Lời khai thị của Thiền sư Vân Cốc)*

**Luận Giải & Dẫn Ý Sâu Sắc:**
1. **Cơ Sở Đoán Số Của Khổng Tiên Sinh:**
   - Hoàng Cực Số tính toán dựa trên quy luật vận hành của tiền nghiệp. Người bình thường từ khi lọt lòng mẹ, tính khí lười biếng hay siêng năng, nóng nảy hay điềm đạm đều vận hành theo quán tính (tập khí) từ kiếp trước. Vì tâm không đổi nên vận trình cuộc đời khớp chuẩn xác từng chi tiết.
2. **Vì Sao Đại Thiện Phá Vỡ Quỹ Đạo?**
   - Giống như một chiếc thuyền đang trôi theo dòng nước về thác ghềnh, nếu người lái chèo phát đại nguyện làm nghìn việc thiện, mở rộng tâm lượng cứu người thì tạo nên một lực đẩy khổng lồ (tân huân thiện nghiệp) bẻ gãy dòng chảy cũ. Liễu Phàm vốn không con, thọ 53 tuổi, nhưng nhờ 3.000 việc thiện sinh con quý tử và thọ tới 74 tuổi.
3. **Vì Sao Đại Ác Phá Vỡ Quỹ Đạo?**
   - Kẻ vốn có số làm quan lớn nhưng vì lòng tham lam, tàn bạo, sát hại sinh linh thì kho tàng phước báo bị khấu trừ nhanh chóng, chết yểu hoặc tù ngục trước niên hạn.

**Lộ Trình Hành Trì Chuyển Hóa:**
- **Bước 1:** Đừng tốn tiền của đi xem bói toán để chuốc thêm lo sợ.
- **Bước 2:** Nhìn thẳng vào những khởi tâm động niệm hôm nay để biết trước tương lai của mình.
- **Bước 3:** Gieo nhân đại thiện: rộng lòng tha thứ, xả tài cứu giúp người cơ nhỡ.`;
  }

  // 1.3. lp-3: Lập nguyện 3000 việc thiện & Công Quá Cách
  if (
    has('3000 việc thiện', '3.000 việc thiện', 'lập nguyện 3000', 'viên thiên khải', 'cầu sinh con') ||
    (has('công quá cách') && has('3000', '3.000', 'cầu con', 'cử nhân') && !has('hiện đại', 'bận rộn', 'mỗi tối'))
  ) {
    return `**Nam Mô A Di Đà Phật.**

Về phương pháp lập nguyện 3.000 việc thiện của Viên Liễu Phàm để cầu đỗ Cử nhân và sinh con nối dõi:

**Trích Đoạn Kinh Điển Soi Chiếu:**
> *"Tấc lòng thành kính có thể thấu đến trời cao, đại thiện có thể xoay chuyển càn khôn số mệnh."*
*(Trích: Liễu Phàm Tứ Huấn - Thiên 1: Lập Mệnh Chi Học)*

> *"Mỗi ngày ông cùng phu nhân ghi chép vào Công Quá Cách. Trải qua hơn mười năm gian nan mới hoàn thành trọn vẹn 3.000 việc thiện."*
*(Trích: Tích truyện Viên Liễu Phàm)*

**Luận Giải & Dẫn Ý Sâu Sắc:**
1. **Lập Nguyện Lần Thứ Nhất (Cầu Cử Nhân):**
   - Liễu Phàm quỳ trước Phật đài phát nguyện làm 3.000 việc thiện. Ông dùng cuốn sổ chia làm 2 cột: **Công** (việc thiện) và **Quá** (lỗi lầm).
   - Khi mới làm, tập khí buông tuồng vẫn còn, có ngày ghi việc ác nhiều hơn việc thiện. Phải mất hơn 10 năm kiên trì bền bỉ ông mới gom đủ 3.000 việc thiện và thi đỗ Giải nguyên.
2. **Lập Nguyện Lần Thứ Hai (Cầu Sinh Con):**
   - Năm sau ông phát nguyện thêm 3.000 việc thiện cầu con trai. Phu nhân tuy không biết chữ nhưng mỗi lần làm được một việc lành (cho kẻ đói cơm, mua vật phóng sinh) liền lấy cán bút chấm một vòng tròn đỏ lên lịch. Chỉ vài năm sau đã hoàn tất và sinh được quý tử Viên Thiên Khải.

**Lộ Trình Hành Trì Chuyển Hóa Cho Đạo Hữu:**
- **Bước 1:** Chuẩn bị cuốn sổ tay nhỏ hoặc ứng dụng "Công Quá Cách" trong app này.
- **Bước 2:** Mỗi tối dành 5 phút thành thật kiểm điểm: Hôm nay nói lời ái ngữ được mấy lần? Có nổi giận, chê bai ai không?
- **Bước 3:** Lấy việc lành bù đắp lỗi lầm; kiên định không bỏ dở giữa chừng.`;
  }

  // 1.4. lp-4: Giảm thuế Bảo Đì = 10.000 việc thiện
  if (
    has('giảm thuế', 'tri huyện bảo đì', '10.000 việc thiện', '10000 việc thiện', 'vạn việc thiện') ||
    (has('1 việc') && has('vạn việc'))
  ) {
    return `**Nam Mô A Di Đà Phật.**

Về việc một quyết định giảm thuế của Liễu Phàm tại huyện Bảo Đì được thần nhân ấn chứng bằng 10.000 việc thiện:

**Trích Đoạn Kinh Điển Soi Chiếu:**
> *"Một tâm niệm chân thành vì vạn dân nghèo khổ, một việc thiện ấy đã đủ đền đáp trọn vẹn lời nguyện 10.000 điều lành!"*
*(Trích: Liễu Phàm Tứ Huấn - Giấc mộng thần nhân tại huyện Bảo Đì)*

> *"Lợi người là Chân, lợi mình là Giả. Tâm lượng rộng lớn bao nhiêu thì phước đức thù thắng bấy nhiêu."*
*(Trích: Liễu Phàm Tứ Huấn - Thiên 3: Tích Thiện Chi Phương)*

**Luận Giải & Dẫn Ý Sâu Sắc:**
1. **Trăn Trở Của Vị Tri Huyện:**
   - Khi làm Tri huyện Bảo Đì, Liễu Phàm phát nguyện làm 10.000 việc thiện. Nhưng ngày đêm bận rộn việc công đường, ông lo lắng không biết cả đời có làm đủ 1 vạn việc thiện hay không.
2. **Khai Thị Từ Giấc Mộng Thần Nhân:**
   - Liễu Phàm thấy đất đai Bảo Đì khô cằn nhưng thuế khóa lại thu quá nặng. Ông dũng cảm làm sớ tấu triều đình xin giảm thuế điền cho dân. Quyết định đó cứu sống hàng vạn hộ nông dân thoát khỏi cảnh bần cùng ly tán.
3. **Yếu Chỉ Về Tâm Lượng:**
   - Việc thiện lớn hay nhỏ **không đo bằng số lần đếm cơ học**, mà đo bằng **Độ Rộng Lớn Của Tâm Hồn**. Một chính sách nhân ái của người lãnh đạo giúp ích cho muôn người chính là đại thiện vô lượng.

**Lộ Trình Hành Trì Chuyển Hóa:**
- **Bước 1:** Bỏ thói quen tính toán ích kỷ hẹp hòi trong công việc.
- **Bước 2:** Ở vị trí quản lý, cha mẹ hay đồng nghiệp: luôn ban hành quyết định mang lại sự thuận tiện, nâng đỡ và sẻ chia cho người yếu thế.
- **Bước 3:** Làm việc với tâm lượng vị tha, coi hạnh phúc của người khác như của chính mình.`;
  }

  // 1.5. lp-5: Ba tâm sửa lỗi (Sỉ, Úy, Dũng)
  if (
    has('sỉ tâm', 'úy tâm', 'dũng tâm', '3 tâm sửa lỗi', 'ba tâm sửa lỗi', 'tâm hổ thẹn', 'tâm sợ hãi') ||
    (has('cải quá') && has('ba tâm'))
  ) {
    return `**Nam Mô A Di Đà Phật.**

Trong Thiên 2 *Cải Quá Chi Pháp*, Viên Liễu Phàm chỉ dạy muốn sửa lỗi trọn vẹn bắt buộc phải phát khởi đủ **Ba Loại Tâm**:

**Trích Đoạn Kinh Điển Soi Chiếu:**
> *"Biết hổ thẹn thì gần với lòng dũng cảm. Kính sợ trời đất quỷ thần thì tâm niệm tự nhiên được thanh tịnh."*
*(Trích: Liễu Phàm Tứ Huấn - Thiên 2: Cải Quá Chi Pháp)*

> *"Thứ nhất là Sỉ tâm (Hổ thẹn), thứ hai là Úy tâm (Kính sợ), thứ ba là Dũng tâm (Dũng mãnh). Thiếu một trong ba tâm ấy thì việc sửa lỗi chỉ là nói suông."*
*(Trích: Lời răn dạy của Tiên sinh Liễu Phàm)*

**Luận Giải & Dẫn Ý Sâu Sắc:**
1. **Sỉ Tâm (Tâm Hổ Thẹn):** Cùng mang thân người trong trời đất, thánh hiền lưu danh thiên cổ, còn ta vì sao đắm chìm trong tham sân ô trược? Hổ thẹn trước thánh hiền, trước cha mẹ và lương tâm là đầu mối của mọi đức hạnh.
2. **Úy Tâm (Tâm Kính Sợ):** Trời đất quỷ thần soi thấu như gương sáng. Dù ta phạm lỗi nơi phòng kín tối tăm, mắt thần như điện không sót mảy may. Sợ hãi nhân quả báo ứng thì không dám buông tuồng phóng túng.
3. **Dũng Tâm (Tâm Dũng Mãnh):** Sửa lỗi như tráng sĩ chặt tay bị rắn độc cắn, thấy lỗi là đoạn trừ ngay lập tức, không hẹn ngày mai.

**Lộ Trình Hành Trì Chuyển Hóa:**
- **Bước 1:** Viết 3 chữ "SỈ - ÚY - DŨNG" dán nơi bàn làm việc hoặc làm hình nền điện thoại.
- **Bước 2:** Khi sắp nói dối hoặc nổi giận, lập tức khởi tâm hổ thẹn và kính sợ nhân quả để dừng lại.
- **Bước 3:** Dũng mãnh nhận lỗi và xin lỗi người bị mình làm tổn thương.`;
  }

  // 1.6. lp-6: Ba tầng bậc sửa lỗi (Tùy sự, Tùy lý, Tùy tâm)
  if (
    has('tùy sự', 'tùy lý', 'tùy tâm', 'ba bậc sửa lỗi', '3 bậc sửa lỗi', 'sửa lỗi từ tâm niệm') ||
    (has('sửa lỗi') && has('bậc', 'tầng'))
  ) {
    return `**Nam Mô A Di Đà Phật.**

Viên Liễu Phàm chia phương pháp sửa lỗi thành **Ba Tầng Bậc** từ cạn đến sâu:

**Trích Đoạn Kinh Điển Soi Chiếu:**
> *"Người thượng trí sửa từ tâm niệm; người trung trí sửa theo lý lẽ; người hạ trí sửa nơi sự việc bên ngoài."*
*(Trích: Liễu Phàm Tứ Huấn - Thiên 2: Cải Quá Chi Pháp)*

> *"Tâm như gương sáng, bụi vừa bám liền lau sạch; niệm ác vừa khởi liền soi tỏ không cho tiếp nối."*
*(Trích: Yếu chỉ Cải Quá)*

**Luận Giải & Dẫn Ý Sâu Sắc:**
1. **Tầng 1: Tùy Sự Nhi Cải (Hạ Trí):** Cấm miệng không chửi bới, trói tay không đánh đập. Cách này vụng về như "lấy đá đè cỏ", gốc rễ tham sân chưa trừ, gặp hoàn cảnh bức bách sẽ bùng phát dữ dội hơn.
2. **Tầng 2: Tùy Lý Nhi Cải (Trung Trí):** Trước khi hành động, quán chiếu nhân quả. Ví như muốn nổi giận, tự nghĩ: người ta chửi ta là duyên rèn đức nhẫn, giận lại thì hại sức khỏe và đốt cháy rừng công đức. Thấu suốt lý lẽ thì tâm nguội bớt.
3. **Tầng 3: Tùy Tâm Nhi Cải (Thượng Trí):** Cội nguồn vạn tội từ một niệm trong tâm. Niệm tham, sân, đố kỵ vừa nhú mầm, lập tức giác chiếu, buông bỏ hoặc xưng niệm một câu Phật hiệu. Tâm thanh tịnh thì ngàn lỗi tự tiêu.

**Lộ Trình Hành Trì Chuyển Hóa:**
- **Bước 1:** Nhận biết khi cơn nóng giận bắt đầu nhen nhóm nơi lồng ngực.
- **Bước 2:** Không để niệm giận tiếp nối sang niệm thứ hai; thầm niệm: *Nam Mô A Di Đà Phật*.
- **Bước 3:** Trả tâm về trạng thái rỗng rang, trong sáng nguyên sơ.`;
  }

  // 1.7. lp-7: Điềm lành khi nghiệp chướng sắp tiêu trừ
  if (
    has('điềm lành', 'tội chướng sắp tiêu', 'nghiệp cũ tiêu trừ', 'mộng cảnh', 'dấu hiệu tiêu nghiệp') &&
    !has('88 tuổi', 'du tiên sinh', 'du tịnh ý')
  ) {
    return `**Nam Mô A Di Đà Phật.**

Về những điềm lành và chuyển biến thù thắng khi tội chướng nghiệp cũ sắp tiêu trừ theo Liễu Phàm Tứ Huấn:

**Trích Đoạn Kinh Điển Soi Chiếu:**
> *"Tâm trí tự nhiên mở mang thông suốt, làm việc gì cũng cảm thấy hoan hỷ nhẹ nhàng; gặp người oán ghét bỗng sinh lòng từ ái thương xót."*
*(Trích: Liễu Phàm Tứ Huấn - Thiên 2: Cải Quá Chi Pháp)*

> *"Mộng thấy nôn ọe ra vật dơ bẩn, mộng thấy bay lượn trên không hoặc đảnh lễ chư Phật Bồ-tát trang nghiêm."*
*(Trích: Dấu hiệu tiêu trừ nghiệp chướng)*

**Luận Giải & Dẫn Ý Sâu Sắc:**
1. **Chuyển Biến Nơi Thân Tâm Thường Nhật:**
   - Trí tuệ sáng suốt, đọc kinh sách trước đây không hiểu nay bỗng thông tỏ.
   - Thân thể nhẹ nhàng, khí sắc hồng hào, ánh mắt nhu hòa.
   - Khi bị người xúc phạm không còn nổi giận đùng đùng mà chỉ thấy thương họ.
2. **Chuyển Biến Trong Giấc Mộng:**
   - Mộng nôn ra đờm đen, sâu bọ, tắm rửa trong suối mát trong veo, hoặc thấy Phật quang chiếu sáng. Đó là biểu hiện của tạng thức tống xuất độc tố nghiệp chướng.
3. **Lời Cảnh Báo:**
   - Thấy điềm lành chỉ nên thầm tạ ơn Tam Bảo và càng khiêm tốn hơn nữa. Khoe khoang sẽ biến công đức thành hư danh và chuốc lấy ma chướng.

**Lộ Trình Hành Trì Chuyển Hóa:**
- **Bước 1:** Giữ tâm bình thản, không bám chấp hay mong cầu giấc mộng.
- **Bước 2:** Tiếp tục duy trì công phu sám hối và niệm Phật đều đặn mỗi ngày.`;
  }

  // 1.8. lp-8: Phân biệt Chân - Giả thiện, Đoan - Khúc
  if (
    has('chân thiện', 'giả thiện', 'đoan', 'khúc') ||
    (has('phân biệt thiện') && has('liễu phàm'))
  ) {
    return `**Nam Mô A Di Đà Phật.**

Trong Thiên 3 *Tích Thiện Chi Phương*, Viên Liễu Phàm giảng giải tường tận cách phân biệt Chân - Giả và Đoan - Khúc:

**Trích Đoạn Kinh Điển Soi Chiếu:**
> *"Lợi người là Chân, lợi mình là Giả. Chí thành xuất phát từ tâm là Chân, làm lấy lệ đối phó là Giả."*
*(Trích: Liễu Phàm Tứ Huấn - Thiên 3: Tích Thiện Chi Phương)*

> *"Tâm ngay thẳng vô tư là Đoan; tâm mưu mẹo, a dua bợ đỡ theo thế gian là Khúc."*
*(Trích: Phân biệt Đoan Khúc)*

**Luận Giải & Dẫn Ý Sâu Sắc:**
1. **Chân Thiện vs Giả Thiện:**
   - Làm việc vì lợi ích của tha nhân, không màng danh tiếng hay sự đền đáp là Chân thiện.
   - Làm từ thiện để chụp ảnh đăng mạng, đánh bóng tên tuổi, mong người ta mang ơn là Giả thiện.
2. **Đoan vs Khúc:**
   - Một lòng vì đạo lý chân thật, dù bị thế gian hiểu lầm cũng không đổi dạ là Đoan.
   - Chiều theo thói hư tật xấu của người đời để mong được lòng khen ngợi là Khúc.
   - Liễu Phàm kết luận: Lợi cho người thì dù có nghiêm khắc quở phạt cũng là Chân thiện; lợi cho mình thì dù có cung kính cúi đầu cũng là Giả thiện.

**Lộ Trình Hành Trì Chuyển Hóa:**
- **Bước 1:** Tự hỏi bản thân: "Việc này mình làm vì ai? Có chút mong cầu danh lợi nào ẩn giấu không?".
- **Bước 2:** Quét sạch tâm mưu cầu, chỉ giữ lại lòng thương yêu chân thật.`;
  }

  // 1.9. lp-9: Âm đức vs Dương thiện
  if (
    (has('âm đức', 'dương thiện', 'tích âm đức') ||
    (has('khen ngợi') && has('tiêu mòn phước'))) &&
    !has('lâm chung', 'tận lực làm đến trọn đời', 'táo thần', '88 tuổi')
  ) {
    return `**Nam Mô A Di Đà Phật.**

Về sự khác biệt sâu sắc giữa **Âm Đức** và **Dương Thiện** theo lời dạy của Viên Liễu Phàm:

**Trích Đoạn Kinh Điển Soi Chiếu:**
> *"Làm thiện mà người đời đều biết gọi là Dương thiện; làm thiện kín đáo âm thầm không ai hay gọi là Âm đức. Dương thiện được tiếng khen, Âm đức trời ban phước sâu dày."*
*(Trích: Liễu Phàm Tứ Huấn - Thiên 3: Tích Thiện Chi Phương)*

> *"Làm việc thiện cốt ở tâm chí thành, đâu phải thứ để mua chuộc quỷ thần hay tìm kiếm lời khen thế gian!"*
*(Trích: Lời răn dạy của cổ đức)*

**Luận Giải & Dẫn Ý Sâu Sắc:**
1. **Vì Sao Dương Thiện Dễ Tiêu Mòn Phước?**
   - Khi làm việc thiện mà được báo chí ca tụng, bằng khen trao tặng thì phước báo đã chuyển hóa thành danh tiếng thế tục ("Dương danh"). Danh tiếng là thứ phước hữu lậu mau cạn; nếu sinh tâm tự mãn thì hạt giống phước đức càng bị thiêu rụi.
2. **Sức Mạnh Của Âm Đức:**
   - Âm đức là làm việc lành trong âm thầm, trời đất biết, quỷ thần hay nhưng thế gian không ai biết. Phước lành ấy tích tụ thành nguồn năng lượng bảo hộ vô hình, cứu vớt bản thân qua tai ách và truyền phúc trạch cho con cháu muôn đời.

**Lộ Trình Hành Trì Chuyển Hóa:**
- **Bước 1:** Thực hành "Tam luân không tịch": Không thấy mình là người ban ơn, không thấy kẻ nhận ơn, không dính mắc vào vật bố thí.
- **Bước 2:** Giúp người xong liền quên đi, không kể lể với ai.`;
  }

  // 1.10. lp-10: Mãn thiện vs Bán thiện (cô gái nghèo 2 đồng tiền)
  if (
    has('mãn thiện', 'bán thiện', 'hai đồng tiền', '2 đồng tiền', 'cô gái nghèo', 'vương phi')
  ) {
    return `**Nam Mô A Di Đà Phật.**

Về điển tích cô gái nghèo dâng hai đồng tiền và sự phân định giữa **Mãn Thiện** (trọn vẹn) và **Bán Thiện** (nửa thiện):

**Trích Đoạn Kinh Điển Soi Chiếu:**
> *"Cô gái nghèo dâng hai đồng tiền với lòng chí thành kính Phật là Mãn thiện (trọn vẹn 100%); sau này vào cung dâng ngàn lượng vàng với tâm kiêu sa thì chỉ là Bán thiện (nửa thiện)."*
*(Trích: Liễu Phàm Tứ Huấn - Thiên 3: Tích Thiện Chi Phương)*

> *"Phước đức lớn hay nhỏ là do tâm lượng rộng hay hẹp, chí thành hay giải đãi quyết định."*
*(Trích: Yếu chỉ Tích Thiện)*

**Luận Giải & Dẫn Ý Sâu Sắc:**
1. **Điển Tích Hòa Thượng Chú Nguyện:**
   - Thuở nghèo khó, cô gái dâng trọn 2 đồng tiền là toàn bộ gia sản; vị Phương trượng đích thân ra chú nguyện vì cảm phục tâm chí thành tuyệt đối.
   - Khi làm vương phi mang ngàn lượng vàng đến chùa với tâm cao ngạo quyền quý, Hòa thượng chỉ sai đệ tử ra tụng kinh thế, vì tâm bà đã bị ô nhiễm bởi thói xa hoa kiêu hãnh.
2. **Định Lượng Phước Đức:**
   - Phước đức không đo bằng mệnh giá tiền tài, mà đo bằng **Tỷ Lệ Phần Trăm Tâm Chí Thành**. Người nghèo sẻ chia ổ bánh mì trong cơ hàn phước đức vượt xa kẻ giàu bỏ tiền tỷ để khoe mẽ.

**Lộ Trình Hành Trì Chuyển Hóa:**
- **Bước 1:** Khi cúng dường hay giúp ai, hãy cúi đầu tạ ơn vì họ đã cho ta cơ hội gieo hạt giống lành.
- **Bước 2:** Giữ tâm cung kính tuyệt đối dù vật phẩm nhỏ nhoi.`;
  }

  // 1.11. lp-11: Đại thiện vs Tiểu thiện
  if (
    has('đại thiện', 'tiểu thiện', 'việc thiện lớn', 'việc thiện nhỏ') &&
    has('liễu phàm')
  ) {
    return `**Nam Mô A Di Đà Phật.**

Về sự phân định giữa **Đại Thiện** và **Tiểu Thiện** theo Viên Liễu Phàm:

**Trích Đoạn Kinh Điển Soi Chiếu:**
> *"Chí tại thiên hạ quốc gia, dẫu việc nhỏ cũng thành Đại thiện; chí chỉ vì một thân một nhà, dẫu việc lớn cũng thành Tiểu thiện."*
*(Trích: Liễu Phàm Tứ Huấn - Thiên 3: Tích Thiện Chi Phương)*

**Luận Giải & Dẫn Ý Sâu Sắc:**
- Một việc làm nếu chỉ hướng đến lợi ích của cá nhân hay gia đình mình thì dù có tốn kém muôn lượng vàng cũng chỉ là Tiểu thiện.
- Ngược lại, một lời nói hay một hành động phát xuất từ tâm nguyện mang lại an vui cho muôn loài muôn dân thì dẫu nhỏ bé cũng được tính là Đại thiện.

**Lộ Trình Hành Trì:**
- Mở rộng vòng tròn yêu thương từ gia đình ra đến xóm giềng, đồng nghiệp và muôn loài chúng sinh.`;
  }

  // 1.12. lp-12: Nan thiện vs Dịch thiện
  if (
    has('nan thiện', 'dịch thiện', 'việc thiện khó làm', 'khó xả bỏ')
  ) {
    return `**Nam Mô A Di Đà Phật.**

Về "Nan Thiện" (việc thiện khó làm) và công đức xả bỏ lúc nguy khốn:

**Trích Đoạn Kinh Điển Soi Chiếu:**
> *"Việc người đời khó xả bỏ mà ta xả bỏ được, việc người đời khó nhẫn mà ta nhẫn được; đó gọi là Nan thiện, phước đức thù thắng tột bậc."*
*(Trích: Liễu Phàm Tứ Huấn - Thiên 3: Tích Thiện Chi Phương)*

**Luận Giải & Dẫn Ý Sâu Sắc:**
- Người giàu sang bố thí một phần tài sản dư thừa thì dễ (Dịch thiện).
- Nhưng người nghèo khó nhịn ăn nhường phần cơm duy nhất cho kẻ đói lả, người bị sỉ nhục oan ức mà vẫn mỉm cười tha thứ; đó chính là Nan thiện. Vượt qua được thử thách của cái tôi thì công đức xoay chuyển vận mệnh vô cùng mãnh liệt.`;
  }

  // 1.13. lp-13: 10 phương pháp hành thiện tiêu biểu
  if (
    has('10 phương pháp', 'mười phương pháp', 'hành thiện tiêu biểu') &&
    has('liễu phàm')
  ) {
    return `**Nam Mô A Di Đà Phật.**

Mười phương pháp hành thiện tiêu biểu trong Thiên 3 *Tích Thiện Chi Phương* của Liễu Phàm Tứ Huấn:

**Trích Đoạn Kinh Điển Soi Chiếu:**
> *"Tùy theo hoàn cảnh, khả năng mà tận lực hành thiện, không câu nệ giàu nghèo vị thế."*
*(Trích: Liễu Phàm Tứ Huấn - Mười phương pháp hành thiện)*

**Mười Phương Pháp Thực Hành Trong Đời Sống Hiện Đại:**
1. **Dữ nhân vi thiện:** Thấy ai làm điều tốt liền tán thán, chung tay giúp sức.
2. **Ái kính tồn tâm:** Luôn giữ lòng tôn kính, từ ái với mọi người xung quanh.
3. **Thành nhân chi mỹ:** Giúp đỡ người khác thành tựu ước nguyện tốt đẹp.
4. **Khuyến nhân vi thiện:** Khuyên răn bạn bè bỏ điều xấu, hướng về nẻo thiện.
5. **Cứu nhân nguy cấp:** Ra tay giúp đỡ người gặp tai nạn, bệnh tật ngặt nghèo.
6. **Hưng kiến đại lợi:** Đóng góp công ích, bảo vệ môi trường, xây cầu sửa đường.
7. **Xả tài tác phúc:** Rộng mở lòng bố thí tiền của san sẻ với người bần hàn.
8. **Hộ trì chánh pháp:** Tôn kính Tam Bảo, in ấn kinh sách, giữ gìn đạo đức.
9. **Kính trọng tôn trưởng:** Hiếu thảo với cha mẹ, tôn kính thầy cô trưởng bối.
10. **Ái tiếc vật mạng:** Không sát sinh hại mạng, ăn chay và tích cực phóng sinh.`;
  }

  // 1.14. lp-14: Quẻ Khiêm lục hào giai cát
  if (
    has('quẻ khiêm', 'địa sơn khiêm', 'lục hào', 'khiêm tốn', 'khiêm nhường')
  ) {
    return `**Nam Mô A Di Đà Phật.**

Trong Thiên 4 *Khiêm Đức Chi Hiệu*, Viên Liễu Phàm giải thích vì sao trong 64 quẻ của Kinh Dịch, chỉ duy nhất **Quẻ Khiêm** là "Lục hào giai cát" (cả 6 hào đều tốt lành):

**Trích Đoạn Kinh Điển Soi Chiếu:**
> *"Kinh Dịch nói: Đạo trời làm vơi bớt chỗ đầy mà bồi đắp cho chỗ khuyết; đạo đất biến đổi chỗ đầy mà chảy vào chỗ trũng; quỷ thần làm hại kẻ kiêu căng mà ban phước cho người khiêm tốn; lòng người ghét kẻ tự mãn mà thương mến người khiêm nhường."*
*(Trích: Liễu Phàm Tứ Huấn - Thiên 4: Khiêm Đức Chi Hiệu)*

> *"Trời đất gia hộ cho người khiêm hạ; tự mãn chuốc lấy suy vi, khiêm nhường đón nhận phước trạch vô tận."*
*(Trích: Lời răn dạy của Tiên sinh Liễu Phàm)*

**Luận Giải & Dẫn Ý Sâu Sắc:**
- Liễu Phàm quan sát tại các kỳ thi khoa cử: những sĩ tử trước khi đỗ Trạng nguyên đều toát ra phong thái khiêm tốn, cung kính, không hề khoe khoang tài năng.
- Kẻ kiêu ngạo thì đóng chặt cánh cửa trí tuệ, tự chiêu cảm sự đố kỵ và suy vong. Người khiêm tốn như biển lớn ở chỗ thấp mà đón nhận muôn dòng sông đổ về.`;
  }

  // 1.15. lp-15: Ứng dụng sổ Công Quá Cách hiện đại
  if (
    has('áp dụng sổ công quá cách', 'người bận rộn hiện đại', 'tự kiểm điểm lỗi lầm mỗi tối') ||
    (has('công quá cách') && has('hiện đại', 'bận rộn'))
  ) {
    return `**Nam Mô A Di Đà Phật.**

Cách áp dụng Sổ "Công Quá Cách" cho người bận rộn hiện đại:

**Trích Đoạn Kinh Điển Soi Chiếu:**
> *"Mỗi ngày ghi chép vào Công Quá Cách. Thấy lỗi lầm liền sinh tâm hổ thẹn, lấy việc lành bù đắp cho sai sót."*
*(Trích: Liễu Phàm Tứ Huấn - Pháp tu Công Quá)*

**Ba Bước Hành Trì Mỗi Tối:**
1. **5 Phút Tĩnh Tâm Trước Khi Ngủ:** Mở phần "Công Quá Cách" trên ứng dụng này.
2. **Điểm Công (Việc Thiện):** Hôm nay đã mỉm cười hòa nhã với ai? Đã giúp đỡ ai trong công việc? Đã khởi tâm từ bi niệm Phật không?
3. **Điểm Quá (Lỗi Lầm):** Có nóng giận to tiếng? Có nói xấu sau lưng? Có lướt mạng sinh tâm đố kỵ ghen ghét không?
Nhận diện rõ ràng để ngày mai tinh tấn hơn, kiên trì 100 ngày vận khí gia đình tự nhiên hưng thịnh.`;
  }

  // =========================================================================
  // 2. DU TỊNH Ý CÔNG NGỘ TÁO THẦN KÝ (14 CÂU HỎI TRỌNG TÂM)
  // =========================================================================

  // 2.1. dy-1: Thảm cảnh của Du Đô (9 con chết 7, vợ mù, nghèo khó)
  if (
    has('9 con chết 7', 'con chết', 'vợ mù', 'thảm cảnh', 'bần hàn', 'oán hận trời') ||
    (has('du đô', 'du tịnh ý') && has('nghèo', 'bần hàn', 'bất công', 'chết', 'thất lạc') && !has('a côi', 'sáng lại', 'kỳ tích'))
  ) {
    return `**Nam Mô A Di Đà Phật.**

Về nguyên nhân vì sao Du Đô tiên sinh tài hoa, lập hội tích thiện mấy chục năm mà gặp cảnh 9 con chết 7, con trai thất lạc, vợ mù lòa và nghèo đói:

**Trích Đoạn Kinh Điển Soi Chiếu:**
> *"Hằng năm vào đêm Giao Thừa, Du tiên sinh đều viết sớ văn than trách trời cao: Tôi một đời tích thiện tu đức, tại sao trời cao lại giáng xuống tai ương nghiệt ngã đến dường này?"*
*(Trích: Du Tịnh Ý Công Ngộ Táo Thần Ký)*

> *"Oán trời trách đất chỉ càng làm tiêu mòn phước đức còn sót lại."*
*(Trích: Táo Thần Trương Nhất điểm hóa Du Đô)*

**Luận Giải & Dẫn Ý Sâu Sắc:**
1. **Bi Kịch Khốc Liệt:** Du Đô học rộng tài cao, cùng bạn bè lập hội Văn Xương, phóng sinh, tích tự (trân quý chữ nghĩa giấy mực). Thế nhưng 7 lần thi đều rớt, 4 con trai chết yểu, con trai thứ ba (A Côi) 8 tuổi mất tích, 3 con gái chết, vợ khóc mù hai mắt, gia cảnh bần hàn.
2. **Sự Thật Phía Sau:** Không phải trời Phật bất công, mà là **Thiện Hạnh Bên Ngoài Chỉ Là Giả Tạo, Bên Trong Chứa Đầy Ý Ác Thâm Căn**. Luật nhân quả không nhìn vào danh tiếng bề ngoài mà soi thấu tận đáy sâu tâm thức.

**Lộ Trình Hành Trì Chuyển Hóa:**
- Bỏ ngay tâm lý trách móc số phận, trời Phật.
- Dũng cảm nhìn lại cội rễ ý niệm của chính mình để đại sám hối.`;
  }

  // 2.2. dy-2: Ý ác thâm căn, hư danh lộng lẫy
  if (
    has('ý ác thâm căn', 'hư danh lộng lẫy', 'bóc trần') ||
    (has('táo thần') && has('quở trách') && !has('phóng sinh'))
  ) {
    return `**Nam Mô A Di Đà Phật.**

Về lời quở trách chấn động tâm can của Táo Thần: *"Ý ác thâm căn, hư danh lộng lẫy"*:

**Trích Đoạn Kinh Điển Soi Chiếu:**
> *"Ý ác thâm căn, hư danh lộng lẫy! Quỷ thần ngày ngày ghi chép ác niệm của ông đầy ắp sổ bộ, trời không giáng sấm sét trừng phạt đã là quá khoan dung, cớ sao ông dám viết sớ oán trách trời xanh?"*
*(Trích: Lời Táo Thần Trương Nhất đêm Giao Thừa)*

> *"Làm việc thiện cốt ở tâm chí thành, đâu phải thứ để mua chuộc quỷ thần!"*
*(Trích: Du Tịnh Ý Công Ngộ Táo Thần Ký)*

**Luận Giải & Dẫn Ý Sâu Sắc:**
Táo Thần chỉ rõ 4 gốc rễ độc tố trong tâm Du Đô:
1. **Khẩu đức cay độc:** Thích ăn nói hoa mỹ, châm chọc mỉa mai người khác để khoe tài.
2. **Phóng sinh giả dối:** Theo bạn bè lấy tiếng nhưng nhà bếp vẫn mổ cá xẻ tôm ăn ngon miệng.
3. **Tà niệm phòng kín:** Thấy phụ nữ đẹp thì dán mắt nhìn, lòng khởi ý dâm ô vi tế.
4. **Tâm tật đố:** Thấy người khác thành công thì ấm ức ghen tị; thấy người khác sa cơ thì thầm vui mừng.

**Lộ Trình Hành Trì Chuyển Hóa:**
- Quét sạch mọi giả tạo bên ngoài.
- Canh chừng từng niệm khởi nơi đầu nguồn tâm thức.`;
  }

  // 2.3. dy-3: Khẩu nghiệp của Du Đô
  if (
    has('khẩu nghiệp', 'châm biếm', 'giễu cợt', 'ăn nói sắc sảo', 'khẩu đức', 'nói lời cay độc') &&
    !has('ý ác thâm căn')
  ) {
    return `**Nam Mô A Di Đà Phật.**

Về khẩu nghiệp ăn nói châm chọc của Du Đô tiên sinh và bài học tu khẩu đức:

**Trích Đoạn Kinh Điển Soi Chiếu:**
> *"Tiên sinh học rộng, thích ăn nói hoa mỹ, châm chọc giễu cợt người khác để khoe tài, nói lời cay độc làm tổn thương người. Khẩu nghiệp ấy ghi trong sổ địa phủ sâu dày, cớ sao gọi là hiền lương?"*
*(Trích: Lời Táo Thần vạch trần khẩu nghiệp)*

**Luận Giải & Dẫn Ý Sâu Sắc:**
Cái miệng ác đã âm thầm thiêu rụi toàn bộ phước đức khoa bảng và con cái của Du Đô. Cổ đức dạy: *"Bệnh tùng khẩu nhập, họa tùng khẩu xuất"*. Lời nói giễu cợt dù vô tình hay cố ý đều gieo sự oán hờn vào lòng người khác và tạo nên nghiệp báo đen ngòm.

**Lộ Trình Hành Trì:**
- Dừng lại 3 giây trước khi nói.
- Tuyệt đối không đem khuyết điểm của người khác ra làm trò đùa.
- Thực hành ái ngữ, tán thán điều thiện.`;
  }

  // 2.4. dy-4: Phóng sinh giả tạo
  if (
    has('phóng sinh giả tạo', 'phóng sinh theo phong trào') ||
    (has('phóng sinh') && has('du đô', 'táo thần'))
  ) {
    return `**Nam Mô A Di Đà Phật.**

Về lời Táo Thần quở trách việc phóng sinh giả tạo của Du Đô:

**Trích Đoạn Kinh Điển Soi Chiếu:**
> *"Lập hội phóng sinh chỉ theo đuôi bạn bè lấy tiếng; trong khi nhà bếp gia đình vẫn ngày ngày mổ cá xẻ tôm, sát hại loài vật ăn ngon miệng, lòng từ bi chân thật ở đâu?"*
*(Trích: Du Tịnh Ý Công Ngộ Táo Thần Ký)*

**Luận Giải & Dẫn Ý Sâu Sắc:**
Lòng từ bi không phải là thứ để trình diễn ngoài đường phố. Nếu ra ngoài thì thả vài con ốc con chim để lấy phước, nhưng về nhà vẫn thèm thuồng xương máu chúng sinh thì đó chỉ là sự giả dối, không thể chiêu cảm phước lành trường thọ.`;
  }

  // 2.5. dy-5: Tà niệm nơi phòng kín
  if (
    has('tà niệm phòng kín', 'tội dâm tà', 'dâm tà', 'tà dâm', 'tà niệm')
  ) {
    return `**Nam Mô A Di Đà Phật.**

Về tội tà niệm nơi khởi tâm động niệm mà Táo Thần vạch trần:

**Trích Đoạn Kinh Điển Soi Chiếu:**
> *"Thấy thiếu nữ xinh đẹp thì mắt dán chặt nhìn, tâm động niệm tà vạy dâm ô; chẳng qua không có hoàn cảnh thuận tiện để hành sự chứ trong tâm đã phạm rồi! Thế mà dám xưng là không tà dâm?"*
*(Trích: Lời Táo Thần cảnh tỉnh)*

**Luận Giải & Dẫn Ý Sâu Sắc:**
Phật pháp dạy: Ý nghiệp là cội nguồn của Thân và Khẩu. Một tia tà niệm vừa chớm khởi trong tâm thức đã tạo nên chủng tử nghiệp xấu trong tạng thức A-lại-da, làm tiêu hao nguyên khí và phước đức gia đạo.`;
  }

  // 2.6. dy-6: Tâm tật đố ghen tị
  if (
    has('tâm tật đố', 'tật đố', 'ghen tị', 'ghen ghét', 'ganh ghét', 'đố kỵ', 'ấm ức khi thấy người khác') &&
    !has('danh hiệu', 'chặt đứt', 'tịnh ý đạo nhân')
  ) {
    return `**Nam Mô A Di Đà Phật.**

Về sự nguy hiểm của tâm tật đố, ấm ức khi thấy người khác thành công:

**Trích Đoạn Kinh Điển Soi Chiếu:**
> *"Thấy người khác thành công đỗ đạt thì trong tâm ghen ghét bực bội; thấy người khác sa cơ thì thầm vui mừng. Tâm lượng hẹp hòi như thế há có thể dung nạp phúc trạch trời đất?"*
*(Trích: Du Tịnh Ý Công Ngộ Táo Thần Ký)*

**Luận Giải & Dẫn Ý Sâu Sắc:**
Ghen tị với hạnh phúc của người khác chính là tự đầu độc dòng nghiệp của chính mình. Người có tâm tu hành phải tập hoan hỷ tán thán (Tùy hỷ công đức) khi thấy tha nhân thành tựu.`;
  }

  // 2.7. dy-7 & dy-11: Làm thiện cầu danh vs Làm thiện từ tâm từ bi & Tự soi chiếu
  if (
    has('làm việc thiện vì danh tiếng', 'bẫy "làm thiện bề ngoài cầu danh"', 'tự soi chiếu xem việc làm thiện', 'cầu danh bên ngoài') ||
    (has('du đô', 'táo thần') && has('cầu danh', 'tự soi chiếu'))
  ) {
    return `**Nam Mô A Di Đà Phật.**

Về sự khác biệt cốt tử giữa làm thiện cầu danh bên ngoài và làm thiện từ tâm từ bi vô điều kiện, cùng pháp tự soi chiếu bản thân:

**Trích Đoạn Kinh Điển Soi Chiếu:**
> *"Người quân tử làm thiện như uống nước khi khát, hoàn toàn tự nhiên, chẳng hề mong cầu ai biết đến. Kẻ tiểu nhân làm một chút việc lành đã muốn thiên hạ ca tụng, đó là mua danh chứ đâu phải tích đức!"*
*(Trích: Du Tịnh Ý Công Ngộ Táo Thần Ký)*

> *"Thiện có Chân có Giả: Làm thiện vì danh lợi là Giả, làm thiện vì lòng tế thế cứu người vô điều kiện mới là Chân."*
*(Trích: Liễu Phàm Tứ Huấn - Thiên 3: Tích Thiện Chi Phương)*

**Luận Giải & Dẫn Ý Sâu Sắc:**
1. **Dấu Hiệu Rơi Vào Bẫy "Giả Thiện Cầu Danh" Như Du Đô Xưa Kia:**
   - Khi có người nhìn thấy, khen ngợi thì hăng hái làm; khi ở một mình không ai hay biết thì biếng nhác, thờ ơ.
   - Sau khi giúp ai một việc, trong lòng thầm mong họ biết ơn, hoặc đem chuyện ấy kể khắp nơi để chứng tỏ mình là người đạo đức.
   - Khi làm lành mà gặp chút trắc trở liền khởi tâm than trách: *"Sao tôi ở hiền mà trời Phật không phù hộ?"*.
2. **Làm Thiện Từ Tâm Từ Bi Vô Điều Kiện (Chân Thiện):**
   - Thấy chúng sinh khổ đau thì tự nhiên thương xót cứu giúp, giống như tay phải bị thương thì tay trái tự động xoa dịu mà không bao giờ đòi tay phải trả ơn.

**Lộ Trình Hành Trì Chuyển Hóa:**
- **Bước 1:** Tập làm ít nhất 1 việc thiện mỗi ngày mà tuyệt đối không kể cho bất kỳ ai biết (kể cả người thân).
- **Bước 2:** Giữ tâm "Tam luân không tịch": việc thiện làm xong liền buông xả như gió thoảng qua không trung.`;
  }

  // 2.8. dy-8 & dy-9: Tịnh Ý Đạo Nhân & Niệm Phật chặt đứt ác niệm trong 3 năm
  if (
    has('đổi hiệu là "tịnh ý đạo nhân"', 'kiểm soát từng ý niệm như thế nào trong suốt 3 năm', 'chặt đứt niệm tham, sân, đố kỵ', 'vừa chớm nhú mầm') ||
    (has('tịnh ý đạo nhân') && !has('a côi'))
  ) {
    return `**Nam Mô A Di Đà Phật.**

Về công phu 3 năm kiểm soát từng ý niệm của **Tịnh Ý Đạo Nhân** và pháp dùng hồng danh Phật A Di Đà chặt đứt ác niệm ngay khi vừa chớm nở:

**Trích Đoạn Kinh Điển Soi Chiếu:**
> *"Đêm Giao Thừa năm ấy, Du Đô dập đầu chảy máu trước bàn thờ Phật, đổi đạo hiệu là Tịnh Ý Đạo Nhân, thề quét sạch muôn ngàn vọng niệm ô nhiễm trong tâm."*
*(Trích: Du Tịnh Ý Công Ngộ Táo Thần Ký)*

> *"Bất luận niệm tham, niệm sân, niệm tà dâm hay niệm đố kỵ vừa mới nhú mầm, lập tức dùng một câu Nam Mô A Di Đà Phật như gươm báu Kim Cang chém đứt ngay lập tức!"*
*(Trích: Pháp tu Tịnh Ý của Du Công)*

**Luận Giải & Dẫn Ý Sâu Sắc:**
1. **Canh Gác Ngay Cửa Khẩu Ý Niệm:**
   - Năm đầu tiên: Vọng niệm cũ theo thói quen (tập khí) vẫn trào dâng mãnh liệt. Du tiên sinh phải dùng sức tỉnh giác cao độ: hễ một ý nghĩ châm biếm, đố kỵ hay tà vạy vừa khởi lên, ông lập tức đổ mồ hôi hổ thẹn, niệm lớn hoặc niệm thầm *Nam Mô A Di Đà Phật* để chuyển niệm.
   - Năm thứ hai: Ác niệm thưa dần, tâm bắt đầu an định, lời nói cử chỉ trở nên thuần hậu, khiêm cung.
   - Năm thứ ba: Tâm ý hoàn toàn trong trẻo thuần thiện, vạn duyên đối cảnh đều khởi lòng từ bi thương xót, không còn mảy may oán trách.
2. **Cơ Chế Tâm Lý Học Phật Giáo:**
   - Tâm người phàm không thể cùng lúc chứa hai niệm. Khi đưa câu Phật hiệu thanh tịnh vào làm chủ, vọng niệm đen tối tự khắc bị đẩy lùi và tan biến.

**Lộ Trình Hành Trì Chuyển Hóa:**
- **Bước 1:** Đặt câu *Nam Mô A Di Đà Phật* làm "người lính gác cổng tâm".
- **Bước 2:** Không đợi ác niệm biến thành lời nói hay hành động mới sửa, mà phải "Tùy tâm nhi cải" – dập tắt ngay tia lửa đầu tiên.`;
  }

  // 2.9. dy-10: Kỳ tích A Côi & mắt vợ mù sáng lại
  if (
    has('a côi', 'đoàn tụ', 'mắt người mẹ mù sáng lại', 'mắt vợ sáng', 'tâm chuyển thì nghiệp chuyển') ||
    (has('du tịnh ý') && has('kỳ tích', 'con trai', 'kết quả'))
  ) {
    return `**Nam Mô A Di Đà Phật.**

Về kỳ tích tìm lại người con trai thất lạc **A Côi** và đôi mắt mù lòa của người vợ bỗng nhiên sáng lại trong *Du Tịnh Ý Công Ngộ Táo Thần Ký*:

**Trích Đoạn Kinh Điển Soi Chiếu:**
> *"Người mẹ mù ôm chặt A Côi vào lòng khóc nức nở, dùng lưỡi liếm lên đôi mắt con và con cũng nâng niu lau nước mắt cho mẹ; ngay giây phút chí tình cảm thông ấy, đôi mắt mù lòa hơn mười năm bỗng nhiên mở bừng sáng tỏ!"*
*(Trích: Du Tịnh Ý Công Ngộ Táo Thần Ký - Kỳ tích đoàn tụ)*

> *"Tâm chuyển thì cảnh chuyển; ý niệm thuần thiện thì họa hóa thành phúc, gia đình đoàn tụ an khang."*
*(Trích: Yếu chỉ Du Tịnh Ý Công)*

**Luận Giải & Dẫn Ý Sâu Sắc:**
1. **Hành Trình Cảm Ứng Sau 3 Năm Tịnh Ý:**
   - Sau 3 năm tu sửa tận gốc ý niệm, Du Đô được Tể tướng Trương Cư Chính mời vào kinh đô dạy học, rồi thi đỗ Tiến sĩ.
   - Khi đến hầu việc thái giám Dương Công, thấy trong đám con nuôi của Dương Công có một thiếu niên tướng mạo giống hệt con mình và dưới chân có vết sẹo lớn – chính là A Côi bị thất lạc đêm Nguyên Tiêu hơn 10 năm trước!
2. **Định Luật "Chánh Báo Chuyển Thì Y Báo Chuyển":**
   - Khi tâm Du Đô còn chứa độc tố đố kỵ, khẩu nghiệp và tà niệm, từ trường bất thiện ấy chiêu cảm cảnh con chết, con lạc, vợ mù, thi rớt.
   - Khi tâm ông trở nên thuần tịnh từ bi suốt 3 năm, từ trường quang minh ấy lập tức xoay chuyển định mệnh: công danh thành tựu, cốt nhục trùng phùng, bệnh tật tiêu tan.

**Lộ Trình Hành Trì Chuyển Hóa:**
- **Bước 1:** Tin sâu tuyệt đối rằng không có bi kịch nào là vĩnh viễn nếu ta thật sự cải tâm đổi tánh.
- **Bước 2:** Kiên trì tu tịnh ý suốt 100 ngày đến 3 năm mà không nôn nóng đòi hỏi kết quả sớm.`;
  }

  // 2.10. dy-12, dy-13, dy-14: Oán hận trời Phật, Âm đức trọn đời & Cảnh giới 88 tuổi
  if (
    has('oán trời trách đất', 'bất mãn cuộc đời', 'tận lực làm đến trọn đời', 'thọ 88 tuổi', '88 tuổi')
  ) {
    return `**Nam Mô A Di Đà Phật.**

Về cách dứt trừ tâm lý oán trời trách đất, thực hành âm đức trọn đời và cảnh giới viên mãn 88 tuổi của Du Tịnh Ý Công:

**Trích Đoạn Kinh Điển Soi Chiếu:**
> *"Bất kể việc lớn hay nhỏ, tiền nhiều hay ít, quyền rộng hay hẹp; chỉ cần có lợi cho người thì phải âm thầm tận tâm tận lực làm đến trọn đời. Nếu sức mình không đủ thì cũng phải khởi tâm hoan hỷ, thành kính cầu nguyện cho người!"*
*(Trích: Lời Táo Thần Trương Nhất khai thị cho Du Đô)*

> *"Du Công hưởng thọ 88 tuổi, con cháu đầy đàn hiển vinh, lúc lâm chung không chút bệnh khổ, an nhiên tự tại từ giã cõi đời."*
*(Trích: Đoạn kết Du Tịnh Ý Công Ngộ Táo Thần Ký)*

**Luận Giải & Dẫn Ý Sâu Sắc:**
1. **Vì Sao Oán Trời Trách Đất Là Đại Tội Chiêu Họa?**
   - Khi gặp nghịch cảnh, người không hiểu nhân quả thường than thân trách phận, oán trời bất công. Táo Thần chỉ rõ: mỗi một niệm oán hận phát ra liền đốt cháy phước lành còn sót lại và cộng thêm tội nghịch thiên.
2. **Bí Quyết Chuyển Vận Của Du Công:**
   - Nhận lãnh mọi nghịch cảnh với tâm hoan hỷ trả nợ (*"Chịu khổ là hết khổ"*).
   - Làm lành không đợi có tiền: một lời an ủi, một cái nhường đường, một tấm lòng thành kính chúc phúc cho người đều là đại âm đức.

**Lộ Trình Hành Trì Chuyển Hóa:**
- **Bước 1:** Thay tiếng thở dài oán trách bằng câu *Nam Mô A Di Đà Phật* và lời cảm ơn cuộc đời.
- **Bước 2:** Lấy việc giúp người làm niềm vui tự nhiên suốt đời không mệt mỏi.`;
  }

  // =========================================================================
  // 3. TỊNH ĐỘ TÔNG & PHẬT A DI ĐÀ (ĐẦY ĐỦ 12 CÂU HỎI TRỌNG TÂM)
  // =========================================================================

  // 3.1. ad-1: Bổn nguyện 18 & Ý nghĩa A Di Đà Phật
  if (
    (has('nguyện thứ 18', 'nguyện 18', '48 đại nguyện', 'ý nghĩa của câu danh hiệu', 'tại sao niệm a di đà') ||
    (has('a di đà') && has('tiếp dẫn', 'bổn nguyện', '10 niệm'))) &&
    !has('hoài nghi', 'nghi ngờ')
  ) {
    return `**Nam Mô A Di Đà Phật.**

Về đại nguyện thứ 18 và ý nghĩa thù thắng vô lượng của danh hiệu Đức Phật A Di Đà:

**Trích Đoạn Kinh Điển Soi Chiếu:**
> *"Nếu con thành Phật, mười phương chúng sinh chí tâm tin ưa, muốn sinh về cõi nước con, xưng niệm danh hiệu con nhẫn đến mười niệm, nếu không được vãng sinh thì con thề không giữ ngôi Chánh Giác."*
*(Trích: Kinh Vô Lượng Thọ - Bổn Nguyện Thứ 18 Của Đức Phật A Di Đà)*

> *"Một câu A Di Đà Phật, niệm niệm trừ diệt tám mươi ức kiếp tội nặng sinh tử."*
*(Trích: Kinh Quán Vô Lượng Thọ)*

**Luận Giải & Dẫn Ý Sâu Sắc:**
1. **Sáu Chữ Hồng Danh Vi Diệu:**
   - **Nam Mô:** Quy mạng, cung kính nương tựa trọn vẹn.
   - **A Di Đà (Amitabha / Amitayus):** Vô Lượng Quang (ánh sáng trí tuệ vô biên chiếu thấu mười phương) và Vô Lượng Thọ (thọ mạng và phước đức vô cùng tận).
   - Niệm Phật chính là dùng danh hiệu Vô Lượng Quang Thọ của Phật để đánh thức Phật tánh Vô Lượng Quang Thọ vốn sẵn có trong tâm mình.
2. **Nương Tựa Đại Nguyện Tha Lực (Bổn Nguyện Vua):**
   - Trong 48 đại nguyện, nguyện thứ 18 là "Bổn nguyện vương". Chúng sinh đời mạt pháp nghiệp nặng phước mỏng, tự lực khó đoạn sạch kiến tư hoặc. Nương vào đại nguyện của Phật A Di Đà như hòn đá tảng đặt trên chiếc thuyền lớn, nhờ sức thuyền mà qua khỏi biển khổ sinh tử.

**Lộ Trình Hành Trì Chuyển Hóa:**
- **Bước 1:** Tin sâu nhân quả và tin sâu đại nguyện không hư dối của Đức Phật A Di Đà.
- **Bước 2:** Phát nguyện tha thiết cầu sinh Tây Phương Cực Lạc và trì danh hiệu Phật đều đặn mỗi ngày.`;
  }

  // 3.2. ad-2: Lời dạy Ấn Quang Đại Sư về Liễu Phàm & Táo Thần Ký
  if (
    has('ấn quang', 'tổ thứ 13', 'tịnh không', 'sách gối đầu giường', 'nền tảng tịnh nghiệp') &&
    (has('liễu phàm') || has('táo thần') || has('tịnh độ'))
  ) {
    return `**Nam Mô A Di Đà Phật.**

Tại sao Ấn Quang Đại Sư (Tổ thứ 13 Tịnh Độ Tông) và HT Tịnh Không khuyên người tu Tịnh Độ phải lấy *Liễu Phàm Tứ Huấn* và *Du Tịnh Ý Công Ngộ Táo Thần Ký* làm nền tảng tịnh nghiệp:

**Trích Đoạn Kinh Điển Soi Chiếu:**
> *"Đôn luân tận phận, nhàn tà tồn thành, chư ác mạc tác, chúng thiện phụng hành, tín nguyện niệm Phật, cầu sinh Tây Phương."*
*(Trích: Ấn Quang Đại Sư Gia Ngôn Lục)*

> *"Muốn thành Phật đạo ở cõi Cực Lạc, trước hết phải làm tròn đạo làm người lương thiện, hiếu đễ, chân thành nơi thế gian."*
*(Trích: Ấn Quang Đại Sư Văn Sao)*

**Luận Giải & Dẫn Ý Sâu Sắc:**
1. **Vì Sao Niệm Phật Mà Không Sửa Tâm Thì Khó Cảm Ứng?**
   - Cõi Tây Phương Cực Lạc là nơi hội tụ của *"chư thượng thiện nhân"* (những bậc đại thiện thanh tịnh). Nếu miệng niệm Phật A Di Đà mà trong tâm vẫn đầy "ý ác thâm căn" như Du Đô khi xưa (đố kỵ, khẩu nghiệp cay độc, bất hiếu, giả dối cầu danh) thì tâm mình và tâm Phật hoàn toàn trái ngược nhau, như nước với lửa, làm sao cảm ứng đạo giao?
2. **Công Lao Hoằng Hóa Của Tổ Ấn Quang:**
   - Suốt cuộc đời hoằng pháp, Tổ Ấn Quang đã cho in ấn hàng triệu bản *Liễu Phàm Tứ Huấn* và *Táo Thần Ký* phân phát khắp thiên hạ, vì hai bộ sách này dạy con người biết hổ thẹn, biết sợ nhân quả và biết tịnh hóa ý niệm từ gốc rễ – tạo nên bệ phóng vững chắc nhất cho sự vãng sinh.

**Lộ Trình Hành Trì Chuyển Hóa:**
- **Bước 1:** Kết hợp song hành: **Niệm Phật** để tịnh tâm và **Công Quá Cách** để sửa đổi thói hư tật xấu.
- **Bước 2:** Trọn vẹn bổn phận hiếu thảo cha mẹ, hòa thuận vợ chồng, trung thực trong công việc.`;
  }

  // 3.3. ad-3: Tín - Hạnh - Nguyện trong Tịnh Độ
  if (
    has('tín - hạnh - nguyện', 'tín hạnh nguyện', 'ba món tư lương', 'tín tâm kiên cố')
  ) {
    return `**Nam Mô A Di Đà Phật.**

Về ba món tư lương cốt tủy **Tín - Nguyện - Hạnh** trong pháp môn Tịnh Độ:

**Trích Đoạn Kinh Điển Soi Chiếu:**
> *"Được vãng sinh hay không toàn do Tín Nguyện có hay không; phẩm vị cao hay thấp toàn do trì danh sâu hay cạn."*
*(Trích: Ngẫu Ích Đại Sư - Kinh A Di Đà Yếu Giải)*

> *"Tín - Nguyện - Hạnh như cái đỉnh ba chân, thiếu một chân thì đỉnh ắt ngã."*
*(Trích: Yếu chỉ Tịnh Độ Tông)*

**Luận Giải & Dẫn Ý Sâu Sắc:**
1. **Tín (Lòng Tin Kiên Cố):**
   - **Tín Tự:** Tin tâm mình vốn có Phật tánh thanh tịnh bất sinh bất diệt.
   - **Tín Tha:** Tin lời Phật Thích Ca không nói dối, tin cõi Cực Lạc và 48 đại nguyện của Phật A Di Đà là chân thật tuyệt đối.
   - **Tín Nhân Quả:** Tin trồng nhân niệm Phật tịnh tâm ắt gặt quả liên hoa hóa sinh.
2. **Nguyện (Chí Nguyện Tha Thiết):**
   - Nhàm chán cảnh khổ luân hồi sinh tử cõi Ta-bà (Yếm ly Ta-bà) và tha thiết mong cầu về cõi Cực Lạc để thành tựu đạo quả rồi quay lại độ khắp chúng sinh (Hân cầu Cực Lạc).
3. **Hạnh (Thực Hành Chuyên Nhất):**
   - Chuyên tâm trì niệm danh hiệu *Nam Mô A Di Đà Phật* (Chánh hạnh) kết hợp đoạn ác tu thiện, giữ tròn Thập Thiện Nghiệp (Trợ hạnh).

**Lộ Trình Hành Trì Chuyển Hóa:**
- **Bước 1:** Mỗi sáng tối đối trước Phật đài phát nguyện vãng sinh rõ ràng.
- **Bước 2:** Khi gặp nghịch cảnh, xem đó là bài học nhắc nhở ta càng thêm quyết chí cầu về Tây Phương.`;
  }

  // 3.4. ad-4 & ad-5: Kết hợp niệm Phật dẹp tạp niệm & Tự lực + Tha lực
  if (
    has('tự lực', 'tha lực', 'kết hợp giữa việc xưng niệm hồng danh', 'nhị lực pháp môn')
  ) {
    return `**Nam Mô A Di Đà Phật.**

Về sự kết hợp kỳ diệu giữa **Tự lực** và **Tha lực** (Nhị lực pháp môn) cùng cách dùng câu Phật hiệu dẹp trừ tạp niệm:

**Trích Đoạn Kinh Điển Soi Chiếu:**
> *"Tu các pháp môn khác như con kiến bò lên núi cao (Tự lực); tu pháp môn Tịnh Độ như căng buồm xuôi gió trên thuyền lớn của Phật A Di Đà (Tự lực hợp cùng Tha lực)."*
*(Trích: Long Thụ Bồ Tát - Thập Trụ Tỳ Bà Sa Luận)*

> *"Một niệm tương ưng một niệm Phật, niệm niệm tương ưng niệm niệm Phật."*
*(Trích: Đại Thế Chí Bồ Tát Niệm Phật Viên Thông Chương)*

**Luận Giải & Dẫn Ý Sâu Sắc:**
1. **Tự Lực Là Gốc Cảm, Tha Lực Là Duyên Ứng:**
   - **Tự lực:** Chính mình phải chân thật phát tâm ăn năn sửa lỗi (như Viên Liễu Phàm), quét sạch ác niệm vi tế (như Du Tịnh Ý) và chí thành xưng niệm Phật hiệu.
   - **Tha lực:** Khi tâm ta chân thành phát ra tín hiệu thanh tịnh, từ quang và đại nguyện của Phật A Di Đà lập tức gia trì, tiêu trừ nghiệp chướng và tiếp dẫn.
   - Tổ sư ví như: *"Trăng trên trời luôn chiếu bóng (Tha lực), nhưng mặt nước trong hồ phải lặng sóng và trong trẻo (Tự lực) thì bóng trăng mới hiện rõ ràng"*.

**Lộ Trình Hành Trì Chuyển Hóa:**
- **Bước 1:** Khi niệm Phật, miệng niệm rõ ràng, tai lắng nghe rõ ràng từng tiếng của chính mình (Phản văn văn tự tánh).
- **Bước 2:** Lấy sự sửa tâm trong đời sống hàng ngày làm thước đo công phu niệm Phật.`;
  }

  // 3.5. ad-6: Chánh niệm lâm chung & Tích âm đức trợ duyên
  if (
    has('chánh niệm lâm chung', 'lúc lâm chung', 'phút lâm chung')
  ) {
    return `**Nam Mô A Di Đà Phật.**

Về bí quyết giữ vững **Chánh niệm lúc lâm chung** và vai trò quyết định của việc tích lũy âm đức lúc bình thời:

**Trích Đoạn Kinh Điển Soi Chiếu:**
> *"Người lành lúc lâm chung, tâm không điên đảo, liền được vãng sinh thế giới Cực Lạc của Đức Phật A Di Đà."*
*(Trích: Kinh Phật Thuyết A Di Đà)*

> *"Muốn lúc lâm chung không gặp chướng ngại, ngay lúc bình thường phải siêng năng tích âm đức, kết thiện duyên và buông xả tình chấp."*
*(Trích: Ấn Quang Đại Sư Khai Thị Lâm Chung Quyết Nghi)*

**Luận Giải & Dẫn Ý Sâu Sắc:**
1. **Vì Sao Tích Âm Đức Giúp Lâm Chung An Lành?**
   - Lúc lâm chung là thời khắc "tổng quyết toán" nghiệp lực cả đời. Nếu bình sinh làm nhiều điều thiện kín đáo, hiếu kính cha mẹ, phóng sinh cứu vật, không kết oán thù thì khi sắp mất thần thức sáng suốt, không bị bệnh khổ hành hạ, được thiện thần hộ niệm và oan gia hóa giải.
2. **Ba Điều Cốt Tử Cần Chuẩn Bị Ngay Từ Hôm Nay:**
   - **Buông xả sớm:** Tập nhìn tiền tài, danh vọng, nhà cửa chỉ là vật tạm mượn để khi nhắm mắt không còn lưu luyến.
   - **Quen thuộc câu Phật hiệu:** Niệm Phật thành thói quen sâu dày trong tạng thức để khi gặp biến cố tự động bật ra câu *A Di Đà Phật*.

**Lộ Trình Hành Trì Chuyển Hóa:**
- **Bước 1:** Mỗi đêm khi đặt lưng xuống giường, hãy quán tưởng như đang tập dượt phút lâm chung, buông hết mọi lo toan và mỉm cười niệm Phật đi vào giấc ngủ.
- **Bước 2:** Sống từ bi, tha thứ hết mọi lỗi lầm của người khác để tâm không còn gút mắc oán kết.`;
  }

  // 3.6. ad-7: Phương pháp Thập Niệm Ký Số của Ấn Quang Đại Sư
  if (
    has('thập niệm ký số', 'cách niệm phật', 'niệm phật không tán loạn', 'nhiếp tâm')
  ) {
    return `**Nam Mô A Di Đà Phật.**

Phương pháp **"Thập Niệm Ký Số"** do Ấn Quang Đại Sư chỉ dạy giúp người bận rộn nhiếp tâm và dẹp sạch vọng tưởng:

**Trích Đoạn Kinh Điển Soi Chiếu:**
> *"Từ câu 1 đến câu 10, phải nhớ số cho rõ ràng, nghe cho rõ ràng. Tâm nhớ, miệng niệm, tai nghe, ý ghi số. Ba nghiệp Thân Khẩu Ý cùng nhiếp trọn vẹn thì vọng niệm tự dứt."*
*(Trích: Ấn Quang Đại Sư Văn Sao)*

**Luận Giải & Cách Thực Hành Chi Tiết:**
1. **Cách Đếm Chuẩn Xác:**
   - Niệm câu thứ 1: *Nam Mô A Di Đà Phật* -> Tâm biết rõ là 1.
   - Niệm tiếp đến câu thứ 10 -> Tâm biết rõ là 10. Hết 10 lại quay về đếm từ 1 đến 10 (tuyệt đối không đếm lên 11, 12... và không dùng chuỗi hạt khi đang ký số).
   - Có thể chia thành nhịp **3 - 3 - 4** (1-2-3, 4-5-6, 7-8-9-10) để tâm dễ nhiếp phục mà không căng thẳng.
2. **Vì Sao Pháp Này Dẹp Tán Loạn Tức Thì?**
   - Khi miệng niệm, tai nghe và ý phải nhớ con số từ 1 đến 10, tâm thức bị khóa chặt vào hiện tại. Hễ vọng tưởng công việc hay buồn giận vừa xen vào, con số sẽ lập tức bị quên ngay, giúp hành giả giật mình tỉnh giác quay về câu Phật hiệu.`;
  }

  // 3.7. ad-8, ad-9, ad-10: Tâm tịnh cõi Phật tịnh, Hóa giải hoài nghi, Hồi hướng công đức
  if (
    has('tâm tịnh ắt cõi phật tịnh', 'tịnh độ hiện tiền', 'nghi ngờ về cõi cực lạc', 'vượt qua hoài nghi', 'cách hồi hướng công đức', 'hồi hướng công đức')
  ) {
    return `**Nam Mô A Di Đà Phật.**

Về đạo lý **"Tâm tịnh ắt cõi Phật tịnh"**, cách hóa giải tâm hoài nghi và phương pháp **Hồi hướng công đức** rộng lớn:

**Trích Đoạn Kinh Điển Soi Chiếu:**
> *"Tùy kỳ tâm tịnh, tắc Phật độ tịnh."*
> *(Tùy theo tâm mình thanh tịnh đến đâu thì cõi Phật thanh tịnh hiện tiền đến đó).*
*(Trích: Kinh Duy Ma Cật)*

> *"Nguyện đem công đức này, trang nghiêm Phật Tịnh Độ, trên đền bốn ơn nặng, dưới cứu khổ tam đồ."*
*(Trích: Kệ Hồi Hướng Tịnh Độ Tông)*

**Luận Giải & Dẫn Ý Sâu Sắc:**
1. **Sống Như Ở Cực Lạc Ngay Giữa Ta-bà:**
   - Khi tâm còn tham lam, sân giận, đố kỵ thì dù ở lầu cao gác tía cũng là đang ở trong lửa địa ngục, ngạ quỷ. Khi tâm buông xả, từ bi, tràn ngập câu Phật hiệu thì ngay giữa chợ đời ồn ào cũng hóa thành liên trì thanh mát.
2. **Hóa Giải Hoài Nghi:**
   - Hoài nghi sinh ra do thiếu văn tư (nghe và suy ngẫm kinh điển) và do nghiệp chướng che mờ. Hãy đọc kỹ lời Phật Thích Ca tuyên thệ bằng tướng "Quảng trường thiệt" (lưỡi rộng dài trùm khắp tam thiên đại thiên thế giới) trong *Kinh A Di Đà* và chiêm nghiệm gương vãng sinh có thật của chư Tổ để củng cố chánh tín.
3. **Pháp Hồi Hướng Viên Mãn:**
   - Một giọt nước nếu để riêng sẽ mau khô cạn; nhưng nếu đem giọt nước ấy hòa vào biển cả (hồi hướng cho khắp pháp giới chúng sinh và cầu sinh Tịnh Độ) thì giọt nước ấy sẽ vĩnh viễn không bao giờ cạn!

**Lộ Trình Hành Trì Chuyển Hóa:**
- **Bước 1:** Sau mỗi thời niệm Phật hoặc mỗi việc thiện làm trong ngày, chắp tay đọc bài kệ Hồi Hướng với tâm lượng bao trùm cả vũ trụ.
- **Bước 2:** Cầu nguyện riêng cho cửu huyền thất tổ, cha mẹ và những người từng làm khổ mình đều được kết duyên lành với Phật pháp.`;
  }

  // 3.8. ad-11 & ad-12: Đới nghiệp vãng sinh & Chín phẩm sen vàng (Cửu phẩm liên hoa)
  if (
    has('đới nghiệp vãng sinh', 'mang nghiệp vãng sinh', 'chín phẩm sen', 'cửu phẩm liên hoa', 'thượng phẩm vãng sinh')
  ) {
    return `**Nam Mô A Di Đà Phật.**

Về giáo lý **"Đới Nghiệp Vãng Sinh"** và **"Chín Phẩm Sen Vàng (Cửu Phẩm Liên Hoa)"**:

**Trích Đoạn Kinh Điển Soi Chiếu:**
> *"Phàm phu mang theo nghiệp cũ (Đới nghiệp) nhờ sức Tín Nguyện trì danh mà sinh về Cực Lạc; hoa sen nở ra liền chứng ngôi Bất Thối Chuyển."*
*(Trích: Kinh Quán Vô Lượng Thọ - Thập Lục Quán Kinh)*

> *"Chín phẩm sen vàng chia làm Thượng, Trung, Hạ; tùy theo tâm chí thành, giới hạnh và công đức tu thiện mà cảm ứng phẩm vị tương ưng."*
*(Trích: Kinh Quán Vô Lượng Thọ)*

**Luận Giải & Dẫn Ý Sâu Sắc:**
1. **Hiểu Đúng Về "Đới Nghiệp Vãng Sinh":**
   - Giống như cây tre có con sâu đục bên trong: nếu muốn bắt con sâu phải bổ dọc từng đốt tre ra thì cực kỳ khó (như tự lực đoạn sạch phiền não trong ba cõi); nhưng pháp môn Tịnh Độ dạy con sâu chỉ cần đục thủng vách ống tre chui thẳng ra ngoài (Hoành siêu tam giới – mang theo nghiệp cũ về nương tựa Phật A Di Đà trước, rồi ở cõi Cực Lạc nghiệp tự tiêu).
   - **Lưu ý cốt tử:** Chỉ được mang *Cựu nghiệp* (nghiệp lỡ tạo trong quá khứ đã biết sám hối), tuyệt đối không được cố tình tạo *Tân nghiệp* (biết ác mà cứ làm rồi ỷ lại vào Phật).
2. **Làm Sao Đạt Thượng Phẩm Vãng Sinh?**
   - Trong *Quán Kinh*, Phật dạy người muốn sinh Thượng Phẩm phải cụ túc: (1) Hiếu dưỡng phụ mẫu, phụng sự sư trưởng; (2) Tâm từ bi không sát hại, tu Thập Thiện Nghiệp; (3) Phát tâm Bồ-đề sâu rộng, chí thành niệm Phật.

**Lộ Trình Hành Trì Chuyển Hóa:**
- **Bước 1:** Đoạn trừ lỗi lầm hiện tại theo gương Liễu Phàm và Du Tịnh Ý để nâng cao phẩm vị hoa sen của chính mình.
- **Bước 2:** Giữ tâm khiêm hạ, từ bi với muôn loài, niệm Phật không gián đoạn.`;
  }

  // =========================================================================
  // 4. KINH ĐIỂN CĂN BẢN (ĐẦY ĐỦ 12 CÂU HỎI TRỌNG TÂM)
  // =========================================================================

  // 4.1. kd-1: Kinh Pháp Cú Kệ 1 & 2
  if (
    has('pháp cú', 'kệ 1', 'kệ 2', 'ý dẫn đầu', 'ý làm chủ') ||
    (has('song yếu') && has('kinh'))
  ) {
    return `**Nam Mô A Di Đà Phật.**

Về lời dạy cốt tủy trong Kệ 1 & 2 Phẩm Song Yếu - *Kinh Pháp Cú* và mối liên hệ mật thiết với câu chuyện của Du Tịnh Ý Công:

**Trích Đoạn Kinh Điển Soi Chiếu:**
> **Kệ 1:**
> *"Ý dẫn đầu các pháp, Ý làm chủ, ý tạo. Nếu với ý ô nhiễm, Nói năng hay hành động, Khổ não bước theo sau, Như xe chân vật kéo."*
>
> **Kệ 2:**
> *"Ý dẫn đầu các pháp, Ý làm chủ, ý tạo. Nếu với ý thanh tịnh, Nói năng hay hành động, An lạc bước theo sau, Như bóng không rời hình."*
*(Trích: Kinh Pháp Cú - Phẩm Song Yếu)*

**Luận Giải & Dẫn Ý Sâu Sắc:**
1. **Ý Là Vị Vua Chỉ Huy Muôn Pháp:**
   - Hai bài kệ mở đầu toàn bộ *Kinh Pháp Cú* là bản tuyên ngôn tối thượng của đạo Phật: Mọi họa phúc, khổ vui trong đời người không phải do thần linh ban thưởng hay trừng phạt, mà là cái bóng đi theo sau hình bóng của **Ý niệm**.
2. **Minh Chứng Sống Động Từ Cuộc Đời Du Tịnh Ý Công:**
   - Nửa đời đầu của Du Đô chính là hiện thân của **Kệ số 1**: bề ngoài lập hội Văn Xương, phóng sinh, nhưng trong tâm ý chứa đầy ô nhiễm (tật đố, háo danh, châm biếm, tà niệm), nên tai họa khổ não kéo theo sau nặng nề như bánh xe lăn theo chân con bò kéo (9 con chết 7, vợ mù, nghèo túng).
   - Nửa đời sau khi đổi hiệu là **Tịnh Ý Đạo Nhân** chính là hiện thân của **Kệ số 2**: khi ông dùng câu Phật hiệu gột rửa ý niệm trở nên thuần tịnh, an lạc và phước báo lập tức theo sau như bóng không rời hình (đỗ Tiến sĩ, tìm lại con trai A Côi, mắt vợ sáng lại, thọ 88 tuổi).

**Lộ Trình Hành Trì Chuyển Hóa:**
- **Bước 1:** Trước mỗi lời nói hay hành động, hãy soi lại "động cơ ý niệm" đằng sau là thanh tịnh hay ô nhiễm.
- **Bước 2:** Nuôi dưỡng tâm từ bi, tùy hỷ và biết ơn mỗi ngày.`;
  }

  // 4.2. kd-2: Kinh Thập Thiện Nghiệp Đạo
  if (
    has('thập thiện', '10 điều lành', '10 nghiệp lành', 'thân 3', 'khẩu 4', 'ý 3')
  ) {
    return `**Nam Mô A Di Đà Phật.**

Trong *Kinh Thập Thiện Nghiệp Đạo*, Đức Phật giảng cho Long Vương vì sao mười nghiệp lành là đại địa nâng đỡ toàn bộ phước báo trời người và quả vị Phật Đà, và vì sao Ý nghiệp là gốc rễ:

**Trích Đoạn Kinh Điển Soi Chiếu:**
> *"Này Long Vương! Bồ Tát có một pháp có thể đoạn trừ tất cả các khổ trong ác đạo. Một pháp ấy là gì? Chính là ngày đêm thường niệm, tư duy, quán sát pháp Thập Thiện."*
*(Trích: Kinh Thập Thiện Nghiệp Đạo)*

> *"Thập thiện nghiệp là cội rễ của an lạc thế gian và giải thoát xuất thế gian. Trong mười nghiệp ấy, Ý nghiệp là cội nguồn chỉ huy tất cả."*
*(Trích: Yếu chỉ Kinh Thập Thiện)*

**Luận Giải & Dẫn Ý Sâu Sắc:**
1. **Cấu Trúc Mười Nghiệp Lành (Thân 3 - Khẩu 4 - Ý 3):**
   - **Thân nghiệp (3):** Không sát sinh (trưởng dưỡng lòng từ, được quả trường thọ) - Không trộm cắp (quả giàu sang bền vững) - Không tà dâm (gia đạo hòa thuận trinh khiết).
   - **Khẩu nghiệp (4):** Không nói dối - Không nói lời thêu dệt phù phiếm - Không nói lời đâm thọc chia rẽ hai chiều - Không nói lời thô ác mắng nhiếc.
   - **Ý nghiệp (3):** Không tham lam - Không sân hận - Không tà kiến si mê (tin sâu nhân quả).
2. **Tại Sao Ý Nghiệp Là Gốc Rễ Sai Khiến Tất Cả?**
   - Thân và Miệng chỉ là công cụ thừa hành; Ý thức mới là ông chủ ra lệnh. Nếu giữ được 3 nghiệp của Ý (Vô tham, Vô sân, Chánh kiến) thì 3 nghiệp của Thân và 4 nghiệp của Khẩu tự nhiên thanh tịnh viên mãn!

**Lộ Trình Hành Trì Chuyển Hóa:**
- **Bước 1:** Lấy 3 nghiệp của Ý (Không tham - Không sân - Tin sâu nhân quả) làm kim chỉ nam soi xét mỗi tối trong sổ Công Quá Cách.`;
  }

  // 4.3. kd-3 & kd-7: Quy luật nhân quả ba đời & Nghiệp (Karma) có chuyển hóa được không?
  if (
    has('nhân quả ba đời', 'người hiền gặp nạn', 'kẻ ác giàu sang', 'ở hiền gặp lành', 'tại sao làm lành vẫn khổ', 'nghiệp (karma) là gì', 'bản án tử hình cố định')
  ) {
    return `**Nam Mô A Di Đà Phật.**

Về bản chất của **Nghiệp (Karma)**, quy luật **Nhân quả ba đời (Tam thế nhân quả)** và vì sao người hiền đôi khi gặp trắc trở còn kẻ ác tạm thời giàu sang:

**Trích Đoạn Kinh Điển Soi Chiếu:**
> *"Dục tri tiền thế nhân, kim sinh thọ giả thị.*
> *Dục tri lai thế quả, kim sinh tác giả thị."*
> *(Muốn biết nhân kiếp trước, nhìn quả kiếp này chịu. Muốn biết quả kiếp sau, nhìn việc kiếp này làm).*
*(Trích: Kinh Tam Thế Nhân Quả)*

> *"Nghiệp do tâm tạo, nghiệp cũng do tâm chuyển. Tâm như người thợ vẽ, vẽ ra muôn cõi giới."*
*(Trích: Kinh Hoa Nghiêm)*

**Luận Giải & Dẫn Ý Sâu Sắc:**
1. **Nhân Quả Thông Ba Đời (Hiện Báo - Sinh Báo - Hậu Báo):**
   - **Kẻ ác hiện tại giàu sang:** Là vì kiếp trước họ từng gieo nhân đại bố thí nên phước cũ đang trổ quả; việc ác họ làm hôm nay đang âm thầm rút cạn ngân hàng phước báu ấy. Khi phước cũ vừa hết mà ác nghiệp chín muồi thì tai họa ập xuống không sao cứu vãn.
   - **Người hiền hiện tại gặp trắc trở:** Là vì đang trả nốt món nợ ác nghiệp từ quá khứ. Nhờ hiện tại biết tu tâm hành thiện nên "Trọng báo khinh thọ" (quả báo nặng đã được giảm thành nhẹ, như đáng lẽ mất mạng thì chỉ bị hao tài hoặc ốm nhẹ).
2. **Nghiệp Tuyệt Đối Không Phải Là Bản Án Tử Hình Cố Định:**
   - Trong đạo Phật không có "Thuyết định mệnh" (Fatalism). Nghiệp (Karma) dịch nghĩa là "hành động có tác ý lặp đi lặp lại". Giống như một nắm muối bỏ vào ly nước nhỏ thì mặn chát, nhưng nếu ta đổ nắm muối ấy vào dòng sông Hằng mênh mông của công đức thiện lành (như Viên Liễu Phàm làm 3.000 và 10.000 việc thiện) thì vị mặn của nghiệp cũ lập tức loãng tan!

**Lộ Trình Hành Trì Chuyển Hóa:**
- **Bước 1:** Khi gặp trắc trở, hãy mỉm cười hoan hỷ: *"May quá, mình lại vừa trả xong một món nợ cũ!"*.
- **Bước 2:** Tuyệt đối không thối tâm làm lành, tiếp tục gieo nhân thiện mỗi ngày.`;
  }

  // 4.4. kd-4 & kd-6: Tứ Diệu Đế & Bát Chánh Đạo giữa áp lực cơm áo gạo tiền và chữa lành tổn thương
  if (
    has('tứ diệu đế', 'bát chánh đạo', 'chánh kiến', 'chánh tư duy', 'khổ tập diệt đạo', 'chữa lành những nỗi đau mất mát')
  ) {
    return `**Nam Mô A Di Đà Phật.**

Về cách áp dụng **Tứ Diệu Đế** và **Bát Chánh Đạo (Chánh Kiến, Chánh Tư Duy)** để chữa lành tổn thương mất mát và giữ tâm bình an giữa áp lực cơm áo gạo tiền:

**Trích Đoạn Kinh Điển Soi Chiếu:**
> *"Này các Tỳ-kheo, xưa cũng như nay, Như Lai chỉ tuyên thuyết một điều duy nhất: Khổ và Sự Diệt Khổ."*
*(Trích: Kinh Trung Bộ - Lời Đức Thế Tôn)*

> *"Đây là Bát Chánh Đạo đưa đến tịch tịnh, thắng trí, giác ngộ, Niết-bàn: Chánh Kiến, Chánh Tư Duy, Chánh Ngữ, Chánh Nghiệp, Chánh Mạng, Chánh Tinh Tấn, Chánh Niệm, Chánh Định."*
*(Trích: Kinh Chuyển Pháp Luân)*

**Luận Giải & Dẫn Ý Sâu Sắc:**
1. **Chữa Lành Tổn Thương Bằng Bốn Phương Thuốc Tứ Diệu Đế:**
   - **Khổ Đế (Bắt bệnh):** Dám nhìn thẳng vào nỗi đau mất mát, thất bại hay phản bội mà không trốn tránh. Hiểu rằng bản chất của thế gian là vô thường, cầu bất đắc khổ, ái biệt ly khổ.
   - **Tập Đế (Tìm nguyên nhân):** Cội rễ làm ta đau đớn không phải là hoàn cảnh bên ngoài, mà là **tâm chấp thủ, cưỡng cầu và kỳ vọng** muốn vạn vật phải theo ý mình.
   - **Diệt Đế (Niềm hy vọng sáng ngời):** Ngay khi buông xuống sự chấp trước, nỗi khổ lập tức chấm dứt, tâm trở về trạng thái an nhiên tịch tĩnh.
   - **Đạo Đế (Phác đồ điều trị):** Thực hành Bát Chánh Đạo trong từng hơi thở và công việc.
2. **Thực Hành Chánh Kiến & Chánh Tư Duy Giữa Áp Lực Mưu Sinh:**
   - **Chánh Kiến:** Hiểu rõ nhân quả trong công việc – làm việc tận tâm, trung thực (Chánh Mạng) thì tài lộc bền vững; gian dối chụp giật thì trước được sau mất.
   - **Chánh Tư Duy:** Suy nghĩ hướng về sự buông xả, vô sân (không thù hận đối thủ) và vô hại (cùng thắng, lợi người lợi mình).

**Lộ Trình Hành Trì Chuyển Hóa:**
- **Bước 1:** Chia tách giữa "Nỗ lực hết mình ở nhân" và "Bình thản đón nhận ở quả".
- **Bước 2:** Giữ Chánh Ngữ và Chánh Nghiệp ngay tại nơi làm việc.`;
  }

  // 4.5. kd-5: Buông xả sân hận khi bị vu khống, xúc phạm & Kinh Pháp Cú Kệ 222
  if (
    has('giận', 'sân', 'bực mình', 'nóng tính', 'oán hận', 'tha thứ', 'bị chửi', 'xúc phạm', 'vu khống', 'hiểu lầm')
  ) {
    return `**Nam Mô A Di Đà Phật.**

Về cách quán chiếu để tâm không sinh oán hận khi bị người khác vu khống, hiểu lầm, xúc phạm hay đối xử bất công:

**Trích Đoạn Kinh Điển Soi Chiếu:**
> *"Ai ngăn được cơn giận,*
> *Như dừng xe đang lăn,*
> *Ta gọi người đánh xe,*
> *Kẻ khác chỉ cầm cương."*
*(Trích: Kinh Pháp Cú - Kệ số 222, Phẩm Phẫn Nộ)*

> *"Người xưa nói: Chịu nhục là đang tiêu nghiệp, nhận lỗi là đang tích phước. Kẻ vu khống ta chính là thiện tri thức đến giúp ta quét sạch tội chướng từ vô thủy."*
*(Trích: Liễu Phàm Tứ Huấn & Cổ Đức Khai Thị)*

**Luận Giải & Dẫn Ý Sâu Sắc:**
1. **Bốn Quán Chiếu Hóa Giải Oan Ức & Sân Hận:**
   - **Quán Nhân Quả Ba Đời:** Không có ngọn gió nào vô tình thổi tới. Hôm nay ta bị vu khống oan ức, ắt là kiếp xưa hoặc lúc vô tình ta từng nói lời làm tổn thương người khác. Nay hoan hỷ chịu đựng tức là xé bỏ tờ giấy nợ vĩnh viễn!
   - **Quán Món Quà Không Nhận:** Đức Phật từng hỏi người Bà-la-môn mắng Ngài: *"Nếu ông mang quà tặng người khác mà người ấy không nhận, món quà thuộc về ai?"* – *"Thuộc về người mang tặng"*. Lời mắng chửi vu khống cũng vậy, nếu tâm đạo hữu như hư không chẳng đón nhận thì ác nghiệp ấy quay về chính người nói.
   - **Quán Lòng Bi Mẫn:** Người đang vu khống, giận dữ với ta thực chất là người đang bị ngọn lửa tham-sân-si thiêu đốt khổ sở. Hãy thương xót sự mê lầm của họ thay vì oán ghét.

**Lộ Trình Hành Trì Chuyển Hóa:**
- **Bước 1 (Tịnh Khẩu 10 Giây):** Tuyệt đối không đôi co, trả đũa ngay lúc cơn giận đang bốc lên.
- **Bước 2 (Chuyển Niệm Bằng Hồng Danh):** Hít sâu, niệm thầm 10 câu *Nam Mô A Di Đà Phật* theo pháp Thập Niệm Ký Số.
- **Bước 3 (Thời Gian Minh Chứng):** Như Viên Liễu Phàm dạy: Cây ngay không sợ chết đứng, giữ tâm trong sạch thì trời đất quỷ thần tự nhiên chứng giám và bảo hộ.`;
  }

  // 4.6. kd-8: Tứ Chánh Cần
  if (
    has('tứ chánh cần', 'ngăn ác chưa sinh', 'đoạn ác đã sinh')
  ) {
    return `**Nam Mô A Di Đà Phật.**

Về pháp môn **Tứ Chánh Cần** – bốn sự tinh tấn chân chánh trong việc canh chừng và chuyển hóa ý niệm mỗi ngày:

**Trích Đoạn Kinh Điển Soi Chiếu:**
> *"Bốn Chánh Cần là gì? Một là ngăn ngừa các ác pháp chưa sinh không cho phát sinh; hai là đoạn trừ các ác pháp đã sinh; ba là làm phát sinh các thiện pháp chưa sinh; bốn là tăng trưởng các thiện pháp đã sinh đến viên mãn."*
*(Trích: Kinh Đại Niệm Xứ & Kinh Tương Ưng Bộ)*

**Luận Giải & Dẫn Ý Sâu Sắc:**
1. **Sự Kết Nối Giữa Tứ Chánh Cần Với Liễu Phàm & Du Tịnh Ý:**
   - **Ngăn ác chưa sinh (Phòng hộ):** Giữ tâm chánh niệm, khiêm tốn, tránh xa các duyên xấu gây khởi tham sân.
   - **Đoạn ác đã sinh (Tùy tâm nhi cải):** Khi một niệm đố kỵ, sân hận hay tà dâm vừa chớm khởi (như Du Tịnh Ý Công), lập tức dùng câu *Nam Mô A Di Đà Phật* chặt đứt ngay tại gốc.
   - **Khơi thiện chưa sinh (Phát nguyện):** Chủ động phát nguyện làm lành mỗi ngày như Viên Liễu Phàm lập nguyện 3.000 việc thiện.
   - **Nuôi dưỡng thiện đã sinh (Kiên trì & Hồi hướng):** Giữ tâm vô cầu, không khoe khoang để hạt giống thiện lớn thành đại thụ Bồ-đề.

**Lộ Trình Hành Trì Chuyển Hóa:**
- **Bước 1:** Áp dụng 4 ô kiểm điểm này vào sổ **Công Quá Cách** mỗi tối trước khi đi ngủ.`;
  }

  // 4.7. kd-9: Quán Vô Thường (Anicca)
  if (
    has('quán vô thường', 'vô thường', 'anicca', 'sợ hãi già chết', 'biến cố cuộc đời')
  ) {
    return `**Nam Mô A Di Đà Phật.**

Về pháp **Quán Chiếu Vô Thường (Anicca)** giúp giải thoát con người khỏi tâm dính mắc, sợ hãi và đau khổ trước các biến cố cuộc đời:

**Trích Đoạn Kinh Điển Soi Chiếu:**
> *"Các hành là vô thường, là pháp sinh diệt. Sinh rồi lại diệt, diệt hết sinh tử ấy chính là đại an lạc."*
*(Trích: Kinh Đại Bát Niết Bàn)*

> *"Tất cả pháp hữu vi / Như mộng, huyễn, bọt, bóng / Như sương cũng như chớp / Hãy quán chiếu như thế."*
*(Trích: Kinh Kim Cang Bát Nhã Ba La Mật)*

**Luận Giải & Dẫn Ý Sâu Sắc:**
1. **Vô Thường Không Phải Là Bi Quan, Mà Là Cánh Cửa Của Hy Vọng:**
   - Nếu vạn vật là "Thường hằng bất biến" thì người nghèo sẽ mãi nghèo, người khổ sẽ mãi khổ, người mang nghiệp nặng như Du Đô hay mệnh ngắn như Liễu Phàm sẽ không bao giờ thay đổi được số phận!
   - Chính nhờ định luật **Vô Thường** (vạn pháp biến dịch theo nhân duyên), nên khổ đau hôm nay rồi cũng sẽ qua đi, và chỉ cần ta gieo nhân thiện mới thì vận mệnh đen tối nhất cũng có thể chuyển hóa thành tươi sáng!
2. **Buông Bỏ Chấp Thủ:**
   - Khi thấu hiểu thân xác, tiền tài, danh vọng và các mối quan hệ đều sinh diệt từng sát-na, ta sẽ trân quý từng phút giây bên người thương mà không còn chiếm hữu hay tuyệt vọng khi hợp tan.

**Lộ Trình Hành Trì Chuyển Hóa:**
- **Bước 1:** Khi gặp điều như ý (thành công, khen ngợi), nhắc tâm: *"Điều này cũng vô thường"* để không kiêu mạn.
- **Bước 2:** Khi gặp điều bất như ý (thất bại, mất mát), nhắc tâm: *"Cơn mưa nào rồi cũng tạnh"* để giữ vững bình an.`;
  }

  // 4.8. kd-10: Lục Độ Ba La Mật
  if (
    has('lục độ', 'ba la mật', 'ba-la-mật', 'sáu pháp ba-la-mật', 'bố thí, trì giới')
  ) {
    return `**Nam Mô A Di Đà Phật.**

Về cách ứng dụng **Lục Độ Ba-la-mật** (Sáu chiếc đò đưa sang bờ giác ngộ) ngay trong đời sống gia đình và công việc hàng ngày:

**Trích Đoạn Kinh Điển Soi Chiếu:**
> *"Bồ Tát thực hành Lục Độ Ba-la-mật: Bố thí để độ tâm xan tham, Trì giới để độ tâm hủy phạm, Nhẫn nhục để độ tâm sân hận, Tinh tấn để độ tâm giải đãi, Thiền định để độ tâm tán loạn, Bát nhã để độ tâm ngu si."*
*(Trích: Kinh Đại Bát Nhã & Đại Trí Độ Luận)*

**Luận Giải & Ứng Dụng Thực Tiễn:**
1. **Bố Thí Ba-la-mật:** Không chỉ là cho tiền (Tài thí), mà trong gia đình và công sở hãy cho đi sự lắng nghe, nụ cười ấm áp, lời hướng dẫn tận tình (Pháp thí) và sự bao dung không làm ai sợ hãi (Vô úy thí).
2. **Trì Giới Ba-la-mật:** Giữ trọn đạo đức nghề nghiệp, chung thủy vợ chồng, giữ 5 giới và 10 điều lành.
3. **Nhẫn Nhục Ba-la-mật:** Kiên nhẫn trước áp lực công việc, nhẫn nhịn khi người thân nóng nảy để bảo toàn lửa ấm gia đình.
4. **Tinh Tấn Ba-la-mật:** Bền bỉ sửa lỗi và tích thiện mỗi ngày như Viên Liễu Phàm suốt 30 năm không gián đoạn.
5. **Thiền Định Ba-la-mật:** Giữ tâm bất động, tỉnh táo trước thị phi khen chê.
6. **Trí Tuệ (Bát Nhã) Ba-la-mật:** Làm mọi việc thiện với tâm "Tam luân không tịch" – không chấp công, không cầu danh.

**Lộ Trình Hành Trì Chuyển Hóa:**
- **Bước 1:** Chọn 1 trong 6 pháp mà mình đang yếu nhất (ví dụ: Nhẫn nhục hoặc Bố thí lời nói ái ngữ) để rèn luyện trọng tâm trong tuần này.`;
  }

  // 4.9. kd-11: Kinh Nhất Dạ Hiền Giả - An trú giây phút hiện tại
  if (
    has('nhất dạ hiền giả', 'quá khứ không truy tìm', 'tương lai không ước vọng', 'giây phút hiện tại', 'an trú hiện tại')
  ) {
    return `**Nam Mô A Di Đà Phật.**

Về bài kệ tuyệt tác trong *Kinh Nhất Dạ Hiền Giả* và nghệ thuật an trú vững chãi trong giây phút hiện tại:

**Trích Đoạn Kinh Điển Soi Chiếu:**
> *"Quá khứ không truy tìm,*
> *Tương lai không ước vọng,*
> *Quá khứ đã đoạn tận,*
> *Tương lai lại chưa đến,*
> *Chỉ có pháp hiện tại,*
> *Tuệ quán chính ở đây."*
*(Trích: Kinh Trung Bộ - Kinh Nhất Dạ Hiền Giả)*

**Luận Giải & Dẫn Ý Sâu Sắc:**
1. **Vì Sao Con Người Luôn Mệt Mỏi Dù Đang Ngồi Yên?**
   - Đa số khổ đau của con người đến từ hai ngọn lửa: **Hối tiếc, dằn vặt chuyện quá khứ** (đã chết rồi) và **Lo âu, sợ hãi chuyện tương lai** (chưa sinh ra). Tâm bị kéo căng giữa hai đầu hư ảo nên đánh mất sự sống nhiệm mầu ngay giây phút hiện tại.
2. **Làm Chủ Hiện Tại Là Làm Chủ Tương Lai:**
   - Trong lý nhân quả của *Liễu Phàm Tứ Huấn*, tương lai không nằm ở ngày mai, mà được quyết định bởi **tâm niệm hiện tiền (Hiện tại nhất niệm)**. Khi đạo hữu trọn vẹn tỉnh thức, hiền thiện và an tịnh ngay trong hơi thở này, quá khứ được chuyển hóa và tương lai tự khắc tốt lành!

**Lộ Trình Hành Trì Chuyển Hóa:**
- **Bước 1:** Khi ăn cơm biết rõ đang ăn cơm; khi làm việc trọn tâm vào công việc; khi niệm Phật trọn lòng vào câu Phật hiệu.
- **Bước 2:** Mỗi khi tâm chạy về chuyện cũ hay lo chuyện mai sau, hãy mỉm cười thở vào một hơi sâu để kéo tâm về lại thân này.`;
  }

  // 4.10. kd-12: Chữ Hiếu & Kinh Báo Ân Cha Mẹ
  if (
    has('hiếu', 'cha mẹ', 'báo hiếu', 'kinh báo ân', 'phụ mẫu')
  ) {
    return `**Nam Mô A Di Đà Phật.**

Về đạo hiếu rốt ráo theo *Kinh Báo Ân Cha Mẹ* và lời dạy của chư Phật, chư Tổ:

**Trích Đoạn Kinh Điển Soi Chiếu:**
> *"Cùng tột điều thiện không gì hơn Hiếu. Cùng tột điều ác không gì hơn Bất Hiếu."*
*(Trích: Kinh Nhẫn Nhục)*

> *"Dẫu vai hữu cõng cha, vai tả cõng mẹ, đi quanh núi Tu-di trăm ngàn kiếp đến máu chảy ngập mắt cá chân, cũng chưa đền đáp được công ơn sinh thành dưỡng dục."*
*(Trích: Kinh Báo Ân Cha Mẹ)*

> *"Kính trọng tôn trưởng, hiếu thuận cha mẹ là gốc lớn của muôn ngàn phước đức."*
*(Trích: Liễu Phàm Tứ Huấn - Thiên 3: Tích Thiện Chi Phương)*

**Luận Giải & Ba Bậc Báo Hiếu Trong Phật Giáo:**
1. **Tiểu Hiếu (Dưỡng thân):** Cung cấp cơm áo, thuốc men, chăm sóc chu đáo khi cha mẹ già yếu đau bệnh.
2. **Trung Hiếu (Dưỡng chí & Dưỡng tâm):** Luôn giữ sắc mặt hòa vui, lời nói dịu dàng lễ phép (sắc nan), sống lương thiện đàng hoàng để cha mẹ an lòng, tự hào.
3. **Đại Hiếu Rốt Ráo (Dưỡng tuệ mạng):** Khéo léo khuyên nhủ cha mẹ tin sâu nhân quả, bỏ ác làm lành, ăn chay phóng sinh và niệm Phật A Di Đà cầu sinh Tây Phương Cực Lạc. Nếu cha mẹ đã quá vãng, người con tự mình tu tâm tích đức, trì danh niệm Phật rồi đem công đức ấy hồi hướng cho cha mẹ siêu sinh Tịnh Độ.

**Lộ Trình Hành Trì Chuyển Hóa:**
- **Bước 1:** Hôm nay hãy gọi điện hoặc nói lời hỏi thăm ấm áp, dịu dàng với cha mẹ ("Cha mẹ tại đường như Phật tại thế").
- **Bước 2:** Mỗi tối niệm Phật đều dành riêng một phần công đức cầu nguyện cho cha mẹ thân tâm an lạc, huệ mạng tăng trưởng.`;
  }

  // =========================================================================
  // 5. CÁC VẤN ĐỀ ĐỜI SỐNG & TÂM LÝ CHUYÊN SÂU (25+ CHỦ ĐỀ THỰC TẾ)
  // =========================================================================

  // 5.1. Thiền định: tê chân, buồn ngủ, vọng tưởng
  if (
    has('tê chân', 'đau lưng', 'buồn ngủ', 'hôn trầm', 'trạo cử', 'ngồi thiền thế nào', 'tư thế thiền', 'cách ngồi thiền')
  ) {
    return `**Nam Mô A Di Đà Phật.**

Về phương pháp tọa thiền và cách vượt qua các chướng ngại trên bồ đoàn (tê chân, đau lưng, hôn trầm buồn ngủ, trạo cử vọng tưởng):

**Trích Đoạn Kinh Điển Soi Chiếu:**
> *"Cuồng tâm nhược tức, tức tức bồ đề."*
> *(Tâm điên đảo lăng xăng nếu dừng lại được, ngay nơi dừng lại đó chính là Bồ-đề sáng tỏ).*
*(Trích: Kinh Thủ Lăng Nghiêm)*

> *"Tri huyễn tức ly, bất tác phương tiện; ly huyễn tức giác, diệc vô tiệm thứ."*
> *(Biết vọng niệm là hư ảo liền lìa bỏ, không cần dùng mưu kế đè nén; lìa vọng niệm tức là giác ngộ).*
*(Trích: Kinh Viên Giác)*

**Luận Giải & Cách Khắc Phục Cụ Thể:**
1. **Xử Lý Tê Chân, Đau Lưng:**
   - Ngồi thẳng cột sống tự nhiên (kiết già, bán già hoặc xếp bằng trên đệm cao hơn mặt sàn 5-7cm để đầu gối chạm đất, giúp máu huyết lưu thông).
   - Khi chân tê: Đừng vội bực bội đồng hóa mình với cái đau. Hãy dùng tâm bình thản quan sát cảm giác tê như người khách qua đường; nếu tê quá mức thì xả chân nhẹ nhàng trong chánh niệm rồi xoa ấm hai bàn chân.
2. **Trị Bệnh Hôn Trầm (Buồn Ngủ, Gục Đầu):**
   - Mở mắt hé 1/3 nhìn xuống trước mặt 1.5m, hít sâu bằng mũi, quán tưởng một vầng ánh sáng trắng tinh khiết trên đỉnh đầu; nếu vẫn buồn ngủ thì đứng dậy đi kinh hành (thiền hành).
3. **Trị Bệnh Trạo Cử (Vọng Tưởng Lăng Xăng):**
   - Không cố sức đàn áp suy nghĩ (càng đè nén càng loạn), mà dùng pháp **Sổ Tức Quan** (đếm hơi thở từ 1 đến 10) hoặc **Thập Niệm Ký Số** niệm Phật để neo giữ tâm thức.

**Lộ Trình Hành Trì:**
- Bắt đầu từ 15–20 phút mỗi sáng sớm và trước khi ngủ tại mục **Thiền Định** của ứng dụng.`;
  }

  // 5.2. Tình yêu, thất tình, chia tay, duyên nợ tình cảm
  if (
    has('thất tình', 'chia tay', 'người yêu', 'phản bội', 'đau khổ vì tình', 'duyên nợ', 'tình duyên', 'cô đơn', 'lụy tình')
  ) {
    return `**Nam Mô A Di Đà Phật.**

Về nỗi đau tình cảm, sự chia ly, phản bội và cách chuyển hóa ái lụy dưới ánh sáng Duyên Khởi của Phật pháp:

**Trích Đoạn Kinh Điển Soi Chiếu:**
> *"Do ái sinh ưu, do ái sinh bố; ai thoát khỏi ái, không ưu không sợ."*
*(Trích: Kinh Pháp Cú - Kệ số 212, Phẩm Hỷ Ái)*

> *"Nhân duyên hội họp thì vạn sự thành; nhân duyên tan rã thì vạn vật hoại. Chấp vào cái bóng hợp tan của duyên trần chỉ tự chuốc lấy khổ lụy."*
*(Trích: Giáo lý Duyên Khởi)*

**Luận Giải & Dẫn Ý Sâu Sắc:**
1. **Thấu Hiểu Luật Duyên Khởi Trong Tình Cảm:**
   - Hai người gặp nhau là do nhân duyên và nợ nghiệp từ quá khứ. Khi món nợ ân tình đã trả xong, duyên tự nhiên khép lại. Cưỡng cầu giữ lại một người đã hết duyên giống như cố nắm chặt nắm cát khô – càng siết chặt cát càng chảy hết và làm đau bàn tay mình.
2. **Đừng Lấy Lỗi Lầm Của Người Khác Để Hành Hạ Chính Mình:**
   - Người rời bỏ hay phụ bạc ta thực chất đã giúp ta kết thúc sớm một mối nghịch duyên để ta không phải khổ đau suốt phần đời còn lại.
   - Theo *Liễu Phàm Tứ Huấn*, muốn có lương duyên chân chính, bền vững thì trước hết tự thân ta phải tu dưỡng đức hạnh, giữ tâm trong sáng, hiếu thảo cha mẹ và tích lũy âm đức. **"Tâm ta ở tầng mây nào sẽ gặp người ở tầng mây đó"**.

**Lộ Trình Hành Trì Chuyển Hóa (3 Bước Chữa Lành):**
- **Bước 1 (Chấp Nhận & Buông Xả):** Cho phép nỗi buồn đi qua tự nhiên mà không oán hận, không tự trách. Thầm chúc bình an cho người cũ để cắt đứt sợi dây oán kết.
- **Bước 2 (Quay Về Chăm Sóc Thân Tâm):** Dành thời gian báo hiếu cha mẹ, đọc kinh sách, tập thể thao và làm các việc thiện giúp người khổ hơn mình.
- **Bước 3 (Niệm Phật Tịnh Hóa Ái Nhiễm):** Mỗi khi kỷ niệm cũ ùa về gây nhói lòng, hãy đặt tay lên ngực, hít sâu và niệm 10 câu *Nam Mô Quán Thế Âm Bồ Tát* hoặc *Nam Mô A Di Đà Phật*.`;
  }

  // 5.3. Gia đình, hôn nhân, vợ chồng, con cái
  if (
    has('vợ', 'chồng', 'ngoại tình', 'ly hôn', 'mẹ chồng', 'con cái', 'dạy con', 'bất hòa gia đình', 'hôn nhân')
  ) {
    return `**Nam Mô A Di Đà Phật.**

Về đạo nghĩa vợ chồng, hóa giải bất hòa gia đình và phương pháp nuôi dạy con cái hiền tài theo gương cổ đức:

**Trích Đoạn Kinh Điển Soi Chiếu:**
> *"Vợ chồng con cái tụ hội trong một mái nhà đều do bốn mối nhân duyên từ tiền kiếp: Báo ân, Báo oán, Đòi nợ, Trả nợ."*
*(Trích: Lời Phật dạy về Nhân quả gia đạo)*

> *"Tích kim dị tử tôn, tử tôn vị tất năng thủ; tích thư dị tử tôn, tử tôn vị tất năng độc; bất như tích âm đức ư minh minh chi trung, dĩ vi tử tôn trường cửu chi kế."*
> *(Để tiền cho con, con chưa chắc giữ được; để sách cho con, con chưa chắc đọc được; chi bằng tích âm đức trong chốn u minh để làm kế lâu dài cho con cháu).*
*(Trích: Liễu Phàm Tứ Huấn & Tư Mã Ôn Công gia huấn)*

**Luận Giải & Dẫn Ý Sâu Sắc:**
1. **Hóa Giải Oán Kết Vợ Chồng:**
   - Nếu gặp người bạn đời nóng nảy, vô tâm hay lỗi đạo: đó là duyên "Đòi nợ" hoặc "Báo oán". Nếu ta dùng sân hận, chì chiết để đáp trả thì oán cũ chồng thêm oán mới.
   - Hãy học theo vợ chồng Viên Liễu Phàm: Lấy sự nhẫn nhịn, bao dung, ái ngữ và tự sửa mình trước làm gốc. Khi một người trong nhà thật sự chuyển hóa tâm tánh, từ trường an hòa ấy sẽ cảm hóa người kia.
2. **Bí Quyết Dạy Con Thành Tài (Như Con Trai Viên Thiên Khải & A Côi):**
   - Cha mẹ chính là "người thầy đầu tiên" và là "mảnh đất phước" của con. Khi cha mẹ giữ khẩu đức (không mắng chửi, không châm biếm như Du Đô lúc chưa ngộ), hiếu kính ông bà và năng làm việc thiện âm thầm, con cái tự nhiên ngoan ngoãn, thông tuệ.

**Lộ Trình Hành Trì Chuyển Hóa:**
- **Bước 1:** Giữ giới "Ái ngữ" trong gia đình – nói lời ấm áp, ghi nhận công sức của bạn đời và con cái thay vì chỉ trích.
- **Bước 2:** Gia đình cùng duy trì thói quen làm việc thiện, phóng sinh và niệm Phật mỗi ngày.`;
  }

  // 5.4. Tài lộc, làm ăn thất bại, nợ nần, sự nghiệp
  if (
    has('tiền tài', 'làm ăn thất bại', 'nợ nần', 'phá sản', 'nghèo khó', 'bế tắc công việc', 'cầu tài lộc', 'giàu sang', 'sự nghiệp', 'thất nghiệp', 'kinh doanh')
  ) {
    return `**Nam Mô A Di Đà Phật.**

Về con đường vượt qua khủng hoảng tài chính, nợ nần, bế tắc sự nghiệp và phương pháp kiến tạo tài lộc chân chánh theo Phật pháp:

**Trích Đoạn Kinh Điển Soi Chiếu:**
> *"Bố thí tài được quả báo giàu sang; bố thí pháp được quả báo thông minh trí tuệ; bố thí vô úy được quả báo khỏe mạnh sống lâu."*
*(Trích: Kinh điển Phật giáo về Tam Chủng Bố Thí)*

> *"Trăm ngàn toan tính khôn ngoan của con người, chẳng bằng một phần phước đức tự nhiên của đất trời ban tặng cho người có âm đức."*
*(Trích: Liễu Phàm Tứ Huấn)*

**Luận Giải & Dẫn Ý Sâu Sắc:**
1. **Vì Sao Càng Chạy Theo Tiền Bạc Mà Tài Lộc Vẫn Bế Tắc?**
   - Trong đạo Phật, tiền tài là **Quả**, còn **Bố Thí và Phụng Sự** là **Nhân**. Khi làm ăn thất bại hay nợ nần, đó là dấu hiệu phước báo tài lộc trong kho dự trữ đã vơi hoặc từng có nhân tổn phước (lừa dối, lãng phí, keo kiệt, bất hiếu).
   - Nếu lúc ngặt nghèo mà khởi tâm gian tham, làm ăn bất chính thì càng lún sâu vào vũng lầy nghiệp báo.
2. **Phương Pháp Xoay Chuyển Vận Tài Lộc Của Viên Liễu Phàm:**
   - **Lấy Chánh Mạng làm gốc:** Kinh doanh, làm việc bằng cái tâm chân thật, đặt lợi ích và sự an toàn của khách hàng/đối tác lên trên hết (*"Lợi người là Chân"*).
   - **Tích phước ngay khi chưa có tiền:** Như cô gái nghèo dâng 2 đồng tiền trong *Liễu Phàm Tứ Huấn*, khi đang nợ nần chưa có tiền bố thí, hãy bố thí bằng công sức, bằng nụ cười, bằng sự tận tụy trong công việc và lòng khiêm hạ (Quẻ Khiêm).

**Lộ Trình Hành Trì Chuyển Hóa:**
- **Bước 1 (Tiết Kiệm Tích Phước):** Trân quý từng hạt cơm, giọt nước, đồng tiền; không tiêu xài phung phí để bảo toàn phước lực.
- **Bước 2 (Tập Hạnh Bố Thí Nhỏ Đều Đặn):** Trích một phần rất nhỏ thu nhập giúp người cơ nhỡ hoặc phóng sinh với tâm chí thành.
- **Bước 3 (Kiên Trì Chánh Niệm):** Giữ tâm bình tĩnh sáng suốt, niệm Phật cầu trí tuệ để tìm ra hướng đi mới chân chánh.`;
  }

  // 5.5. Lo âu, trầm cảm, mất ngủ, bất an, áp lực tinh thần
  if (
    has('lo âu', 'trầm cảm', 'mất ngủ', 'bất an', 'sợ hãi', 'stress', 'áp lực', 'mệt mỏi', 'chán nản', 'tuyệt vọng', 'trống rỗng')
  ) {
    return `**Nam Mô A Di Đà Phật.**

Về cách hóa giải nỗi lo âu, trầm cảm, mất ngủ, sự bất an và áp lực tinh thần nặng nề:

**Trích Đoạn Kinh Điển Soi Chiếu:**
> *"Tâm không quái ngại (vướng bận); vì không quái ngại nên không có sợ hãi, xa lìa mọi mộng tưởng điên đảo, đạt đến cứu cánh Niết-bàn."*
*(Trích: Bát Nhã Ba La Mật Đa Tâm Kinh)*

> *"Ưng vô sở trụ nhi sinh kỳ tâm."*
> *(Nên không dính mắc vào bất cứ chỗ nào mà phát khởi tâm thanh tịnh).*
*(Trích: Kinh Kim Cang)*

**Luận Giải & Dẫn Ý Sâu Sắc:**
1. **Nguồn Gốc Của Sự Kiệt Sức Tâm Thức:**
   - Tâm lý lo âu, mất ngủ và trầm cảm sinh ra khi ta gồng mình gánh vác quá nhiều kỳ vọng, sợ mất mát, sợ phán xét và để cho hàng vạn suy nghĩ tiêu cực quay cuồng không ngừng nghỉ (tâm viên ý mã).
   - Theo *Kinh Lăng Nghiêm*, những nỗi sợ hãi và buồn tủi ấy chỉ là **"khách trần phiền não"** (người khách ghé trọ và hạt bụi bay trong nắng), còn Bản tâm chân thật của đạo hữu là ông chủ ngôi nhà vốn dĩ luôn bình an, sáng suốt và bất động.
2. **Phương Thuốc Dưỡng Tâm Từ Bi:**
   - Hãy dịu dàng và từ bi với chính bản thân mình trước tiên. Đừng đòi hỏi mình phải hoàn hảo, đừng tự dằn vặt những chuyện đã qua.

**Lộ Trình Hành Trì Chuyển Hóa (Pháp An Thần Mỗi Đêm):**
- **Bước 1 (Thở Bụng Buông Thư):** Nằm ngửa thả lỏng toàn thân từ đỉnh đầu xuống ngón chân; hít vào bụng phình nhẹ (4 giây), thở ra bụng xẹp êm (6 giây), buông hết mọi gánh nặng xuống mặt đất.
- **Bước 2 (Nghe Chuông Chánh Niệm & Niệm Phật):** Vào mục **Thiền Định** của ứng dụng, thỉnh 3 tiếng chuông trầm ấm và niệm thầm *Nam Mô A Di Đà Phật* từ 1 đến 10 theo hơi thở.
- **Bước 3 (Tiếp Xúc Thiên Nhiên & Làm Việc Thiện):** Ban ngày bước ra ánh nắng sớm, chăm sóc cây cối hoặc giúp đỡ một người khó khăn để khơi dậy nguồn năng lượng tích cực ấm áp.`;
  }

  // 5.6. Ăn chay, phóng sinh, sát sinh
  if (
    has('ăn chay', 'phóng sinh', 'sát sinh', 'ăn mặn', 'thịt chúng sinh')
  ) {
    return `**Nam Mô A Di Đà Phật.**

Về ý nghĩa chân thật của việc **Ăn chay, Phóng sinh** và giới trừ sát nghiệp theo kinh điển cùng lời dạy của Viên Liễu Phàm và Táo Thần:

**Trích Đoạn Kinh Điển Soi Chiếu:**
> *"Tất cả chúng sinh đều sợ gậy gộc, tất cả đều sợ cái chết. Lấy lòng mình suy ra lòng người, chớ nên giết hại, chớ bảo người giết."*
*(Trích: Kinh Pháp Cú - Kệ số 129, Phẩm Hình Phạt)*

> *"Trong các tội ác, sát sinh là nặng nhất; trong các công đức, phóng sinh không giết hại là đứng đầu."*
*(Trích: Đại Trí Độ Luận)*

**Luận Giải & Dẫn Ý Sâu Sắc:**
1. **Bài Học Phóng Sinh Chân Thật Từ Du Tịnh Ý Công:**
   - Táo Thần từng quở trách Du Đô: Tham gia hội phóng sinh chỉ để có tên trong danh sách với bạn bè, còn trong bếp nhà mình thì vẫn ngày ngày cắt cổ gà, mổ bụng cá, lòng không mảy may thương xót!
   - Phóng sinh chân thật bắt đầu từ **Phóng sinh trên bàn ăn và trong tâm niệm**: giảm bớt ăn thịt chúng sinh, không tự tay giết hại, không đặt mua con vật để người khác đi bắt (vì đặt mua trước sẽ kích thích người đánh bắt làm hại thêm nhiều sinh mạng).
2. **Ăn Chay Quan Trọng Nhất Là "Tâm Chay":**
   - Ăn chay trường hay ăn chay kỳ (2 ngày, 4 ngày, 10 ngày/tháng) đều rất quý báu tùy theo hoàn cảnh sức khỏe và gia đình, miễn là giữ tâm từ bi, không chấp ngã khinh chê người còn ăn mặn, và giữ cái miệng không "ăn thịt người" bằng lời nói cay độc!

**Lộ Trình Hành Trì Chuyển Hóa:**
- **Bước 1:** Tập ăn chay các ngày vía hoặc thập trai/lục trai với tâm hoan hỷ thương xót muôn loài.
- **Bước 2:** Khi gặp con vật sắp bị giết ngoài chợ, tùy duyên mua cứu thả về môi trường sống tự nhiên và niệm *Nam Mô A Di Đà Phật* quy y cho chúng.`;
  }

  // 5.7. Bệnh tật hiểm nghèo, sinh tử, cầu siêu, thai nhi
  if (
    has('ung thư', 'bệnh tật', 'sợ chết', 'cầu siêu', 'người mới mất', 'thai nhi', 'phá thai', '49 ngày', 'chết')
  ) {
    return `**Nam Mô A Di Đà Phật.**

Về cách đối diện bệnh tật hiểm nghèo, sự sinh tử, cầu siêu cho người mất và sám hối hóa giải nghiệp thai nhi:

**Trích Đoạn Kinh Điển Soi Chiếu:**
> *"Thân này như bọt nước, mạng như ngọn đèn trước gió. Tâm thanh tịnh buông xả vạn duyên thì tự tại vượt thoát sinh tử."*
*(Trích: Kinh Kim Cang & Kinh Bát Đại Nhân Giác)*

> *"Khi có bệnh nặng, hãy phát tâm đại sám hối, đem thân mạng giao phó trọn vẹn cho Đức Phật A Di Đà: Nếu thọ mạng còn thì bệnh mau lành để tu tiếp; nếu thọ mạng hết thì liền theo Phật về Tây Phương Cực Lạc."*
*(Trích: Ấn Quang Đại Sư Văn Sao)*

**Luận Giải & Khai Thị Cốt Tủy:**
1. **Ba Căn Nguyên Của Bệnh Tật & Cách Chữa:**
   - **Thân bệnh** (do thời tiết, ăn uống, sinh hoạt): Tuân thủ phác đồ điều trị của y bác sĩ.
   - **Tâm bệnh** (do uất ức, oán giận, lo âu lâu ngày): Chữa bằng sự tha thứ, buông xả và thiền định.
   - **Nghiệp bệnh** (do oan gia trái chủ, sát nghiệp tiền kiếp và hiện kiếp): Chữa bằng **Chí thành sám hối, ăn chay, phóng sinh, in kinh bố thí và chuyên niệm danh hiệu Phật A Di Đà / Quán Thế Âm Bồ Tát** hồi hướng cho các oan gia trái chủ.
2. **Cầu Siêu 49 Ngày & Sám Hối Thai Nhi:**
   - Theo *Kinh Địa Tạng*, trong 49 ngày sau khi mất (hoặc đối với các linh nhi bị bỏ rơi), nếu cha mẹ và người thân ăn chay, làm việc đại thiện, tụng kinh niệm Phật hồi hướng thì người mất được 7 phần công đức siêu thoát, người sống cũng tiêu trừ tội chướng nặng nề.

**Lộ Trình Hành Trì Chuyển Hóa:**
- **Bước 1:** Thành tâm đối trước Phật đài phát lồ sám hối lỗi lầm quá khứ, nguyện không tái phạm.
- **Bước 2:** Mỗi ngày trì niệm 1.000 câu *Nam Mô A Di Đà Phật* hồi hướng trực tiếp cho các oan gia trái chủ và hương linh sớm sinh về cõi lành.`;
  }

  // 5.8. Công sở, đồng nghiệp nói xấu, thị phi, tiểu nhân hãm hại
  if (
    has('đồng nghiệp', 'công sở', 'nói xấu', 'thị phi', 'tiểu nhân', 'hãm hại', 'đấu đá', 'sếp', 'cấp trên')
  ) {
    return `**Nam Mô A Di Đà Phật.**

Về cách ứng xử trí tuệ và bình an trước cảnh thị phi, đồng nghiệp nói xấu sau lưng hay tiểu nhân đố kỵ nơi công sở:

**Trích Đoạn Kinh Điển Soi Chiếu:**
> *"Người đời khen chê đều có định số; người quân tử chỉ sợ đức hạnh mình chưa dày, chẳng sợ người ngoài không biết đến mình."*
*(Trích: Liễu Phàm Tứ Huấn)*

> *"Như tảng đá kiên cố, không lay động trước gió; bậc trí tuệ an nhiên, giữa lời khen tiếng chê."*
*(Trích: Kinh Pháp Cú - Kệ số 81, Phẩm Hiền Trí)*

**Luận Giải & Dẫn Ý Sâu Sắc:**
1. **Nhìn Thị Phi Công Sở Qua Lăng Kính Liễu Phàm & Du Tịnh Ý:**
   - Khi bị người khác nói xấu hay cản trở, trước hết hãy quay vào trong tự xét (*"Hành hữu bất đắc, phản cầu chư kỷ"*): mình có từng vô tình kiêu ngạo, khoe tài hay thiếu khéo léo không? Nếu có thì lập tức sửa đổi theo đức Khiêm (Quẻ Địa Sơn Khiêm).
   - Nếu mình hoàn toàn ngay thẳng mà vẫn bị ganh ghét: Hãy mừng vì người nói xấu đang tự gánh lấy ác nghiệp khẩu đức và san sẻ phước báo của họ sang cho người nhẫn nhịn là ta!
2. **Bốn Nguyên Tắc Vàng Nơi Công Sở:**
   - **Không tham gia hội bàn tán thị phi:** Ai nói chuyện xấu của người thứ ba, chỉ mỉm cười lắng nghe rồi chuyển sang lời tích cực (*"Thành nhân chi mỹ"*).
   - **Nhường danh, nhận phần việc khó:** Như Liễu Phàm dạy, có công lao hãy chia sẻ cho tập thể; gặp việc khó khăn hãy dũng cảm gánh vác.

**Lộ Trình Hành Trì Chuyển Hóa:**
- **Bước 1:** Giữ thái độ lịch sự, chuyên nghiệp và mỉm cười từ hòa ngay cả với người không ưa mình.
- **Bước 2:** Dùng năng lực thực chất và tâm lượng rộng lớn để hóa giải mọi đố kỵ.`;
  }

  // 5.9. Bói toán, tử vi, phong thủy, xem ngày giờ, mê tín vs chánh tín
  if (
    has('bói toán', 'tử vi', 'phong thủy', 'tướng số', 'xem bói', 'năm hạn', 'tam tai', 'sao xấu', 'mê tín')
  ) {
    return `**Nam Mô A Di Đà Phật.**

Về cái nhìn chuẩn xác của Phật giáo và *Liễu Phàm Tứ Huấn* đối với việc xem bói toán, tử vi, tướng số, phong thủy và hạn tam tai:

**Trích Đoạn Kinh Điển Soi Chiếu:**
> *"Tướng tùy tâm sinh, tướng tùy tâm diệt; phong thủy tốt nhất ở thế gian chính là tâm địa lương thiện của con người."*
*(Trích: Cổ đức Phật giáo & Yếu chỉ Liễu Phàm Tứ Huấn)*

> *"Ngày nào tâm làm lành, nói lời lành, nghĩ điều lành thì ngày ấy đều là ngày hoàng đạo tốt lành nhất!"*
*(Trích: Kinh Nhật Nhật Hảo Nhật)*

**Luận Giải & Dẫn Ý Sâu Sắc:**
1. **Tại Sao Tử Vi & Bói Toán Chỉ Đúng Với Người Phàm Phu?**
   - Câu chuyện của Viên Liễu Phàm là minh chứng vĩ đại nhất: Khổng tiên sinh dùng Hoàng Cực Số tính đúng từng hột gạo, từng kỳ thi của Liễu Phàm suốt 20 năm chỉ vì lúc đó Liễu Phàm sống buông xuôi theo nghiệp cũ.
   - Ngay từ ngày gặp Thiền sư Vân Cốc, khi Liễu Phàm phát tâm sám hối và làm 3.000 việc thiện thì **toàn bộ lá số tử vi của Khổng tiên sinh đều trật hết**: số không đỗ Tiến sĩ lại đỗ Tiến sĩ, số không có con lại sinh con trai khỏe mạnh, số chết năm 53 tuổi lại sống thọ đến 74 tuổi!
2. **Chuyển Hóa Năm Hạn, Sao Xấu Bằng Phước Đức Nội Tâm:**
   - Phong thủy ngôi nhà không thắng nổi "phong thủy của tấm lòng". Người có tâm từ bi, hiếu thảo, khiêm nhường và tích âm đức thì ở đâu đất trời cũng che chở, mọi sao hạn tai ách đều tự động hóa giải.

**Lộ Trình Hành Trì Chuyển Hóa:**
- **Bước 1:** Không hoang mang lo sợ trước lời phán của thầy bói hay hạn tuổi.
- **Bước 2:** Muốn giải hạn, hãy đi phóng sinh, giúp người nghèo khổ và giữ tâm thanh tịnh niệm Phật.`;
  }

  // =========================================================================
  // 5.95. RE-ROUTE PARAPHRASED OR UNACCENTED SUGGESTED QUESTIONS
  // =========================================================================
  if (!_internalRetry) {
    const matchedSuggested = findBestSuggestedQuestion(raw, focusArea);
    if (matchedSuggested && normalizeVietnamese(matchedSuggested.question) !== normQuery) {
      return getTailoredDiscourse(matchedSuggested.question, matchedSuggested.focusArea, undefined, true);
    }
  }

  // =========================================================================
  // 6. DYNAMIC COMPASSIONATE SCRIPTURE-GROUNDED ENGINE (CÂU HỎI BẤT KỲ)
  // (Trực tiếp truy xuất SCRIPTURES_DATA trong app để trích dẫn nguyên văn
  // điển tích, lời dạy và gợi ý câu hỏi liên quan — không cần API bên ngoài)
  // =========================================================================

  const cleanQuery = raw.replace(/[?!.,]/g, '').trim();
  const matchedSections = findRelevantScripturePassages(raw, undefined, focusArea);
  const primary = matchedSections[0];
  let secondary = matchedSections[1];

  // Cross-illuminate Buddhist & Taoist wisdom when the primary source is from one tradition
  if (!secondary || secondary.bookId === primary.bookId) {
    const crossHint = primary.bookId === 'dao_hoc'
      ? `${raw} kinh phap cu lieu pham tam an`
      : `${raw} dao duc kinh trang tu nhu nuoc tam nhu guong`;
    const crossCandidate = findRelevantScripturePassages(crossHint, undefined, 'all').find(
      (c) => c.chapterId !== primary.chapterId
    );
    if (crossCandidate) secondary = crossCandidate;
  }

  const chosenSections = [primary, secondary].filter(Boolean);
  const relatedQuestions = findRelatedQuestions(raw, focusArea, 3);

  const primaryQuotes = chosenSections
    .map((sec) => {
      const q = sec.quote || sec.practicalLesson;
      return `> *"${q}"*
*(Trích: ${sec.bookTitle} - ${sec.chapterTitle})*`;
    })
    .join('\n\n');

  const primaryExcerptLines = primary.content
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
    .slice(0, 5)
    .map((l) => `   - ${l.replace(/^-\s*/, '')}`)
    .join('\n');

  const storyBlock = primary.originalStory
    ? `\n\n**Điển Tích & Ẩn Dụ Soi Sáng Tâm Hồn:**\n${primary.originalStory}`
    : '';

  const secondaryBlock = secondary
    ? `\n\n2. **Liên Thông Sâu Sắc Từ "${secondary.sectionHeading}" (${secondary.bookTitle}):**\n   - ${secondary.content.split('\n').map((l) => l.trim()).filter(Boolean).slice(0, 2).join(' ')}\n   - *Bài học ứng dụng:* ${secondary.practicalLesson}`
    : '';

  const relatedBlock =
    relatedQuestions.length > 0
      ? `\n\n**Nếu Con Muốn Lắng Lòng Đọc Sâu Hơn:**\n${relatedQuestions.map((rq) => `- ${rq.question}`).join('\n')}`
      : '';

  return `**Nam Mô A Di Đà Phật.**

Con à, khi lòng còn trăn trở về **"${cleanQuery}"**, Thầy xin cùng con lắng lại giữa yên tĩnh, mở từng trang kinh Phật và lời cổ đức Đạo học để soi chiếu thấu đáo cội nguồn và tìm về bình an:

**Trích Đoạn Kinh Điển Soi Chiếu:**
${primaryQuotes}${storyBlock}

**Luận Giải & Dẫn Ý Sâu Sắc:**
1. **Soi Chiếu "${cleanQuery}" Từ "${primary.sectionHeading}" (${primary.chapterTitle}):**
${primaryExcerptLines}
   - *Bài học cốt lõi:* ${primary.practicalLesson}${secondaryBlock}

**Lộ Trình Hành Trì Chuyển Hóa (4 Bước Thiết Thực):**
- **Bước 1 (Tĩnh Tâm Quán Chiếu):** Dành 5 phút hít thở sâu chậm rãi, đặt nhẹ hai tay lên ngực hoặc niệm thầm 10 câu *Nam Mô A Di Đà Phật* để lắng dịu xao động trước khi nói hay quyết định điều gì.
- **Bước 2 (Quay Về Soi Lại Tâm Niệm):** Như Lão Tử dạy thắng người là có sức, thắng mình mới thật là mạnh; Liễu Phàm dạy *"hành hữu bất đắc, phản cầu chư kỷ"*. Điều gì thuộc về tâm niệm và lời nói của mình, ta hiền hòa sửa đổi từng chút một.
- **Bước 3 (Bồi Đắp Âm Đức Thầm Lặng):** Mỗi ngày gieo thêm một việc tử tế nhỏ — một lời an ủi dịu dàng, một cái nhìn bao dung, một sự nhường nhịn không tranh hơn thua. Phước đức nuôi trong lặng lẽ là cội rễ bền nhất của bình an.
- **Bước 4 (Phản Tỉnh & Hồi Hướng Mỗi Tối):** Buổi tối trước khi ngủ, mở mục **Công Quá Cách** ghi lại một điều lành đã làm và một ý niệm cần buông xả, rồi thầm gửi lời chúc an lành đến người thương và mọi người quanh mình.

**Lời Nhắn Nhủ Cảm Hóa Tâm Hồn:**
Con nhớ nhé, người đời thường khổ vì muốn hoàn cảnh đổi thay thật nhanh, trong khi bậc trí tuệ hiểu rằng chỉ cần tâm mình mềm lại một chút như nước, sáng lại một chút như mặt gương, thì sóng gió bên ngoài tự khắc chẳng còn sức làm đau mình nữa. Chậm rãi thôi, không ai buộc con phải hoàn hảo ngay hôm nay — chỉ cần mỗi ngày con bớt một phần nóng giận, thêm một phần từ bi và biết đủ, là cuộc đời con đã bắt đầu rẽ sang một trang sáng hơn rất nhiều rồi. Thầy luôn ở đây lắng nghe con.${relatedBlock}`;
}

