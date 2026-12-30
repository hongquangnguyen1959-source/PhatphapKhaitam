// Natural Conversational Monk Dialogue Engine for Thầy Khai Tâm
// Generates warm, human, back-and-forth spoken replies grounded 100% in the app's
// built-in scriptures (SCRIPTURES_DATA & fallbackDiscourse), without essay headers
// or echoing the user's own question back aloud.

import { SCRIPTURES_DATA } from '../data/scriptures';
import { DiscourseHistoryMessage, getTailoredDiscourse } from './fallbackDiscourse';
import {
  findRelevantScripturePassages,
  normalizeVietnamese,
} from './scriptureMatcher';

const OPENINGS = [
  'Ừ, Thầy nghe con nói rồi.',
  'A Di Đà Phật, con ngồi thong thả nghe Thầy chia sẻ nhé.',
  'Thầy hiểu điều con đang băn khoăn rồi.',
  'Ừ con à, nghe con hỏi điều này Thầy rất quý.',
  'Thở nhẹ một hơi đi con, Thầy cùng con nhìn lại chuyện này nhé.',
];

const FOLLOW_UP_QUESTIONS = [
  'Con nghe vậy có thấy lòng mình nhẹ hơn chút nào không?',
  'Chuyện này đang làm con bận lòng nhất ở chỗ nào, kể thêm Thầy nghe đi.',
  'Con thử nghĩ xem, hôm nay con có thể bắt đầu từ việc nhỏ nhất nào?',
  'Còn điều gì trong lòng chưa nói ra được, con cứ tâm sự tiếp với Thầy nhé.',
  'Nếu con muốn Thầy kể kỹ hơn câu chuyện trong kinh sách về điều này, cứ bảo Thầy nha.',
];

const SUBSTANTIVE_TOPICS = [
  'san han',
  'nong gian',
  'tuc gian',
  'con gian',
  'gia dinh',
  'vo chong',
  'con cai',
  'cha me',
  'bo me',
  'cong viec',
  'su nghiep',
  'tien bac',
  'no nan',
  'tai chinh',
  'benh tat',
  'dau om',
  'tu tap',
  'ngoi thien',
  'thien dinh',
  'niem phat',
  'tinh do',
  '48 dai nguyen',
  'bon nguyen',
  'thap niem',
  'tay phuong',
  'lieu pham',
  'van coc',
  'du tinh y',
  'tao than',
  'cong qua',
  'kinh phap cu',
  'phap cu',
  'kinh cang',
  'kim cang',
  'lang nghiem',
  'bat nha',
  'nhan qua',
  'nghiep luc',
  'nghiep bao',
  'tuc nghiep',
  'phien nao',
  'cai qua',
  'sua loi',
  'tich thien',
  'am duc',
  'khiem duc',
  'khiem ton',
  'lap menh',
  'so menh',
  'van menh',
  'bo thi',
  'gioi luat',
  'thap thien',
  'vang sinh',
  'sinh tu',
  'cuc lac',
  'chua lanh',
  'tha thu',
  'bao thu',
  'tu bi',
  'giai thoat',
  'vo nga',
  'duyen khoi',
  'bat chanh dao',
  'tu dieu de',
  'dong nghiep',
  'xung dot',
  'ly hon',
  'that tinh',
  'phan boi',
  'gia thien',
  'y ac',
];

function pickByTurn(list: string[], seed: number): string {
  return list[Math.abs(seed) % list.length];
}

function makeHasMatcher(norm: string) {
  return (...terms: string[]) =>
    terms.some((t) => {
      const nt = normalizeVietnamese(t);
      if (!nt) return false;
      const escaped = nt.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      return new RegExp(`(?:^|\\s)${escaped}(?:$|\\s)`).test(norm);
    });
}

function cleanForSpokenDialogue(text: string): string {
  return (text || '')
    .replace(/\*\(Trích:[^)]*\)\*/gi, '')
    .replace(/\(Trích:[^)]*\)/gi, '')
    .replace(
      /\*\*(Nam Mô A Di Đà Phật\.?|Trích Đoạn Kinh Điển Soi Chiếu:?|Luận Giải & Dẫn Ý Sâu Sắc:?|Luận Giải & Cách Thực Hành Chi Tiết:?|Lộ Trình Hành Trì Chuyển Hóa[^:]*:?|Lộ Trình Hành Trì[^:]*:?|Khai Thị Từ Bần Đạo:?|Bốn Trụ Cột[^:]*:?|Chủ Đề Liên Quan[^:]*:?|Câu Hỏi Liên Quan[^:]*:?)\*\*/gi,
      ''
    )
    .replace(/[#*`_>~]/g, '')
    .replace(/\[.*?\]/g, '')
    .replace(/^\s*[-•]\s*/gm, '')
    .replace(/^\s*\d+\.\s*/gm, '')
    .replace(/->|→/g, ' thì ')
    .replace(/\s+/g, ' ')
    .trim();
}

function isEchoingOrHeading(sentence: string, normQuery: string): boolean {
  const s = sentence.trim();
  if (s.length < 18) return true;
  if (/soi\s*chiếu\s*["“]/i.test(s)) return true;
  if (/lắng lòng trước câu hỏi/i.test(s)) return true;
  if (/bần đạo xin đối chiếu/i.test(s)) return true;
  if (/chủ đề liên quan có sẵn/i.test(s)) return true;
  if (/ứng dụng này đã được tích hợp/i.test(s)) return true;
  if (/^kính chào thiện tri thức/i.test(s)) return true;
  if (/^liên thông từ\s*["“]/i.test(s)) return true;
  if (/^\d+\.\s*$/.test(s)) return true;

  if (normQuery.length >= 10) {
    const normSentence = normalizeVietnamese(s);
    if (normSentence.includes(normQuery)) return true;
  }
  return false;
}

function extractNaturalCoreFromDiscourse(
  markdown: string,
  rawUserQuery: string
): {
  quote: string;
  bodySentences: string[];
} {
  const normQuery = normalizeVietnamese(rawUserQuery);
  const lines = markdown.split('\n');
  let quote = '';
  const quoteParts: string[] = [];
  let inFirstQuote = false;
  const bodyLines: string[] = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) {
      if (quoteParts.length > 0 && !quote) {
        const combined = quoteParts.join(' ').replace(/\s+/g, ' ').trim();
        if (
          combined.length >= 16 &&
          combined.length <= 240 &&
          !isEchoingOrHeading(combined, normQuery)
        ) {
          quote = combined;
        }
        inFirstQuote = false;
      }
      continue;
    }
    if (trimmed.startsWith('*(Trích:') || trimmed.startsWith('(Trích:')) continue;
    if (trimmed.startsWith('**Nam Mô A Di Đà Phật')) continue;
    if (
      trimmed.startsWith('**Chủ Đề Liên Quan') ||
      trimmed.startsWith('**Câu Hỏi Liên Quan')
    ) {
      break;
    }

    // Join consecutive quote block lines so multi-line verses stay whole
    if (trimmed.startsWith('>')) {
      if (!quote && (quoteParts.length === 0 || inFirstQuote)) {
        const cleanedQuote = trimmed
          .replace(/^>\s*/, '')
          .replace(/^[*"]+|[*"]+$/g, '')
          .trim();
        if (cleanedQuote) {
          inFirstQuote = true;
          quoteParts.push(cleanedQuote);
        }
      }
      continue;
    } else if (inFirstQuote && !quote) {
      const combined = quoteParts.join(' ').replace(/\s+/g, ' ').trim();
      if (
        combined.length >= 16 &&
        combined.length <= 240 &&
        !isEchoingOrHeading(combined, normQuery)
      ) {
        quote = combined;
      }
      inFirstQuote = false;
    }

    // Skip ANY standalone bold heading, numbered heading ("1. **Soi Chiếu...**"), or echoed intro
    if (/^\*\*.*\*\*[:：]?$/.test(trimmed)) continue;
    if (/^\d+\.\s*\*\*/.test(trimmed)) continue;
    if (/^[-•]\s*\*\*[^*]+:\*\*\s*$/.test(trimmed)) continue;
    if (/soi\s*chiếu\s*["“]/i.test(trimmed)) continue;
    if (/lắng lòng trước câu hỏi/i.test(trimmed)) continue;
    if (/bần đạo xin đối chiếu/i.test(trimmed)) continue;
    if (/^kính chào thiện tri thức/i.test(trimmed)) continue;

    // Strip leading bullets/numbers & any bold label prefix regardless of length
    const cleaned = trimmed
      .replace(/^\s*[-•]\s*/, '')
      .replace(/^\s*\d+\.\s*/, '')
      .replace(/\*\*Bước\s*\d+[^:]*:\*\*\s*/gi, '')
      .replace(/\*\*[^*]+:\*\*\s*/g, '')
      .replace(/^\*[^*]{2,40}:\*\s*/g, '')
      .replace(/\*/g, '')
      .replace(/->|→/g, ' thì ')
      .replace(/\s+/g, ' ')
      .trim();

    if (
      cleaned.length > 22 &&
      !cleaned.toLowerCase().startsWith('về ') &&
      !isEchoingOrHeading(cleaned, normQuery)
    ) {
      bodyLines.push(cleaned);
    }
  }

  const joined = bodyLines.join(' ');
  const sentences = (joined.match(/[^.!?]+[.!?]+/g) || (joined ? [joined] : []))
    .map((s) => s.trim())
    .filter((s) => !isEchoingOrHeading(s, normQuery));

  return {
    quote,
    bodySentences: sentences.slice(0, 3),
  };
}

/**
 * Produces a warm, natural, spoken Vietnamese reply like a real elderly Buddhist monk
 * conversing face-to-face with the user, grounded completely in the app's scriptures.
 * Never echoes the user's raw question back aloud.
 */
export function generateNaturalMonkReply(
  userUtterance: string,
  focusArea?: string,
  history?: DiscourseHistoryMessage[]
): {
  /** Natural warm spoken reply (no markdown headers, ideal for TTS & live chat). */
  spokenReply: string;
  /** Full scripture-grounded discourse saved for deeper reading if desired. */
  fullDiscourse: string;
} {
  const raw = (userUtterance || '').trim();
  const norm = normalizeVietnamese(raw);
  const turnSeed = (history?.length || 0) + raw.length;
  const has = makeHasMatcher(norm);
  const hasTopic = has(...SUBSTANTIVE_TOPICS);

  // 1. Emotional sharing FIRST (natural human empathy even if user says "thầy ơi")
  if (
    has(
      'buon',
      'muon khoc',
      'met',
      'hoi met',
      'met moi',
      'kiet suc',
      'duoi suc',
      'ap luc',
      'stress',
      'co don',
      'chan nan',
      'be tac',
      'tuyet vong',
      'mat ngu',
      'lo au',
      'so hai',
      'khoc'
    )
  ) {
    const full = getTailoredDiscourse(raw, focusArea, history);
    const reply =
      'Thầy nghe ra giọng con đang nặng lòng lắm rồi. Không sao đâu con, ai sống giữa đời cũng có lúc mệt nhoài như thế, con đừng tự trách mình yếu đuối nhé. Trong Tâm Kinh có nhắc: tâm không vướng bận thì không còn sợ hãi; mấy nỗi buồn này giống như mây trôi ngang trời thôi, rồi cũng sẽ tan. Giờ con hít vào thật êm, thở ra chậm một hơi, rồi kể Thầy nghe chuyện gì đang làm con buồn nhất đi?';
    return { spokenReply: reply, fullDiscourse: full };
  }

  if (
    has(
      'tuc qua',
      'gian lam',
      'dang gian',
      'buc minh',
      'cai nhau',
      'bi oan',
      'vu khong',
      'bat cong',
      'dau long',
      'ton thuong',
      'noi oan'
    )
  ) {
    const full = getTailoredDiscourse(raw, focusArea, history);
    const reply =
      'Ừ, Thầy hiểu cảm giác đó mà. Gặp chuyện ấm ức như vậy thì ngực nóng ran, khó chịu lắm con. Nhưng mà con khoan vội nói hay làm gì lúc đang nóng nhé, vì Liễu Phàm tiên sinh dặn cơn giận giống như lửa, trước khi làm hại người khác nó đốt cháy sự bình yên của chính mình trước. Con uống ngụm nước, thở chậm ba hơi đi, rồi kể Thầy nghe xem ai làm con buồn lòng vậy?';
    return { spokenReply: reply, fullDiscourse: full };
  }

  // 2. Gratitude / agreement / short reactions
  if (
    raw.length < 65 &&
    !hasTopic &&
    has(
      'cam on',
      'con hieu roi',
      'da hieu',
      'hay qua',
      'dung roi',
      'da vang',
      'da thay',
      'vang a',
      'con nho roi',
      'con thay nhe',
      'biet on'
    )
  ) {
    const reply =
      'Ừ, ngoan lắm con. Hiểu rồi thì đừng vội ép mình thay đổi ngay trong một ngày, cứ giữ lòng nhẹ nhàng, mỗi ngày sửa một chút thôi. Con còn điều gì muốn kể Thầy nghe nữa không?';
    return { spokenReply: reply, fullDiscourse: `**Nam Mô A Di Đà Phật.**\n\n${reply}` };
  }

  // 3. Goodbye / bedtime
  if (
    raw.length < 65 &&
    has(
      'tam biet',
      'chao thay con ve',
      'con di ngu',
      'ngu ngon',
      'hen gap lai',
      'thoi con nghi',
      'con tat day'
    )
  ) {
    const reply =
      'A Di Đà Phật, con nghỉ ngơi cho an lành nhé. Trước khi nhắm mắt, hít sâu ba hơi rồi buông hết mọi lo toan hôm nay xuống. Khi nào lòng cần một người lắng nghe, cứ quay lại ngồi cùng Thầy.';
    return { spokenReply: reply, fullDiscourse: `**Nam Mô A Di Đà Phật.**\n\n${reply}` };
  }

  // 4. Small talk about the monk
  if (
    has(
      'thay khoe khong',
      'thay dang lam gi',
      'thay an com chua',
      'thay o dau',
      'thay ten gi',
      'thay co ranh khong',
      'thay ranh khong'
    )
  ) {
    const reply =
      'A Di Đà Phật, Thầy vẫn an lạc con ạ. Thầy là Khai Tâm, cứ ngồi tĩnh tọa nơi này chờ hữu duyên lắng nghe con tâm sự. Hôm nay con thấy trong người thế nào?';
    return { spokenReply: reply, fullDiscourse: `**Nam Mô A Di Đà Phật.**\n\n${reply}` };
  }

  // 5. Asking to confide / talk / ask a question / mic check (NO scripture lecture yet!)
  if (
    raw.length < 120 &&
    !hasTopic &&
    has(
      'tam su',
      'noi chuyen voi thay',
      'tro chuyen voi thay',
      'muon noi chuyen',
      'muon tro chuyen',
      'muon chia se',
      'trai long',
      'ke chuyen voi thay'
    )
  ) {
    const reply =
      turnSeed % 2 === 0
        ? 'A Di Đà Phật, được chứ con. Con cứ ngồi xuống thong thả, trong lòng có chuyện gì muốn trải lòng thì cứ kể tự nhiên cho Thầy nghe nhé.'
        : 'Ừ, được mà con. Thầy luôn ngồi đây lắng nghe con. Có chuyện gì đang vướng bận trong lòng, con cứ nói ra từng chút một đi.';
    return { spokenReply: reply, fullDiscourse: `**Nam Mô A Di Đà Phật.**\n\n${reply}` };
  }

  if (
    raw.length < 120 &&
    !hasTopic &&
    has(
      'cho con hoi',
      'con co the hoi',
      'hoi thay mot chuyen',
      'hoi thay mot chut',
      'hoi thay chut',
      'hoi mot cau',
      'xin phep hoi',
      'thay giup con'
    )
  ) {
    const reply =
      'Ừ, con cứ hỏi đi, đừng ngại nhé. Thầy đang lắng nghe con đây.';
    return { spokenReply: reply, fullDiscourse: `**Nam Mô A Di Đà Phật.**\n\n${reply}` };
  }

  if (
    raw.length < 80 &&
    !hasTopic &&
    has(
      'nghe con khong',
      'co nghe con khong',
      'nghe ro khong',
      'co nghe thay khong',
      'thay co nghe',
      'nghe duoc khong'
    )
  ) {
    const reply = 'Ừ, Thầy nghe con rõ lắm. Con cứ nói tự nhiên đi nhé.';
    return { spokenReply: reply, fullDiscourse: `**Nam Mô A Di Đà Phật.**\n\n${reply}` };
  }

  // 6. Warm greetings (also handle longer greetings like "Chào thầy, hôm nay con...")
  if (
    raw.length < 100 &&
    !hasTopic &&
    has(
      'chao thay',
      'con chao',
      'xin chao',
      'a di da phat',
      'nam mo',
      'thay oi',
      'bach thay',
      'alo',
      'hello',
      'hi',
      'hey'
    )
  ) {
    const reply =
      turnSeed % 2 === 0
        ? 'A Di Đà Phật, Thầy nghe con rồi đây. Con cứ ngồi xuống thong thả, hôm nay có chuyện gì muốn tâm sự hay hỏi Thầy thì cứ nói nhé.'
        : 'A Di Đà Phật, chào con. Ngồi đây cùng Thầy một chút cho nhẹ lòng đi. Hôm nay con muốn chia sẻ chuyện gì nào?';
    return { spokenReply: reply, fullDiscourse: `**Nam Mô A Di Đà Phật.**\n\n${reply}` };
  }

  if (has('ghen ti', 'do ky', 'ganh ghet', 'so sanh', 'am uc')) {
    const full = getTailoredDiscourse(raw, focusArea, history);
    const reply =
      'Thật lòng mà nói, nhìn người khác hơn mình thì thoáng chạnh lòng cũng là lẽ thường thôi con ạ, miễn là con nhận ra được nó. Hồi xưa Táo Thần nhắc Du Tịnh Ý Công rằng ghen ghét phước người khác chỉ làm hẹp lòng mình lại thôi. Lần sau hễ thấy chạnh lòng, con thử thầm chúc họ một câu bình an xem sao, tự nhiên ngực con nhẹ hẳn ra đấy. Con vừa gặp chuyện gì mà nghĩ đến điều này vậy?';
    return { spokenReply: reply, fullDiscourse: full };
  }

  if (
    has(
      'khong biet phai lam sao',
      'cho con loi khuyen',
      'lam sao day',
      'con roi qua',
      'roi tri'
    )
  ) {
    const full = getTailoredDiscourse(raw, focusArea, history);
    const reply =
      'Khi đầu óc rối ren quá thì con đừng cố giải quyết hết mọi thứ một lúc. Ngồi yên năm phút, nhớ đến lời Thiền sư Vân Cốc dạy Liễu Phàm: chuyện gì mình làm được bằng lòng chân thành thì mình làm, chuyện chưa tới thì tạm đặt xuống. Con nói ngắn gọn cho Thầy nghe việc nào đang khiến con rối nhất bây giờ nhé?';
    return { spokenReply: reply, fullDiscourse: full };
  }

  // 7. Follow-up conversational story expansion ("kể thêm", "ví dụ", "nói rõ hơn")
  if (
    raw.length < 70 &&
    has(
      'noi ro hon',
      'ke them',
      'vi du',
      'cu the hon',
      'sau hon',
      'tiep di',
      'roi sao nua',
      'y thay la sao'
    )
  ) {
    const full = getTailoredDiscourse(raw, focusArea, history);
    const prevUser = [...(history || [])]
      .reverse()
      .find((m) => m.role === 'user' && m.content.trim() !== raw && m.content.trim().length > 8);
    const target = prevUser?.content || raw;
    const matched = findRelevantScripturePassages(target, undefined, focusArea)[0];
    if (matched) {
      const story = matched.originalStory
        ? matched.originalStory.split('.').slice(0, 2).join('. ').trim() + '.'
        : matched.content.split('\n').filter(Boolean)[0].trim();
      const lesson = matched.practicalLesson;
      const reply = `Ừ, để Thầy kể con nghe câu chuyện này cho dễ hình dung nhé. ${cleanForSpokenDialogue(story)} Nói nôm na thì bài học lớn nhất là thế này: ${cleanForSpokenDialogue(lesson)} Con thấy câu chuyện đó có giống điều con đang gặp ngoài đời không?`;
      return { spokenReply: reply, fullDiscourse: full };
    }
  }

  // 7a. Direct sutra recitation handler ("Thầy đọc cho con nghe Kinh Địa Tạng / Tâm Kinh / Phổ Môn...")
  if (
    has('doc cho con nghe', 'doc kinh', 'doc bai kinh', 'doc giup con', 'tung kinh', 'doc tam kinh', 'doc pho mon', 'doc dia tang', 'doc duoc su', 'doc vu lan', 'doc sam hoi', 'doc hoi huong', 'doc chu dai bi')
  ) {
    const matchedSutra = findRelevantScripturePassages(raw, undefined, 'kinh_tung')[0]
      || findRelevantScripturePassages(raw, undefined, 'all')[0];
    if (matchedSutra) {
      const full = getTailoredDiscourse(raw, focusArea, history);
      const chapter = SCRIPTURES_DATA.find((c) => c.title === matchedSutra.chapterTitle);
      const bodyRaw = chapter
        ? chapter.sections.map((s) => s.content).join(' ')
        : matchedSutra.content;
      const cleanBody = cleanForSpokenDialogue(bodyRaw).replace(/\s+/g, ' ').trim();
      const reply = `A Di Đà Phật, con lắng lòng ngồi yên nhé, Thầy đọc chậm rãi ${matchedSutra.chapterTitle} cho con nghe đây. ${cleanBody} Nguyện cho lòng con an lành, nhẹ nhõm sau từng lời kinh này nhé.`;
      return { spokenReply: reply, fullDiscourse: full };
    }
  }

  // 7b. Catalog questions: asking if Thầy knows books about Đạo, Khổng Tử, Lão Tử, Kinh Tụng, or what books are in the app
  const isAskingBookList =
    has('sach', 'cuon sach', 'quyen sach', 'bo sach', 'kinh sach', 'tu sach', 'ke ten', 'nhung cuon', 'nhung sach', 'cac cuon', 'co biet sach', 'co sach', 'co kinh') &&
    has('dao', 'dao duc', 'dao hoc', 'trang tu', 'lao tu', 'khong tu', 'nho hoc', 'kinh tung', 'co biet', 'nhung', 'cac', 'app', 'ung dung', 'trong nay', 'tu sach', 'kinh', 'phat');
  if (isAskingBookList && !has('noi ro hon', 'nghia la gi', 'day gi', 'day sao', 'la sao', 'giai thich', 'ap dung')) {
    const full = getTailoredDiscourse(raw, focusArea, history);
    if (has('khong tu', 'nho hoc', 'nho giao', 'luan ngu', 'manh tu')) {
      const reply =
        'Có chứ con, trong ứng dụng hiện có trọn tủ sách Khổng Tử và Nho Học gồm 6 chương kinh điển: Luận Ngữ 2 phần về học hỏi, tự soi mình và đạo nhân thứ; Đại Học dạy tu thân làm gốc; Trung Dung dạy trung hòa và thận độc; Mạnh Tử về tứ đoan và nghị lực vượt nghịch cảnh; cùng Kinh Dịch và Hiếu Kinh. Con muốn Thầy trò mình đàm đạo về cuốn nào trước nào?';
      return { spokenReply: reply, fullDiscourse: full };
    }
    if (has('ve dao', 'dao hoc', 'dao duc', 'lao tu', 'trang tu', 'liet tu', 'cam ung', 'de tu quy')) {
      const reply =
        'Có chứ con, tủ sách Lão Tử và Đạo Học trong app hiện có 7 chương rất phong phú: trọn 4 phần Đạo Đức Kinh của Lão Tử từ thượng thiện như nước, vô vi, biết đủ, tự thắng đến Tam Bảo Từ Kiệm Bất Tranh và bước chân đầu tiên của đường ngàn dặm; Nam Hoa Kinh của Trang Tử; Liệt Tử với Ngu Công dời núi và Tái ông thất mã cùng Thái Thượng Thanh Tịnh Kinh; Thái Thượng Cảm Ứng Thiên và Đệ Tử Quy. Con muốn Thầy kể hay giải cuốn nào trước?';
      return { spokenReply: reply, fullDiscourse: full };
    }
    if (has('kinh tung', 'doc kinh', 'dia tang', 'tam kinh', 'pho mon')) {
      const reply =
        'Có chứ con, trong tủ Kinh Tụng Hằng Ngày có đủ 6 bài kinh phổ biến để Thầy đọc con nghe: Kinh Địa Tạng Bổn Nguyện, Bát Nhã Tâm Kinh trọn bản tiếng Việt, Kinh Phổ Môn Quán Thế Âm, Kinh Dược Sư và Vu Lan báo hiếu, Mười Tâm Đại Bi cùng kệ tán A Di Đà, và bài Sám Hối Tam Quy Ngũ Giới Hồi Hướng. Con chỉ cần bảo Thầy đọc tên bài nào, Thầy sẽ đọc chậm rãi cho con nghe nhé.';
      return { spokenReply: reply, fullDiscourse: full };
    }
    const reply =
      'Có chứ con, trong ứng dụng hiện có 7 tủ sách lớn gồm 33 chương kết hợp Phật, Đạo và Nho: Liễu Phàm Tứ Huấn, Du Tịnh Ý Công, Tịnh Độ và Phật A Di Đà, Kinh Điển Phật Pháp, tủ Kinh Tụng Hằng Ngày như Địa Tạng, Tâm Kinh, Phổ Môn, Dược Sư, Vu Lan, Sám Hối, tủ Lão Tử và Đạo Học với 4 phần Đạo Đức Kinh, Trang Tử, Liệt Tử, Cảm Ứng Thiên, Đệ Tử Quy, và tủ Khổng Tử với Luận Ngữ, Đại Học, Trung Dung, Mạnh Tử, Kinh Dịch, Hiếu Kinh. Con muốn nghe đọc kinh hay tìm hiểu cuốn nào trước nào?';
    return { spokenReply: reply, fullDiscourse: full };
  }

  // 8. Grounded Dharma & everyday Q&A — transform built-in discourse into natural spoken dialogue
  const full = getTailoredDiscourse(raw, focusArea, history);
  const { quote, bodySentences } = extractNaturalCoreFromDiscourse(full, raw);

  // If the utterance was vague / short and didn't extract clean teaching lines, ask warmly instead of reciting random text
  if (bodySentences.length === 0 && !quote) {
    const gentleReply =
      'Ừ, Thầy đang lắng nghe con đây. Con kể rõ hơn một chút điều con đang bận lòng nhé, để Thầy cùng con tháo gỡ.';
    return { spokenReply: gentleReply, fullDiscourse: full };
  }

  const matchedSec = findRelevantScripturePassages(raw, undefined, focusArea)[0];
  const bookMention = matchedSec
    ? matchedSec.bookId === 'lieu_pham'
      ? 'trong Liễu Phàm Tứ Huấn có câu'
      : matchedSec.bookId === 'du_tinh_y'
      ? 'trong câu chuyện Du Tịnh Ý Công có nhắc'
      : matchedSec.bookId === 'a_di_da'
      ? 'chư Tổ Tịnh Độ thường dặn'
      : matchedSec.bookId === 'kinh_tung'
      ? 'trong bài kinh tụng có câu'
      : matchedSec.bookId === 'dao_hoc'
      ? 'trong sách Lão Tử và Đạo học có câu'
      : matchedSec.bookId === 'khong_tu'
      ? 'Khổng Tử và các bậc Nho hiền có dạy'
      : 'trong kinh có lời dạy'
    : 'cổ đức có câu';

  const opening = pickByTurn(OPENINGS, turnSeed);
  const closing = pickByTurn(FOLLOW_UP_QUESTIONS, turnSeed + 2);

  // Convert formal phrasing ("đạo hữu", "bần đạo") softly into warm face-to-face ("con", "Thầy")
  const humanize = (s: string) =>
    s
      .replace(/\bĐạo hữu\b/g, 'Con')
      .replace(/\bđạo hữu\b/g, 'con')
      .replace(/\bThiện tri thức\b/g, 'Con')
      .replace(/\bthiện tri thức\b/g, 'con')
      .replace(/\bBần đạo\b/g, 'Thầy')
      .replace(/\bbần đạo\b/g, 'Thầy')
      .replace(/\bQuý đạo hữu\b/g, 'Con')
      .replace(/\s+/g, ' ')
      .trim();

  const seenSentences = new Set<string>();
  const parts: string[] = [opening];
  const pushUniqueSentences = (rawText: string, prefix = '') => {
    const clean = rawText.replace(/\s+/g, ' ').trim();
    if (!clean) return;
    const normClean = normalizeVietnamese(clean).replace(/[^\w\s]/g, ' ').replace(/\s+/g, ' ').trim();
    if (!normClean) return;
    const joinedNorm = normalizeVietnamese(parts.join(' ')).replace(/[^\w\s]/g, ' ').replace(/\s+/g, ' ').trim();
    if (seenSentences.has(normClean) || (normClean.length >= 24 && joinedNorm.includes(normClean))) {
      return;
    }
    const split = clean.split(/(?<=[.!?])\s+/).map((s) => s.trim()).filter(Boolean);
    const fresh = split.filter((s) => {
      const sn = normalizeVietnamese(s).replace(/[^\w\s]/g, ' ').replace(/\s+/g, ' ').trim();
      if (!sn) return false;
      if (seenSentences.has(sn)) return false;
      if (sn.length >= 24 && joinedNorm.includes(sn)) return false;
      seenSentences.add(sn);
      return true;
    });
    if (fresh.length === 0) return;
    seenSentences.add(normClean);
    parts.push(`${prefix}${fresh.join(' ')}`);
  };

  if (bodySentences.length > 0) {
    pushUniqueSentences(humanize(bodySentences[0]));
  }
  if (quote) {
    pushUniqueSentences(`"${humanize(quote)}"`, `Thầy vẫn hay nhớ ${bookMention}: `);
  }
  if (matchedSec?.originalStory) {
    const storyExcerpt = matchedSec.originalStory
      .replace(/\s+/g, ' ')
      .split(/(?<=[.!?])\s+/)
      .slice(0, 2)
      .join(' ')
      .trim();
    if (storyExcerpt.length > 20) {
      pushUniqueSentences(
        cleanForSpokenDialogue(humanize(storyExcerpt)),
        'Trong kinh sách còn ghi lại lời nhắc thế này: '
      );
    }
  }
  if (bodySentences.length > 1 && parts.join(' ').length < 620) {
    pushUniqueSentences(humanize(bodySentences[1]));
  }
  if (matchedSec?.practicalLesson && parts.join(' ').length < 780) {
    pushUniqueSentences(
      cleanForSpokenDialogue(humanize(matchedSec.practicalLesson)),
      'Bởi vậy, điều quý nhất để lòng con thật sự nhẹ lại là: '
    );
  }
  parts.push(closing);

  const spokenReply = parts
    .join(' ')
    .replace(/\s+/g, ' ')
    .replace(/\.\./g, '.')
    .trim();

  return {
    spokenReply,
    fullDiscourse: full,
  };
}
