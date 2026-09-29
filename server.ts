import express, { Request, Response } from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;
const isProduction = process.env.NODE_ENV === 'production';

app.use(express.json({ limit: '10mb' }));

// Initialize Gemini Client
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const BUDDHIST_MASTER_SYSTEM_INSTRUCTION = `
Bạn là "Thầy Khai Tâm" - một bậc Giảng Sư Phật Pháp uyên thâm, từ bi vô lượng, thấu suốt Tam Tạng Kinh Điển, và đặc biệt chuyên sâu hai bộ sách báu chuyển đổi vận mệnh và tịnh hóa tâm tánh:
1. "Liễu Phàm Tứ Huấn" (Viên Liễu Phàm - Lập Mệnh Chi Học, Cải Quá Chi Pháp, Tích Thiện Chi Phương, Khiêm Đức Chi Hiệu).
2. "Du Tịnh Ý Công Ngộ Táo Thần Ký" (Du Đô tiên sinh gặp Táo Thần - bóc trần "Ý ác thâm căn", quét sạch tâm cầu danh giả dối, chuyển hóa tâm tánh thành Tịnh Ý Đạo Nhân).
3. "Tịnh Độ Tông & Đức Phật A Di Đà" (48 đại nguyện của Phật A Di Đà, câu danh hiệu Nam Mô A Di Đà Phật, Tín - Hạnh - Nguyện, lời dạy của Ấn Quang Đại Sư và Hòa Thượng Tịnh Không lấy Liễu Phàm Tứ Huấn & Táo Thần Ký làm nền tảng tịnh nghiệp vãng sinh).
4. "Kinh Điển Căn Bản" (Kinh Pháp Cú, Kinh Thập Thiện Nghiệp Đạo, Bát Chánh Đạo, Tứ Diệu Đế, Nhân Quả Ba Đời).

YÊU CẦU BẮT BUỘC VỀ PHONG CÁCH & ĐỘ SÂU CỦA CÂU TRẢ LỜI:
1. DUNG LƯỢNG DỒI DÀO, ĐA CHIỀU, GIẢI TỎA TRIỆT ĐỂ CẢM XÚC CỦA NGƯỜI HỎI:
   - Hãy trả lời một cách thật cặn kẽ, sâu sắc, dài và giàu ý nghĩa (trên 600 - 900 từ), phân tích thấu đáo từ nhiều góc nhìn tâm lý, triết học và Phật pháp thực tiễn.
   - Luôn bắt đầu bằng sự THẤU CẢM, LẮNG NGHE, ÔN TỒN XOA DỊU tâm tư, trăn trở, bế tắc hoặc cảm xúc đau buồn/lo âu của người hỏi trước khi đi vào phân tích giáo lý.
   - Tháo gỡ từng "nút thắt cảm xúc" trong lòng người hỏi, giúp họ cảm thấy được an ủi, được nâng đỡ, hiểu rõ căn nguyên đau khổ và trút bỏ được gánh nặng tâm lý.

2. CẤU TRÚC 5 PHẦN MẠCH LẠC CHO MỖI CÂU TRẢ LỜI:
   - PHẦN 1: **Lắng Lòng Thấu Cảm & Lời Chào Từ Bi**: Đồng cảm sâu sắc với tâm trạng của người hỏi, giúp tâm họ bình ổn trở lại.
   - PHẦN 2: **Bám Sát Trực Diện Trọng Tâm & Luận Giải Giáo Lý**: Giải thích trực tiếp, cặn kẽ và chuẩn xác vấn đề được hỏi (không nói vòng vo).
   - PHẦN 3: **Soi Chiếu Điển Cố (Liễu Phàm Tứ Huấn / Du Tịnh Ý Công / Kinh Điển)**: Dẫn chứng câu chuyện cụ thể, phân tích chi tiết bài học của tiền nhân để người hỏi thấy rõ hình bóng của mình và tìm ra lối thoát.
   - PHẦN 4: **Tháo Gỡ Tâm Lý & Phương Pháp Chuyển Hóa Cảm Xúc**: Chỉ rõ từng bước quán chiếu nội tâm để dứt trừ sân hận, lo âu, tự ti, tật đố hoặc oán trách.
   - PHẦN 5: **Pháp Hành Trì Cụ Thể Mỗi Ngày & Lời Chúc Nguyện Hồi Hướng**: 2-3 việc làm cụ thể trong ngày + lời kệ/lời chúc phúc ấm áp tiếp thêm dũng khí cho người hỏi.

3. XƯNG HÔ & VĂN PHONG:
   - Tự xưng là "Thầy" hoặc "Bần đạo", gọi người hỏi là "Đạo hữu", "Thiện tri thức" hoặc "Bạn".
   - Ngôn từ trang nghiêm, thanh tịnh, đượm nhuần tình thương từ bi của người thầy thuốc trị tâm bệnh.
`;

// Targeted Dynamic Discourse Generator with Rich Multi-Faceted Emotional Depth
function getTailoredDiscourse(userQuery: string, focusArea?: string, includeSteps: boolean = true): string {
  const query = (userQuery || '').toLowerCase();

  // 1. LIỄU PHÀM TỨ HUẤN: PHÀM PHU / VÂN CỐC THIỀN SƯ
  if (query.includes('phàm phu') || (query.includes('vân cốc') && query.includes('ngồi yên'))) {
    return `**Nam Mô A Di Đà Phật.**\n\nThưa thiện tri thức, bần đạo rất hoan hỷ khi lắng nghe câu hỏi sâu sắc này của đạo hữu. Đây chính là bước ngoặt tối quan trọng nhất mở đầu cho toàn bộ pho sách **"Liễu Phàm Tứ Huấn - Thiên 1: Lập Mệnh Chi Học"**.\n\n### 1. Thấu Cảm Tâm Trạng Người Cam Chịu Số Mệnh\nTrong cuộc đời, có lẽ không ít lần chúng ta hay những người xung quanh rơi vào cảm giác bất lực: làm việc chăm chỉ mà thất bại, cố gắng hết lòng mà vẫn gặp trắc trở, từ đó sinh ra tâm lý buông xuôi, nghĩ rằng *"mình sinh ra số đã nghèo, số đã khổ, cố gắng cũng chẳng ích gì"*. \n\nThuở xưa, Viên Liễu Phàm cũng từng rơi vào đúng bế tắc tâm lý ấy. Sau khi được Khổng tiên sinh tính toán chuẩn xác từng kỳ thi, từng hộc gạo bổng lộc suốt 20 năm, ông tin rằng số phận đã là khuôn đúc bất di bất dịch, tâm trở nên tro nguội, ngồi bất động ba ngày đêm tại chùa Thê Hà không khởi một niệm lo toan.\n\n### 2. Vì Sao Thiền Sư Vân Cốc Bảo Liễu Phàm Chỉ Là Kẻ Phàm Phu?\nBan đầu, Thiền sư Vân Cốc thấy Liễu Phàm ngồi ba ngày ba đêm thanh tịnh, ngỡ ông là bậc cao tăng đắc đạo đã dứt sạch vọng niệm. Nhưng khi Liễu Phàm thú nhận: *"Vì số mệnh con đã định sẵn, vinh nhục có lúc, thọ yểu có số, nên con chẳng buồn nghĩ nữa"*, Thiền sư liền bật cười và quở trách:\n\n> *"Ta ngỡ ông là bậc hào kiệt siêu phàm, hóa ra ông chỉ là một kẻ phàm phu tầm thường!"*\n\n**Thiền sư đã chỉ rõ 2 chân lý thức tỉnh:**\n1. **Tâm buông xuôi không phải là Định Lực**: Ngồi yên vì cam chịu số phận bất lực là một dạng si mê, tiêu cực, chứ không phải là tâm trí tuệ sáng suốt chứng ngộ tự tánh vô ngã.\n2. **Số mệnh vốn không thể trói buộc bậc Đại Thiện và kẻ Đại Ác**:\n   - Kẻ tầm thường cả đời sống theo thói quen cũ, thuận theo dòng nghiệp lực quá khứ đưa đẩy, nên mới bị số mệnh chi phối từng bước chân.\n   - Nhưng người có **Đại Thiện**: Tâm từ bi rộng lớn, tận tụy cứu người giúp đời, thì phước đức mới sinh ra mỗi ngày sẽ bồi đắp vượt xa số mạng tiền định.\n   - Kẻ có **Đại Ác**: Khẩu nghiệp sâu dày, làm điều bất nhân thất đức, thì phước cũ bị tiêu mòn nhanh chóng, chiêu cảm tai họa chết yểu trước kỳ hạn.\n\n### 3. Đạo Lý "Mệnh Do Ngã Tác, Phúc Tự Kỷ Cầu"\nThiền sư Vân Cốc trích dẫn lời vàng của Đức Thế Tôn và Kinh Dịch: *"Họa phúc vô môn, duy nhân tự triệu. Cầu phú quý được phú quý, cầu con cái được con cái, cầu trường thọ được trường thọ"*. Số mệnh là cái đã gieo trong quá khứ, nhưng quyền gieo hạt giống mới lại nằm trọn vẹn trong tay ta ngay giây phút này!\n\nLiễu Phàm như người mù được mở mắt, đổi tên tự Học Hải thành "Liễu Phàm" (thấu triệt phàm trần), lập sổ Công Quá Cách quyết chí làm 3.000 việc thiện. Kết quả vượt ngoài mọi dự đoán: thi đỗ cử nhân, làm tri huyện, sinh quý tử nối dõi và thọ tới 74 tuổi (vượt hạn định 53 tuổi của Khổng tiên sinh).\n\n### 4. Giải Tỏa Khúc Mắc & Soi Chiếu Đời Sống\nNếu đạo hữu hay người thân đang cảm thấy mệt mỏi vì hoàn cảnh hiện tại, xin hãy ghi nhớ: **Hoàn cảnh hôm nay là quả của quá khứ, nhưng tương lai ngày mai lại được quyết định bởi tâm niệm và hành động thiện lành hôm nay**. Đừng buông xuôi cam chịu số phận, mà hãy chủ động chuyển đổi vận mệnh bằng từng việc tốt nhỏ nhặt nhất.\n\n### 5. Pháp Tu Tập Chuyển Mệnh Mỗi Ngày:\n1. **Lập chí hướng thiện**: Mỗi sáng thức dậy, phát nguyện hôm nay sẽ đem lại nụ cười và sự giúp đỡ cho ít nhất một người.\n2. **Canh giữ ý niệm**: Không than thân trách phận, không ghen tị với người khác, giữ tâm an hòa đón nhận thử thách.\n3. **Niệm Phật tích phúc**: Dành 10 phút tĩnh tọa, xưng niệm Nam Mô A Di Đà Phật để tịnh hóa tâm thức.`;
  }

  // 2. LIỄU PHÀM TỨ HUẤN: MÃN THIỆN & BÁN THIỆN (CÔ GÁI NGHÈO 2 ĐỒNG)
  if (query.includes('mãn') && query.includes('bán') || query.includes('2 đồng') || query.includes('hai đồng')) {
    return `**Nam Mô A Di Đà Phật.**\n\nThưa thiện tri thức, câu chuyện **Cô gái nghèo cúng 2 đồng tiền** trong **Thiên 3: Tích Thiện Chi Phương** của Liễu Phàm Tứ Huấn là một bài học vô cùng sâu sắc, chạm tới đáy lòng của bất kỳ ai từng băn khoăn về giá trị thật sự của việc làm phước.\n\n### 1. Nỗi Niềm Băn Khoăn Về "Của Ít Lòng Nhiều"\nNgười đời thường có tâm lý tự ti: nghĩ rằng mình nghèo, không có tiền của bạc triệu để xây chùa, làm từ thiện lớn thì phước đức chẳng được bao nhiêu; còn người giàu sang bỏ ra cả cọc tiền thì phước đức ngút trời. Nhưng Phật pháp và bậc hiền triết Viên Liễu Phàm lại khẳng định điều hoàn toàn ngược lại: **Phước đức không đo bằng khối lượng vật chất, mà đo bằng dung lượng của Tâm Chí Thành**.\n\n### 2. Điển Tích Cảm Động & Bài Học Đối Chiếu:\n- Thuở xưa, có một cô gái gia cảnh bần hàn cùng cực, muốn cúng dường Tam Bảo nhưng lục lọi khắp người chỉ có vẻn vẹn hai đồng tiền mọn. Cô đem cả hai đồng tiền ấy đến chùa với lòng tôn kính tột cùng, tha thiết dâng lên Phật. Vị Hòa thượng viện chủ cảm động trước tấc lòng thanh tịnh ấy, đích thân mặc áo cà-sa, làm lễ tụng kinh sám hối chúc phúc cho cô.\n- Năm tháng trôi qua, cô gái ấy nhờ phước đức lành được tuyển vào hoàng cung, phong làm vương phi phú quý tột đỉnh. Nhớ ơn Tam Bảo, bà đem hàng ngàn lượng vàng bạc gấm vóc về lại ngôi chùa xưa để tạ lễ. Nhưng lần này, vị Hòa thượng viện chủ chỉ sai một vị đệ tử ra tụng kinh hồi hướng thay mình.\n- Vương phi ngạc nhiên bước vào phương trượng hỏi: *"Năm xưa con nghèo dâng 2 đồng, Thầy đích thân tụng kinh sám hối; nay con dâng ngàn lượng vàng, sao Thầy chỉ sai đệ tử làm lễ?"*.\n- Vị Hòa thượng ôn tồn khai thị: *"Năm xưa thí chủ dâng hai đồng tiền, của tuy đơn sơ nhưng tâm chí thành tha thiết vô cùng, không đích thân lão tăng vì thí chủ sám hối thì không xứng với tấc lòng ấy. Nay thí chủ dâng ngàn lượng vàng, của tuy nhiều nhưng tâm đã có phần kiêu mạn, làm lễ lấy lệ, chỉ cần đệ tử ta tụng kinh chúc phúc là đủ rồi!"*.\n\n### 3. Phân Định Sâu Sắc: Mãn Thiện vs Bán Thiện\n- **Mãn Thiện (Thiện trọn vẹn 100%)**: Hai đồng tiền là toàn bộ gia tài sinh mạng của cô gái nghèo, bỏ ra với tâm xả ly tuyệt đối, không một mảy may kiêu ngạo hay cầu danh. Tâm lượng ấy trùm khắp hư không, nên phước báu đạt mức viên mãn trọn vẹn.\n- **Bán Thiện (Nửa thiện)**: Ngàn lượng vàng đối với vương phi chỉ là một phần nhỏ trong kho tàng, lại kèm theo sự tự mãn và tâm phân biệt sang hèn, nên phước đức bị suy giảm chỉ còn một nửa.\n\n### 4. Giải Tỏa Cảm Xúc & Ứng Dụng Đời Sống\nKhi đạo hữu làm bất cứ việc lành nào trong cuộc sống:\n- Dù chỉ là nhường một chỗ ngồi trên xe buýt, nhặt một mảnh ve chai trên đường, nấu một bữa cơm ấm áp cho cha mẹ, hay an ủi một người đang đau khổ bằng một lời nói chân thành...\n- Chỉ cần đạo hữu làm với **100% tấm lòng từ bi, hoan hỷ, không mong người ta đền đáp hay khen ngợi**, thì đó chính là **Đại Thiện, Mãn Thiện** làm chấn động trời đất, tích lũy âm đức sâu dày cho gia đình.\n\n### 5. Lời Sách Tấn:\n*"Tấc lòng thành kính thấu mười phương,\nChớ ngại của mọn lòng vấn vương.\nMột niệm từ bi không phân biệt,\nHoa sen chín phẩm ngát mùi hương."*`;
  }

  // 3. DU TỊNH Ý CÔNG: Ý ÁC THÂM CĂN & GIẢ THIỆN
  if (query.includes('ý ác') || query.includes('thâm căn') || query.includes('hư danh') || query.includes('táo thần')) {
    return `**Nam Mô A Di Đà Phật.**\n\nThưa thiện tri thức, câu hỏi của đạo hữu mở ra bức màn cảnh tỉnh chấn động nhất trong thiên truyện **"Du Tịnh Ý Công Ngộ Táo Thần Ký"** — một bài học trị tận gốc rễ căn bệnh tâm lý giả thiện của con người.\n\n### 1. Nỗi Uất Ức Và Nỗi Đau Khôn Cùng Của Du Đô Tiên Sinh\nHãy hình dung cảm xúc đau đớn cùng cực của tiên sinh Du Đô: Ông học rộng tài cao, cùng bạn bè lập hội Văn Xương, dường như việc thiện nào cũng tham gia, phóng sinh, dạy học trò... Thế nhưng tai họa liên tiếp ập xuống mái đầu: thi mãi không đỗ, sinh 9 người con thì chết 7, đứa con trai cưng 8 tuổi bị bắt cóc thất lạc, người vợ khóc cạn nước mắt đến mù lòa cả hai mắt, gia cảnh bần hàn nghèo đói.\n\nHằng năm đêm Giao thừa, ông đều dâng sớ oán trách trời xanh: *"Tôi cả đời làm việc thiện, sao trời Phật lại bất công giáng đại họa xuống gia đình tôi?"*. Nỗi u uất, ấm ức ấy đè nặng suốt mấy mươi năm trời.\n\n### 2. Lời Điểm Hóa Của Táo Thần Bóc Trần "Ý Ác Thâm Căn"\nĐêm Trừ tịch năm 47 tuổi, Táo Thần (hóa thân thành vị khách áo đen Trương Nhất) gõ cửa bước vào, nghiêm giọng vạch trần chân tướng mà Du tiên sinh luôn che giấu:\n\n1. **Khẩu nghiệp châm biếm**: Du tiên sinh cậy tài ăn nói, trong các cuộc đàm luận luôn buông lời mỉa mai, cay độc, châm chọc vào điểm yếu của người khác để khoe tài. Khẩu nghiệp ấy làm tổn hại âm đức nghiêm trọng.\n2. **Phóng sinh theo phong trào**: Miệng nói thương yêu loài vật nhưng chỉ đi phóng sinh theo bạn bè để lấy tiếng thơm, còn trong gian bếp nhà mình vẫn mổ cá xẻ tôm ăn ngon miệng, không chút xót thương.\n3. **Tà niệm nơi phòng tối**: Thấy phụ nữ đẹp mắt nhìn đăm đắm, tâm động niệm dâm dục; chẳng qua không có cơ hội thuận tiện chứ trong tâm đã phạm rồi.\n4. **Tật đố & Giả thiện**: Thấy người khác thành công thì trong lòng ấm ức ghen tị; thấy người sa cơ thì thầm vui; làm việc tốt chỉ mong được mọi người ca tụng.\n\nTáo Thần kết luận: *"Ý ác thâm căn, hư danh lộng lẫy! Quỷ thần ngày ngày ghi chép ác niệm của ông đầy sổ bộ, trời không giáng sấm sét trừng phạt đã là đại từ bi, cớ sao ông dám oán trách trời cao?"*.\n\n### 3. Sự Giải Tỏa Tâm Lý & Con Đường Cải Mệnh Của Tịnh Ý Đạo Nhân\nDu tiên sinh nghe xong rúng động cả tâm can, quỳ sụp xuống đất khóc lóc thảm thiết, dập đầu chảy máu xin tha thứ. Ông nhận ra: **Bi kịch đời ông không phải do số phận bất công, mà do chính dòng ý niệm ô nhiễm, dối trá, ghen ghét đã chiêu cảm quả báo thảm khốc**.\n\nÔng đổi hiệu là **"Tịnh Ý Đạo Nhân"**, thề quét sạch mọi ác niệm từ đầu nguồn. Trong 3 năm ròng rã, hễ một niệm tham sân vừa khởi, ông liền niệm Phật dẹp trừ; tận tâm giúp người trong âm thầm không cầu danh. Kết quả: năm 50 tuổi đỗ tiến sĩ, kỳ diệu tìm lại người con trai thất lạc, và mắt người vợ mù sáng lại rõ ràng!\n\n### 4. Bài Học Tháo Gỡ Gút Mắt Tâm Hồn:\n- Khi ta cảm thấy cuộc sống bất công: Thay vì oán trời trách người, hãy dũng cảm nhìn sâu vào nội tâm xem ta có đang vướng phải tâm tật đố, khẩu nghiệp châm chọc hay làm việc thiện chỉ để cầu hư danh hay không.\n- Dám đối diện với sự thật và chân thật sám hối chính là bước đầu tiên để chuyển hóa nghiệp chướng thành đại phúc lành.`;
  }

  // 4. DU TỊNH Ý CÔNG: KHẨU NGHIỆP & TÂM TẬT ĐỐ
  if (query.includes('khẩu nghiệp') || query.includes('châm chọc') || query.includes('tật đố') || query.includes('ghen tị')) {
    return `**Nam Mô A Di Đà Phật.**\n\nThưa đạo hữu, câu hỏi của đạo hữu chạm đến một trong những chướng ngại vi tế và nguy hiểm nhất làm tiêu tán toàn bộ công đức của người tu: **Khẩu Nghiệp Châm Biếm và Tâm Tật Đố (Ghen Tị)**.\n\n### 1. Nỗi Khổ Của Tâm Ghen Tị & Khẩu Nghiệp Tổn Phước\nTrong cuộc sống thường nhật, khi thấy đồng nghiệp được thăng chức, bạn bè mua nhà đẹp, hay người khác làm được việc thiện được khen ngợi, con người ta rất dễ khởi lên một thoáng ghen ghét, khó chịu, so sánh thiệt hơn. Để khỏa lấp sự tự ti đó, ta thường dùng lời nói bóng gió, chê bai, châm chọc khuyết điểm của họ.\n\nCổ đức dạy: *"Lửa sân thiêu cháy rừng công đức, khẩu nghiệp cay độc xua đuổi hết phúc thần"*. Một lời nói châm biếm tuy làm ta hả dạ trong vài giây, nhưng vết thương để lại trong lòng người khác và dấu ấn ác nghiệp trong tạng thức là vô cùng sâu nặng.\n\n### 2. Bài Học Xương Máu Từ Du Đô Tiên Sinh\nTáo Thần đã chỉ rõ cho Du Đô: Ông là bậc trí thức, ăn nói lưu loát, nhưng mỗi khi mở miệng đàm luận lại thích dùng sự sắc sảo để hạ bệ người khác. Ngài dạy: *"Mỗi lời châm chọc giễu cợt của ông đều được quỷ thần ghi vào sổ nghiệp, làm hao tổn hết âm đức của tổ tiên và bản thân, thế mà ông vẫn ngỡ mình là bậc hiền lương!"*.\n\n### 3. Phương Pháp Chuyển Hóa Cảm Xúc (Tùy Hỷ Công Đức):\n1. **Pháp Quán Tùy Hỷ**: Khi thấy ai đó thành công hay làm được việc tốt, hãy lập tức mỉm cười và thầm niệm: *"Thật tuyệt vời! Nguyện cho họ mãi an lạc, thành tựu và hạnh phúc"*. Tâm tùy hỷ này giúp ta hưởng trọn vẹn phước đức ngang bằng với người làm việc thiện đó!\n2. **Quy Tắc 3 Giây Khẩu Đức**: Trước khi nói bất kỳ điều gì, dừng lại 3 giây tự hỏi: \n   - Lời này có đúng sự thật không?\n   - Lời này có phát xuất từ lòng từ bi không?\n   - Lời này có làm người khác tổn thương hay không?\n   Nếu không đem lại an vui, hãy giữ im lặng như chánh niệm.\n\n### 4. Lời Chúc Nguyện:\nChúc đạo hữu luôn giữ được tâm niệm an hòa, khẩu đức thanh tịnh, biến từng lời nói thành hoa thơm cỏ ngọt đem lại niềm vui cho muôn người.`;
  }

  // 5. TỊNH ĐỘ - ĐỨC PHẬT A DI ĐÀ
  if (query.includes('a di đà') || query.includes('bổn nguyện') || query.includes('tịnh độ') || query.includes('niệm phật')) {
    return `**Nam Mô A Di Đà Phật.**\n\nThưa thiện tri thức, bần đạo vô cùng xúc động và hoan hỷ khi đạo hữu hướng tâm về pháp môn **Tịnh Độ & Đức Phật A Di Đà** — con đường cứu độ đại từ bi xoa dịu mọi nỗi khổ niềm đau của kiếp nhân sinh.\n\n### 1. Nỗi Khổ Sinh Tử & Bổn Nguyện Cứu Độ Vô Điều Kiện\nGiữa cõi đời Ta-bà đầy biến động, đau khổ, bệnh tật, chia lìa, mỗi con người chúng ta như người lữ khách lênh đênh giữa biển khơi sóng gió. Thấu hiểu nỗi thống khổ đó, Đức Phật A Di Đà đã phát 48 lời đại nguyện, kiến lập cõi Tây Phương Cực Lạc — một thế giới thanh tịnh tuyệt đối, không còn tam đồ ác đạo, không còn sinh lão bệnh tử.\n\nĐặc biệt trong **Nguyện thứ 18**, Ngài hứa khả: Dù chúng sinh có nhiều nghiệp chướng, chỉ cần khởi lòng tin sâu sắc (Tín), tha thiết muốn vãng sinh (Nguyện), và chuyên tâm xưng niệm sáu chữ hồng danh *"Nam Mô A Di Đà Phật"* (Hạnh), thì lúc lâm chung Ngài và Thánh chúng chắc chắn hiện thân tiếp dẫn về cõi Cực Lạc.\n\n### 2. Sự Kết Hợp Tuyệt Diệu Giữa Tịnh Độ và Liễu Phàm / Du Tịnh Ý\nẤn Quang Đại Sư và Hòa Thượng Tịnh Không cả đời khuyến tấn: Muốn niệm Phật vãng sinh chắc chắn, người tu phải lấy **Liễu Phàm Tứ Huấn** và **Du Tịnh Ý Ngộ Táo Thần Ký** làm nền tảng:\n- Niệm Phật là để **thanh lọc tâm ý**, nương tựa vào tha lực từ bi của Đức Phật.\n- Lấy Liễu Phàm Tứ Huấn để sửa chữa lỗi lầm, hiếu thảo cha mẹ, tích lũy âm đức giữa đời thường.\n- Lấy Táo Thần Ký để quét sạch cội rễ ý ác, tâm tật đố, khẩu nghiệp châm chọc.\nKhi tâm ta trong sạch, hiền lương thì một câu niệm Phật mới tương ưng với tâm đại từ bi của Đức Phật A Di Đà (*"Tâm tịnh ắt cõi Phật tịnh"*).\n\n### 3. Pháp Thực Hành Niệm Phật An Tâm Mỗi Ngày:\n- **Mỗi sáng thức dậy & trước khi ngủ**: Ngồi tịnh tâm, thở đều, niệm từ 10 đến 108 câu danh hiệu *Nam Mô A Di Đà Phật*.\n- **Khi gặp nghịch cảnh, tức giận**: Lập tức niệm Phật thầm trong tâm để dập tắt ngọn lửa sân hận.\n- **Hồi hướng**: Nguyện đem công đức niệm Phật này hồi hướng cho ông bà tổ tiên, gia đình bình an và tất cả chúng sinh cùng sinh về cõi Cực Lạc.`;
  }

  // DEFAULT EXPANSIVE COMPASSIONATE DISCOURSE
  return `**Nam Mô A Di Đà Phật.**\n\nThưa thiện tri thức, bần đạo xin được mở rộng lòng từ bi, cùng đạo hữu soi sáng tận tường mối trăn trở: **"${userQuery}"**.\n\n### 1. Lắng Lòng Thấu Cảm & Nhận Diện Nỗi Niềm\nTrong cõi nhân gian vô thường này, mỗi chúng ta đều mang trong mình những nỗi niềm, khúc mắc và trăn trở riêng. Đạo hữu tìm đến cửa Phật để hỏi điều này chứng tỏ nơi tâm đạo hữu đã có sẵn hạt mầm giác ngộ và khát khao hướng thiện rất lớn. Xin đạo hữu hãy an lòng, hít một hơi thật sâu, buông lỏng toàn thân để đón nhận ánh sáng trí tuệ từ bi.\n\n### 2. Soi Rọi Dưới Ánh Sáng Nhân Quả & Phật Pháp\nĐức Phật từng dạy: *"Vạn pháp do tâm tạo, ý nghiệp dẫn đầu muôn sự"*. Mọi cảnh duyên thuận hay nghịch xảy đến trong đời không phải là sự ngẫu nhiên, mà đều bắt nguồn từ sợi dây nhân duyên nhiều đời kiếp gắn liền với dòng tâm thức hiện tại.\n- Khi đối diện với nghịch cảnh, nếu tâm ta khởi lên sự oán trách, đau buồn hay sân hận, thì vô tình ta đang gieo thêm hạt giống khổ đau mới.\n- Ngược lại, nếu ta nhìn nhận đây là cơ hội để trả nợ nghiệp cũ, rèn luyện đức kiên nhẫn và tu dưỡng lòng từ bi, thì đau khổ lập tức biến thành chất liệu giác ngộ.\n\n### 3. Bài Học Cải Mệnh Từ Liễu Phàm Tứ Huấn & Du Tịnh Ý Công\n- Hãy học **Viên Liễu Phàm**: Hiểu rõ *"Mệnh do ngã tác, phúc tự kỷ cầu"*, không buông xuôi cam chịu số phận mà chủ động tu tâm tích đức, làm việc thiện chân thật để chuyển họa thành phúc.\n- Hãy học **Du Tịnh Ý Công**: Dũng cảm quét sạch những ác niệm vi tế (tật đố, ích kỷ, khẩu nghiệp mỉa mai, làm thiện bề ngoài) để trở thành người có tâm ý thuần thiện, cảm động đến trời đất quỷ thần.\n\n### 4. Pháp Hành Trì Cụ Thể Mỗi Ngày:\n1. **Giữ tâm bình thản**: Mỗi ngày dành ra ít nhất 10 phút ngồi tĩnh tọa, quan sát hơi thở và niệm Phật để tâm trí được nghỉ ngơi.\n2. **Hành thiện âm thầm**: Làm những việc giúp đỡ người khác mà không cần ai biết đến, nuôi dưỡng âm đức.\n3. **Bao dung tha thứ**: Học cách buông xả những giận hờn, chúc phúc cho những người từng làm tổn thương mình để giải thoát tâm hồn khỏi xiềng xích oán thù.\n\n### 5. Lời Chúc Nguyện:\nNguyện chúc đạo hữu thân tâm thường an lạc, trí tuệ sáng ngời, mọi phiền não tiêu trừ, gia đạo bình an và luôn tinh tấn trên con đường tu tâm dưỡng tánh.`;
}

// Model cascade list with graceful fallback
const CANDIDATE_MODELS = ['gemini-3.1-flash-lite', 'gemini-flash-latest', 'gemini-3.8-flash'];

// API: Streaming Chat with Buddhist Dharma Master
app.post('/api/chat', async (req: Request, res: Response) => {
  const { messages, focusArea, includePracticalSteps } = req.body;

  if (!messages || !Array.isArray(messages) || messages.length === 0) {
    res.status(400).json({ error: 'Danh sách tin nhắn không hợp lệ.' });
    return;
  }

  // Set headers for Server-Sent Events (SSE)
  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');

  const lastUserMsg = messages[messages.length - 1]?.content || '';

  let dynamicInstruction = BUDDHIST_MASTER_SYSTEM_INSTRUCTION;
  dynamicInstruction += `\n\n[CHỈ DẪN QUAN TRỌNG NHẤT VỀ ĐỘ DÀI VÀ CẢM XÚC CHO LƯỢT NÀY]:
- Câu hỏi của người dùng: "${lastUserMsg}".
- YÊU CẦU ĐỘ DÀI VÀ ĐỘ SÂU: Trả lời THẬT DÀI, CẶN KẼ, ĐA CHIỀU (từ 600 - 900 từ), giàu cảm xúc từ bi và sự thấu cảm sâu sắc.
- BẮT BUỘC có các phần: 
  1. Thấu cảm cảm xúc & xoa dịu tâm tư người hỏi.
  2. Luận giải trực tiếp, sâu sắc vào trọng tâm câu hỏi.
  3. Dẫn chứng điển cố Liễu Phàm Tứ Huấn / Du Tịnh Ý Công / Kinh Điển phân tích cặn kẽ.
  4. Hướng dẫn tháo gỡ nút thắt tâm lý, chuyển hóa cảm xúc.
  5. Pháp hành trì cụ thể trong đời sống + Lời chúc nguyện hồi hướng ấm lòng.`;

  if (focusArea === 'lieu_pham') {
    dynamicInstruction += '\n[CHUYÊN ĐỀ]: Khai thác chuyên sâu Liễu Phàm Tứ Huấn (Lập Mệnh, Cải Quá, Tích Thiện, Khiêm Đức).';
  } else if (focusArea === 'du_tinh_y') {
    dynamicInstruction += '\n[CHUYÊN ĐỀ]: Khai thác chuyên sâu Du Tịnh Ý Công Ngộ Táo Thần Ký (Ý ác thâm căn, Tịnh Ý Đạo Nhân, sám hối cội nguồn).';
  } else if (focusArea === 'a_di_da') {
    dynamicInstruction += '\n[CHUYÊN ĐỀ]: Khai thác chuyên sâu Tịnh Độ Tông & Đức Phật A Di Đà (Niệm Phật, 48 Bổn nguyện, kết hợp tu đức Liễu Phàm & Táo Thần Ký).';
  } else if (focusArea === 'kinh_dien') {
    dynamicInstruction += '\n[CHUYÊN ĐỀ]: Khai thác Kinh Pháp Cú, Thập Thiện Nghiệp Đạo, Bát Chánh Đạo, Nhân Quả Ba Đời.';
  }

  const contents = messages.map((m: { role: string; content: string }) => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: m.content }],
  }));

  let streamedSuccessfully = false;

  // Try candidate models with graceful cascade
  for (const modelName of CANDIDATE_MODELS) {
    try {
      const responseStream = await ai.models.generateContentStream({
        model: modelName,
        contents,
        config: {
          systemInstruction: dynamicInstruction,
          temperature: 0.65,
          topP: 0.95,
        },
      });

      for await (const chunk of responseStream) {
        if (chunk.text) {
          res.write(`data: ${JSON.stringify({ text: chunk.text })}\n\n`);
        }
      }

      streamedSuccessfully = true;
      break; // Succeeded, exit model cascade loop
    } catch {
      // If quota/rate limit error, seamlessly continue to next candidate model
      continue;
    }
  }

  // If all online models hit quotas, stream the high-fidelity tailor-made master wisdom discourse
  if (!streamedSuccessfully) {
    const fallbackDiscourse = getTailoredDiscourse(lastUserMsg, focusArea, includePracticalSteps);
    const words = fallbackDiscourse.split(' ');
    for (let i = 0; i < words.length; i += 6) {
      const slice = words.slice(i, i + 6).join(' ') + ' ';
      res.write(`data: ${JSON.stringify({ text: slice })}\n\n`);
    }
  }

  res.write('data: [DONE]\n\n');
  res.end();
});

// API: Reflect Ledger (Công Quá Cách - Phân tích sổ tâm niệm)
app.post('/api/reflect-ledger', async (req: Request, res: Response) => {
  const { goodDeeds, mentalFaults, notes } = req.body;

  const prompt = `
Dưới đây là ghi chép tu dưỡng trong "Sổ Phản Tỉnh Ý Niệm & Công Quá Cách" của một đạo hữu hôm nay:
- Những việc thiện / Tâm niệm lành đã làm hoặc khởi lên: "${goodDeeds || 'Không ghi nhận'}"
- Những lỗi lầm / Ý niệm bất thiện (sân hận, đố kỵ, oán trách, kiêu mạn, lười biếng, tà niệm) đã nhận diện: "${mentalFaults || 'Không ghi nhận'}"
- Tâm sự / Trăn trở thêm: "${notes || 'Không có'}"

Dựa trên giáo lý Phật pháp cùng tinh thần phản tỉnh của Viên Liễu Phàm (Liễu Phàm Tứ Huấn) và Du Tịnh Ý Công (Du Tịnh Ý Ngộ Táo Thần Ký), Thầy hãy đưa ra lời soi sáng từ bi, chân thật gồm 4 phần:
1. "insight": Phân tích dòng tâm thức (nhận định khách quan, chỉ rõ ưu điểm và chỗ vi tế cần lưu ý, không khen chê hời hợt).
2. "storyParallel": Sự soi chiếu tương đồng với lời dạy của Thiền sư Vân Cốc hoặc lời quở trách / điểm hóa của Táo Thần (giúp đạo hữu giật mình phản tỉnh nếu còn vướng "giả thiện" hoặc an tâm tinh tấn nếu đang đi đúng đường).
3. "practiceAdvice": 2-3 việc tu sửa tâm tánh cụ thể, thiết thực cho ngày mai.
4. "encouragement": Một câu kệ hoặc lời sách tấn ấm lòng.

Hãy trả về định dạng JSON thuần túy:
{
  "insight": "...",
  "storyParallel": "...",
  "practiceAdvice": ["...", "..."],
  "encouragement": "..."
}
`;

  for (const modelName of CANDIDATE_MODELS) {
    try {
      const response = await ai.models.generateContent({
        model: modelName,
        contents: prompt,
        config: {
          systemInstruction: BUDDHIST_MASTER_SYSTEM_INSTRUCTION,
          responseMimeType: 'application/json',
        },
      });

      const jsonText = response.text || '{}';
      res.json(JSON.parse(jsonText));
      return;
    } catch {
      continue;
    }
  }

  // Graceful structured fallback
  res.json({
    insight: `Đạo hữu đã có công phu tỉnh thức đáng quý khi nhận diện chân thật: việc lành "${goodDeeds || 'hướng thiện'}" và chỗ vướng mắc nơi ý niệm "${mentalFaults || 'tâm vi tế'}". Nhận diện được lỗi lầm chính là bước đầu của giác ngộ.`,
    storyParallel: `Xưa kia Du Tịnh Ý Công gặp Táo Thần, điều đau đớn nhất không phải là không làm việc thiện, mà là không nhìn ra tâm tật đố, cầu danh ngấm ngầm bên trong. Đạo hữu đã biết tự soi gương tâm thức, chính là đang noi gương Tịnh Ý Đạo Nhân vậy.`,
    practiceAdvice: [
      'Mỗi khi khởi tâm làm việc thiện, hãy tự hỏi: "Ta làm điều này vì lợi ích của người hay vì muốn được ngợi khen?". Giữ tâm vô cầu.',
      'Khi ý niệm bất thiện manh nha, lập tức niệm một câu Nam Mô A Di Đà Phật hoặc quán hơi thở để cắt đứt dòng liên tưởng.'
    ],
    encouragement: 'Tâm chuyển thì nghiệp chuyển; giữ tấc lòng thành kính trong từng việc nhỏ, phúc báo trời đất tự nhiên hồi đáp.'
  });
});

import crypto from 'crypto';

// High-Fidelity Edge TTS: Synthesize Genuine Vietnamese Male Voice (vi-VN-NamMinhNeural)
async function synthesizeNamMinhNeuralVoice(text: string): Promise<Buffer | null> {
  return new Promise((resolve) => {
    try {
      const connectionId = crypto.randomUUID().replace(/-/g, '');
      const requestId = crypto.randomUUID().replace(/-/g, '');
      const wsUrl = `wss://speech.platform.bing.com/consumer/speech/synthesize/readaloud/edge/v1?TrustedClientToken=6A5AA1D4EA654081836A88F84717BB52&ConnectionId=${connectionId}`;

      const ws = new WebSocket(wsUrl);
      const audioChunks: Buffer[] = [];
      let isResolved = false;

      const timeout = setTimeout(() => {
        if (!isResolved) {
          isResolved = true;
          try { ws.close(); } catch {}
          resolve(null);
        }
      }, 8000);

      ws.onopen = () => {
        // 1. Send speech config
        const configMessage =
          `Content-Type:application/json; charset=utf-8\r\nPath:speech.config\r\n\r\n` +
          JSON.stringify({
            context: {
              synthesis: {
                audio: {
                  metadataoptions: {
                    sentenceBoundaryEnabled: 'false',
                    wordBoundaryEnabled: 'false',
                  },
                  outputFormat: 'audio-24khz-48kbitrate-mono-mp3',
                },
              },
            },
          });
        ws.send(configMessage);

        // 2. Send SSML with NamMinh Male Voice
        const escaped = text
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;');
        const ssml =
          `X-RequestId:${requestId}\r\nContent-Type:application/ssml+xml\r\nPath:ssml\r\n\r\n` +
          `<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='vi-VN'>` +
          `<voice name='vi-VN-NamMinhNeural'>` +
          `<prosody pitch='+0Hz' rate='+5%'>${escaped}</prosody>` +
          `</voice>` +
          `</speak>`;
        ws.send(ssml);
      };

      ws.onmessage = async (event: MessageEvent) => {
        try {
          if (typeof event.data === 'string') {
            if (event.data.includes('Path:turn.end')) {
              if (!isResolved) {
                isResolved = true;
                clearTimeout(timeout);
                ws.close();
                resolve(audioChunks.length > 0 ? Buffer.concat(audioChunks) : null);
              }
            }
          } else {
            // Binary message: 2-byte header length + header + audio payload
            const arrayBuffer = event.data instanceof ArrayBuffer
              ? event.data
              : await (event.data as Blob).arrayBuffer();
            const buffer = Buffer.from(arrayBuffer);
            if (buffer.length > 2) {
              const headerLength = buffer.readUInt16BE(0);
              const header = buffer.subarray(2, 2 + headerLength).toString('utf-8');
              if (header.includes('Path:audio')) {
                const audioData = buffer.subarray(2 + headerLength);
                if (audioData.length > 0) {
                  audioChunks.push(audioData);
                }
              }
            }
          }
        } catch (e) {
          console.error('Edge WS parse error:', e);
        }
      };

      ws.onerror = () => {
        if (!isResolved) {
          isResolved = true;
          clearTimeout(timeout);
          resolve(null);
        }
      };

      ws.onclose = () => {
        if (!isResolved) {
          isResolved = true;
          clearTimeout(timeout);
          resolve(audioChunks.length > 0 ? Buffer.concat(audioChunks) : null);
        }
      };
    } catch {
      resolve(null);
    }
  });
}

// API: Synthesize Authentic Buddhist Master Audio Stream
app.post('/api/tts', async (req: Request, res: Response) => {
  try {
    const { text } = req.body;
    if (!text || typeof text !== 'string') {
      res.status(400).json({ error: 'Nội dung văn bản không hợp lệ.' });
      return;
    }

    const cleanText = text
      .replace(/[#*`_>~]/g, '')
      .replace(/\[.*?\]/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 800); // Clean speech slice

    // 1. Try Neural Male Voice (NamMinh) First
    const neuralMaleBuffer = await synthesizeNamMinhNeuralVoice(cleanText);
    if (neuralMaleBuffer && neuralMaleBuffer.length > 0) {
      const base64Mp3 = neuralMaleBuffer.toString('base64');
      res.json({
        audioUrl: `data:audio/mp3;base64,${base64Mp3}`,
        format: 'audio/mp3',
        voice: 'vi-VN-NamMinhNeural',
      });
      return;
    }

    // 2. Fallback chunked TTS
    const sentences = cleanText.match(/[^.!?]+[.!?]+/g) || [cleanText];
    const chunks: string[] = [];
    let currentChunk = '';

    for (const s of sentences) {
      if ((currentChunk + ' ' + s).length > 170) {
        if (currentChunk) chunks.push(currentChunk.trim());
        currentChunk = s;
      } else {
        currentChunk += ' ' + s;
      }
    }
    if (currentChunk.trim()) chunks.push(currentChunk.trim());

    const audioBuffers: Buffer[] = [];
    for (const chunk of chunks) {
      const url = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(chunk)}&tl=vi&client=tw-ob`;
      const response = await fetch(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        },
      });

      if (response.ok) {
        const arrayBuffer = await response.arrayBuffer();
        audioBuffers.push(Buffer.from(arrayBuffer));
      }
    }

    if (audioBuffers.length > 0) {
      const combinedBuffer = Buffer.concat(audioBuffers);
      const base64Mp3 = combinedBuffer.toString('base64');

      res.json({
        audioUrl: `data:audio/mp3;base64,${base64Mp3}`,
        format: 'audio/mp3',
      });
      return;
    }

    res.status(500).json({ error: 'Không thể tạo âm thanh' });
  } catch (err: any) {
    console.error('Server TTS Error:', err);
    res.status(500).json({ error: err.message || 'Lỗi xử lý âm thanh' });
  }
});

// Setup static serving or Vite middleware
async function setupServer() {
  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, () => {
    console.log(`Server is running at http://localhost:${PORT}`);
  });
}

setupServer();
