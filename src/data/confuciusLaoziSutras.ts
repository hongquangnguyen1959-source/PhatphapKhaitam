import { ScriptureChapter, SuggestedQuestionItem } from '../types';

export const CONFUCIUS_LAOZI_SUTRAS_DATA: ScriptureChapter[] = [
  // =========================================================================
  // KHỔNG TỬ & NHO HỌC (6 chương — Tứ Thư, Kinh Dịch, Hiếu Kinh)
  // =========================================================================
  {
    id: 'khong-tu-1',
    bookId: 'khong_tu',
    title: 'Luận Ngữ (Phần 1): Học Nhi, Nhân & Đạo Thứ',
    subTitle: 'Khổng Tử dạy: Điều gì mình không muốn, đừng đem làm cho người khác',
    summary:
      'Tinh hoa mở đầu của Luận Ngữ — bộ sách ghi chép lời dạy của Khổng Tử về niềm vui học tập suốt đời, chữ Nhân yêu thương muôn người và phép tự soi mình mỗi ngày.',
    sections: [
      {
        heading: '1. Học Nhi Thời Tập Chi & Tam Tỉnh Ngô Thân',
        originalStory:
          'Mỗi ngày, Tăng Tử — học trò xuất sắc của Khổng Tử — đều ngồi lại xét mình ba điều: Làm việc cho người đã hết lòng chưa? Kết giao với bạn có giữ chữ tín chưa? Điều thầy truyền dạy có ôn luyện thực hành chưa?',
        content:
          'Khổng Tử mở đầu Luận Ngữ bằng niềm vui bình dị: "Học mà thường xuyên ôn tập thực hành thì chẳng vui lắm sao? Có bạn tri kỷ từ phương xa tìm tới thì chẳng mừng lắm sao? Người đời không hiểu mình mà lòng không hờn trách thì chẳng phải bậc quân tử sao?"\nHọc đạo không phải để khoe chữ hay tranh hơn thua, mà để mỗi ngày trở nên tử tế, sáng suốt và vững vàng hơn.',
        quote:
          'Học nhi thời tập chi, bất diệc duyệt hồ? Nhân bất tri nhi bất uấn, bất diệc quân tử hồ?',
        practicalLesson:
          'Mỗi tối dành vài phút tự hỏi ba điều giản dị: hôm nay mình đã thật lòng với công việc chưa, có giữ đúng lời hứa với ai chưa, và có áp dụng được điều thiện lành nào vừa học chưa.',
      },
      {
        heading: '2. Kỷ Sở Bất Dục, Vật Thi Ư Nhân (Đạo Nhân Thứ)',
        originalStory:
          'Học trò Tử Cống hỏi Khổng Tử: "Có một chữ nào có thể giữ trọn suốt đời để sống cho phải đạo không?" Khổng Tử đáp ngay: "Đó chính là chữ Thứ — điều gì mình không muốn, chớ làm cho người."',
        content:
          'Cả đời Khổng Tử gói gọn đạo lý trong hai chữ Trung và Thứ. Trung là hết lòng chân thành; Thứ là biết đặt mình vào vị trí của người khác. Muốn người tôn trọng mình, trước hết đừng làm tổn thương người. Muốn gia đình yên ấm, hãy nói bằng giọng mình mong được nghe.',
        quote:
          'Kỷ sở bất dục, vật thi ư nhân — điều gì mình không muốn thì đừng đem làm cho người khác.',
        practicalLesson:
          'Trước khi buông một lời trách móc hay phán xét ai, dừng lại 3 giây và tự hỏi: nếu người khác nói câu ấy với mình lúc đang mệt mỏi, mình có đau lòng không?',
      },
    ],
  },
  {
    id: 'khong-tu-2',
    bookId: 'khong_tu',
    title: 'Luận Ngữ (Phần 2): Quân Tử, Hòa Khí & Hiếu Đạo',
    subTitle: 'Bậc quân tử hiểu điều nghĩa, lấy hòa khí làm quý và hiếu kính cha mẹ từ sắc mặt',
    summary:
      'Phân biệt cốt cách người quân tử vững chãi với lòng hẹp hòi tham lợi, cách học điều hay ở mọi người quanh mình và đạo hiếu sâu sắc của Khổng Tử.',
    sections: [
      {
        heading: '1. Quân Tử Dụ Ư Nghĩa & Tam Nhân Hành Tất Hữu Ngã Sư',
        content:
          'Khổng Tử dạy: "Quân tử thấu hiểu điều nghĩa, kẻ tiểu nhân chỉ chạy theo cái lợi. Quân tử thong dong bình thản, kẻ tiểu nhân thường hay lo lắng thấp thỏm." Ngài còn nhắc một bài học khiêm nhường bất hủ: "Ba người cùng đi, chắc chắn có người làm thầy ta. Thấy người hay thì học theo; thấy chỗ chưa hay thì tự soi lại mình để tránh."',
        quote:
          'Tam nhân hành tất hữu ngã sư yên; trạch kỳ thiện giả nhi tòng chi, kỳ bất thiện giả nhi cải chi.',
        practicalLesson:
          'Gặp người giỏi hơn, đừng đố kỵ mà hãy học. Gặp người nóng nảy hay thiếu sót, đừng khinh chê mà hãy lặng lẽ soi xem mình có mắc lỗi giống vậy không.',
      },
      {
        heading: '2. Đạo Hiếu Sắc Nan & Lễ Chi Dụng Hòa Vi Quý',
        originalStory:
          'Tử Hạ hỏi về chữ Hiếu. Khổng Tử bảo: "Khó nhất là giữ sắc mặt vui vẻ dịu dàng khi phụng dưỡng cha mẹ (Sắc nan)." Còn việc cơm áo bưng bê, kẻ trẻ thay người già làm giúp thì chưa đủ gọi là hiếu trọn vẹn.',
        content:
          'Nhiều người nghĩ chu cấp tiền bạc đầy đủ là xong bổn phận làm con, nhưng lại hay cáu gắt mỗi khi cha mẹ hỏi lặp lại điều gì. Khổng Tử dạy chữ Hiếu sâu nhất nằm ở sự kính trọng và ánh mắt hiền hòa. Cũng vậy, trong mọi quan hệ, "Lễ chi dụng, hòa vi quý" — mục đích tối cao của phép tắc là tạo ra sự hòa thuận, không phải tạo ra khoảng cách lạnh lùng.',
        quote:
          'Phụng dưỡng cha mẹ mà khó nhất là giữ nét mặt hòa vui dịu dàng.',
        practicalLesson:
          'Hôm nay gọi điện hoặc ngồi bên cha mẹ, cất điện thoại xuống, lắng nghe trọn vẹn bằng nét mặt dịu dàng nhất — đó là món quà hiếu thảo quý hơn tiền bạc.',
      },
    ],
  },
  {
    id: 'khong-tu-3',
    bookId: 'khong_tu',
    title: 'Đại Học: Minh Đức, Tân Dân & Tu Thân Làm Gốc',
    subTitle: 'Tự thiên tử chí ư thứ nhân, nhất thị giai dĩ tu thân vi bản',
    summary:
      'Một trong Tứ Thư căn bản của Nho học — vạch rõ con đường sáng tâm, sửa mình, giữ yên gia đình rồi mới giúp ích cho đời.',
    sections: [
      {
        heading: '1. Tam Cương Lĩnh: Làm Sáng Đức Trong Sáng Của Chính Mình',
        content:
          'Sách Đại Học mở đầu bằng ba mục tiêu lớn: Minh minh đức (làm sáng đức hạnh vốn trong trẻo trong mỗi người), Thân dân (thương yêu và giúp người quanh mình đổi mới tốt hơn), và Chỉ ư chí thiện (dừng lại nơi điều thiện trọn vẹn).\nMuốn tâm định tĩnh thì phải biết điểm dừng (Tri chỉ nhi hậu hữu định). Có định thì mới tĩnh lặng, tĩnh thì lòng an, an thì mới sáng suốt suy xét, suy xét sáng mới đạt được trí tuệ.',
        quote:
          'Biết dừng rồi mới định; định rồi mới tĩnh; tĩnh rồi mới an; an rồi mới suy xét sáng suốt.',
        practicalLesson:
          'Mỗi khi lòng chao đảo trước một chuyện lớn, đừng vội phản ứng: dừng lại cho tâm định, hít thở cho tĩnh, khi lòng an rồi mới mở lời và quyết định.',
      },
      {
        heading: '2. Bát Điều Mục: Lấy Tu Thân Làm Gốc',
        content:
          'Đại Học dạy trình tự tám bước: Cách vật, trí tri, thành ý, chính tâm, tu thân, tề gia, trị quốc, bình thiên hạ. Từ người đứng đầu đến dân thường, tất cả đều lấy "tu thân" (rèn sửa chính mình) làm gốc rễ. Gốc mà rối loạn thì ngọn không thể ngay ngắn yên vui.',
        quote:
          'Tự thiên tử chí ư thứ nhân, nhất thị giai dĩ tu thân vi bản.',
        practicalLesson:
          'Đừng cố thay đổi cả gia đình hay thế giới bằng lời trách móc; khi bản thân con hiền hòa, ngay thẳng và giữ chữ tín, tự nhiên người xung quanh sẽ cảm nhận và đổi thay theo.',
      },
    ],
  },
  {
    id: 'khong-tu-4',
    bookId: 'khong_tu',
    title: 'Trung Dung: Trung Hòa, Thành Ý & Thận Độc',
    subTitle: 'Quân tử thận kỳ độc dã — ngay thẳng cả nơi chỉ có một mình mình biết',
    summary:
      'Kinh điển tâm pháp sâu sắc bậc nhất của Nho gia (do Tử Tư truyền lại từ Khổng Tử), dạy giữ tâm quân bình không thiên lệch và chân thành tuyệt đối ngay trong cõi thầm kín.',
    sections: [
      {
        heading: '1. Trung Hòa: Không Quá Đà, Không Thiếu Sót',
        content:
          'Trung Dung dạy: lúc mừng giận buồn vui chưa khởi lên gọi là "Trung" (lòng ngay giữa yên tĩnh); khi khởi lên mà giữ vừa đúng mức, không bùng nổ gây tổn thương gọi là "Hòa". Giữ được trung hòa thì lòng vững như núi, trời đất vạn vật quanh mình cũng an lành thuận hòa.',
        quote:
          'Hỷ nộ ai lạc chi vị phát vị chi trung; phát nhi giai trung tiết vị chi hòa.',
        practicalLesson:
          'Khi quá vui đừng hứa bừa, khi quá giận đừng nói lời cắt đứt, khi quá buồn đừng vội buông xuôi — giữ cảm xúc ở mức điều độ là trí tuệ của người trưởng thành.',
      },
      {
        heading: '2. Thận Độc: Chỗ Kín Đáo Nhất Là Nơi Rõ Ràng Nhất',
        content:
          'Sách Trung Dung viết câu kinh điển tương đồng tuyệt đẹp với Du Tịnh Ý Công và Thái Thượng Cảm Ứng Thiên: "Không gì hiện rõ bằng chỗ kín đáo, không gì hiển lộ bằng điều nhỏ nhiệm. Cho nên người quân tử hết sức cẩn trọng ngay cả khi ở một mình (Thận độc)."',
        quote:
          'Mạc kiến hồ ẩn, mạc hiển hồ vi; cố quân tử thận kỳ độc dã.',
        practicalLesson:
          'Sống chân thật ngay cả khi không ai nhìn thấy: không nói xấu sau lưng, không gian dối việc nhỏ, không nuôi dưỡng ý nghĩ ganh ghét trong lòng.',
      },
    ],
  },
  {
    id: 'khong-tu-5',
    bookId: 'khong_tu',
    title: 'Mạnh Tử: Tính Thiện, Tứ Đoan & Khí Hạo Nhiên',
    subTitle: 'Nhân giả vô địch — người giàu lòng nhân thì chẳng có kẻ thù',
    summary:
      'Học trò đời sau lớn nhất của Khổng Tử — Mạnh Tử — khẳng định bản tính lương thiện sẵn có nơi mỗi người và nguồn nghị lực bất khuất khi gặp nghịch cảnh.',
    sections: [
      {
        heading: '1. Tứ Đoan: Bốn Mầm Thiện Sẵn Có Trong Lòng Người',
        originalStory:
          'Mạnh Tử ví dụ: nếu bất chợt thấy một đứa trẻ sắp ngã xuống giếng, bất kỳ ai cũng giật mình xót xa muốn chạy tới cứu — không phải để lấy lòng cha mẹ đứa bé, cũng không phải để được hàng xóm khen ngợi.',
        content:
          'Mạnh Tử gọi bốn mầm lành ấy là Tứ Đoan: Lòng trắc ẩn (gốc của Nhân), lòng biết hổ thẹn trước điều sai (gốc của Nghĩa), lòng nhường nhịn cung kính (gốc của Lễ), và lòng phân biệt đúng sai (gốc của Trí). Ai biết chăm tưới bốn mầm lành ấy mỗi ngày sẽ như ngọn lửa mới bén dần soi sáng cả đời.',
        quote:
          'Lòng trắc ẩn là đầu mối của Nhân; lòng hổ thẹn điều ác là đầu mối của Nghĩa.',
        practicalLesson:
          'Tin rằng trong con luôn có sẵn bản tính lương thiện. Mỗi lần chạnh lòng thương một người khổ hay kịp xấu hổ khi trót nói nặng, đó chính là lúc mầm Thánh hiền đang nảy nở.',
      },
      {
        heading: '2. Nghịch Cảnh Rèn Luyện Bậc Đại Trượng Phu',
        content:
          'Khi con rơi vào giai đoạn mệt mỏi hay thử thách nhất, Mạnh Tử nhắn một lời vô cùng nâng đỡ: "Trời sắp giao trọng trách lớn cho người nào, trước hết ắt làm khổ tâm trí, nhọc gân cốt, thiếu thốn thân xác để bồi đắp lòng kiên nhẫn và bù đắp điều người ấy còn thiếu."',
        quote:
          'Thiên tướng giáng đại nhậm ư tư nhân dã, tất tiên khổ kỳ tâm chí, lao kỳ cân cốt.',
        practicalLesson:
          'Gặp khó khăn đừng vội nghĩ đời bất công; xem đó là trường học tôi luyện tâm lượng để ngày mai con vững chãi, sâu sắc và bao dung hơn.',
      },
    ],
  },
  {
    id: 'khong-tu-6',
    bookId: 'khong_tu',
    title: 'Kinh Dịch & Hiếu Kinh: Tự Cường, Hậu Đức & Đại Hiếu',
    subTitle: 'Thiên hành kiện, quân tử dĩ tự cường bất tức; địa thế khôn, quân tử dĩ hậu đức tải vật',
    summary:
      'Lời chú Đại Tượng của Khổng Tử trong Kinh Dịch cùng tư tưởng cội nguồn của Hiếu Kinh — nuôi dưỡng nghị lực bền bỉ và lòng dày đức bao dung.',
    sections: [
      {
        heading: '1. Tự Cường Bất Tức & Hậu Đức Tải Vật (Kinh Dịch)',
        content:
          'Kinh Dịch chỉ có hai quẻ mở đầu làm nền cho cả đời người: Quẻ Càn dạy trời vận hành mạnh mẽ không ngừng nghỉ, người quân tử noi theo đó mà tự vươn lên chẳng bỏ cuộc (Tự cường bất tức). Quẻ Khôn dạy đất rộng sâu nâng đỡ tất cả, người quân tử bồi đắp đức dày để chở che muôn người (Hậu đức tải vật).',
        quote:
          'Trời chuyển động không ngừng, người quân tử noi đó tự cường chẳng nghỉ; đất dày nâng đỡ vạn vật, người quân tử bồi đức dày bao dung.',
        practicalLesson:
          'Dù hôm qua có vấp ngã, hôm nay vẫn nhẹ nhàng đứng dậy học tiếp (Càn); dù gặp người khó tính đến đâu, vẫn mở rộng lòng bao dung không chấp nhặt (Khôn).',
      },
      {
        heading: '2. Hiếu Kinh: Hiếu Là Gốc Của Mọi Đức Hạnh',
        content:
          'Hiếu Kinh dạy: thân thể, da thịt này đều nhận từ cha mẹ, giữ mình đừng tổn hại ấy là khởi đầu của hiếu; lập thân hành đạo, sống tử tế để lưu tiếng lành làm rạng rỡ cha mẹ ấy là trọn vẹn của hiếu. Mọi phúc lành lâu dài đều bắt nguồn từ lòng biết ơn bậc sinh thành.',
        quote:
          'Thân thể da tóc nhận nơi cha mẹ, chẳng dám tổn hại là khởi đầu của chữ Hiếu.',
        practicalLesson:
          'Giữ gìn sức khỏe ngủ nghỉ điều độ, sống lương thiện không làm cha mẹ phải phiền lòng — đó cũng chính là báo hiếu sâu sắc mỗi ngày.',
      },
    ],
  },

  // =========================================================================
  // MỞ RỘNG LÃO TỬ & ĐẠO GIA (+3 chương trong dao_hoc -> tổng 7 chương)
  // =========================================================================
  {
    id: 'dao-hoc-5',
    bookId: 'dao_hoc',
    title: 'Đạo Đức Kinh (Phần 3): Đạo Pháp Tự Nhiên & Tam Bảo',
    subTitle: 'Tam bảo: Từ bi, Tiết kiệm và Chẳng dám đứng trước thiên hạ',
    summary:
      'Ba báu vật quý giá nhất mà Lão Tử giữ trọn cả đời (Chương 67), cùng pháp tu lắng sạch tâm trí trở về tĩnh lặng cội nguồn (Chương 16, 25).',
    sections: [
      {
        heading: '1. Chương 67: Ba Báu Vật Của Lão Tử (Từ, Kiệm, Bất Tranh)',
        content:
          'Lão Tử viết: "Ta có ba báu vật để giữ gìn trân quý: một là Từ (lòng hiền từ thương yêu), hai là Kiệm (biết tiết kiệm giữ sức giữ phước), ba là Chẳng dám đứng trước tranh hơn với đời." Nhờ Từ nên mới thật sự dũng cảm bảo vệ điều lành; nhờ Kiệm nên mới đủ đầy chia sẻ; nhờ khiêm hạ chẳng tranh nên ai cũng kính mến nâng đỡ.',
        quote:
          'Ngã hữu tam bảo, trì nhi bảo chi: nhất viết từ, nhị viết kiệm, tam viết bất cảm vi thiên hạ tiên.',
        practicalLesson:
          'Nuôi lòng thương (Từ) để bớt gay gắt, sống giản dị vừa đủ (Kiệm) để bớt áp lực tiền bạc, và nhường một bước khi giao tiếp (Bất tiên) để giữ trọn hòa khí.',
      },
      {
        heading: '2. Chương 16 & 25: Trí Hư Cực, Thủ Tĩnh Đốc & Đạo Pháp Tự Nhiên',
        content:
          'Người thuận theo đất, đất thuận theo trời, trời thuận theo Đạo, Đạo thuận theo tự nhiên. Lão Tử khuyên: "Giữ lòng trống rỗng tối đa, gìn sự tĩnh lặng bền vững" — giống như nước đục, cứ để yên thì cặn tự lắng xuống và mặt nước tự trong sáng trở lại.',
        quote:
          'Nhân pháp địa, địa pháp thiên, thiên pháp đạo, đạo pháp tự nhiên.',
        practicalLesson:
          'Đừng cố khuấy nước đục bằng cách nghĩ ngợi triền miên; ngồi yên lắng thở vài phút, mọi muộn phiền tự lắng xuống và con sẽ thấy đường đi rất rõ.',
      },
    ],
  },
  {
    id: 'dao-hoc-6',
    bookId: 'dao_hoc',
    title: 'Đạo Đức Kinh (Phần 4): Việc Lớn Từ Việc Nhỏ & Chân Thật',
    subTitle: 'Thiên lý chi hành, thủy ư túc hạ — đường ngàn dặm bắt đầu từ một bước chân',
    summary:
      'Lời dạy thực tiễn bậc nhất của Lão Tử (Chương 63, 64, 81) giúp con vượt qua sự nôn nóng, gỡ bỏ rối rắm từ gốc và sống chân chất bền lâu.',
    sections: [
      {
        heading: '1. Chương 63 & 64: Đường Ngàn Dặm Khởi Từ Một Bước Chân',
        content:
          'Lão Tử nhắc người đời hay nôn nóng: việc khó trong thiên hạ đều bắt đầu từ việc dễ; việc lớn đều bắt đầu từ việc nhỏ. Cây to bằng một vòng ôm mọc lên từ mầm nhỏ; đài cao chín tầng đắp lên từ sọt đất; hành trình ngàn dặm khởi đầu ngay dưới bước chân mình. Hãy xử lý phiền não lúc nó còn nhỏ nhẹ trước khi nó bùng lớn.',
        quote:
          'Hợp bão chi mộc sinh ư hào mạt; thiên lý chi hành thủy ư túc hạ.',
        practicalLesson:
          'Đừng sợ mục tiêu quá lớn hay nỗi buồn quá nặng; hôm nay chỉ cần làm tốt một bước nhỏ nhất — một lời xin lỗi, 10 phút đi bộ, hay một hơi thở bình an.',
      },
      {
        heading: '2. Chương 81: Lời Thật Không Hoa Mỹ & Càng Cho Đi Càng Giàu',
        content:
          'Câu kết tuyệt đẹp của cả bộ Đạo Đức Kinh dạy: "Lời chân thật thì không bóng bẩy; lời bóng bẩy thường chẳng thật. Bậc Thánh nhân không tích trữ cho riêng mình: càng giúp người thì mình càng có thêm, càng trao đi thì mình càng thêm đầy đủ."',
        quote:
          'Tín ngôn bất mỹ, mỹ ngôn bất tín. Ký dĩ vị nhân kỷ dũ hữu, ký dĩ dữ nhân kỷ dũ đa.',
        practicalLesson:
          'Quý trọng người nói thẳng bằng lòng thương hơn người tâng bốc; và hãy nhớ mỗi khi trao đi niềm vui hay sự giúp đỡ thật lòng, lòng con chính là người giàu lên trước tiên.',
      },
    ],
  },
  {
    id: 'dao-hoc-7',
    bookId: 'dao_hoc',
    title: 'Liệt Tử (Xung Hư Chân Kinh) & Thái Thượng Thanh Tịnh Kinh',
    subTitle: 'Ngu Công dời núi, Tái ông thất mã và pháp lắng tâm thanh tịnh',
    summary:
      'Những ngụ ngôn bất hủ của Đạo gia cổ điển giúp người đọc buông bớt chấp trước vào được–mất nhất thời và nuôi dưỡng sự bền bỉ dịu dàng.',
    sections: [
      {
        heading: '1. Liệt Tử: Ngu Công Dời Núi & Tái Ông Thất Mã',
        originalStory:
          'Ở biên ải có ông lão mất con ngựa quý, hàng xóm đến chia buồn nhưng ông cười bảo: "Biết đâu đây lại là phúc?" Ít lâu sau ngựa quay về dẫn theo con ngựa hay; người ta chúc mừng ông lại bảo: "Biết đâu lại là họa?" Con trai ông cưỡi ngựa ngã gãy chân; rồi khi chiến tranh nổ ra, thanh niên làng ra trận gần hết riêng người con bị thương ở lại bình an.',
        content:
          'Truyện "Tái ông thất mã" dạy ta đừng vội tuyệt vọng khi gặp mất mát hay kiêu ngạo khi gặp may mắn, bởi họa phúc trên đời thường nương nhau mà xoay vần. Còn truyện "Ngu Công dời núi" lại nhắc: dù chướng ngại lớn như núi Thái Hành, nếu giữ lòng kiên định từng ngày một bước thì trời đất cũng cảm động trợ duyên.',
        quote:
          'Họa phúc nương nhau — trong rủi có may, trong may tiềm ẩn thử thách.',
        practicalLesson:
          'Khi chuyện không như ý xảy ra, thử khẽ nhủ: "Biết đâu sau cánh cửa này lại là một phước lành lớn hơn đang chờ mình" — lòng sẽ nhẹ đi phân nửa.',
      },
      {
        heading: '2. Thái Thượng Thanh Tịnh Kinh: Tâm Tịnh Thì Lục Dục Tự Lắng',
        content:
          'Thanh Tịnh Kinh dạy: tâm người vốn ưa thanh tịnh mà lòng tham cứ kéo đi; tinh thần vốn thích yên tĩnh mà tâm tư vọng động cứ xáo trộn. Nếu có thể thường giữ được sự trong sáng không vướng bận, bớt chạy theo ham muốn ngoài thân thì tự nhiên tâm thần an lạc sáng suốt.',
        quote:
          'Nhân năng thường thanh tịnh, thiên địa tất giai quy — lòng thường thanh tịnh, đất trời đều về an yên.',
        practicalLesson:
          'Mỗi ngày bớt lại một chút tin tức ồn ào và so sánh trên mạng xã hội; dành 15 phút tĩnh lặng uống trà hoặc nghe kinh, thần khí sẽ sáng rõ hẳn.',
      },
    ],
  },

  // =========================================================================
  // KINH TỤNG HẰNG NGÀY (6 chương — để Thầy AI đọc tụng & giảng giải)
  // =========================================================================
  {
    id: 'kinh-tung-1',
    bookId: 'kinh_tung',
    title: 'Kinh Địa Tạng Bổn Nguyện (Trích Tụng Đại Bi & Hiếu Hạnh)',
    subTitle: 'Địa ngục vị không, thệ bất thành Phật; chúng sinh độ tận, phương chứng Bồ Đề',
    summary:
      'Những đoạn kinh Địa Tạng phổ biến nhất mọi người hay trì tụng để cầu bình an, siêu độ tổ tiên, tăng trưởng hiếu hạnh và hóa giải nghiệp chướng.',
    sections: [
      {
        heading: '1. Đại Nguyện Cứu Khổ & Phẩm Khán Chuyển Nghiệp Của Bồ Tát Địa Tạng',
        originalStory:
          'Trong Kinh Địa Tạng, tiền thân Bồ Tát Địa Tạng là hiếu nữ Bà La Môn và Quang Mục Nữ. Vì thương mẹ đọa vào đường khổ, nàng phát đại nguyện cứu vớt tất cả chúng sinh đau khổ đến tận đời vị lai.',
        content:
          'Nam mô Bổn Sư Thích Ca Mâu Ni Phật.\nNam mô Đại Nguyện Địa Tạng Vương Bồ Tát Ma Ha Tát.\n\nTại Đại hội trên cung trời Đao Lợi, Đức Phật dặn dò Bồ Tát Địa Tạng rằng: hết thảy chúng sinh cõi Diêm Phù Đề khởi tâm động niệm đều dễ tạo nghiệp. Nhưng nếu ai biết nghe danh hiệu Đức Địa Tạng, biết hổ thẹn sám hối, biết hiếu kính cha mẹ, không sát hại, bố thí cúng dường và hồi hướng công đức cho người đã khuất lẫn người còn sống, thì tội nặng tiêu dần, gia đạo an lành, người còn được phúc báu tăng thêm, người mất sớm thoát cảnh khổ đau.\n\nLời đại nguyện bất hủ của Ngài:\n"Địa ngục vị không, thệ bất thành Phật;\nChúng sinh độ tận, phương chứng Bồ Đề."',
        quote:
          'Địa ngục chưa trống rỗng, thề chẳng thành Phật; chúng sinh độ hết rồi, mới chứng quả Bồ Đề.',
        practicalLesson:
          'Trì niệm "Nam mô Đại Nguyện Địa Tạng Vương Bồ Tát" với lòng hiếu thảo và sám hối chân thành, sau đó hồi hướng công đức cho ông bà cha mẹ và người thân được bình an.',
      },
      {
        heading: '2. Công Đức Trì Tụng & 28 Điều Lợi Ích Hồi Hướng (Phẩm Kiến Văn Lợi Ích)',
        content:
          'Đức Phật dạy trong Kinh Địa Tạng: người nào trong nhà biết kính thờ, đọc tụng Kinh Địa Tạng hay niệm danh hiệu Ngài chí thành sẽ được chư Thiên Long Hộ Pháp ngày đêm che chở, đất đai nhà cửa yên ổn, áo cơm đầy đủ, bệnh tật tiêu trừ, đêm ngủ mộng lành, gặp người hiền thiện trợ duyên và đời sau xa lìa đường ác.\n\nBài kệ hồi hướng sau khi đọc Kinh Địa Tạng:\n"Nguyện tiêu tam chướng trừ phiền não,\nNguyện đắc trí huệ chân minh liễu.\nPhổ nguyện tội chướng tất tiêu trừ,\nThế thế thường hành Bồ Tát đạo."',
        quote:
          'Tụng một biến Kinh Địa Tạng, thắp sáng một ngọn đèn hiếu hạnh và sám hối trong chính tâm mình.',
        practicalLesson:
          'Khi lòng dằn vặt lỗi cũ hoặc thương nhớ người thân đã mất, lắng lòng nghe Thầy đọc đoạn kinh này và thành tâm niệm 10–30 câu danh hiệu Địa Tạng Vương Bồ Tát.',
      },
    ],
  },
  {
    id: 'kinh-tung-2',
    bookId: 'kinh_tung',
    title: 'Bát Nhã Ba La Mật Đa Tâm Kinh (Trọn Bản Đọc Tụng)',
    subTitle: 'Sắc bất dị không, không bất dị sắc — tâm không vướng bận thì chẳng sợ hãi',
    summary:
      'Trọn bản dịch tiếng Việt dễ nghe, sâu lắng của Tâm Kinh Bát Nhã — bài kinh 260 chữ quý báu được hàng triệu Phật tử tụng mỗi ngày để lắng dịu lo âu sợ hãi.',
    sections: [
      {
        heading: '1. Trọn Bản Bát Nhã Ba La Mật Đa Tâm Kinh (Bản Việt Đọc Nghe)',
        content:
          'Khi Bồ Tát Quán Tự Tại thực hành sâu xa trí tuệ Bát Nhã Ba La Mật Đa, Ngài soi thấy năm uẩn đều không, liền vượt qua hết thảy khổ ách.\n\nNày Xá Lợi Phất, sắc chẳng khác không, không chẳng khác sắc; sắc tức là không, không tức là sắc. Thọ, tưởng, hành, thức cũng đều như vậy.\n\nNày Xá Lợi Phất, tướng không của các pháp chẳng sinh chẳng diệt, chẳng nhơ chẳng sạch, chẳng thêm chẳng bớt. Cho nên trong cái không đó không có sắc, không có thọ, tưởng, hành, thức; không có mắt, tai, mũi, lưỡi, thân, ý; không có sắc, thanh, hương, vị, xúc, pháp; không có vô minh cũng không có hết vô minh; cho đến không có già chết cũng không có hết già chết; không có khổ, tập, diệt, đạo; không có trí tuệ cũng không có chứng đắc.\n\nVì không có chỗ chấp đắc nên chư Bồ Tát nương trí tuệ Bát Nhã, tâm không còn chướng ngại; vì không chướng ngại nên không còn sợ hãi, xa lìa điên đảo mộng tưởng, đạt đến Niết Bàn an lạc rốt ráo.',
        quote:
          'Tâm không chướng ngại nên không còn sợ hãi, xa lìa mộng tưởng điên đảo.',
        practicalLesson:
          'Khi bất an, lo lắng hay mất ngủ, hít thở sâu và nghe đọc trọn bài Tâm Kinh — nhận ra mọi nỗi lo đều giống mây bay ngang trời, có đến rồi sẽ tan.',
      },
      {
        heading: '2. Câu Chân Ngôn Vượt Qua Bờ Giác Ngộ',
        content:
          'Chư Phật ba đời cũng nương vào trí tuệ Bát Nhã mà chứng thành giác ngộ tối thượng. Cho nên biết Bát Nhã Ba La Mật Đa là thần chú lớn, là thần chú sáng tỏ, là thần chú không gì cao hơn, trừ sạch hết thảy khổ đau, chân thật chẳng dối.\n\nLiền đọc câu chú rằng:\n"Yết đế, yết đế, ba la yết đế, ba la tăng yết đế, bồ đề tát bà ha."\n(Qua rồi, qua rồi, qua bờ bên kia rồi, tất cả cùng qua bờ giác ngộ rồi, an lành thành tựu.)',
        quote:
          'Yết đế, yết đế, ba la yết đế, ba la tăng yết đế, bồ đề tát bà ha.',
        practicalLesson:
          'Lẩm nhẩm câu chú Yết Đế chậm rãi 7 lần mỗi tối để nhắc tâm mình nhẹ nhàng bước qua chuyện cũ sang bờ bình an.',
      },
    ],
  },
  {
    id: 'kinh-tung-3',
    bookId: 'kinh_tung',
    title: 'Kinh Phổ Môn (Phẩm Quán Thế Âm Bồ Tát)',
    subTitle: 'Tầm thanh cứu khổ — lắng nghe tiếng kêu thương của muôn loài',
    summary:
      'Trích đoạn Phẩm Phổ Môn (Kinh Pháp Hoa) — bài kinh tràn đầy năng lượng từ bi che chở, giúp người nghe vững tâm giữa sóng gió cuộc đời.',
    sections: [
      {
        heading: '1. Oai Lực Từ Bi Của Đức Quán Thế Âm Bồ Tát',
        content:
          'Nam mô Đại Từ Đại Bi Cứu Khổ Cứu Nạn Quán Thế Âm Bồ Tát.\n\nBồ Tát Vô Tận Ý đứng dậy bạch Phật rằng: "Bạch Đức Thế Tôn, vì nhân duyên nào mà Ngài Quán Thế Âm có tên là Quán Thế Âm?"\nĐức Phật bảo: "Nếu có vô lượng trăm ngàn muôn ức chúng sinh đang chịu khổ não, nghe danh hiệu Quán Thế Âm Bồ Tát, một lòng xưng niệm, thì Ngài liền quán xét tiếng niệm ấy mà giải thoát hết thảy khổ đau."\n\nNgười hay nóng giận, nếu thường cung kính niệm Quán Thế Âm thì tâm sân dần dịu lại. Người nhiều tham muốn, nếu thường cung kính niệm Ngài thì lòng tham dần buông xuống. Người mê mờ rối trí, nếu thành tâm xưng niệm thì trí tuệ dần sáng soi.',
        quote:
          'Một lòng xưng niệm Quán Thế Âm, lửa sân nguội dịu, bão lòng hóa yên.',
        practicalLesson:
          'Mỗi khi cơn giận hay nỗi sợ trỗi dậy, nhắm mắt hít sâu và thầm niệm "Nam mô Quán Thế Âm Bồ Tát" 3 lần để chuyển năng lượng căng thẳng thành từ bi.',
      },
      {
        heading: '2. Đôi Mắt Từ Ái Nhìn Đời (Kệ Phổ Môn)',
        content:
          'Đức Quán Thế Âm có đại từ bi thanh tịnh rộng lớn như biển sâu, ngàn kiếp vẫn chẳng đổi thay.\n\nLời kệ tán thán:\n"Đôi mắt từ bi nhìn chúng sinh,\nBiển phước tụ chứa không bờ bến.\nCho nên con nay xin cúi lạy,\nNguyện học hạnh Ngài thương khắp nơi."\n\nHọc hạnh Quán Thế Âm nghĩa là tự mình cũng tập lắng nghe người thân bằng đôi tai kiên nhẫn và nhìn mọi người bằng đôi mắt cảm thông.',
        quote:
          'Đôi mắt từ bi nhìn chúng sinh, biển phước tụ chứa không bờ bến.',
        practicalLesson:
          'Hôm nay hãy tập làm một "Quán Thế Âm nhỏ" trong nhà mình: nghe một người thân tâm sự đến hết câu mà không cắt lời hay phán xét.',
      },
    ],
  },
  {
    id: 'kinh-tung-4',
    bookId: 'kinh_tung',
    title: 'Kinh Dược Sư & Kinh Vu Lan Báo Hiếu',
    subTitle: 'Cầu an thân tâm lành mạnh và ghi khắc ân sâu sinh thành dưỡng dục',
    summary:
      'Hai bài kinh ấm áp rất gần gũi với gia đình Việt Nam: Kinh Dược Sư cầu bình an khỏe mạnh tiêu trừ tai ách, cùng Kinh Vu Lan nhắc nhở trọn hiếu đạo.',
    sections: [
      {
        heading: '1. Kinh Dược Sư Lưu Ly Quang Như Lai (Cầu An Lành Thân Tâm)',
        content:
          'Nam mô Đông Phương Giáo Chủ Tiêu Tai Diên Thọ Dược Sư Lưu Ly Quang Như Lai.\n\nĐức Phật Dược Sư phát mười hai Đại Nguyện rực sáng như ngọc lưu ly xanh biếc: nguyện cho chúng sinh thân tướng đoan chánh không tật nguyền; ai nghèo thiếu áo cơm đều được đầy đủ; ai đang bệnh khổ, cô đơn, lo lắng nghe danh hiệu Ngài chí thành liền được an ổn tiêu trừ bệnh nghiệp, thân tâm sáng tỏ như ánh ngọc trong suốt.',
        quote:
          'Thân an tâm sáng như ngọc lưu ly; chữa bệnh thân nhờ thuốc, chữa bệnh tâm nhờ lòng từ bi buông xả.',
        practicalLesson:
          'Mỗi khi bản thân hay người nhà đau ốm, vừa chăm sóc y tế chu đáo vừa giữ tinh thần nhẹ nhõm, niệm danh hiệu Phật Dược Sư cầu bình an thanh thản.',
      },
      {
        heading: '2. Kinh Vu Lan Báo Hiếu (Tích Ngài Mục Kiền Liên Cứu Mẹ)',
        originalStory:
          'Tôn giả Mục Kiền Liên thần thông bậc nhất thấy mẹ đọa khổ đói khát liền đem cơm xuống dâng, nhưng cơm hóa thành lửa. Đức Phật dạy: phải nhờ sức thanh tịnh đồng lòng của chư Tăng sau mùa an cư cùng tâm hiếu chí thành hồi hướng thì mới cứu được mẹ.',
        content:
          'Mùa Vu Lan nhắc mỗi người nhớ về công ơn trời biển của cha mẹ: chín tháng mười ngày cưu mang, bao đêm thức trắng ru con, cay đắng phần mình nhường ngọt bùi cho con. Báo hiếu đẹp nhất không đợi đến lúc cha mẹ khuất bóng, mà là khi cha mẹ còn sống, con biết nói lời ấm áp, chăm lo sức khỏe và hướng cha mẹ về đời sống an vui thiện lành.',
        quote:
          'Còn cha còn mẹ thì quý như ngọc báu; làm con báo hiếu ngay từ hôm nay đừng đợi mai sau.',
        practicalLesson:
          'Gửi một lời hỏi thăm ấm áp tới cha mẹ, hoặc nếu cha mẹ đã đi xa thì làm một việc thiện nhỏ rồi hồi hướng công đức cho hai đấng sinh thành.',
      },
    ],
  },
  {
    id: 'kinh-tung-5',
    bookId: 'kinh_tung',
    title: 'Mười Tâm Đại Bi (Kinh Chú Đại Bi) & Kệ Tán Phật A Di Đà',
    subTitle: 'Tâm đại bi, tâm bình đẳng, tâm vô vi — nuôi lớn ánh sáng an lạc',
    summary:
      'Mười tâm tướng chân thật của người trì tụng Chú Đại Bi theo Kinh Thiên Thủ Thiên Nhãn, đi cùng bài kệ tán thán Đức Phật A Di Đà rất hay để lắng nghe buổi tối.',
    sections: [
      {
        heading: '1. Mười Tâm Tướng Của Người Trì Chú Đại Bi',
        content:
          'Nam mô Đại Bi Quán Thế Âm Bồ Tát.\n\nTrong Kinh Chú Đại Bi, Bồ Tát dạy người muốn có lợi ích lớn lao từ lòng Đại Bi thì hãy nuôi dưỡng mười tâm lành trong sáng này: một là Tâm Đại Bi thương khắp; hai là Tâm Bình Đẳng không phân biệt; ba là Tâm Vô Vi không mong cầu vụ lợi; bốn là Tâm Không Nhiễm Trước; năm là Tâm Quán Không; sáu là Tâm Cung Kính; bảy là Tâm Khiêm Hạ; tám là Tâm Không Tạp Loạn; chín là Tâm Không Chấp Kiến; mười là Tâm Vô Thượng Bồ Đề.',
        quote:
          'Tâm đại bi, tâm bình đẳng, tâm khiêm hạ chính là sức mạnh màu nhiệm nhất hóa giải mọi khổ ách.',
        practicalLesson:
          'Đọc tụng hay nghe kinh không chỉ bằng âm thanh, mà hãy thử giữ một trong mười tâm lành ấy — nhất là tâm cung kính và tâm khiêm hạ — trong suốt ngày hôm nay.',
      },
      {
        heading: '2. Kệ Tán Phật A Di Đà & Niệm Phật Nhiếp Tâm',
        content:
          'Kệ tán Phật trang nghiêm:\n"A Di Đà Phật thân sắc vàng,\nTướng tốt quang minh chẳng gì bằng.\nBạch hào uyển chuyển năm Tu Di,\nMắt biếc trong ngần bốn biển lớn.\n\nTrong ánh hào quang hóa vô số Phật,\nHóa Bồ Tát chúng cũng vô biên.\nBốn mươi tám nguyện độ chúng sinh,\nChín phẩm sen vàng về giải thoát."',
        quote:
          'Nam mô Tây Phương Cực Lạc Thế Giới Đại Từ Đại Bi A Di Đà Phật.',
        practicalLesson:
          'Nghe xong bài kệ tán, chậm rãi niệm 10 câu "A Di Đà Phật" theo nhịp thở ra vào để tâm lắng sạch trước khi đi ngủ.',
      },
    ],
  },
  {
    id: 'kinh-tung-6',
    bookId: 'kinh_tung',
    title: 'Bài Sám Hối, Tam Quy Y, Ngũ Giới & Kệ Hồi Hướng',
    subTitle: 'Vãng tích sở tạo chư ác nghiệp — quay về nương tựa ba ngôi báu',
    summary:
      'Thời khóa tối giản dị, thiêng liêng mà bất kỳ ai cũng có thể đọc nghe để trút bỏ gánh nặng tội lỗi, làm mới tâm hồn và ngủ yên bình.',
    sections: [
      {
        heading: '1. Kệ Sám Hối Nghiệp Chướng',
        content:
          'Khi lòng thấy áy náy vì những điều từng lỡ làm sai trong quá khứ, hãy đọc thật chậm bài kệ sám hối này để trút xuống gánh nặng:\n\n"Bao nhiêu nghiệp ác đã gây tạo,\nĐều do tham giận mê mờ xưa.\nTừ thân miệng ý sinh ra hết,\nNay con tất cả xin sám hối.\n\nTội từ tâm khởi đem tâm sám,\nTâm đã lắng rồi tội liền tiêu.\nTội tiêu tâm tĩnh đều không thật,\nĐó mới thật là chân sám hối."',
        quote:
          'Tội từ tâm khởi đem tâm sám; tâm đã lắng rồi tội liền tiêu.',
        practicalLesson:
          'Sám hối không phải là tự hành hạ dằn vặt mình mãi, mà là thẳng thắn nhận lỗi, xin tha thứ cho cả mình lẫn người, rồi nguyện sống tốt hơn từ giây phút này.',
      },
      {
        heading: '2. Ba Quy Y, Năm Giới & Kệ Hồi Hướng Buổi Tối',
        content:
          'Quay về nương tựa Ba Ngôi Báu (Tam Quy Y):\n- Con xin quy y Phật, bậc sáng suốt trọn vẹn, không đọa đường mê.\n- Con xin quy y Pháp, lời dạy đưa về chánh đạo an lạc.\n- Con xin quy y Tăng, cộng đồng thanh tịnh hòa hợp.\n\nNăm Giới giữ đời sống bình an: không sát hại nuôi lòng từ; không trộm cắp giữ lòng liêm khiết; không tà hạnh giữ gia đình thủy chung; không nói dối giữ lời chân thật; không say nghiện giữ trí sáng suốt.\n\nKệ Hồi Hướng:\n"Nguyện đem công đức này,\nHướng về khắp tất cả,\nĐệ tử và chúng sinh,\nĐều trọn thành Phật đạo."',
        quote:
          'Nguyện ngày an lành, đêm an lành; đêm ngày sáu thời thường an lành.',
        practicalLesson:
          'Mỗi tối tắt đèn nằm nghỉ, thầm đọc 4 câu Kệ Hồi Hướng và mỉm cười chúc bình an cho tất cả mọi người con thương yêu.',
      },
    ],
  },
];

export const CONFUCIUS_LAOZI_SUTRAS_QUESTIONS: SuggestedQuestionItem[] = [
  {
    id: 'kt-1',
    category: 'Khổng Tử & Nho Học',
    focusArea: 'khong_tu',
    badge: 'Luận Ngữ',
    question: 'Khổng Tử dạy "kỷ sở bất dục vật thi ư nhân" áp dụng trong gia đình thế nào?',
  },
  {
    id: 'kt-2',
    category: 'Khổng Tử & Nho Học',
    focusArea: 'khong_tu',
    badge: 'Trung Dung',
    question: 'Ý nghĩa chữ "Thận độc" và giữ tâm trung hòa trong sách Trung Dung là gì?',
  },
  {
    id: 'kt-3',
    category: 'Khổng Tử & Nho Học',
    focusArea: 'khong_tu',
    badge: 'Đại Học',
    question: 'Vì sao sách Đại Học lại bảo tu thân là gốc của tề gia trị quốc?',
  },
  {
    id: 'kt-4',
    category: 'Khổng Tử & Nho Học',
    focusArea: 'khong_tu',
    badge: 'Mạnh Tử',
    question: 'Mạnh Tử dạy về Tứ Đoan và vượt qua nghịch cảnh như thế nào?',
  },
  {
    id: 'kt-5',
    category: 'Khổng Tử & Nho Học',
    focusArea: 'khong_tu',
    badge: 'Kinh Dịch',
    question: '"Tự cường bất tức" và "hậu đức tải vật" trong Kinh Dịch nghĩa là gì?',
  },
  {
    id: 'ld-5',
    category: 'Đạo Đức & Đạo Học',
    focusArea: 'dao_hoc',
    badge: 'Lão Tử',
    question: 'Ba báu vật Từ, Kiệm, Chẳng tranh của Lão Tử trong Đạo Đức Kinh là gì?',
  },
  {
    id: 'ld-6',
    category: 'Đạo Đức & Đạo Học',
    focusArea: 'dao_hoc',
    badge: 'Lão Tử',
    question: 'Lời dạy "đường ngàn dặm khởi từ một bước chân" giúp người nôn nóng thế nào?',
  },
  {
    id: 'ld-7',
    category: 'Đạo Đức & Đạo Học',
    focusArea: 'dao_hoc',
    badge: 'Liệt Tử',
    question: 'Câu chuyện "Tái ông thất mã" trong Liệt Tử dạy ta nhìn mất mát ra sao?',
  },
  {
    id: 'ktung-1',
    category: 'Kinh Tụng Hằng Ngày',
    focusArea: 'kinh_tung',
    badge: 'Địa Tạng',
    question: 'Thầy đọc cho con nghe Kinh Địa Tạng Bổn Nguyện và giảng ý nghĩa hiếu hạnh.',
  },
  {
    id: 'ktung-2',
    category: 'Kinh Tụng Hằng Ngày',
    focusArea: 'kinh_tung',
    badge: 'Tâm Kinh',
    question: 'Thầy đọc cho con nghe trọn bài Bát Nhã Ba La Mật Đa Tâm Kinh.',
  },
  {
    id: 'ktung-3',
    category: 'Kinh Tụng Hằng Ngày',
    focusArea: 'kinh_tung',
    badge: 'Phổ Môn',
    question: 'Thầy đọc cho con nghe Kinh Phổ Môn Quán Thế Âm Bồ Tát.',
  },
  {
    id: 'ktung-4',
    category: 'Kinh Tụng Hằng Ngày',
    focusArea: 'kinh_tung',
    badge: 'Dược Sư',
    question: 'Thầy đọc cho con nghe Kinh Dược Sư cầu an và Kinh Vu Lan báo hiếu.',
  },
  {
    id: 'ktung-5',
    category: 'Kinh Tụng Hằng Ngày',
    focusArea: 'kinh_tung',
    badge: 'Sám Hối',
    question: 'Thầy đọc cho con nghe bài Sám Hối và Kệ Hồi Hướng buổi tối.',
  },
];
