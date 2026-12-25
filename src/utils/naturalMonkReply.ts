// Natural Conversational Monk Dialogue Engine for Thầy Khai Tâm
// Generates warm, human, back-and-forth spoken replies grounded 100% in the app's
// built-in scriptures (SCRIPTURES_DATA & fallbackDiscourse), without essay headers.

import { DiscourseHistoryMessage, getTailoredDiscourse } from './fallbackDiscourse';
import {
  findRelevantScripturePassages,
  normalizeVietnamese,
} from './scriptureMatcher';

const OPENINGS = [
  'Ừ, Thầy nghe con nói rồi.',
  'A Di Đà Phật, con ngồi thong thả nghe Thầy chia sẻ nhé.',
  'Thầy hiểu lòng con lúc này rồi.',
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

function pickByTurn(list: string[], seed: number): string {
  return list[Math.abs(seed) % list.length];
}

function cleanForSpokenDialogue(text: string): string {
  return (text || '')
    .replace(/\*\(Trích:[^)]*\)\*/gi, '')
    .replace(/\(Trích:[^)]*\)/gi, '')
    .replace(/\*\*(Nam Mô A Di Đà Phật\.?|Trích Đoạn Kinh Điển Soi Chiếu:?|Luận Giải & Dẫn Ý Sâu Sắc:?|Luận Giải & Cách Thực Hành Chi Tiết:?|Lộ Trình Hành Trì Chuyển Hóa[^:]*:?|Lộ Trình Hành Trì[^:]*:?|Khai Thị Từ Bần Đạo:?|Bốn Trụ Cột[^:]*:?|Chủ Đề Liên Quan[^:]*:?|Câu Hỏi Liên Quan[^:]*:?)\*\*/gi, '')
    .replace(/[#*`_>~]/g, '')
    .replace(/\[.*?\]/g, '')
    .replace(/^\s*[-•]\s*/gm, '')
    .replace(/^\s*\d+\.\s*/gm, '')
    .replace(/->|→/g, ' thì ')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractNaturalCoreFromDiscourse(markdown: string): {
  quote: string;
  bodySentences: string[];
} {
  const lines = markdown.split('\n');
  let quote = '';
  const bodyLines: string[] = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    if (trimmed.startsWith('*(Trích:') || trimmed.startsWith('(Trích:')) continue;
    if (trimmed.startsWith('**Nam Mô A Di Đà Phật')) continue;
    if (trimmed.startsWith('**Chủ Đề Liên Quan') || trimmed.startsWith('**Câu Hỏi Liên Quan')) {
      break;
    }
    if (trimmed.startsWith('>')) {
      if (!quote) {
        const cleanedQuote = trimmed
          .replace(/^>\s*/, '')
          .replace(/^[*"]+|[*"]+$/g, '')
          .trim();
        if (cleanedQuote.length >= 16 && cleanedQuote.length <= 210) {
          quote = cleanedQuote;
        }
      }
      continue;
    }
    if (/^\*\*[^*]+:\*\*$/.test(trimmed) || (/^\*\*[^*]+\*\*$/.test(trimmed) && trimmed.length < 70)) {
      continue;
    }
    // Strip leading bold step labels like "**Bước 1 (Tĩnh Tâm):**"
    const cleaned = trimmed
      .replace(/^\s*[-•]\s*/, '')
      .replace(/^\s*\d+\.\s*/, '')
      .replace(/\*\*Bước\s*\d+[^:]*:\*\*\s*/gi, '')
      .replace(/\*\*[^*:]{2,45}:\*\*\s*/g, '')
      .replace(/\*/g, '')
      .replace(/->|→/g, ' thì ')
      .trim();

    if (
      cleaned.length > 22 &&
      !cleaned.toLowerCase().startsWith('về ') &&
      !cleaned.toLowerCase().startsWith('kính chào thiện tri thức')
    ) {
      bodyLines.push(cleaned);
    }
  }

  const joined = bodyLines.join(' ');
  const sentences = (joined.match(/[^.!?]+[.!?]+/g) || [joined])
    .map((s) => s.trim())
    .filter((s) => s.length > 18);

  return {
    quote,
    bodySentences: sentences.slice(0, 3),
  };
}

/**
 * Produces a warm, natural, spoken Vietnamese reply like a real elderly Buddhist monk
 * conversing face-to-face with the user, grounded completely in the app's scriptures.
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
  const has = (...terms: string[]) =>
    terms.some((t) => {
      const nt = normalizeVietnamese(t);
      if (!nt) return false;
      const escaped = nt.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      return new RegExp(`(?:^|\\s)${escaped}(?:$|\\s)`).test(norm);
    });

  // 1. Emotional sharing FIRST (natural human empathy even if user says "thầy ơi")
  if (has('buon', 'muon khoc', 'met', 'hoi met', 'met moi', 'kiet suc', 'duoi suc', 'ap luc', 'stress', 'co don', 'chan nan', 'be tac', 'tuyet vong', 'mat ngu', 'lo au', 'so hai', 'khoc')) {
    const full = getTailoredDiscourse(raw, focusArea, history);
    const reply =
      'Thầy nghe ra giọng con đang nặng lòng lắm rồi. Không sao đâu con, ai sống giữa đời cũng có lúc mệt nhoài như thế, con đừng tự trách mình yếu đuối nhé. Trong Tâm Kinh có nhắc: tâm không vướng bận thì không còn sợ hãi; mấy nỗi buồn này giống như mây trôi ngang trời thôi, rồi cũng sẽ tan. Giờ con hít vào thật êm, thở ra chậm một hơi, rồi kể Thầy nghe chuyện gì đang làm con buồn nhất đi?';
    return { spokenReply: reply, fullDiscourse: full };
  }

  if (has('tuc qua', 'gian lam', 'dang gian', 'buc minh', 'cai nhau', 'bi oan', 'vu khong', 'bat cong', 'dau long', 'ton thuong', 'noi oan')) {
    const full = getTailoredDiscourse(raw, focusArea, history);
    const reply =
      'Ừ, Thầy hiểu cảm giác đó mà. Gặp chuyện ấm ức như vậy thì ngực nóng ran, khó chịu lắm con. Nhưng mà con khoan vội nói hay làm gì lúc đang nóng nhé, vì Liễu Phàm tiên sinh dặn cơn giận giống như lửa, trước khi làm hại người khác nó đốt cháy sự bình yên của chính mình trước. Con uống ngụm nước, thở chậm ba hơi đi, rồi kể Thầy nghe xem ai làm con buồn lòng vậy?';
    return { spokenReply: reply, fullDiscourse: full };
  }

  // 2. Gratitude / agreement / short reactions
  if (
    raw.length < 55 &&
    has('cam on', 'con hieu roi', 'da hieu', 'hay qua', 'dung roi', 'da vang', 'da thay', 'vang a', 'con nho roi', 'con thay nhe', 'biet on')
  ) {
    const reply =
      'Ừ, ngoan lắm con. Hiểu rồi thì đừng vội ép mình thay đổi ngay trong một ngày, cứ giữ lòng nhẹ nhàng, mỗi ngày sửa một chút thôi. Con còn điều gì muốn kể Thầy nghe nữa không?';
    return { spokenReply: reply, fullDiscourse: `**Nam Mô A Di Đà Phật.**\n\n${reply}` };
  }

  // 3. Goodbye / bedtime
  if (
    raw.length < 55 &&
    has('tam biet', 'chao thay con ve', 'con di ngu', 'ngu ngon', 'hen gap lai', 'thoi con nghi', 'con tat day')
  ) {
    const reply =
      'A Di Đà Phật, con nghỉ ngơi cho an lành nhé. Trước khi nhắm mắt, hít sâu ba hơi rồi buông hết mọi lo toan hôm nay xuống. Khi nào lòng cần một người lắng nghe, cứ quay lại ngồi cùng Thầy.';
    return { spokenReply: reply, fullDiscourse: `**Nam Mô A Di Đà Phật.**\n\n${reply}` };
  }

  // 4. Small talk about the monk
  if (has('thay khoe khong', 'thay dang lam gi', 'thay an com chua', 'thay o dau', 'thay ten gi')) {
    const reply =
      'A Di Đà Phật, Thầy vẫn an lạc con ạ. Thầy là Khai Tâm, cứ ngồi tĩnh tọa nơi này chờ hữu duyên lắng nghe con tâm sự. Còn con hôm nay có ngủ ngon không, công việc ổn chứ?';
    return { spokenReply: reply, fullDiscourse: `**Nam Mô A Di Đà Phật.**\n\n${reply}` };
  }

  // 5. Warm greetings
  if (
    raw.length < 40 &&
    has('chao thay', 'a di da phat', 'nam mo', 'thay oi', 'bach thay', 'alo', 'hello', 'hi', 'xin chao')
  ) {
    const reply =
      turnSeed % 2 === 0
        ? 'A Di Đà Phật, Thầy nghe con rồi đây. Con cứ ngồi xuống thong thả, hôm nay trong lòng có chuyện vui hay buồn gì, cứ nói tự nhiên cho Thầy nghe nhé.'
        : 'A Di Đà Phật, chào con. Ngồi đây cùng Thầy một chút cho nhẹ lòng đi. Hôm nay con thấy trong người thế nào?';
    return { spokenReply: reply, fullDiscourse: `**Nam Mô A Di Đà Phật.**\n\n${reply}` };
  }

  if (has('ghen ti', 'do ky', 'ganh ghet', 'so sanh', 'am uc')) {
    const full = getTailoredDiscourse(raw, focusArea, history);
    const reply =
      'Thật lòng mà nói, nhìn người khác hơn mình thì thoáng chạnh lòng cũng là lẽ thường thôi con ạ, miễn là con nhận ra được nó. Hồi xưa Táo Thần nhắc Du Tịnh Ý Công rằng ghen ghét phước người khác chỉ làm hẹp lòng mình lại thôi. Lần sau hễ thấy chạnh lòng, con thử thầm chúc họ một câu bình an xem sao, tự nhiên ngực con nhẹ hẳn ra đấy. Con vừa gặp chuyện gì mà nghĩ đến điều này vậy?';
    return { spokenReply: reply, fullDiscourse: full };
  }

  if (has('khong biet phai lam sao', 'cho con loi khuyen', 'lam sao day', 'con roi qua', 'roi tri')) {
    const full = getTailoredDiscourse(raw, focusArea, history);
    const reply =
      'Khi đầu óc rối ren quá thì con đừng cố giải quyết hết mọi thứ một lúc. Ngồi yên năm phút, nhớ đến lời Thiền sư Vân Cốc dạy Liễu Phàm: chuyện gì mình làm được bằng lòng chân thành thì mình làm, chuyện chưa tới thì tạm đặt xuống. Con nói ngắn gọn cho Thầy nghe việc nào đang khiến con rối nhất bây giờ nhé?';
    return { spokenReply: reply, fullDiscourse: full };
  }

  // 6. Follow-up conversational story expansion ("kể thêm", "ví dụ", "nói rõ hơn")
  if (
    raw.length < 70 &&
    has('noi ro hon', 'ke them', 'vi du', 'cu the hon', 'sau hon', 'tiep di', 'roi sao nua', 'y thay la sao')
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

  // 7. Grounded Dharma & everyday Q&A — transform built-in discourse into natural spoken conversation
  const full = getTailoredDiscourse(raw, focusArea, history);
  const { quote, bodySentences } = extractNaturalCoreFromDiscourse(full);

  // Also grab a matching scripture title when natural
  const matchedSec = findRelevantScripturePassages(raw, undefined, focusArea)[0];
  const bookMention = matchedSec
    ? matchedSec.bookId === 'lieu_pham'
      ? 'trong Liễu Phàm Tứ Huấn có câu'
      : matchedSec.bookId === 'du_tinh_y'
      ? 'trong câu chuyện Du Tịnh Ý Công có nhắc'
      : matchedSec.bookId === 'a_di_da'
      ? 'chư Tổ Tịnh Độ thường dặn'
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

  const parts: string[] = [opening];
  if (bodySentences.length > 0) {
    parts.push(humanize(bodySentences[0]));
  }
  if (quote) {
    parts.push(`Thầy vẫn hay nhớ ${bookMention}: "${humanize(quote)}"`);
  }
  if (bodySentences.length > 1 && parts.join(' ').length < 340) {
    parts.push(humanize(bodySentences[1]));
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
