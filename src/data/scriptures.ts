import { ScriptureChapter, SuggestedQuestionItem } from '../types';
import { EXTRA_SCRIPTURES_DATA, EXTRA_SUGGESTED_QUESTIONS } from './extraScriptures';
import {
  CONFUCIUS_LAOZI_SUTRAS_DATA,
  CONFUCIUS_LAOZI_SUTRAS_QUESTIONS,
} from './confuciusLaoziSutras';

export const SCRIPTURES_DATA: ScriptureChapter[] = [
  // =================== LIỄU PHÀM TỨ HUẤN ===================
  {
    id: 'lieu-pham-1',
    bookId: 'lieu_pham',
    title: 'Thiên 1: Lập Mệnh Chi Học',
    subTitle: 'Phương pháp tạo lập số mạng - Mệnh do ngã tác, phúc tự kỷ cầu',
    summary: 'Viên Liễu Phàm tiên sinh kể lại câu chuyện cuộc đời từ khi được Khổng tiên sinh đoán số chuẩn xác từng li từng tí, cho đến khi gặp Thiền sư Vân Cốc phá tan định kiến số mệnh, chỉ dạy phương pháp tích thiện cải số.',
    sections: [
      {
        heading: '1. Khổng Tiên Sinh Tiên Tri Số Mệnh',
        originalStory: 'Thuở nhỏ Viên Liễu Phàm mồ côi cha, mẹ dạy theo nghề y để nuôi thân và cứu người. Một hôm tại chùa Từ Vân gặp Khổng tiên sinh tinh thông Hoàng Cực Số, khuyên ông nên đi thi vì có số làm quan. Khổng tiên sinh đoán: thi huyện đỗ hạng 14, thi phủ đỗ hạng 71, thi đề học đỗ hạng 9. Năm sau dự thi, thứ hạng quả nhiên đúng y hệt từng con số.',
        content: 'Khổng tiên sinh đoán trọn cuộc đời: làm quan huyện Triều Dương 3 năm rưỡi, bổng lộc bao nhiêu thạch gạo, năm 53 tuổi giờ Sửu ngày 14 tháng 8 mất trong thanh thản, trọn đời không có con nối dõi. Trải qua hơn 20 năm, mọi thăng trầm vinh nhục đều không sai một mảy may, khiến Liễu Phàm tin chắc số mệnh là cố định, tâm trở nên tro nguội, ngồi ba ngày đêm không khởi một niệm.',
        practicalLesson: 'Nếu sống thuận theo số mạng tiền định mà không biết tích đức hành thiện, con người ta chỉ là một phàm phu bị nghiệp lực quá khứ chi phối.',
        quote: 'Kẻ phàm phu sở dĩ không thành thánh hiền là vì vọng niệm ràng buộc; nhưng người có đại thiện hay đại ác thì số mệnh không trói buộc được.'
      },
      {
        heading: '2. Thiền Sư Vân Cốc Khai Thị Pháp Lập Mệnh',
        originalStory: 'Tại chùa Thê Hà, Thiền sư Vân Cốc thấy Liễu Phàm ngồi tịnh tâm ba ngày đêm không khởi một vọng niệm, bèn khen ngợi. Khi Liễu Phàm thưa vì số mệnh đã định nên chẳng còn gì để nghĩ, Thiền sư cười bảo: "Ta ngỡ ông là bậc hào kiệt, hóa ra chỉ là một phàm phu!"',
        content: 'Thiền sư giải thích: "Kinh Dịch nói: Họa phúc vô môn, duy nhân tự triệu. Kinh Phật dạy: Cầu phú quý được phú quý, cầu con cái được con cái, cầu trường thọ được trường thọ. Phật há lại nói dối ư?". Muốn có con thì phải tu đức từ bi, muốn thi đỗ thì phải bỏ thói kiêu ngạo lười biếng. Bằng cách sửa đổi tính nết và tích lũy công đức, hoàn toàn có thể cải đổi vận mạng.',
        practicalLesson: 'Mệnh do chính ta tạo tác, phước đức do chính ta cầu. Nhìn lại chính mình, sửa chữa khuyết điểm, gieo nhân thiện lành thì quả ngọt tự nhiên trổ sinh.',
        quote: 'Mệnh do ngã tác, phúc tự kỷ cầu. Lời thánh hiền dạy không chút dối trá.'
      },
      {
        heading: '3. Thực Hành 3000 Việc Thiện & Kết Quả Diệu Kỳ',
        originalStory: 'Liễu Phàm bừng tỉnh, đổi tên tự Học Hải thành "Liễu Phàm" (thấu suốt sự phàm tục). Trước Phật đài, ông chí thành sám hối mọi tội lỗi và phát nguyện làm 3000 việc thiện để thi đỗ Cử nhân.',
        content: 'Mỗi ngày ông cùng phu nhân ghi chép vào "Công Quá Cách". Dù gặp muôn vàn khó khăn, thử thách, sau hơn 10 năm ông hoàn thành 3000 việc thiện và thi đỗ. Tiếp đó, ông phát nguyện thêm 3000 việc thiện cầu sinh con trai, quả nhiên sinh được quý tử Viên Thiên Khải. Khi làm Tri huyện Bảo Đì, ông phát nguyện 10.000 việc thiện; nhờ một chính sách giảm thuế cứu vạn dân đói khổ, một việc thiện này được tính bằng vạn việc. Cuối cùng, ông thọ tới 74 tuổi, vượt qua hạn định 53 tuổi của Khổng tiên sinh 21 năm.',
        practicalLesson: 'Làm việc thiện cần kiên trì bền bỉ, lập chí dũng mãnh, lấy sự chân thật làm đầu.',
        quote: 'Tấc lòng thành kính có thể thấu đến trời cao, đại thiện có thể xoay chuyển càn khôn số mệnh.'
      }
    ]
  },
  {
    id: 'lieu-pham-2',
    bookId: 'lieu_pham',
    title: 'Thiên 2: Cải Quá Chi Pháp',
    subTitle: 'Phương pháp sửa đổi lỗi lầm - Ba tâm & Ba bậc tu sửa',
    summary: 'Muốn cầu phước trước hết phải biết sửa lỗi. Viên Liễu Phàm chỉ ra muốn cải quá phải phát ba tâm (Sỉ tâm, Úy tâm, Dũng tâm) và tu sửa qua ba tầng bậc từ thô đến tế (Tùy sự, Tùy lý, Tùy tâm).',
    sections: [
      {
        heading: '1. Ba Loại Tâm Cần Phát Khởi Khi Sửa Lỗi',
        content: 'Thứ nhất là "Tâm Hổ Thẹn" (Sỉ tâm): Cùng là con người, thánh hiền lưu danh thiên cổ, còn ta vì sao đắm chìm trong tham sân ô trược? Hổ thẹn là đầu mối của mọi đức hạnh.\nThứ hai là "Tâm Sợ Hãi" (Úy tâm): Trời đất quỷ thần soi thấu như gương soi. Dù ta phạm lỗi nơi phòng kín tối tăm, mắt thần như điện không sót mảy may. Làm việc ác ắt chuốc quả báo suy tàn.\nThứ ba là "Tâm Dũng Mãnh" (Dũng tâm): Sửa lỗi như chặt đứt gốc gai độc, không được chần chừ lần lữa ngày này qua tháng khác.',
        practicalLesson: 'Không có ba tâm này thì việc sửa lỗi chỉ là nói suông trên môi, gặp duyên xấu lập tức tái phạm.',
        quote: 'Biết hổ thẹn thì gần với lòng dũng cảm. Kính sợ trời đất quỷ thần thì tâm niệm tự nhiên được thanh tịnh.'
      },
      {
        heading: '2. Ba Tầng Bậc Sửa Lỗi: Sự - Lý - Tâm',
        content: 'Tầng 1: "Tùy sự nhi cải" (Sửa trên sự việc): Cấm miệng không nói lời thô lỗ, cấm tay không đánh đập, cấm lòng không trộm cắp. Cách này vụng về, gốc rễ chưa trừ, đè nén tạm thời rồi lại bùng phát.\n\nTầng 2: "Tùy lý nhi cải" (Sửa theo lý giải): Trước khi hành động, quán chiếu nhân quả. Ví như muốn nổi giận, liền tự nghĩ: "Người ta xúc phạm ta là cái duyên để ta rèn đức nhẫn nhục, giận họ thì hại chính mình, lửa sân thiêu cháy rừng công đức". Thấu suốt lý lẽ thì tâm tự nguội bớt.\n\nTầng 3: "Tùy tâm nhi cải" (Sửa ngay nơi tâm niệm): Cội nguồn tội lỗi đều từ một niệm trong tâm sinh khởi. Khi một niệm tham, sân, đố kỵ vừa nhú mầm, lập tức giác chiếu, soi sáng buông bỏ, trở về với tâm thanh tịnh bổn nguyên. Đây là pháp môn tối thượng thừa.',
        practicalLesson: 'Người thượng trí sửa từ tâm niệm; người trung trí sửa theo lý lẽ; người hạ trí sửa nơi sự việc bên ngoài.',
        quote: 'Tâm như gương sáng, bụi vừa bám liền lau sạch; niệm ác vừa khởi liền soi tỏ không cho tiếp nối.'
      }
    ]
  },
  {
    id: 'lieu-pham-3',
    bookId: 'lieu_pham',
    title: 'Thiên 3: Tích Thiện Chi Phương',
    subTitle: 'Phương pháp tích lũy công đức & Phân biệt Chân - Giả thiện',
    summary: 'Không phải cứ làm việc thiện bên ngoài là có phước. Viên Liễu Phàm phân tích tỉ mỉ thế nào là Chân - Giả, Đoan - Khúc, Âm - Dương, Công - Tư, Mãn - Bán, Đại - Tiểu, Nan - Dịch và 10 phương pháp hành thiện.',
    sections: [
      {
        heading: '1. Phân Biệt Các Loại Thiện',
        content: '- Chân thiện vs Giả thiện: Làm việc có ích cho người khác là Chân; chỉ vì lợi ích danh tiếng của mình là Giả. Chí thành xuất phát từ tâm là Chân; làm lấy lệ đối phó là Giả.\n- Đoan vs Khúc: Tâm ngay thẳng vô tư là Đoan; tâm mưu mẹo, a dua bợ đỡ theo thế gian là Khúc.\n- Âm đức vs Dương thiện: Làm việc thiện mà người đời đều biết gọi là Dương thiện (được tiếng khen, phước báo tiêu hao theo danh vọng); làm thiện kín đáo âm thầm không ai hay gọi là Âm đức (trời cao ban phước sâu dày, lưu lại cho con cháu muôn đời).\n- Mãn thiện vs Bán thiện: Cô gái nghèo dâng hai đồng tiền với lòng chí thành kính Phật là Mãn thiện (trọn vẹn 100%); sau này vào cung dâng ngàn lượng vàng với tâm kiêu sa thì chỉ là Bán thiện (nửa thiện).',
        practicalLesson: 'Đừng để bị đánh lừa bởi hình thức bên ngoài. Phước đức lớn hay nhỏ là do tâm lượng rộng hay hẹp quyết định.',
        quote: 'Lợi người là Chân, lợi mình là Giả. Làm thiện không cầu ai biết, đó là Âm đức ngút trời.'
      },
      {
        heading: '2. Mười Phương Pháp Hành Thiện Tiêu Biểu',
        content: '1. Dữ nhân vi thiện: Giúp đỡ dẫn dắt người cùng làm lành.\n2. Ái kính tồn tâm: Trong tâm luôn giữ lòng yêu thương và tôn kính mọi người.\n3. Thành nhân chi mỹ: Giúp người khác thành tựu việc tốt đẹp.\n4. Khuyến nhân vi thiện: Khuyên răn người bỏ ác theo thiện.\n5. Cứu nhân nguy cấp: Ra tay cứu giúp người lúc lâm cảnh nguy nan ngặt nghèo.\n6. Hưng kiến đại lợi: Xây cầu đắp đường, lập trường học, làm lợi ích công cộng.\n7. Xả tài tác phúc: Rộng mở lòng bố thí tiền của, san sẻ với người bần hàn.\n8. Hộ trì chánh pháp: Tôn kính Tam Bảo, in ấn kinh sách, giữ gìn đạo đức xã hội.\n9. Kính trọng tôn trưởng: Hiếu thảo với cha mẹ, tôn kính thầy cô và các bậc trưởng thượng.\n10. Ái tiếc vật mạng: Thương yêu muôn loài vật, không sát sinh, tích cực phóng sinh cứu mạng.',
        practicalLesson: 'Tùy theo hoàn cảnh, khả năng mà tận lực hành thiện, không câu nệ giàu nghèo vị thế.',
        quote: 'Chớ thấy điều thiện nhỏ mà không làm, chớ thấy điều ác nhỏ mà xem thường.'
      }
    ]
  },
  {
    id: 'lieu-pham-4',
    bookId: 'lieu_pham',
    title: 'Thiên 4: Khiêm Đức Chi Hiệu',
    subTitle: 'Hiệu quả của đức tính khiêm nhường - Cội nguồn của mọi phước trạch',
    summary: 'Trong 64 quẻ của Kinh Dịch, chỉ duy nhất quẻ Khiêm (Địa Sơn Khiêm) là 6 hào đều tốt lành. Khiêm nhường làm cho trí tuệ mở mang, phúc đức tăng trưởng, tiêu trừ ganh ghét oán hận.',
    sections: [
      {
        heading: '1. Đạo Trời - Đất - Quỷ Thần Đối Với Đức Khiêm',
        content: 'Kinh Dịch nói: Đạo trời làm vơi bớt chỗ đầy mà bồi đắp cho chỗ khuyết; đạo đất biến đổi chỗ đầy mà chảy vào chỗ trũng; quỷ thần làm hại kẻ kiêu căng mà ban phước cho người khiêm tốn; lòng người ghét kẻ tự mãn mà thương mến người khiêm nhường.\nViên Liễu Phàm từng quan sát kỹ lưỡng trong các kỳ thi hương, thi đình: Những thí sinh nào trước khi đỗ đạt đều toát ra phong thái khiêm tốn, hòa nhã, cẩn trọng tột bậc, không chút khoe khoang tự đắc.',
        practicalLesson: 'Người tự mãn thì đóng cửa trí tuệ, tự rước lấy sự đố kỵ và suy vong. Người khiêm hạ thì như biển lớn ở chỗ thấp mà đón nhận muôn dòng sông.',
        quote: 'Trời đất gia hộ cho người khiêm hạ; tự mãn chuốc lấy suy vi, khiêm nhường đón nhận phước trạch vô tận.'
      }
    ]
  },

  // =================== DU TỊNH Ý CÔNG NGỘ TÁO THẦN KÝ ===================
  {
    id: 'du-tinh-y-1',
    bookId: 'du_tinh_y',
    title: 'Du Tịnh Ý Công Ngộ Táo Thần Ký: Tích Truyện & Điểm Hóa',
    subTitle: 'Tiên sinh Du Đô gặp Táo Thần - Bóc trần "Ý ác thâm căn" và đường về Tịnh Ý',
    summary: 'Câu chuyện có thật đời Minh về Du Đô tiên sinh học rộng tài cao, cùng bạn bè lập hội Văn Xương tích đức nhưng gặp liên tiếp bất hạnh thảm khốc. Đêm trừ tịch, Táo Thần hiển linh bóc trần sự giả dối nơi cội rễ ý niệm, mở ra con đường chân thật sám hối.',
    sections: [
      {
        heading: '1. Thảm Cảnh & Lòng Oán Hận Trời Cao',
        originalStory: 'Thời vua Gia Tĩnh triều Minh, tại Giang Tây có Du Đô tiên sinh, tự Lương Thần, nổi tiếng thông minh tài trí, mở trường dạy học, cùng đồng môn lập hội Văn Xương, tích cực hành thiện, phóng sinh, tích tự (trân quý chữ nghĩa giấy mực). Thế nhưng cuộc đời tiên sinh gặp đại họa liên miên: thi cử nhiều lần đều trượt; sinh được 9 người con thì 4 con trai chết yểu, đứa con trai thứ 3 (A Côi) ngoan ngoãn năm 8 tuổi đi chơi rồi mất tích; 3 người con gái chết, chỉ còn 1 cô; vợ vì khóc thương con mà mù lòa hai mắt; gia cảnh ngày một cùng quẫn bần hàn.',
        content: 'Hằng năm vào đêm Giao Thừa (Trừ Tịch), Du tiên sinh đều viết sớ văn dâng lên Táo Thần nhờ tấu lên Ngọc Hoàng Thượng Đế, than trách số phận bất công: "Tôi một đời tích thiện tu đức, tại sao trời cao lại giáng xuống tai ương nghiệt ngã đến dường này?". Nhiều năm ròng rã dâng sớ mà vận mệnh vẫn tối tăm mịt mù.',
        practicalLesson: 'Khi làm việc thiện mà vẫn gặp nghịch cảnh, thói thường con người dễ sinh tâm oán trách trời Phật, bất mãn cuộc đời, mà không hề biết phản tỉnh xem thiện hạnh của mình là thật hay giả.',
        quote: 'Oán trời trách đất chỉ càng làm tiêu mòn phước đức còn sót lại.'
      },
      {
        heading: '2. Táo Thần Hiển Linh Bóc Trần Chân Tướng',
        originalStory: 'Năm Du tiên sinh 47 tuổi, đêm Giao Thừa ngồi ủ rũ bên người vợ mù lòa và đứa con gái côi cút, bỗng có tiếng gõ cửa. Một vị khách trùm áo đen, râu tóc bạc phơ bước vào, tự xưng là Trương Nhất, nói: "Nghe tiên sinh sầu muộn oán hận đã lâu, nay tôi đến đây giải tỏa mối nghi cho ông".',
        content: 'Vị khách áo đen (Táo Thần) chỉ rõ từng tội lỗi thầm kín của Du tiên sinh:\n\n1. Về Khẩu Đức: Tiên sinh học rộng, thích ăn nói hoa mỹ, châm chọc giễu cợt người khác để khoe tài, nói lời cay độc làm tổn thương người. Khẩu nghiệp ấy ghi trong sổ địa phủ sâu dày, cớ sao gọi là hiền lương?\n\n2. Về Phóng Sinh: Lập hội phóng sinh chỉ theo đuôi bạn bè lấy tiếng; trong khi nhà bếp gia đình vẫn ngày ngày mổ cá xẻ tôm, sát hại loài vật ăn ngon miệng, lòng từ bi chân thật ở đâu?\n\n3. Về Sắc Dục: Thấy thiếu nữ xinh đẹp thì mắt dán chặt nhìn, tâm động niệm tà vạy dâm ô; chẳng qua không có hoàn cảnh cơ hội thuận tiện để hành sự chứ trong tâm đã phạm rồi! Thế mà dám xưng là không tà dâm?\n\n4. Về Tật Đố & Hư Danh: Thấy người khác thành công, đỗ đạt thì trong tâm ghen ghét bực bội; thấy người khác sa cơ thì thầm vui mừng; làm việc thiện thì chỉ mong người ta khen ngợi, cầu danh cầu tiếng.\n\nTáo thần nghiêm giọng quở trách: "Ý ác thâm căn, hư danh lộng lẫy! Quỷ thần ngày ngày ghi chép ác niệm của ông đầy ắp sổ bộ, trời không giáng sấm sét trừng phạt đã là quá khoan dung, cớ sao ông dám viết sớ oán trách trời xanh?".',
        practicalLesson: 'Thần minh và Luật Nhân Quả không nhìn vào tướng bên ngoài mà nhìn thấu suốt từng khởi tâm động niệm vi tế nhất. Thiện giả tạo bên ngoài không che giấu được ác niệm bên trong.',
        quote: 'Ý ác thâm căn, hư danh lộng lẫy. Làm việc thiện cốt ở tâm chí thành, đâu phải thứ để mua chuộc quỷ thần!'
      },
      {
        heading: '3. Đại Sám Hối & Tịnh Hóa Ý Niệm',
        originalStory: 'Du tiên sinh nghe xong rúng động cả tâm can, toàn thân run rẩy, quỳ mọp xuống đất khóc lóc thảm thiết, dập đầu chảy máu xin vị khách chỉ đường cứu vớt.',
        content: 'Táo Thần dạy: "Từ nay về sau, ông phải dứt khoát quét sạch mọi vọng niệm tham sân, dục vọng, ghen ghét, hư danh. Bất kể việc thiện lớn nhỏ, người ta có biết hay không, có tiền của hay không, chỉ cần có lợi cho người thì phải tận tâm tận lực làm với tấm lòng chí thành, bền bỉ đến trọn đời". Nói xong, vị khách đi thẳng vào gian bếp rồi biến mất; Du tiên sinh biết đích thực là Táo Thần hiển linh.\n\nSáng mùng một Tết, Du tiên sinh thắp hương đảnh lễ tạ tội, đổi hiệu là "Tịnh Ý Đạo Nhân", lập lời thệ nguyện thanh tịnh ý niệm. Từ đó, mỗi khi có một niệm tà vạy, đố kỵ vừa khởi lên, ông lập tức niệm Phật dẹp trừ; chỉ làm việc âm đức chân thật, giúp người trong âm thầm.',
        practicalLesson: 'Sám hối chân thật là dứt khoát không tái phạm, canh chừng từng ý niệm nơi đầu nguồn tâm thức.',
        quote: 'Tịnh hóa ý niệm chính là gốc rễ của mọi sự tu trì. Tâm thanh tịnh thì vạn nghiệp tự chuyển.'
      },
      {
        heading: '4. Kết Quả Thù Thắng & Kỳ Tích Đoàn Tụ',
        originalStory: 'Sau ba năm tu trì chí thành, tâm tánh Du tiên sinh hoàn toàn thuần thiện, tỏa ra phong thái an hòa, từ ái. Năm 50 tuổi, ông được Thừa tướng Trương Cư Chính kính trọng tiến cử, năm sau thi đỗ Tiến sĩ làm quan.',
        content: 'Một hôm đến thăm phủ quan Nội giám họ Doãn, thấy một đứa con nuôi có tướng mạo khôi ngô nhưng chân có vết sẹo lớn. Du tiên sinh gặng hỏi quê quán, đứa trẻ kể lại chuyện bị bắt cóc từ năm 8 tuổi. Du tiên sinh nhận ra đúng là đứa con trai thất lạc A Côi năm xưa! Cha con ôm nhau khóc nức nở.\nKhi đón con về nhà, người mẹ mù nghe tiếng con khóc, dùng tay sờ mặt con rồi rơi hai hàng lệ nóng hổi; lạ lùng thay, đôi mắt mù lòa của bà bỗng nhiên sáng lại rõ ràng! Về sau, con cháu Du tiên sinh thi đỗ hiển vinh, nối dõi tông đường; tiên sinh sống an vui, thọ 88 tuổi mất trong điềm lành.',
        practicalLesson: 'Nhân quả không sai một ly. Khi tâm đã chuyển hóa từ "Ý ác thâm căn" thành "Tịnh Ý thuần thiện", thì phúc báo trời đất tự nhiên hồi đáp vượt ngoài sự mong cầu.',
        quote: 'Tâm chuyển thì cảnh chuyển; ý niệm thuần thiện thì họa hóa thành phúc, gia đình đoàn tụ an khang.'
      }
    ]
  },

  // =================== TỊNH ĐỘ - ĐỨC PHẬT A DI ĐÀ ===================
  {
    id: 'a-di-da-1',
    bookId: 'a_di_da',
    title: 'Tịnh Độ Tông: Đức Phật A Di Đà & Pháp Môn Niệm Phật',
    subTitle: 'Đại nguyện cứu độ tha lực, Tịnh hóa ba nghiệp và Vãng sinh Cực Lạc',
    summary: 'Pháp môn Niệm Phật nương vào 48 đại nguyện của Đức Phật A Di Đà kết hợp với nền tảng đoạn ác tu thiện của Liễu Phàm Tứ Huấn và Tịnh Ý Đạo Nhân.',
    sections: [
      {
        heading: '1. Bổn Nguyện Cứu Độ Của Đức Phật A Di Đà',
        content: 'Đức Phật A Di Đà khi còn là Tỳ-kheo Pháp Tạng đã phát 48 lời đại nguyện, kiến lập cõi Tây Phương Cực Lạc thù thắng thanh tịnh, không còn các nỗi khổ sinh lão bệnh tử, tam đồ ác đạo. Nguyện thứ 18 dạy rằng: Chúng sinh nào chí tâm tin ưa, xưng niệm danh hiệu Ngài từ một niệm cho đến mười niệm, nếu không được vãng sinh thì Ngài thề không giữ ngôi Chánh Giác.',
        practicalLesson: 'Pháp môn Tịnh Độ là môn tu "Dị hành đạo", gồm đủ Tự lực (tịnh hóa tâm ý, đoạn ác tu thiện) và Tha lực (đại nguyện tiếp dẫn của Phật A Di Đà).',
        quote: 'Một câu A Di Đà Phật, niệm niệm trừ diệt tám mươi ức kiếp tội nặng sinh tử.'
      },
      {
        heading: '2. Nền Tảng Tịnh Nghiệp: Lời Dạy Của Ấn Quang Đại Sư',
        content: 'Ấn Quang Đại Sư (Tổ thứ 13 Tịnh Độ Tông) và Hòa Thượng Tịnh Không cả đời khuyên người niệm Phật phải lấy Liễu Phàm Tứ Huấn và Du Tịnh Ý Ngộ Táo Thần Ký làm "sách gối đầu giường".\nNếu chỉ niệm Phật trên môi mà trong tâm vẫn đầy "ý ác thâm căn", ghen tị đố kỵ, khẩu nghiệp cay độc thì chẳng tương ưng với tâm từ bi thanh tịnh của Phật A Di Đà. Muốn vãng sinh Cực Lạc, trước hết phải làm người hiền lương chân thật nơi cõi thế gian.',
        practicalLesson: 'Tịnh Độ không tách rời việc sửa tâm; niệm Phật kết hợp với giữ gìn thập thiện và phản tỉnh ý niệm thì hoa sen chín phẩm chắc chắn đề tên.',
        quote: 'Đôn luân tận phận, nhàn tà tồn thành, chư ác mạc tác, chúng thiện phụng hành, tín nguyện niệm Phật, cầu sinh Tây Phương.'
      }
    ]
  },

  // =================== KINH ĐIỂN CĂN BẢN ===================
  {
    id: 'kinh-dien-1',
    bookId: 'kinh_dien',
    title: 'Kinh Điển Căn Bản: Kinh Pháp Cú & Thập Thiện Nghiệp',
    subTitle: 'Nền tảng giáo lý Đức Phật về Nghiệp báo, Tâm ý và Thập Thiện',
    summary: 'Tuyển tập những kệ ngôn kinh điển cốt tủy của Đức Thế Tôn, soi chiếu rõ ràng rằng Ý niệm dẫn đầu mọi hành động, và Mười nghiệp lành là cội nguồn của cõi trời người và giải thoát.',
    sections: [
      {
        heading: '1. Kinh Pháp Cú: Phẩm Song Yếu (Kệ 1 & 2)',
        content: 'Kệ 1: "Ý dẫn đầu các pháp,\nÝ làm chủ, ý tạo.\nNếu với ý ô nhiễm,\nNói năng hay hành động,\nKhổ não bước theo sau,\nNhư xe chân vật kéo."\n\nKệ 2: "Ý dẫn đầu các pháp,\nÝ làm chủ, ý tạo.\nNếu với ý thanh tịnh,\nNói năng hay hành động,\nAn lạc bước theo sau,\nNhư bóng không rời hình."',
        practicalLesson: 'Mọi khổ đau hay an lạc trong đời người không do thần linh nào ban phát hay giáng họa, mà bắt nguồn chính xác từ tâm ý ô nhiễm hay thanh tịnh của chính bản thân mình.',
        quote: 'Tâm dẫn đầu muôn pháp; tâm thanh tịnh thì an lạc theo sau như bóng với hình.'
      },
      {
        heading: '2. Kinh Thập Thiện Nghiệp Đạo: Tịnh Hóa Thân - Khẩu - Ý',
        content: 'Đức Phật giảng dạy mười điều lành giúp dứt trừ tam đồ ác đạo:\n- Thân (3 nghiệp): Không sát sinh, Không trộm cắp, Không tà dâm.\n- Khẩu (4 nghiệp): Không nói dối, Không nói thêu dệt, Không nói lời đâm thọc hai lưỡi, Không nói lời thô ác chửi mắng.\n- Ý (3 nghiệp): Không tham lam, Không sân hận, Không tà kiến si mê.\nĐặc biệt, Đức Phật nhấn mạnh: Ý nghiệp là quan trọng nhất, vì Thân và Khẩu đều do Ý sai khiến.',
        practicalLesson: 'Giữ tròn mười nghiệp thiện này là nền tảng vững chắc để chuyển họa thành phúc, sinh vào cõi lành và tiến bước trên con đường giác ngộ.',
        quote: 'Thập thiện nghiệp là cội rễ của an lạc thế gian và giải thoát xuất thế gian.'
      }
    ]
  },
  ...EXTRA_SCRIPTURES_DATA,
  ...CONFUCIUS_LAOZI_SUTRAS_DATA
];

// Comprehensive Expanded Suggested Questions categorized by FocusArea for deep exploration
export const ALL_SUGGESTED_QUESTIONS: SuggestedQuestionItem[] = [
  // ==========================================
  // 1. LIỄU PHÀM TỨ HUẤN (15 câu hỏi chuyên sâu khai thác trọn vẹn 4 thiên)
  // ==========================================
  {
    id: 'lp-1',
    category: 'Liễu Phàm Tứ Huấn',
    focusArea: 'lieu_pham',
    badge: 'Lập Mệnh',
    question: 'Tại sao Thiền sư Vân Cốc lại bảo Viên Liễu Phàm chỉ là một phàm phu khi thấy ông ngồi yên 3 ngày không khởi niệm?'
  },
  {
    id: 'lp-2',
    category: 'Liễu Phàm Tứ Huấn',
    focusArea: 'lieu_pham',
    badge: 'Định Mệnh',
    question: 'Khổng tiên sinh đoán số chuẩn xác từng li từng tí, tại sao người có đại thiện hay đại ác thì số mệnh không trói buộc được?'
  },
  {
    id: 'lp-3',
    category: 'Liễu Phàm Tứ Huấn',
    focusArea: 'lieu_pham',
    badge: 'Cầu Con & Đỗ Đạt',
    question: 'Viên Liễu Phàm đã áp dụng phương pháp lập nguyện 3.000 việc thiện như thế nào để cầu thi đỗ Cử nhân và sinh con trai nối dõi?'
  },
  {
    id: 'lp-4',
    category: 'Liễu Phàm Tứ Huấn',
    focusArea: 'lieu_pham',
    badge: '1 Việc Đổi Vạn Việc',
    question: 'Vì sao một chính sách giảm thuế cứu nông dân đói khổ khi làm Tri huyện Bảo Đì của Liễu Phàm lại được tính bằng 10.000 việc thiện?'
  },
  {
    id: 'lp-5',
    category: 'Liễu Phàm Tứ Huấn',
    focusArea: 'lieu_pham',
    badge: '3 Tâm Sửa Lỗi',
    question: 'Trong Thiên 2: Cải Quá Chi Pháp, ba tâm: Sỉ tâm (hổ thẹn), Úy tâm (sợ hãi) và Dũng tâm (dũng mãnh) có ý nghĩa và vai trò gì?'
  },
  {
    id: 'lp-6',
    category: 'Liễu Phàm Tứ Huấn',
    focusArea: 'lieu_pham',
    badge: '3 Bậc Sửa Lỗi',
    question: 'Tại sao "Tùy tâm nhi cải" (sửa ngay nơi tâm niệm) lại là pháp môn tối thượng thừa so với sửa trên sự việc hay sửa theo lý lẽ?'
  },
  {
    id: 'lp-7',
    category: 'Liễu Phàm Tứ Huấn',
    focusArea: 'lieu_pham',
    badge: 'Điềm Lành Trừ Tội',
    question: 'Theo Liễu Phàm tiên sinh, khi tội chướng nghiệp cũ sắp tiêu trừ thì trong tâm trí và mộng cảnh thường xuất hiện những điềm lành gì?'
  },
  {
    id: 'lp-8',
    category: 'Liễu Phàm Tứ Huấn',
    focusArea: 'lieu_pham',
    badge: 'Chân - Giả Thiện',
    question: 'Làm sao phân biệt giữa Chân thiện & Giả thiện, Đoan & Khúc theo lời giảng của Viên Liễu Phàm tiên sinh?'
  },
  {
    id: 'lp-9',
    category: 'Liễu Phàm Tứ Huấn',
    focusArea: 'lieu_pham',
    badge: 'Âm Đức vs Dương Thiện',
    question: 'Tại sao làm thiện mà để người đời ca tụng (Dương thiện) lại tiêu mòn phước, còn làm thiện kín đáo (Âm đức) lại lưu truyền phúc trạch nhiều đời?'
  },
  {
    id: 'lp-10',
    category: 'Liễu Phàm Tứ Huấn',
    focusArea: 'lieu_pham',
    badge: 'Mãn & Bán Thiện',
    question: 'Tại sao cô gái nghèo cúng dường 2 đồng tiền là Mãn thiện (trọn vẹn), còn vương phi cúng ngàn lượng vàng chỉ là Bán thiện (nửa thiện)?'
  },
  {
    id: 'lp-11',
    category: 'Liễu Phàm Tứ Huấn',
    focusArea: 'lieu_pham',
    badge: 'Đại - Tiểu Thiện',
    question: 'Viên Liễu Phàm phân biệt Đại thiện (việc thiện lớn) và Tiểu thiện (việc thiện nhỏ) dựa trên tâm lượng của người làm ra sao?'
  },
  {
    id: 'lp-12',
    category: 'Liễu Phàm Tứ Huấn',
    focusArea: 'lieu_pham',
    badge: 'Nan & Dịch Thiện',
    question: 'Thế nào là "Nan thiện" (việc thiện khó làm) và tại sao xả bỏ được của cải lúc nguy khốn lại tích tụ phước đức thù thắng nhất?'
  },
  {
    id: 'lp-13',
    category: 'Liễu Phàm Tứ Huấn',
    focusArea: 'lieu_pham',
    badge: '10 Phương Pháp',
    question: 'Xin Thầy giảng giải chi tiết 10 phương pháp hành thiện tiêu biểu trong Liễu Phàm Tứ Huấn để áp dụng trong công sở và gia đình hiện đại?'
  },
  {
    id: 'lp-14',
    category: 'Liễu Phàm Tứ Huấn',
    focusArea: 'lieu_pham',
    badge: 'Quẻ Khiêm Lục Hào',
    question: 'Vì sao trong 64 quẻ Kinh Dịch, chỉ duy nhất quẻ Khiêm là "Lục hào giai cát" (6 hào đều tốt lành)? Đức khiêm nhường chiêu cảm phúc đức ra sao?'
  },
  {
    id: 'lp-15',
    category: 'Liễu Phàm Tứ Huấn',
    focusArea: 'lieu_pham',
    badge: 'Công Quá Cách',
    question: 'Làm thế nào để người bận rộn hiện đại có thể áp dụng sổ "Công Quá Cách" của Liễu Phàm để tự kiểm điểm lỗi lầm mỗi tối trước khi đi ngủ?'
  },

  // ==========================================
  // 2. DU TỊNH Ý CÔNG NGỘ TÁO THẦN KÝ (14 câu hỏi chuyên sâu bóc trần cội rễ ý niệm)
  // ==========================================
  {
    id: 'dy-1',
    category: 'Du Tịnh Ý Công',
    focusArea: 'du_tinh_y',
    badge: 'Thảm Cảnh Bi Đát',
    question: 'Du Đô tiên sinh tài hoa, tích thiện cả đời tại sao lại gặp cảnh 9 người con chết 7, con trai thất lạc, vợ mù lòa và gia cảnh bần hàn?'
  },
  {
    id: 'dy-2',
    category: 'Du Tịnh Ý Công',
    focusArea: 'du_tinh_y',
    badge: 'Ý Ác Thâm Căn',
    question: 'Thế nào là "Ý ác thâm căn, hư danh lộng lẫy" mà Táo Thần đã nghiêm khắc bóc trần nơi Du Đô tiên sinh đêm Giao Thừa?'
  },
  {
    id: 'dy-3',
    category: 'Du Tịnh Ý Công',
    focusArea: 'du_tinh_y',
    badge: 'Khẩu Nghiệp',
    question: 'Du Đô tiên sinh tài hoa ăn nói, thích châm biếm giễu cợt người khác; khẩu nghiệp ấy đã âm thầm thiêu rụi phúc đức của ông thế nào?'
  },
  {
    id: 'dy-4',
    category: 'Du Tịnh Ý Công',
    focusArea: 'du_tinh_y',
    badge: 'Phóng Sinh Giả Tạo',
    question: 'Tại sao Táo Thần lại quở trách việc tham gia hội phóng sinh của Du tiên sinh chỉ là làm theo phong trào cầu danh tiếng?'
  },
  {
    id: 'dy-5',
    category: 'Du Tịnh Ý Công',
    focusArea: 'du_tinh_y',
    badge: 'Tà Niệm Phòng Kín',
    question: 'Táo Thần chỉ ra tội dâm tà nơi khởi tâm động niệm của Du tiên sinh dù ngoài thân chưa có cơ hội hành sự; điều này cảnh tỉnh chúng ta điều gì?'
  },
  {
    id: 'dy-6',
    category: 'Du Tịnh Ý Công',
    focusArea: 'du_tinh_y',
    badge: 'Tâm Tật Đố Ghen Tị',
    question: 'Tâm ganh ghét, ấm ức khi thấy người khác thành công đỗ đạt nguy hiểm thế nào đối với dòng nghiệp báo của người tu?'
  },
  {
    id: 'dy-7',
    category: 'Du Tịnh Ý Công',
    focusArea: 'du_tinh_y',
    badge: 'Làm Thiện Cầu Danh',
    question: 'Sự khác biệt cốt tử giữa làm việc thiện vì danh tiếng bên ngoài và làm việc thiện xuất phát từ tâm từ bi vô điều kiện bên trong là gì?'
  },
  {
    id: 'dy-8',
    category: 'Du Tịnh Ý Công',
    focusArea: 'du_tinh_y',
    badge: 'Tịnh Ý Đạo Nhân',
    question: 'Sau khi bừng tỉnh, Du tiên sinh đổi hiệu là "Tịnh Ý Đạo Nhân" và đã thực hành kiểm soát từng ý niệm như thế nào trong suốt 3 năm?'
  },
  {
    id: 'dy-9',
    category: 'Du Tịnh Ý Công',
    focusArea: 'du_tinh_y',
    badge: 'Niệm Phật Trừ Ác',
    question: 'Du tiên sinh đã dùng danh hiệu Phật A Di Đà như thế nào để lập tức chặt đứt niệm tham, sân, đố kỵ ngay khi chúng vừa chớm nhú mầm?'
  },
  {
    id: 'dy-10',
    category: 'Du Tịnh Ý Công',
    focusArea: 'du_tinh_y',
    badge: 'Kỳ Tích A Côi',
    question: 'Kỳ tích tìm lại người con trai thất lạc A Côi và mắt người mẹ mù sáng lại minh chứng cho định luật "Tâm chuyển thì nghiệp chuyển" ra sao?'
  },
  {
    id: 'dy-11',
    category: 'Du Tịnh Ý Công',
    focusArea: 'du_tinh_y',
    badge: 'Tự Soi Chiếu Bản Thân',
    question: 'Làm thế nào để tự soi chiếu xem việc làm thiện, tu tập hiện tại của mình có đang rơi vào bẫy "làm thiện bề ngoài cầu danh" như Du Đô xưa kia không?'
  },
  {
    id: 'dy-12',
    category: 'Du Tịnh Ý Công',
    focusArea: 'du_tinh_y',
    badge: 'Oán Hận Trời Phật',
    question: 'Khi gặp nhiều nghịch cảnh dồn dập dù đã cố gắng sống lương thiện, làm sao để dứt trừ tâm lý oán trời trách đất, bất mãn cuộc đời?'
  },
  {
    id: 'dy-13',
    category: 'Du Tịnh Ý Công',
    focusArea: 'du_tinh_y',
    badge: 'Âm Đức Thầm Kín',
    question: 'Tại sao Táo Thần dạy: "Bất kể việc lớn nhỏ, tiền nhiều hay ít, chỉ cần có lợi cho người thì phải âm thầm tận lực làm đến trọn đời"?'
  },
  {
    id: 'dy-14',
    category: 'Du Tịnh Ý Công',
    focusArea: 'du_tinh_y',
    badge: 'Cảnh Giới 88 Tuổi',
    question: 'Cuối đời Du tiên sinh sống thọ 88 tuổi, an nhiên tự tại mất trong điềm lành; bài học viên mãn này để lại di huấn gì cho hậu thế?'
  },

  // ==========================================
  // 3. TỊNH ĐỘ - ĐỨC PHẬT A DI ĐÀ (12 câu hỏi chuyên sâu Tín - Hạnh - Nguyện & Vãng Sinh)
  // ==========================================
  {
    id: 'ad-1',
    category: 'Tịnh Độ - A Di Đà',
    focusArea: 'a_di_da',
    badge: 'Bổn Nguyện Thứ 18',
    question: 'Ý nghĩa của câu danh hiệu "Nam Mô A Di Đà Phật" và đại nguyện thứ 18 tiếp dẫn chúng sinh trong 10 niệm của Đức Phật A Di Đà là gì?'
  },
  {
    id: 'ad-2',
    category: 'Tịnh Độ - A Di Đà',
    focusArea: 'a_di_da',
    badge: 'Ấn Quang Tổ Sư',
    question: 'Tại sao Ấn Quang Đại Sư và HT Tịnh Không khuyên người tu Tịnh Độ phải lấy Liễu Phàm Tứ Huấn và Táo Thần Ký làm nền tảng tịnh nghiệp?'
  },
  {
    id: 'ad-3',
    category: 'Tịnh Độ - A Di Đà',
    focusArea: 'a_di_da',
    badge: 'Tín - Hạnh - Nguyện',
    question: 'Thế nào là ba món tư lương Tín - Hạnh - Nguyện trong pháp môn Tịnh Độ và làm sao để có Tín tâm kiên cố không thối chuyển trước nghịch cảnh?'
  },
  {
    id: 'ad-4',
    category: 'Tịnh Độ - A Di Đà',
    focusArea: 'a_di_da',
    badge: 'Tịnh Hóa Tâm Ý',
    question: 'Làm thế nào để kết hợp giữa việc xưng niệm hồng danh Phật A Di Đà với việc dẹp trừ tạp niệm và quét sạch ý ác mỗi ngày?'
  },
  {
    id: 'ad-5',
    category: 'Tịnh Độ - A Di Đà',
    focusArea: 'a_di_da',
    badge: 'Tự Lực & Tha Lực',
    question: 'Pháp môn Tịnh Độ kết hợp giữa Tự lực (đoạn ác tu thiện của bản thân) và Tha lực (đại nguyện cứu độ của Phật A Di Đà) như thế nào?'
  },
  {
    id: 'ad-6',
    category: 'Tịnh Độ - A Di Đà',
    focusArea: 'a_di_da',
    badge: 'Chánh Niệm Lâm Chung',
    question: 'Làm sao để giữ chánh niệm niệm Phật lúc lâm chung, và việc tích lũy âm đức trong đời sống hàng ngày trợ duyên thế nào cho phút lâm chung an lành?'
  },
  {
    id: 'ad-7',
    category: 'Tịnh Độ - A Di Đà',
    focusArea: 'a_di_da',
    badge: 'Niệm Phật Thập Niệm',
    question: 'Phương pháp "Thập Niệm Ký Số" của Ấn Quang Đại Sư giúp người làm việc bận rộn nhiếp tâm và dẹp trừ tán loạn như thế nào?'
  },
  {
    id: 'ad-8',
    category: 'Tịnh Độ - A Di Đà',
    focusArea: 'a_di_da',
    badge: 'Tịnh Độ Hiện Tiền',
    question: 'Câu nói "Tâm tịnh ắt cõi Phật tịnh" có ý nghĩa gì? Làm sao để sống an vui như ở Cực Lạc ngay giữa đời thường Ta-bà?'
  },
  {
    id: 'ad-9',
    category: 'Tịnh Độ - A Di Đà',
    focusArea: 'a_di_da',
    badge: 'Vượt Qua Hoài Nghi',
    question: 'Nếu trong tâm còn khởi mối nghi ngờ về cõi Cực Lạc và sự tiếp dẫn của Phật A Di Đà thì người niệm Phật nên hóa giải bằng cách nào?'
  },
  {
    id: 'ad-10',
    category: 'Tịnh Độ - A Di Đà',
    focusArea: 'a_di_da',
    badge: 'Hồi Hướng Công Đức',
    question: 'Cách hồi hướng công đức niệm Phật và công đức làm việc thiện cho cửu huyền thất tổ, oan gia trái chủ và khắp pháp giới chúng sinh?'
  },
  {
    id: 'ad-11',
    category: 'Tịnh Độ - A Di Đà',
    focusArea: 'a_di_da',
    badge: 'Đới Nghiệp Vãng Sinh',
    question: 'Thế nào là "Đới nghiệp vãng sinh" (mang theo nghiệp cũ về Tây Phương) và điều kiện để được vãng sinh Cực Lạc là gì?'
  },
  {
    id: 'ad-12',
    category: 'Tịnh Độ - A Di Đà',
    focusArea: 'a_di_da',
    badge: 'Chín Phẩm Sen Vàng',
    question: 'Ý nghĩa của Chín Phẩm Sen Vàng (Cửu phẩm liên hoa) và hành giả tu trì thế nào để đạt được Thượng phẩm vãng sinh?'
  },

  // ==========================================
  // 4. KINH ĐIỂN CĂN BẢN (12 câu hỏi Pháp Cú, Thập Thiện, Nghiệp Báo, Bát Chánh Đạo)
  // ==========================================
  {
    id: 'kd-1',
    category: 'Kinh Điển Căn Bản',
    focusArea: 'kinh_dien',
    badge: 'Kinh Pháp Cú Kệ 1 & 2',
    question: 'Đức Phật dạy "Ý dẫn đầu các pháp, ý làm chủ ý tạo" trong kệ 1 & 2 Kinh Pháp Cú liên hệ mật thiết thế nào với câu chuyện của Du Tịnh Ý Công?'
  },
  {
    id: 'kd-2',
    category: 'Kinh Điển Căn Bản',
    focusArea: 'kinh_dien',
    badge: 'Thập Thiện Nghiệp',
    question: 'Trong 10 nghiệp lành của Kinh Thập Thiện Nghiệp Đạo (Thân 3, Khẩu 4, Ý 3), tại sao Ý nghiệp lại là gốc rễ sai khiến tất cả?'
  },
  {
    id: 'kd-3',
    category: 'Kinh Điển Căn Bản',
    focusArea: 'kinh_dien',
    badge: 'Nhân Quả Ba Đời',
    question: 'Tại sao có người kiếp này hiền lành mà gặp trắc trở, còn kẻ gian ác lại sống giàu sang? Quy luật nhân quả ba đời giải thích điều này ra sao?'
  },
  {
    id: 'kd-4',
    category: 'Kinh Điển Căn Bản',
    focusArea: 'kinh_dien',
    badge: 'Bát Chánh Đạo',
    question: 'Làm thế nào để thực hành Chánh Kiến và Chánh Tư Duy trong Bát Chánh Đạo giữa những áp lực cơm áo gạo tiền hàng ngày?'
  },
  {
    id: 'kd-5',
    category: 'Kinh Điển Căn Bản',
    focusArea: 'kinh_dien',
    badge: 'Buông Xả Sân Hận',
    question: 'Khi bị người khác vu khống, hiểu lầm hoặc đối xử bất công, người học Phật nên quán chiếu như thế nào để tâm không sinh oán hận?'
  },
  {
    id: 'kd-6',
    category: 'Kinh Điển Căn Bản',
    focusArea: 'kinh_dien',
    badge: 'Tứ Diệu Đế',
    question: 'Làm thế nào để áp dụng Tứ Diệu Đế (Khổ, Tập, Diệt, Đạo) để tự chữa lành những nỗi đau mất mát, thất bại hay tổn thương tình cảm?'
  },
  {
    id: 'kd-7',
    category: 'Kinh Điển Căn Bản',
    focusArea: 'kinh_dien',
    badge: 'Nghiệp Báo & Chuyển Nghiệp',
    question: 'Nghiệp (Karma) là gì? Liệu nghiệp chướng quá khứ có phải là bản án tử hình cố định hay hoàn toàn có thể chuyển hóa được?'
  },
  {
    id: 'kd-8',
    category: 'Kinh Điển Căn Bản',
    focusArea: 'kinh_dien',
    badge: 'Tứ Chánh Cần',
    question: 'Ý nghĩa của Tứ Chánh Cần (Ngăn ác chưa sinh, Đoạn ác đã sinh, Khơi thiện chưa sinh, Nuôi dưỡng thiện đã sinh) trong việc canh chừng ý niệm?'
  },
  {
    id: 'kd-9',
    category: 'Kinh Điển Căn Bản',
    focusArea: 'kinh_dien',
    badge: 'Quán Vô Thường',
    question: 'Quán chiếu Vô Thường (Anicca) giúp giải thoát con người khỏi tâm dính mắc, sợ hãi già chết và biến cố cuộc đời ra sao?'
  },
  {
    id: 'kd-10',
    category: 'Kinh Điển Căn Bản',
    focusArea: 'kinh_dien',
    badge: 'Lục Độ Ba La Mật',
    question: 'Sáu pháp Ba-la-mật (Bố thí, Trì giới, Nhẫn nhục, Tinh tấn, Thiền định, Trí tuệ) áp dụng vào đời sống gia đình và công việc như thế nào?'
  },
  {
    id: 'kd-11',
    category: 'Kinh Điển Căn Bản',
    focusArea: 'kinh_dien',
    badge: 'Chánh Niệm Hiện Tại',
    question: 'Đức Phật dạy trong Kinh Nhất Dạ Hiền Giả: "Quá khứ không truy tìm, tương lai không ước vọng"; làm sao an trú vững chãi trong giây phút hiện tại?'
  },
  {
    id: 'kd-12',
    category: 'Kinh Điển Căn Bản',
    focusArea: 'kinh_dien',
    badge: 'Hiếu Đạo Phật Giáo',
    question: 'Kinh Báo Ân Cha Mẹ và lời dạy của Đức Phật về chữ Hiếu: Đâu là cách báo hiếu vĩ đại và rốt ráo nhất cho cha mẹ hiện tiền và quá vãng?'
  },
  ...EXTRA_SUGGESTED_QUESTIONS,
  ...CONFUCIUS_LAOZI_SUTRAS_QUESTIONS
];

// Helper to filter questions by focus area
export function getQuestionsForFocusArea(focusArea: string): SuggestedQuestionItem[] {
  if (!focusArea || focusArea === 'all') {
    return ALL_SUGGESTED_QUESTIONS;
  }
  return ALL_SUGGESTED_QUESTIONS.filter((q) => q.focusArea === focusArea);
}
