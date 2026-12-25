import { LedgerEntry } from '../types';
import { findRelevantScripturePassages, normalizeVietnamese } from './scriptureMatcher';

export type LedgerReflection = NonNullable<LedgerEntry['aiReflection']>;

interface ReflectionInput {
  goodDeeds: string;
  mentalFaults: string;
  notes?: string;
}

/**
 * Generates a deeply grounded, personalized Công Quá Cách reflection using
 * the app's built-in SCRIPTURES_DATA and Buddhist mindfulness principles.
 * Works 100% locally with zero API dependency or failure risk.
 */
export function generateLocalLedgerReflection({
  goodDeeds,
  mentalFaults,
  notes = '',
}: ReflectionInput): LedgerReflection {
  const cleanGood = (goodDeeds || '').trim();
  const cleanFault = (mentalFaults || '').trim();
  const cleanNotes = (notes || '').trim();

  const faultNorm = normalizeVietnamese(`${cleanFault} ${cleanNotes}`);
  const goodNorm = normalizeVietnamese(`${cleanGood} ${cleanNotes}`);

  const hasFault = (...terms: string[]) => terms.some((t) => faultNorm.includes(normalizeVietnamese(t)));
  const hasGood = (...terms: string[]) => terms.some((t) => goodNorm.includes(normalizeVietnamese(t)));

  // Match real scripture passages directly from SCRIPTURES_DATA
  const matched = findRelevantScripturePassages(
    `${cleanGood} ${cleanFault} ${cleanNotes}`.trim(),
    undefined,
    'all'
  );
  const topPassage = matched[0];

  // Detect predominant mental fault theme
  let faultThemeLabel = 'vọng niệm vi tế';
  let storyParallel =
    'Xưa kia Du Tịnh Ý Công gặp Táo Thần, điều đáng giật mình nhất không phải là không làm việc thiện, mà là không nhận ra những tâm niệm bất thiện ngấm ngầm bên trong. Nay đạo hữu dám thẳng thắn nhìn lại chính mình, ấy chính là bước chuyển mình giống Tịnh Ý Đạo Nhân năm xưa.';
  let specificAdvice =
    'Mỗi khi nhận ra một ý niệm bất thiện chớm khởi, hãy dừng lại 3 giây, hít thở sâu và niệm thầm một câu Nam Mô A Di Đà Phật để chuyển hướng tâm thức.';
  let liaoFanLens =
    'Trong Liễu Phàm Tứ Huấn, Tiên sinh dạy ba tâm sửa lỗi: Sỉ tâm (hổ thẹn), Úy tâm (kính sợ nhân quả) và Dũng tâm (dũng mãnh sửa đổi). Khi đạo hữu thành thật ghi sổ hôm nay, hạt giống của Sỉ tâm đã nảy mầm — hãy bồi đắp thêm Dũng tâm để dứt trừ thói quen cũ.';
  let duJingyiLens =
    'Táo Thần Trương Nhất từng điểm hóa Du Đô: "Ý ác thâm căn, hư danh lộng lẫy". Đừng dừng ở việc thiện hình thức bên ngoài, mà hãy canh gác tận đầu nguồn ý niệm nơi phòng kín như Tịnh Ý Đạo Nhân.';

  if (hasFault('do ky', 'ghen ti', 'ganh ghet', 'so sanh', 'am uc', 'ghen ghet')) {
    faultThemeLabel = 'tâm đố kỵ và so sánh';
    storyParallel =
      'Táo Thần từng quở trách Du Đô: "Thấy người khác thành công đỗ đạt thì trong tâm ghen ghét bực bội; thấy người khác sa cơ thì thầm vui mừng". Đạo hữu tự nhận ra thoáng đố kỵ và ghi vào sổ chính là đang nhổ tận gốc độc tố mà Du Đô mất mấy chục năm mới tỉnh ngộ.';
    specificAdvice =
      'Mỗi khi thấy người khác thành công hay được khen, hãy lập tức thầm chúc phúc: "Hoan hỷ tùy hỷ, nguyện cho họ ngày càng an lạc và thành tựu".';
    duJingyiLens =
      'Ghen tị với phước báo của người khác chính là tự đốt cháy phước lành của mình. Hãy chuyển tâm đố kỵ thành tâm Tùy hỷ công đức — không tốn một đồng mà vẫn tích được phước lớn.';
  } else if (hasFault('gian', 'san', 'nong nay', 'buc tuc', 'cai nhau', 'to tieng', 'tuc gian', 'han')) {
    faultThemeLabel = 'lửa sân hận nóng nảy';
    storyParallel =
      'Trong Liễu Phàm Tứ Huấn (Thiên 2: Cải Quá Chi Pháp), Viên Liễu Phàm dạy: trước khi nổi giận hãy dùng "Tùy lý nhi cải" và tiến lên "Tùy tâm nhi cải" — nhận ra người làm mình bực là cái duyên giúp mình rèn đức nhẫn nhục, còn lửa sân chỉ thiêu cháy rừng công đức của chính mình.';
    specificAdvice =
      'Áp dụng quy tắc "3 nhịp thở trước khi đáp lời": khi ngực bắt đầu nóng lên vì bực bội, chưa vội nói hay nhắn tin ngay; hít sâu 3 hơi và niệm Phật thầm trong lòng.';
    liaoFanLens =
      'Theo Liễu Phàm Tứ Huấn, cơn giận bộc phát là chỗ thử thách rõ nhất giữa 3 tầng sửa lỗi: cấm miệng là "Tùy sự", suy xét nhân quả thiệt hơn là "Tùy lý", soi tắt mầm giận ngay từ giây đầu là "Tùy tâm".';
  } else if (hasFault('noi xau', 'cham choc', 'khau nghiep', 'noi doi', 'gian doi', 'gieu cot', 'thi phi', 'cay doc', 'chui')) {
    faultThemeLabel = 'khẩu nghiệp (lời nói gây tổn thương)';
    storyParallel =
      'Táo Thần Trương Nhất chỉ rõ lỗi đầu tiên của Du Đô chính là khẩu đức: "Thích ăn nói hoa mỹ, châm chọc giễu cợt để khoe tài, nói lời cay độc làm tổn thương người". Nhận diện được lời nói sơ suất hôm nay là cách giữ gìn phước báu sâu dày cho mai sau.';
    specificAdvice =
      'Trước khi phát ngôn hay bình luận về ai, tự hỏi 3 điều: Lời này có chân thật không? Có lợi ích không? Có nói bằng tâm từ ái không?';
    duJingyiLens =
      'Trong Kinh Thập Thiện Nghiệp Đạo có 4 nghiệp về Khẩu (không nói dối, không thêu dệt, không đâm thọc, không thô ác). Khẩu nghiệp tiêu hao phước đức âm thầm như nước rò đáy lu — hãy thay bằng ái ngữ và lời tán thán.';
  } else if (hasFault('khoe', 'cau danh', 'tu man', 'kieu', 'mong khen', 'si dien', 'gia thien', 'hinh thuc')) {
    faultThemeLabel = 'tâm cầu danh và tự mãn';
    storyParallel =
      'Trong Liễu Phàm Tứ Huấn (Thiên 3 & Thiên 4), đạo lý cốt tử là phân biệt "Dương thiện" (được khen, mau cạn phước) với "Âm đức" (làm thầm không ai biết, trời ban phước sâu dày). Quẻ Khiêm trong Kinh Dịch lục hào giai cát nhắc nhở: tự mãn làm vơi phước, khiêm hạ đón nhận phước lành.';
    specificAdvice =
      'Ngày mai hãy làm ít nhất 1 việc tốt thầm kín mà tuyệt đối không kể với ai, thực hành tâm "Tam luân không tịch" — giúp xong liền buông nhẹ như gió thoảng.';
    liaoFanLens =
      'Viên Liễu Phàm khuyên: "Lợi người là Chân, lợi mình là Giả". Khi làm thiện mà mong ai ghi nhận, tâm thiện đã bị thu hẹp lại; buông được ý muốn khoe khoang thì công đức mới trọn vẹn (Mãn thiện).';
  } else if (hasFault('ta niem', 'dam', 'duc vong', 'xem', 'sac duc', 'ham muon', 'tham lam', 'tham')) {
    faultThemeLabel = 'tâm tham ái và tà niệm';
    storyParallel =
      'Táo Thần cảnh tỉnh Du Đô rằng dẫu ngoài thân chưa có cơ hội hành sự, nhưng tâm động tà niệm thì trong sổ nhân quả đã ghi rõ. Nhận diện và chận đứng vọng niệm từ khi còn ở trong tâm chính là đại công phu của bậc trí.';
    specificAdvice =
      'Chủ động tránh xa các hoàn cảnh, nội dung mạng dễ khơi dậy tâm tham dục; khi tạp niệm khởi lên lập tức chuyển sự chú ý sang hơi thở hoặc câu Nam Mô A Di Đà Phật.';
    duJingyiLens =
      'Trong 3 năm đầu tu tập, Tịnh Ý Đạo Nhân phải dùng câu Phật hiệu như thanh gươm chém đứt mọi mầm tham dục vừa nhú. Đừng tự trách quá mức gây nản lòng, hãy bền bỉ thay thế niệm xấu bằng niệm lành.';
  } else if (hasFault('luoi', 'tri hoan', 'chan nan', 'oan trach', 'buon ba', 'than trach', 'met moi', 'lo au', 'so hai')) {
    faultThemeLabel = 'tâm chán nản, lo âu hoặc oán trách';
    storyParallel =
      'Trước khi gặp Thiền sư Vân Cốc, Liễu Phàm từng ngồi ba ngày không khởi niệm vì buông xuôi trước định mệnh; còn Du Đô mỗi đêm Giao Thừa đều oán trời trách đất. Cả hai chỉ thực sự xoay chuyển cuộc đời khi phát chí mạnh mẽ quay về sửa mình và gieo nhân thiện mới.';
    specificAdvice =
      'Chia việc lớn thành một hành động nhỏ có thể làm ngay trong 10 phút; thay tiếng thở dài bằng một hơi thở bụng êm và lời cảm ơn những điều lành đang có quanh mình.';
    liaoFanLens =
      'Thiền sư Vân Cốc dạy: "Mệnh do ngã tác, phúc tự kỷ cầu". Buông xuôi hay oán trách đều chỉ làm cạn thêm năng lượng phước đức; mỗi bước tiến nhỏ hôm nay đều là một hạt giống mới.';
  }

  // Highlight detected good deed virtue
  let goodVirtuePraise = '';
  if (hasGood('hieu', 'cha me', 'ba me', 'ong ba', 'gia dinh')) {
    goodVirtuePraise = 'Đặc biệt đáng quý là hạnh hiếu kính và hòa nhã với người thân — gốc rễ của mọi phước đức theo cả Liễu Phàm Tứ Huấn lẫn lời Tổ Ấn Quang.';
  } else if (hasGood('phong sinh', 'an chay', 'cuu', 'dong vat', 'khong sat')) {
    goodVirtuePraise = 'Việc giữ tâm từ bi bảo vệ sinh mạng là đứng đầu trong mười phương pháp tích thiện của Liễu Phàm — khi làm với lòng thương chân thật sẽ chiêu cảm bình an thọ lạc.';
  } else if (hasGood('bo thi', 'giup', 'tu thien', 'chia se', 'quyen gop', 'cho')) {
    goodVirtuePraise = 'Tâm xả tài giúp người là hạnh "Ái kính tồn tâm, Cứu nhân nguy cấp" — hãy giữ tâm kín đáo không mong báo đáp để biến Dương thiện thành Âm đức.';
  } else if (hasGood('niem phat', 'tung kinh', 'thien', 'chua', 'sam hoi', 'hoi huong')) {
    goodVirtuePraise = 'Công phu niệm Phật, thiền quán và tịnh tâm là nền tảng hộ trì chánh niệm giúp đạo hữu sớm nhận ra những chuyển động vi tế của ý niệm.';
  } else if (hasGood('nhan', 'nhuong', 'tha thu', 'im lang', 'hoa nha', 'khiem')) {
    goodVirtuePraise = 'Hạnh nhẫn nhịn và khiêm hạ là dấu hiệu rõ nét của người đang đi đúng vào quẻ Khiêm — nơi phước trạch trời đất tự nhiên tụ hội.';
  }

  const insightParts = [
    cleanGood && cleanFault
      ? `Đạo hữu đã thực hành công phu tỉnh thức rất chân thật khi vừa ghi nhận thiện hạnh ("${cleanGood.slice(0, 70)}${cleanGood.length > 70 ? '...' : ''}"), vừa dũng cảm soi ra ${faultThemeLabel} ("${cleanFault.slice(0, 70)}${cleanFault.length > 70 ? '...' : ''}").`
      : cleanGood
      ? `Đạo hữu đã biết trân trọng và nuôi dưỡng hạt giống thiện lành ("${cleanGood.slice(0, 90)}${cleanGood.length > 90 ? '...' : ''}"). Khi tiếp tục bồi đắp thiện hạnh với tâm khiêm cung và không cầu danh tiếng, phước lực sẽ càng thêm sâu dày.`
      : `Đạo hữu đã có dũng khí rất đáng quý khi dám nhìn thẳng vào ${faultThemeLabel} ("${cleanFault.slice(0, 90)}${cleanFault.length > 90 ? '...' : ''}"). Thấy được lỗi mình chính là bước mở đầu của trí tuệ giác ngộ.`,
    goodVirtuePraise,
    topPassage?.quote
      ? `Kinh sách trong app soi chiếu: "${topPassage.quote}" (${topPassage.bookTitle} - ${topPassage.chapterTitle}).`
      : '',
  ].filter(Boolean);

  const langNghiemLens =
    'Theo Kinh Lăng Nghiêm, vọng niệm bất thiện chỉ là "khách trần" chợt đến chợt đi, không phải là bản tánh thanh tịnh xưa nay của đạo hữu. Khi thấy niệm xấu vừa khởi, chỉ cần "biết mà không theo" thì mây mù tự tan, trăng sáng tự hiện.';

  const practiceAdvice = [
    specificAdvice,
    'Khi làm bất kỳ việc lành nào ngày mai, hãy tự nhắc: "Lợi người là Chân thiện, không cầu ai biết là Âm đức".',
    'Trước giờ ngủ, dành 5 phút khép lại một ngày: tùy hỷ với điều thiện đã làm, sám hối nhẹ nhàng những sơ suất và hồi hướng công đức cho gia đình cùng muôn loài.',
  ];

  const encouragement = hasFault('do ky', 'ghen ti', 'ganh ghet')
    ? 'Tâm đố kỵ như lửa đốt củi công đức; tùy hỷ tán thán như tưới nước cam lồ. Tâm rộng thêm một tấc, phước dày thêm một trượng.'
    : hasFault('gian', 'san', 'nong nay')
    ? 'Một niệm sân khởi lên, trăm cửa chướng mở ra; một hơi thở chánh niệm quay về, sen lành lại nở giữa đời thường.'
    : 'Ý dẫn đầu các pháp, tâm chuyển thì nghiệp chuyển; giữ lòng thành kính trong từng việc nhỏ, phúc báo trời đất tự nhiên hồi đáp.';

  return {
    insight: insightParts.join(' '),
    storyParallel,
    multiAngleReview: {
      langNghiemLens,
      liaoFanLens,
      duJingyiLens,
    },
    practiceAdvice,
    encouragement,
  };
}
