import { ScriptureChapter, SuggestedQuestionItem } from '../types';

/**
 * Expanded authentic Buddhist & classical Taoist/Moral scriptures library
 * integrated seamlessly with Tủ Sách, Vấn Đạo, Live Voice search_scriptures,
 * and offline fallback discourse.
 */
export const EXTRA_SCRIPTURES_DATA: ScriptureChapter[] = [
  // =================== TỊNH ĐỘ - MỞ RỘNG ===================
  {
    id: 'a-di-da-2',
    bookId: 'a_di_da',
    title: 'Kinh A Di Đà & Phương Pháp Thập Niệm Ký Số',
    subTitle: 'Chấp trì danh hiệu, Nhất tâm bất loạn và bí quyết nhiếp tâm khi niệm Phật',
    summary: 'Kinh A Di Đà mô tả cảnh giới Tây Phương Cực Lạc thanh tịnh trang nghiêm và chỉ dạy phương pháp chấp trì danh hiệu từ một ngày đến bảy ngày nhất tâm bất loạn. Tổ sư Ấn Quang khai thị pháp Thập Niệm Ký Số giúp người đời nay nhiếp trọn sáu căn giữa cuộc sống bận rộn.',
    sections: [
      {
        heading: '1. Chấp Trì Danh Hiệu & Nhất Tâm Bất Loạn',
        content: 'Kinh A Di Đà dạy rằng không thể lấy chút ít thiện căn phước đức nhân duyên mà được sinh về cõi Cực Lạc. Người tu phải nghe nói danh hiệu Đức Phật A Di Đà, hết lòng chấp trì danh hiệu ấy từ một ngày, hai ngày cho đến bảy ngày, tâm không rối loạn thì khi lâm chung sẽ được Phật cùng thánh chúng hiện ra tiếp dẫn.\nNhất tâm bất loạn không có nghĩa là bắt ép mình tuyệt không khởi một ý niệm nào ngay ngày đầu, mà là kiên trì quay về câu Phật hiệu mỗi khi nhận ra tâm đang chạy tán loạn.',
        practicalLesson: 'Đừng chờ lúc rảnh rỗi mới tu; mỗi lần phát hiện lòng xao động, chỉ cần nhẹ nhàng kéo tâm trở lại một câu A Di Đà Phật rõ ràng, rành mạch.',
        quote: 'Chấp trì danh hiệu, nhất tâm bất loạn; tâm niệm thanh tịnh, tịnh độ hiện tiền.',
      },
      {
        heading: '2. Phương Pháp Thập Niệm Ký Số Của Ấn Quang Đại Sư',
        content: 'Tổ sư Ấn Quang thương người đời nay tâm viên ý mã, lần chuỗi hay quên, liền truyền phương pháp Thập Niệm Ký Số: khi niệm Phật, từ câu thứ 1 đến câu thứ 10 phải niệm thật rõ từ tâm, tai nghe rõ lại từng tiếng mình niệm, và nhớ rõ con số (1, 2, 3... đến 10). Niệm đủ 10 câu thì quay lại từ 1 đến 10. Tuyệt đối không niệm từ 11 trở lên, vì số nhỏ giúp tâm không có khe hở chạy theo vọng tưởng.',
        practicalLesson: 'Mỗi ngày chỉ cần dành 5–10 phút ngồi yên, niệm từ 1 đến 10 theo từng hơi thở nhẹ, nghe rõ từng chữ A Di Đà Phật phát ra từ lòng mình.',
        quote: 'Tự niệm, tự nghe, tự đếm từ một đến mười; tạp niệm tự lắng, tâm địa tự sáng.',
      },
    ],
  },
  {
    id: 'a-di-da-3',
    bookId: 'a_di_da',
    title: 'Kinh Vô Lượng Thọ & Tam Phước Tịnh Nghiệp',
    subTitle: 'Nền tảng ba phước lành và ba tư lương Tín – Hạnh – Nguyện',
    summary: 'Kinh Quán Vô Lượng Thọ chỉ ra "Tam Phước Tịnh Nghiệp" là chánh nhân sinh về cõi Phật, đồng thời nhắc nhở Tín – Hạnh – Nguyện là ba chân vạc vững chắc của người học Tịnh Độ.',
    sections: [
      {
        heading: '1. Tam Phước Tịnh Nghiệp: Cội Gốc Của Mười Phương Chư Phật',
        content: 'Phước thứ nhất (Phước thế gian): Hiếu dưỡng cha mẹ, phụng sự thầy trưởng, giữ tâm từ bi không sát sinh, tu tập mười nghiệp thiện (Thập Thiện).\nPhước thứ hai (Phước giới luật): Quy y Tam Bảo, giữ tròn giới pháp, không phạm oai nghi phép tắc.\nPhước thứ ba (Phước Đại thừa): Phát tâm Bồ Đề, tin sâu nhân quả, đọc tụng kinh điển Đại thừa và khuyến tấn người tu học.',
        practicalLesson: 'Chưa tròn chữ hiếu và thập thiện nơi gia đình thì khó nói chuyện giải thoát cao xa; tu Phật bắt đầu từ cách ăn nói dịu dàng với cha mẹ, người thân hôm nay.',
        quote: 'Tam phước là chánh nhân tịnh nghiệp của ba đời chư Phật; hiếu dưỡng cha mẹ đứng đầu muôn hạnh.',
      },
      {
        heading: '2. Ba Tư Lương: Tín – Hạnh – Nguyện',
        content: 'Tín là tin sâu có thế giới Cực Lạc, tin có Đức Phật A Di Đà và tin nhân quả thiện ác không sai chạy.\nNguyện là chán lìa phiền não luân hồi, thiết tha nguyện hướng về cảnh giới thanh tịnh.\nHạnh là đem câu Phật hiệu và việc làm thiện lành áp dụng ngay trong từng giờ sống thực tế, không tách rời đời thường.',
        practicalLesson: 'Tín sâu thì không nghi ngờ; Nguyện thiết thì không nản lòng trước nghịch cảnh; Hạnh bền thì ngày ngày tâm càng an ổn.',
        quote: 'Có Tín không Hạnh như vẽ bánh trên giấy; có Tín – Hạnh – Nguyện đầy đủ thì vãng sinh có phần.',
      },
    ],
  },

  // =================== KINH ĐIỂN CĂN BẢN - MỞ RỘNG ===================
  {
    id: 'kinh-dien-2',
    bookId: 'kinh_dien',
    title: 'Tứ Diệu Đế & Bát Chánh Đạo',
    subTitle: 'Bốn chân lý cao quý và con đường tám nhánh diệt khổ',
    summary: 'Bài pháp đầu tiên Đức Phật thuyết tại vườn Lộc Uyển, vạch rõ thực tại của khổ đau, nguyên nhân sinh khổ, sự an lạc khi hết khổ và tám bước thực hành chuẩn xác để thoát khỏi phiền não.',
    sections: [
      {
        heading: '1. Tứ Diệu Đế: Nhìn Thẳng Vào Gốc Rễ Khổ Đau',
        content: 'Khổ đế: Đời sống vô thường có sinh, già, bệnh, chết, thương xa ghét gần, cầu không được.\nTập đế: Nguyên nhân sâu xa của khổ là lòng tham ái, chấp thủ và vô minh.\nDiệt đế: Khi buông xả tham ái và chấp trước, tâm liền đạt trạng thái thanh lương giải thoát (Niết Bàn).\nĐạo đế: Con đường thực tiễn dẫn đến sự chấm dứt khổ đau chính là Bát Chánh Đạo.',
        practicalLesson: 'Đau khổ không phải định mệnh để cam chịu; nhận diện đúng cơn tham hay sự bám chấp đang tạo ra nỗi buồn chính là bước đầu để gỡ bỏ nó.',
        quote: 'Ta chỉ dạy hai điều: khổ đau và con đường chấm dứt khổ đau.',
      },
      {
        heading: '2. Bát Chánh Đạo: Kim Chỉ Nam Cho Đời Sống',
        content: 'Tuệ: Chánh kiến (nhìn đúng nhân quả vô thường), Chánh tư duy (suy nghĩ từ bi, buông xả).\nGiới: Chánh ngữ (lời nói chân thật, ái ngữ, không đâm thọc), Chánh nghiệp (hành động thiện lành, không làm hại), Chánh mạng (nghề nghiệp chân chính nuôi sống bản thân).\nĐịnh: Chánh tinh tấn (siêng năng bỏ ác làm lành), Chánh niệm (tỉnh giác trong từng hơi thở, việc làm), Chánh định (tâm an trú vững vàng, không bị ngoại cảnh lôi kéo).',
        practicalLesson: 'Giữa công việc mỗi ngày, chỉ cần giữ lời nói tử tế (Chánh ngữ), làm việc ngay thẳng (Chánh mạng) và tỉnh biết khi tâm sắp nóng (Chánh niệm) là đang đi trọn Bát Chánh Đạo.',
        quote: 'Đi trên con đường tám nhánh thì dù giữa dòng đời ngược xuôi, lòng vẫn giữ được bến đỗ an bình.',
      },
    ],
  },
  {
    id: 'kinh-dien-3',
    bookId: 'kinh_dien',
    title: 'Bát Nhã Tâm Kinh & Kinh Kim Cang',
    subTitle: 'Trí tuệ tánh Không - Tâm vô quái ngại & Không chỗ trụ chấp',
    summary: 'Tinh hoa trí tuệ Bát Nhã soi sáng rằng mọi sự vật hiện tượng đều do duyên hợp mà thành, vô thường biến đổi; thấy rõ điều ấy thì tâm không còn sợ hãi, vướng mắc hay chấp chặt.',
    sections: [
      {
        heading: '1. Bát Nhã Tâm Kinh: Tâm Vô Quái Ngại',
        content: 'Bồ Tát Quán Tự Tại hành sâu trí tuệ Bát Nhã, soi thấy năm uẩn (sắc, thọ, tưởng, hành, thức) đều không có tự tánh cố định nên vượt thoát hết thảy khổ ách. Khi không còn bám chặt vào cái tôi hay những được mất tạm thời, tâm không còn vướng bận (vô quái ngại), vì không vướng bận nên không còn sợ hãi, xa lìa mộng tưởng điên đảo.',
        practicalLesson: 'Mỗi khi lo lắng hoặc sợ mất mát điều gì, hãy nhắc mình: mọi hoàn cảnh đều như mây hợp rồi tan; giữ lòng nhẹ nhàng thì nỗi sợ tự dịu lại.',
        quote: 'Tâm không vướng bận nên không còn sợ hãi, xa lìa mộng tưởng điên đảo, cứu cánh an lạc.',
      },
      {
        heading: '2. Kinh Kim Cang: Ưng Vô Sở Trụ & Giấc Mộng Cuộc Đời',
        content: 'Kinh Kim Cang dạy câu kinh bất hủ: "Ưng vô sở trụ nhi sinh kỳ tâm" — tâm làm việc thiện, yêu thương, giúp đời nhưng không mắc kẹt hay chấp trước vào công lao, lời khen tiếng chê. Và bài kệ cuối kinh: "Nhất thiết hữu vi pháp, như mộng huyễn bào ảnh, như lộ diệc như điện, ưng tác như thị quán" — mọi pháp hữu vi đều mong manh như giấc mộng, bọt nước, sương sớm, tia chớp.',
        practicalLesson: 'Hãy tận tâm sống và làm điều tốt hết mình hôm nay, rồi nhẹ nhàng buông xuống không ôm giữ oán hận hay kiêu mạn.',
        quote: 'Nên không chỗ trụ mà sinh tâm thanh tịnh; thấy muôn pháp như mộng huyễn bọt nước thì lòng liền tự do.',
      },
    ],
  },
  {
    id: 'kinh-dien-4',
    bookId: 'kinh_dien',
    title: 'Kinh Lăng Nghiêm & Kinh Địa Tạng',
    subTitle: 'Nhận diện vọng niệm khách trần & Đại hiếu, Đại nguyện cứu độ',
    summary: 'Kinh Lăng Nghiêm ví phiền não như vị khách tạm ghé rồi đi còn chân tâm như chủ nhà lặng yên; Kinh Địa Tạng nêu bật gốc rễ hiếu đạo, nhân quả và đại nguyện kiên cố.',
    sections: [
      {
        heading: '1. Kinh Lăng Nghiêm: Khách Trần Phiền Não & Cuồng Tâm Ngừng Lặng',
        content: 'Trong Kinh Lăng Nghiêm, ngài Kiều Trần Như giải nghĩa "khách" là người tạm dừng lại rồi đi, "trần" là hạt bụi bay lơ lửng trong tia nắng; phiền não tham sân chỉ là khách qua đường, còn tự tánh thanh tịnh của mỗi người mới là chủ nhà không hề lay động. Cổ đức dạy: "Cuồng tâm nhược tức, tức tức bồ đề" — tâm chạy loạn vừa dừng lại, ngay chỗ đó chính là giác ngộ.',
        practicalLesson: 'Cơn buồn hay cơn giận ghé đến chỉ là khách; con đừng mở cửa giữ nó ở lại mãi, cứ bình thản nhìn nó rồi tiễn nó đi.',
        quote: 'Khách thì đi tới đi lui, chủ nhà vẫn yên lặng. Tâm cuồng loạn vừa dừng, ngay đó là bồ đề.',
      },
      {
        heading: '2. Kinh Địa Tạng: Chữ Hiếu & Sức Mạnh Của Đại Nguyện',
        content: 'Kinh Địa Tạng Bồ Tát Bổn Nguyện là bộ kinh hiếu của Phật giáo, kể lại tiền thân Bồ Tát Địa Tạng vì thương mẹ rơi vào cảnh khổ mà phát lời nguyện lớn cứu độ tất cả chúng sinh. Kinh dạy rất rõ: những gì ta làm bằng thân, khẩu, ý không bao giờ mất đi; thiện nhỏ chớ bỏ, ác nhỏ chớ làm, hồi hướng công đức cho cha mẹ hiện tiền tăng phúc, người quá vãng siêu thoát.',
        practicalLesson: 'Khi gặp nỗi đau dằn vặt về quá khứ, hãy chuyển thành hành động báo hiếu, giúp người và phát nguyện sống tử tế hơn từng ngày.',
        quote: 'Nghiệp lực tuy lớn nhưng chẳng bằng sức mạnh của lòng chí thành sám hối và đại nguyện làm lành.',
      },
    ],
  },
  {
    id: 'kinh-dien-5',
    bookId: 'kinh_dien',
    title: 'Kinh Báo Ân Cha Mẹ & Kinh Từ Bi (Metta)',
    subTitle: 'Tứ Trọng Ân trong đời người & Pháp rải tâm từ hóa giải oán kết',
    summary: 'Nhắc nhớ bốn ân lớn (ân cha mẹ, ân thầy tổ, ân đất nước xã hội, ân chúng sinh muôn loài) và thực hành tâm từ bi bốn hướng để tâm hồn dịu lại giữa thế gian nhiều va chạm.',
    sections: [
      {
        heading: '1. Kinh Báo Ân Cha Mẹ: Đáp Đền Công Sinh Thành Dưỡng Dục',
        content: 'Kinh Báo Ân dạy rằng cha mẹ mang mười ân sâu nặng: cưu mang, sinh nở, thương yêu không mỏi mệt, nhường phần ngon ngọt cho con, lo âu khi con bệnh, dõi theo mỗi bước con trưởng thành. Báo hiếu không chỉ là vật chất đầy đủ, mà lớn hơn cả là kính trọng, nhẫn nại lắng nghe, sống ngay thẳng để cha mẹ yên lòng và gieo duyên lành cho cha mẹ hướng về điều thiện.',
        practicalLesson: 'Một lời hỏi thăm ấm áp và sự kiên nhẫn khi cha mẹ già yếu, lặp lại nhiều lần, chính là công đức lớn lao ngay trong hiện tại.',
        quote: 'Thế gian có hai bậc Phật sống ngay trong nhà, đó chính là cha và mẹ.',
      },
      {
        heading: '2. Kinh Từ Bi: Rải Tâm An Lành Bốn Hướng',
        content: 'Đức Phật dạy cách đối trị sân hận và sợ hãi bằng tâm từ: trước hết chúc chính mình được bình an, không khổ đau, không sợ hãi; rồi mở rộng tâm từ ấy tới người thân thương, tới người bình thường không quen, và sau cùng tới cả người từng làm mình buồn lòng. Khi tâm từ lan rộng, oán kết tự tan như băng gặp nắng ấm.',
        practicalLesson: 'Trước khi ngủ mỗi tối, thử nhắm mắt gửi một lời chúc bình an tới chính mình, người thân và cả người từng làm mình tổn thương.',
        quote: 'Hận thù không thể diệt được hận thù; chỉ có tình thương và lòng từ bi mới hóa giải được oán cừu.',
      },
    ],
  },
  {
    id: 'kinh-dien-6',
    bookId: 'kinh_dien',
    title: 'Kinh Pháp Cú Tuyển Chọn: Tự Thắng & Tâm An',
    subTitle: 'Những câu kệ kim ngọc về điều phục cơn giận, lòng biết đủ và chiến thắng chính mình',
    summary: 'Tuyển chọn các kệ ngôn thực tiễn nhất trong Kinh Pháp Cú giúp người tại gia giữ bình tĩnh trước thị phi, buông bỏ thù hận và sống an vui biết đủ.',
    sections: [
      {
        heading: '1. Kệ 222 & Kệ 5: Điều Phục Cơn Giận & Dứt Trừ Hận Thù',
        content: 'Kệ 222 dạy: "Ai ngăn được cơn giận, như dừng xe đang lăn, ta gọi người đánh xe, kẻ khác chỉ cầm cương." Khi nóng giận mà kìm lại được, đó mới là người thật sự làm chủ cuộc đời mình.\nKệ 5 dạy: "Với hận diệt hận thù, đời này không thể có. Từ bi diệt hận thù, là định luật ngàn thu." Trả đũa chỉ kéo dài vòng xoáy đau khổ cho cả hai bên.',
        practicalLesson: 'Khoảng dừng 3 hơi thở sâu trước khi buông một lời trách móc chính là chỗ con nắm lại được dây cương của tâm.',
        quote: 'Ai ngăn được cơn giận, như dừng xe đang lăn; từ bi diệt hận thù là định luật ngàn thu.',
      },
      {
        heading: '2. Kệ 103 & Kệ 204: Tự Thắng Chính Mình & Giàu Có Của Lòng Biết Đủ',
        content: 'Kệ 103 dạy: "Dầu tại nơi chiến trường, thắng ngàn ngàn quân địch, không bằng tự thắng mình, thật chiến công tối thượng." Chiến thắng lớn nhất không phải hơn thua với thiên hạ, mà là thắng nổi thói lười biếng, tham lam và tự ái của chính mình.\nKệ 204 dạy: "Không bệnh là lợi nhất, biết đủ là giàu nhất, bạn lành là thân nhất, Niết Bàn là lạc nhất."',
        practicalLesson: 'Mỗi sáng thức dậy thân thể còn khỏe mạnh, gia đình bình yên, lòng biết đủ với những gì đang có thì đã là người giàu có nhất.',
        quote: 'Thắng ngàn quân ngoài trận không bằng tự thắng chính mình; biết đủ chính là tài sản lớn nhất.',
      },
    ],
  },

  // =================== ĐẠO HỌC: ĐẠO ĐỨC KINH, TRANG TỬ, CẢM ỨNG THIÊN ===================
  {
    id: 'dao-hoc-1',
    bookId: 'dao_hoc',
    title: 'Đạo Đức Kinh (Lão Tử): Đạo Thường & Thượng Thiện Nhược Thủy',
    subTitle: 'Thuận theo tự nhiên, mềm mại như nước và trí tuệ Vô Vi',
    summary: 'Những chương cốt lõi mở đầu của Lão Tử trong Đạo Đức Kinh, chỉ ra quy luật vận hành êm đềm của trời đất: ở chỗ thấp như nước, nuôi dưỡng muôn loài mà không tranh giành, làm việc hết lòng mà không ép uổng.',
    sections: [
      {
        heading: '1. Chương 8: Thượng Thiện Nhược Thủy (Bậc Thiện Tối Thượng Như Nước)',
        content: 'Lão Tử viết: "Thượng thiện nhược thủy" — đức thiện cao nhất giống như nước. Nước khéo làm lợi cho muôn loài mà chẳng tranh giành, lại cam chịu ở nơi thấp mà người đời đều chê. Nước trong trẻo khi lặng, mềm mại thích nghi với mọi bình chứa, lâu ngày lại có thể xuyên qua đá cứng. Vì chẳng tranh giành nên không bao giờ chuốc lấy oán lỗi.',
        practicalLesson: 'Khi gặp đối đầu gay gắt trong gia đình hay công việc, mềm mỏng không phải là yếu đuối, mà là sức mạnh sâu bền nhất của nước.',
        quote: 'Đức thiện cao nhất giống như nước: lợi cho muôn loài mà chẳng tranh, ở chỗ thấp nên gần với Đạo.',
      },
      {
        heading: '2. Đạo Thường & Vô Vi Nhi Vô Bất Vi',
        content: '"Vô vi" trong Đạo Đức Kinh không phải ngồi yên lười biếng không làm gì, mà là không gượng ép, không nóng vội toan tính vụ lợi trái quy luật tự nhiên. Khi con làm việc với tâm trong sáng, thuận duyên đúng lúc, không cố chấp kiểm soát mọi thứ, mọi việc lại tự nhiên trôi chảy tròn đầy.',
        practicalLesson: 'Cố sức hết mình ở phần việc của mình, còn kết quả thì thuận theo tự nhiên mà buông xuống lo âu.',
        quote: 'Bậc trí làm mà không cậy công, thành tựu mà không chiếm giữ; vì không chiếm giữ nên không bao giờ mất.',
      },
    ],
  },
  {
    id: 'dao-hoc-2',
    bookId: 'dao_hoc',
    title: 'Đạo Đức Kinh: Tri Túc, Nhu Nhược & Tự Thắng',
    subTitle: 'Biết đủ thường vui, thắng người là có sức, tự thắng là mạnh',
    summary: 'Tinh hoa xử thế và dưỡng tâm của Lão Tử: biết dừng đúng lúc để khỏi chuốc họa, giữ lòng mềm dẻo để vượt nghịch cảnh và rèn nội lực tự thắng chính mình.',
    sections: [
      {
        heading: '1. Chương 33 & 44: Biết Đủ Là Giàu & Tự Thắng Là Mạnh',
        content: 'Chương 33 dạy: "Tri nhân giả trí, tự tri giả minh. Thắng nhân giả hữu lực, tự thắng giả cường. Tri túc giả phú." — Hiểu người là khôn, hiểu mình mới là sáng. Thắng người chỉ là có sức, thắng được chính mình mới thật sự mạnh mẽ. Người biết đủ mới là người giàu có đích thực.\nChương 44 nhắc: Tham vọng quá độ ắt hao tổn tâm sức, biết dừng đúng lúc thì không gặp nguy hại, bình an bền lâu.',
        practicalLesson: 'Thay vì chạy theo so sánh với người ngoài khiến lòng kiệt quệ, hãy quay về nhìn xem mình đã biết đủ và tiến bộ hơn hôm qua chưa.',
        quote: 'Biết người là trí, biết mình là sáng; thắng người là có sức, tự thắng mình mới thật là mạnh.',
      },
      {
        heading: '2. Nhu Nhược Thắng Cương Cường (Mềm Dẻo Thắng Cứng Rắn)',
        content: 'Lão Tử quan sát cỏ cây: khi sống thì mềm mại dẻo dai, khi chết thì khô cứng giòn gãy. Con người khi còn giận dữ, cố chấp thì cứng ngắc và dễ đổ vỡ trong nghịch cảnh; còn người biết lắng nghe, mềm mỏng và giữ tâm nhu hòa thì bền bỉ vượt qua mọi giông bão cuộc đời.',
        practicalLesson: 'Gặp lời nói nặng nề, đừng cứng đối cứng; một câu dịu giọng và bước lùi nhẹ sẽ giữ nguyên sự hòa khí cho cả nhà.',
        quote: 'Trong thiên hạ không gì mềm yếu hơn nước, nhưng để công phá những thứ cứng chắc thì không gì thắng nổi nước.',
      },
    ],
  },
  {
    id: 'dao-hoc-3',
    bookId: 'dao_hoc',
    title: 'Nam Hoa Kinh (Trang Tử): Tiêu Dao Du & Tâm Như Gương',
    subTitle: 'Giải phóng tâm trí khỏi định kiến hơn thua để sống tự tại an nhiên',
    summary: 'Trang Tử dùng những ngụ ngôn sâu sắc, hóm hỉnh và bay bổng để phá bỏ gông cùm thị phi, giúp con người nhìn đời rộng mở hơn và giữ tâm an tĩnh như mặt gương.',
    sections: [
      {
        heading: '1. Dụng Tâm Nhược Kính: Tâm Như Mặt Gương Sáng',
        content: 'Trang Tử dạy: "Chí nhân dụng tâm nhược kính, bất tương bất nghênh, ứng nhi bất tàng" — bậc trí dùng tâm như chiếc gương soi. Cảnh đến thì gương soi rõ ràng trung thực, cảnh đi thì gương không lưu giữ, không tiếc nuối hay oán trách. Nhờ vậy dù trải qua trăm ngàn biến động, tâm vẫn chẳng hề tổn thương.',
        practicalLesson: 'Chuyện buồn đã qua giống như bóng cũ đi khỏi mặt gương; đừng tự ôm giữ nó trong lòng để tự làm khổ mình hết ngày này sang ngày khác.',
        quote: 'Bậc trí giữ tâm như mặt gương: việc đến thì soi, việc đi chẳng giữ, ứng xử tự nhiên không vướng bận.',
      },
      {
        heading: '2. Tề Vật Luận & Tiêu Dao Du: Vượt Thoát Thị Phi Hơn Thua',
        content: 'Con người hay khổ vì cứ đem thước đo của riêng mình mà phán xét đúng sai, hơn thua với người khác. Trang Tử nhắc rằng đứng ở góc nhìn khác nhau thì cảnh vật khác nhau; khi lòng mở rộng như bầu trời tự do (Tiêu Dao Du), bao dung với sự khác biệt của đời người, thì phiền muộn hơn thua tự tan biến.',
        practicalLesson: 'Không phải ai cũng cần nghĩ giống mình; bớt tranh cãi đúng sai vô ích thì giữ được rất nhiều năng lượng bình an.',
        quote: 'Mở rộng lòng mình bao dung với thế gian, đó mới là cõi tự do tự tại đích thực.',
      },
    ],
  },
  {
    id: 'dao-hoc-4',
    bookId: 'dao_hoc',
    title: 'Thái Thượng Cảm Ứng Thiên & Đệ Tử Quy',
    subTitle: 'Gốc rễ nhân quả đạo đức đời thường & Nền tảng làm người hiếu đễ',
    summary: 'Thái Thượng Cảm Ứng Thiên là bộ sách đạo đức nền tảng được Ấn Quang Đại Sư cùng Liễu Phàm khuyên đọc, còn Đệ Tử Quy đúc kết phép tắc làm người căn bản: hiếu, đễ, cẩn, tín, yêu thương vạn vật.',
    sections: [
      {
        heading: '1. Thái Thượng Cảm Ứng Thiên: Họa Phúc Không Cửa',
        content: 'Câu mở đầu lừng danh mà Thiền sư Vân Cốc cũng dẫn lại cho Liễu Phàm: "Họa phúc vô môn, duy nhân tự triệu. Thiện ác chi báo, như ảnh tùy hình." — Họa và phúc không có cánh cửa cố định, đều do chính mình tự chiêu mời; quả báo thiện ác đi theo ta như bóng không rời hình. Gốc của việc tu đạo là sửa từng ý niệm, không khinh chê người, thương xót loài yếu nhỏ, thấy lỗi người không bêu rếu, thấy việc lành người thì vui mừng giúp thành.',
        practicalLesson: 'Đừng đổ lỗi cho số xui hay hoàn cảnh; giữ lòng thẳng thắn và lời nói hiền hòa mỗi ngày chính là đang tự mở cửa đón phúc.',
        quote: 'Họa phúc không cửa, do người tự mời; báo ứng thiện ác, như bóng theo hình.',
      },
      {
        heading: '2. Đệ Tử Quy: Đạo Làm Người Căn Bản',
        content: 'Đệ Tử Quy gói gọn nền tảng nhân cách trong mấy chữ giản dị: ở nhà thì hiếu thảo với cha mẹ (Nhập tắc hiếu), kính nhường anh chị em (Xuất tắc đễ), lời nói cẩn trọng giữ chữ tín (Cẩn nhi tín), mở rộng lòng yêu thương mọi người (Phiếm ái chúng), gần gũi người đức hạnh (Thân nhân). Người làm tròn gốc rễ làm người rồi thì học Phật hay học Đạo đều dễ dàng thành tựu.',
        practicalLesson: 'Đạo lý cao siêu nhất luôn nằm ngay ở cách con chào hỏi người nhà, giữ đúng lời hứa và đối đãi tử tế với người xung quanh.',
        quote: 'Cha mẹ gọi, trả lời ngay; cha mẹ dạy, lắng nghe theo. Lời nói trước hết phải giữ chữ tín.',
      },
    ],
  },
];

export const EXTRA_SUGGESTED_QUESTIONS: SuggestedQuestionItem[] = [
  {
    id: 'kd-ext-1',
    category: 'Tứ Diệu Đế & Bát Chánh Đạo',
    focusArea: 'kinh_dien',
    badge: 'Căn Bản',
    question: 'Tứ Diệu Đế và Bát Chánh Đạo áp dụng thế nào để giảm khổ trong công việc và gia đình?',
  },
  {
    id: 'kd-ext-2',
    category: 'Bát Nhã & Kim Cang',
    focusArea: 'kinh_dien',
    badge: 'Trí Tuệ',
    question: 'Câu "Ưng vô sở trụ nhi sinh kỳ tâm" trong Kinh Kim Cang nghĩa là gì?',
  },
  {
    id: 'kd-ext-3',
    category: 'Kinh Địa Tạng',
    focusArea: 'kinh_dien',
    badge: 'Hiếu Đạo',
    question: 'Làm sao hóa giải nỗi dằn vặt quá khứ theo tinh thần sám hối của Kinh Địa Tạng?',
  },
  {
    id: 'kd-ext-4',
    category: 'Kinh Pháp Cú',
    focusArea: 'kinh_dien',
    badge: 'Tự Thắng',
    question: 'Kinh Pháp Cú dạy gì về điều phục cơn giận và lòng biết đủ?',
  },
  {
    id: 'ad-ext-1',
    category: 'Tịnh Độ Tông',
    focusArea: 'a_di_da',
    badge: 'Ký Số',
    question: 'Hướng dẫn con cách niệm Phật theo phương pháp Thập Niệm Ký Số của Ấn Quang Đại Sư?',
  },
  {
    id: 'ad-ext-2',
    category: 'Tịnh Độ Tông',
    focusArea: 'a_di_da',
    badge: 'Tam Phước',
    question: 'Tam Phước Tịnh Nghiệp trong Kinh Vô Lượng Thọ gồm những gì?',
  },
  {
    id: 'dh-1',
    category: 'Đạo Đức Kinh',
    focusArea: 'dao_hoc',
    badge: 'Lão Tử',
    question: '"Thượng thiện nhược thủy" trong Đạo Đức Kinh dạy ta cách ứng xử mềm mỏng ra sao?',
  },
  {
    id: 'dh-2',
    category: 'Đạo Đức Kinh',
    focusArea: 'dao_hoc',
    badge: 'Tri Túc',
    question: 'Hiểu sao cho đúng về tinh thần Vô Vi và Biết Đủ (Tri Túc) của Lão Tử giữa đời bận rộn?',
  },
  {
    id: 'dh-3',
    category: 'Trang Tử',
    focusArea: 'dao_hoc',
    badge: 'Tâm An',
    question: 'Lời dạy "tâm như mặt gương sáng" của Trang Tử giúp buông bỏ chuyện buồn quá khứ thế nào?',
  },
  {
    id: 'dh-4',
    category: 'Cảm Ứng Thiên',
    focusArea: 'dao_hoc',
    badge: 'Đạo Người',
    question: 'Thái Thượng Cảm Ứng Thiên và Đệ Tử Quy có liên hệ gì với Liễu Phàm Tứ Huấn?',
  },
];
