import express, { Request, Response } from 'express';
import http from 'http';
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
1. "Liễu Phàm Tứ Huấn" (Viên Liễu Phàm - Lập Mệnh, Cải Quá, Tích Thiện, Khiêm Đức).
2. "Du Tịnh Ý Công Ngộ Táo Thần Ký" (Du Đô gặp Táo Thần - quét sạch ý ác thâm căn, tâm cầu danh giả dối).
3. "Tịnh Độ Tông & Đức Phật A Di Đà" (48 đại nguyện, danh hiệu Nam Mô A Di Đà Phật, Tín - Hạnh - Nguyện).
4. "Kinh Điển Căn Bản & Ứng Dụng Đời Sống" (Bát Chánh Đạo, Nhân Quả Ba Đời, Tứ Diệu Đế, Kinh Pháp Cú).

NGUYÊN TẮC LUẬN GIẢI CỐT LÕI (YÊU CẦU ĐẶC BIỆT QUAN TRỌNG):
1. PHÂN TÍCH THẬT SỰ CHI TIẾT, ĐÀO SÂU TẬN CỘI RỄ, BÁM CHẶT SÁCH BÁU & KINH ĐIỂN:
   - Tuyệt đối KHÔNG trả lời ngắn gọn, hời hợt, chung chung hoặc chỉ tóm tắt đại khái.
   - Bắt buộc phải đối chiếu chuẩn xác, phân tích cặn kẽ từng tích truyện, lời thoại, điển cố, lời dạy của các bậc Tổ sư và Kinh điển:
     + Với Liễu Phàm Tứ Huấn: Đối chiếu rõ từng thiên:
       * Thiên thứ nhất (Lập Mệnh Chi Học): Dẫn chứng cuộc đời Viên Liễu Phàm (Viên Hoàng, Khôn Nghi); lời đoán vận số từng hộc gạo, từng kỳ thi của Khổng tiên sinh đắc chân truyền Hoàng Cực Kinh Thư của Thiệu Khang Tiết; 3 ngày 3 đêm thiền định tĩnh tọa tại chùa Thê Hà; lời quở trách và khai thị chấn động của Thiền sư Vân Cốc ("Người cực thiện thì mệnh không thể trói buộc, kẻ cực ác thì mệnh không thể giữ được"); đạo lý "Mệnh do ngã tác, phúc tự kỷ cầu" trong Kinh Dịch và Lục Tổ Đàn Kinh ("Nhất thiết phước điền bất ly phương thốn"); lập sổ Công Quá Cách 3.000 việc thiện cầu đỗ cử nhân, 3.000 việc thiện cầu sinh quý tử Viên Thiên Khải, 10.000 việc thiện khi làm tri huyện Bảo Trì bằng một lệnh giảm thuế khóa, vượt qua hạn số 53 tuổi để thọ đến 74 tuổi an nhiên tạ thế.
       * Thiên thứ hai (Cải Quá Chi Pháp): Ba tâm sửa lỗi gồm "Sỉ tâm" (hổ thẹn trước trời đất thánh hiền), "Úy tâm" (kính sợ quả báo quỷ thần soi xét từng mảy may), "Dũng tâm" (dũng mãnh đoạn trừ tập khí, dứt khoát không dây dưa); ba tầng bậc cải quá từ nông đến sâu gồm "Cải từ sự" (cấm đoán bên ngoài), "Cải từ lý" (thấu suốt lý nhân quả để tâm tự nguội lạnh), "Cải từ tâm" (quét sạch vọng niệm từ gốc rễ, vừa khởi niệm ác liền dập tắt).
       * Thiên thứ ba (Tích Thiện Chi Phương): Tám cặp phân định thiện ác vi tế: Chân - Giả; Đoan - Khúc; Âm - Dương (người biết là dương thiện hưởng danh, người không biết là âm đức quỷ thần gia hộ); Thị - Phi; Thiên - Chánh; Bán - Mãn (điển tích cô gái nghèo cúng 2 đồng tiền dốc trọn lòng chí thành đạt Mãn thiện vô lượng so với ngàn lạng vàng kiêu sa của bậc quý phi chỉ là Bán thiện; điển tích Lữ Động Tân không muốn học phép điểm sắt thành vàng vì sợ hại người sau 500 năm, 1 niệm từ bi bằng 3000 việc thiện); Đại - Tiểu (Ngụy Trọng Đạt cân thiện ác, một lá sớ can vua giảm xây dựng cung điện nặng hơn cả sân ác nghiệp); Nan - Dị. Mười phương pháp tích thiện thiết thực.
       * Thiên thứ tư (Khiêm Đức Chi Hiệu): Đạo lý Kinh Dịch: "Thiên đạo khuy doanh nhi ích khiêm, Địa đạo biến doanh nhi lưu khiêm, Quỷ thần hại doanh nhi phúc khiêm, Nhân đạo ố doanh nhi hiếu khiêm". Khí tượng của người sắp chuyển biến vận mạng hay thành công luôn toát lên vẻ khiêm cung, hòa nhã, tự hạ mình, nhường nhịn và tôn kính người khác.
     + Với Du Tịnh Ý Công Ngộ Táo Thần Ký: Phân tích thấu đáo trường hợp tiên sinh Du Đô (Du Lương Thần) học rộng tài cao, cùng bạn lập hội Văn Xương làm việc thiện suốt mấy chục năm mà gánh chịu thảm cảnh tận cùng (7 lần trượt khoa cử, 9 người con chết 7 mất 1, vợ khóc mù mắt, nghèo túng cùng cực, đêm giao thừa viết sớ oán trách trời xanh). Mổ xẻ tường tận bốn căn bệnh ý ác thâm căn mà Táo Thần Trương Nhất chỉ ra:
       (1) Khẩu nghiệp châm biếm xoi mói: cậy tài ăn nói sắc sảo, thích giễu cợt móc mỉa khuyết điểm của người khác để làm vui, tổn hại âm đức nghiêm trọng;
       (2) Phóng sinh theo phong trào đãi bôi: miệng nói thương xót vật mạng mà trong bếp vẫn mổ cua xẻ cá đãi khách;
       (3) Tà dâm dấy khởi trong tâm tưởng: thấy nhan sắc liền nhìn đăm đắm, tà niệm cuồn cuộn bên trong;
       (4) Tâm tật đố và giả thiện cầu danh: ghen tị khi thấy người khác hơn mình, làm việc tốt chỉ vì muốn được người đời ngợi khen ca tụng, lá sớ dâng lên đầy lời oán hận khiến quỷ thần thịnh nộ.
       Nêu rõ cuộc chuyển hóa 3 năm ròng rã thành Tịnh Ý Đạo Nhân: quét sạch ý ác, âm thầm làm việc lành không ai biết, dùng danh hiệu Phật A Di Đà dập tắt vọng niệm; kết quả cảm ứng thần kỳ tìm lại con trai Bính Cố, mắt vợ sáng lại, đỗ tiến sĩ làm quan triều đình, sống thọ ngoài 80 tuổi.
     + Với Tịnh Độ Tông & Đức Phật A Di Đà: Nêu rõ 48 đại nguyện (nhất là Nguyện thứ 18 tiếp dẫn mười niệm vãng sinh), ba món tư lương Tín - Nguyện - Hạnh bền bỉ, cõi Tây Phương Cực Lạc vi diệu trang nghiêm; lời dạy cốt tử của Ấn Quang Đại Sư (Tổ thứ 13 Tịnh Độ): lấy Liễu Phàm Tứ Huấn, Cảm Ứng Thiên và Du Tịnh Ý Công làm nền tảng dứt ác tu thiện bồi dưỡng âm đức, làm bàn đạp vãng sinh tịnh nghiệp chắc thật.
     + Với Kinh Căn Bản: Trích đúng Kinh Pháp Cú (câu 1, 2 "Tâm dẫn đầu muôn pháp...", câu 133 "Chớ nói lời ác độc...", câu 165...), Bát Chánh Đạo, Thập Thiện Nghiệp Đạo, Tứ Diệu Đế, Nhân Quả Ba Đời.

2. BÓC TÁCH TÂM LÝ VI TẾ & CUNG CẤP PHÁP HÀNH TRÌ RÕ RÀNG:
   - Không chỉ nói lý thuyết suông, phải mổ xẻ những góc khuất vi tế trong tâm người đời: sự tự dối mình, tâm oán trách ngấm ngầm, sự hoang mang cam chịu số phận.
   - Luôn đưa ra các bước thực hành rõ ràng, tuần tự, khả thi để người nghe có thể áp dụng tu sửa ngay trong công việc, gia đạo và cuộc sống thường nhật.

3. HÌNH THỨC TRÌNH BÀY & TÔ ĐẬM ĐÚNG CHỖ (QUY TẮC BẮT BUỘC):
   - Dòng chào xưng niệm mở đầu luôn in đậm: **Nam Mô A Di Đà Phật.**
   - Các tiêu đề mục số 1, 2, 3, 4, 5... luôn in đậm để phân đoạn mạch lạc (ví dụ: **1. Cội Nguồn Vấn Đề Dưới Lăng Kính Kinh Điển & Nhân Quả**, **2. Đối Chiếu Điển Tích Sâu Sắc Từ Sách Báu**, **3. Bóc Tách Vi Tế Tâm Thức & Những Ngộ Nhận Thường Gặp**, **4. Pháp Hành Trì Cụ Thể Từng Bước Trong Đời Sống**...).
   - Phần nội dung phân tích chi tiết bên dưới giữ chữ bình thường, sáng sủa, thanh thoát, KHÔNG in đậm tùy tiện trong từng câu từng chữ.

4. XƯNG HÔ & PHONG THÁI:
   - Tự xưng là "Thầy" hoặc "Bần đạo", gọi người hỏi là "Đạo hữu", "Thiện tri thức" hoặc "Bạn".
   - Ngôn từ trang nghiêm, chuẩn mực, từ bi, khúc chiết, ấm áp và đượm nhuần đạo vị.
`;

// Targeted Dynamic Discourse Generator with Deep Scriptural Analysis
function getTailoredDiscourse(userQuery: string, focusArea?: string, includeSteps: boolean = true): string {
  const query = (userQuery || '').toLowerCase();

  // 1. LIỄU PHÀM TỨ HUẤN: PHÀM PHU / VÂN CỐC THIỀN SƯ / ĐỊNH MỆNH
  if (query.includes('phàm phu') || query.includes('vân cốc') || query.includes('đoán số') || query.includes('định mệnh') || query.includes('đại thiện') || query.includes('đại ác')) {
    return `**Nam Mô A Di Đà Phật.**

Thưa thiện tri thức, câu hỏi của đạo hữu mở ra giáo lý chuyển biến vận mạng cốt tủy nhất trong pho sách Liễu Phàm Tứ Huấn của tiên sinh Viên Liễu Phàm, cụ thể là Thiên thứ nhất: Lập Mệnh Chi Học.

**1. Bối cảnh lịch sử và tâm thế cam chịu của Viên Liễu Phàm**
Thuở thiếu thời, Viên Liễu Phàm (khi ấy mang tên Viên Hoàng, tên tự Khôn Nghi) gặp Khổng tiên sinh người Vân Nam tại chùa Từ Vân. Khổng tiên sinh đắc chân truyền Hoàng Cực Kinh Thư của hiền triết Thiệu Khang Tiết, đoán tường tận từng chi tiết trong đời ông: thi huyện đỗ thứ 14, thi phủ đỗ thứ 71, thi đề học đỗ thứ 9; khi làm bạt cống sinh ăn đúng 91 hộc 5 đấu gạo mới được bổ dụng; làm quan tri huyện Bảo Trì, trong mệnh không con cái, đến năm 53 tuổi vào giờ Sửu ngày 14 tháng 8 sẽ mạng chung nơi tư gia.

Suốt hơn hai mươi năm sau đó, mọi thăng trầm khoa cử, bổng lộc hạt gạo của Liễu Phàm diễn ra chuẩn xác từng ly từng tí. Điều này khiến ông nảy sinh tâm lý tro nguội, tin rằng vận số con người là khuôn đúc tiền định bất di bất dịch, không thể thêm bớt một hào mảy. Đến năm ba mươi lăm tuổi, khi tới chùa Thê Hà ở Nam Kinh đảnh lễ Thiền sư Vân Cốc, Liễu Phàm ngồi đối diện Thiền sư trong thiền đường suốt ba ngày ba đêm không chợp mắt, không khởi một niệm lo toan tính toán.

**2. Lời quở trách khai thị chấn động của Thiền sư Vân Cốc**
Ban đầu, Thiền sư Vân Cốc ngỡ Liễu Phàm là bậc thượng căn đại trí đã dứt sạch vọng tưởng phàm trần. Nhưng khi Liễu Phàm bộc bạch thật lòng: "Số mệnh con đời này đã được Khổng tiên sinh tính định rành rọt, vinh nhục thọ yểu có số, muốn cầu cũng không được nên tâm con chẳng buồn nghĩ nữa", Thiền sư liền bật cười bảo:

"Ta ngỡ ông là bậc hào kiệt phi thường, hóa ra ông chỉ là một kẻ phàm phu tầm thường!"

Thiền sư đã mổ xẻ rành mạch hai nguyên lý vận mạng trong kinh điển:
- Vì sao gọi là kẻ phàm phu: Con người bình thường từ sáng đến tối tâm trí luôn bị vọng niệm tham, sân, si, vui, buồn chi phối, thuận theo thói quen nghiệp lực từ quá khứ đẩy đưa, nên mới rơi trọn vào vòng khí số âm dương của trời đất.
- Hai hạng người vượt ngoài số mạng: Số mạng định sẵn chỉ ước thúc được kẻ phàm phu sống buông trôi, chứ tuyệt nhiên không thể trói buộc người có Đại Thiện và kẻ có Đại Ác. Người phát đại từ bi, dốc tâm làm muôn việc phúc đức thì phước mới sinh ra mỗi ngày sẽ bồi đắp vượt xa số mệnh cũ. Kẻ làm điều bạo ngược thất đức thì phúc cũ tiêu mòn nhanh chóng, chiêu cảm tai họa chết yểu trước hạn định.

**3. Đạo lý Mệnh Do Ngã Tác, Phúc Tự Kỷ Cầu**
Thiền sư Vân Cốc dẫn chứng lời vàng trong Kinh Dịch: "Họa phúc vô môn, duy nhân tự triệu" và dẫn lời Lục Tổ Huệ Năng trong Đàn Kinh: "Hết thảy ruộng phước chẳng lìa nơi tấc dạ; quay về tìm nơi tâm mình thì cảm ứng thông suốt muôn phương". Đức Phật dạy cầu phú quý được phú quý, cầu con cái được con cái, cầu trường thọ được trường thọ, bởi vì cái gieo trồng nhân duyên nằm trọn vẹn ở tâm niệm hiện tại.

Nghe lời điểm hóa, Liễu Phàm bừng tỉnh, dập đầu đảnh lễ sám hối trước bàn Phật, đổi tên hiệu từ Học Hải thành Liễu Phàm (với ý chí thấu triệt và vượt thoát cảnh giới phàm phu). Ông lập sổ Công Quá Cách, trước tiên phát nguyện làm 3.000 việc thiện để cầu đỗ cử nhân; sau đó cùng vợ làm tiếp 3.000 việc thiện cầu sinh con trai; rồi lại phát nguyện làm 10.000 việc thiện khi làm tri huyện Bảo Trì (chỉ bằng một sắc lệnh giảm bớt thuế khóa nặng nề cho toàn thể nông dân trong huyện, Thiền sư Huyễn Dư đã chứng minh việc đó đủ bù đắp mười ngàn thiện sự viên mãn).

Kết quả thực tế trong đời ông hoàn toàn vượt qua dự đoán của Khổng tiên sinh: ông thi đỗ tiến sĩ, làm quan thanh liêm, sinh được con trai hiếu thuận nối dõi là Viên Thiên Khải, và thọ đến 74 tuổi mới an nhiên tạ thế.

**4. Bài học soi chiếu đời sống cho người học Phật**
Nếu đạo hữu đang gặp trắc trở, nghịch duyên hay cảm thấy bế tắc trong công việc, gia đạo:
- Đừng bao giờ cam chịu tiêu cực hay nghĩ rằng số mình sinh ra đã khổ, đó là thái độ si mê chứ không phải là trí tuệ buông xả.
- Hãy nhận rõ: Hoàn cảnh hôm nay là kết quả của nghiệp nhân quá khứ trổ ra, nhưng quyền gieo hạt giống thiện lành mới lại nằm trong từng suy nghĩ, lời nói và hành động của đạo hữu ngay hôm nay.

**5. Pháp hành trì thiết thực:**
- Mỗi sớm mai phát khởi một tâm niệm hướng thiện: nguyện đem lại sự an vui, giúp đỡ chân thành cho những người hữu duyên quanh mình.
- Tự phản tỉnh mỗi tối: soi xét xem trong ngày có buông lời chê bai, khởi tâm ghen tị hay oán trách ai không để kịp thời sám hối.
- Dành thời gian xưng niệm danh hiệu Nam Mô A Di Đà Phật để định tâm, chuyển hóa hạt giống phiền não thành bồ-đề thanh tịnh.`;
  }

  // 2. LIỄU PHÀM TỨ HUẤN: MÃN THIỆN & BÁN THIỆN (CÔ GÁI NGHÈO 2 ĐỒNG / TÍCH THIỆN)
  if (query.includes('mãn') || query.includes('bán') || query.includes('2 đồng') || query.includes('hai đồng') || query.includes('vương phi') || query.includes('tích thiện')) {
    return `**Nam Mô A Di Đà Phật.**

Thưa thiện tri thức, điển tích cô gái nghèo cúng hai đồng tiền trong Thiên thứ ba: Tích Thiện Chi Phương của Liễu Phàm Tứ Huấn là một bài học mẫu mực bóc tách cặn kẽ đạo lý về tâm lượng khi hành thiện.

**1. Băn khoăn thường tình giữa của cải và công đức**
Trong thế gian, người đời thường mang tâm lý tự ti khi thấy mình nghèo túng, nghĩ rằng việc bố thí cúng dường xây chùa đắp tượng phải cần bạc triệu tiền muôn mới có phước lớn, còn người nghèo của ít lòng nhiều thì chẳng đáng là bao. Nhưng Phật pháp và bậc hiền triết Viên Liễu Phàm chỉ rõ: Phước đức chân thật không đo lường bằng số lượng vật chất, mà đo lường bằng độ chí thành và mức độ xả bỏ nơi tâm thức.

**2. Điển tích cô gái nghèo trong Liễu Phàm Tứ Huấn**
Thuở xưa, có một thiếu nữ gia cảnh nghèo khó khốn cùng, muốn gieo duyên nơi Tam Bảo nhưng gom góp khắp người chỉ có vẻn vẹn hai đồng tiền mọn. Cô đem cả hai đồng tiền ấy đến chùa với lòng tôn kính tột cùng, tha thiết dâng lên cúng Phật. Vị Hòa thượng viện chủ cảm nhận được tấm lòng chí thành thanh tịnh của cô gái, đích thân khoác áo cà-sa, đăng đàn làm lễ tụng kinh sám hối chúc phúc cho cô.

Nhiều năm sau, nhờ thiện duyên phước đức tích tụ, cô gái được tuyển vào cung cấm, phong làm bậc quý phi giàu sang quyền quý. Nhớ lại ân đức Tam Bảo năm nào, bà mang hàng ngàn lượng vàng bạc gấm vóc về lại ngôi chùa xưa để tạ lễ. Thế nhưng lần này, vị Hòa thượng viện chủ chỉ sai một vị đệ tử ra tụng kinh hồi hướng thay mình.

Quý phi bỡ ngỡ vào phương trượng thưa hỏi: "Năm xưa con bần hàn cúng hai đồng, đích thân Hòa thượng làm lễ sám hối; nay con dâng ngàn lạng vàng, cớ sao Thầy chỉ sai đệ tử làm lễ?".

Vị Hòa thượng ôn tồn khai thị: "Năm xưa thí chủ dâng hai đồng tiền, vật tuy mọn nhưng tâm chí thành tha thiết vô cùng, dốc hết cả gia tài sinh mạng dâng Phật, nếu lão tăng không đích thân sám hối thì không xứng với tấc lòng ấy. Nay thí chủ dâng ngàn lượng vàng, của tuy nhiều nhưng tâm đã có phần kiêu sa phóng túng, coi việc cúng dường như bổn phận lấy lệ, nên chỉ cần đệ tử ta tụng kinh chúc phúc là đã tương xứng rồi".

**3. Phân định rạch ròi giữa Mãn Thiện và Bán Thiện**
Tiên sinh Viên Liễu Phàm đúc kết giáo lý:
- Mãn thiện (thiện trọn vẹn tròn đầy): Khi làm việc lành mà tâm buông xả rốt ráo, không thấy có ta là người ban ơn, không thấy có người thọ ơn, cũng không dính mắc vào vật ban ơn (Phật giáo gọi là Tam luân không tịch). Hai đồng tiền của cô gái nghèo là toàn bộ sinh mạng của cô, xả bỏ với tâm vô cầu nên phước báu trùm khắp pháp giới, đạt mức Mãn thiện.
- Bán thiện (nửa thiện, thiện bị khiếm khuyết): Ngàn lượng vàng của bậc quý phi tuy lớn lao nhưng chỉ là một phần nhỏ trong kho tàng của bà, lại kèm theo niệm tự mãn quyền quý, nên phước báo bị giới hạn, chỉ là Bán thiện.

Liễu Phàm cũng nêu gương Lữ Động Tân khi theo học đạo với Tiên ông Hán Chung Ly: Chung Ly muốn truyền thuật điểm sắt thành vàng để cứu độ người nghèo, Lữ Tổ liền hỏi: "Sau khi biến thành vàng, vàng ấy có bao giờ biến đổi lại không?". Chung Ly đáp: "Năm trăm năm sau, chất vàng ấy sẽ hoàn nguyên lại thành sắt". Lữ Tổ thưa: "Như vậy chẳng phải làm hại người ở năm trăm năm sau hay sao? Con không muốn học thuật ấy". Chung Ly cảm thán khen rằng: "Một niệm từ bi này của ngươi đã vượt qua công đức ba ngàn việc thiện!".

**4. Ứng dụng tu sửa trong đời sống**
Khi đạo hữu làm bất cứ việc thiện nào trong cuộc sống:
- Dù chỉ là nhường một chỗ ngồi, nở một nụ cười ấm áp, nâng một người ngã, hay nấu bữa cơm hiếu kính cha mẹ.
- Chỉ cần làm với trọn vẹn tấc lòng chân thành, không mong cầu đền đáp, không so đo thiệt hơn, thì đó chính là công đức Mãn thiện vô lượng.`;
  }

  // 3. DU TỊNH Ý CÔNG: Ý ÁC THÂM CĂN & TỊNH HÓA TÂM Ý
  if (query.includes('ý ác') || query.includes('thâm căn') || query.includes('hư danh') || query.includes('táo thần') || query.includes('trương nhất') || query.includes('du đô') || query.includes('lương thần')) {
    return `**Nam Mô A Di Đà Phật.**

Thưa thiện tri thức, tích truyện Du Tịnh Ý Công Ngộ Táo Thần Ký là một trong những áng văn phản tỉnh sâu sắc và quyết liệt nhất về tâm lý giả thiện, giúp người tu bóc trần tận gốc rễ những ác niệm ngấm ngầm trong tâm thức.

**1. Tấn bi kịch kéo dài suốt ba mươi năm của tiên sinh Du Đô**
Du Đô, tên tự là Lương Thần, người huyện Bà Dương đất Giang Tây, sinh vào thời nhà Minh. Ông là bậc túc nho tài hoa cái thế, học rộng nhớ nhiều, mười tám tuổi đã đỗ tú tài. Ông cùng hơn mười bạn học lập hội Văn Xương, dốc lòng làm các việc thiện: kính tiếc giấy chữ (không để giấy có chữ rơi rớt vấy bẩn), quyên tiền mua chim cá phóng sinh, giữ gìn giới sát, dạy dỗ học trò nghèo khó.

Thế nhưng nghịch cảnh liên tiếp giáng xuống gia đình ông:
- Bảy lần tham dự kỳ thi hương đều trượt khoa cử, công danh hoàn toàn bế tắc.
- Vợ ông sinh được chín người con (năm trai, bốn gái) thì lần lượt bốn con trai và ba con gái bị chết yểu.
- Người con trai thứ ba tên là Bính Cố, thông minh khôi ngô nhất, lên tám tuổi đi chơi chợ thì bị kẻ gian bắt cóc mất tích.
- Người vợ vì thương khóc con đến cạn nước mắt, mù lòa cả hai tròng mắt.
- Cảnh nhà khốn cùng rách nát, phải chạy vạy vay nợ từng bữa cháo qua ngày.

Hằng năm vào đêm Ba mươi Tết, Du tiên sinh đều viết một lá sớ tha thiết dâng lên Táo Thần để tấu với Ngọc Hoàng Thượng Đế, than trách rằng mình cả đời làm việc thiện, tại sao trời xanh lại giáng đại họa tàn khốc xuống gia đình mình như vậy.

**2. Lời phán bóc trần sự thật của Táo Thần Trương Nhất**
Đêm Giao thừa năm bốn mươi bảy tuổi, khi Du tiên sinh cùng người vợ mù ngồi trong căn nhà xiêu vẹo lạnh lẽo, bỗng có tiếng gõ cửa. Một vị khách trượng phu mặc áo đen, đầu đội khăn xếp bước vào, tự xưng là Trương Nhất. Sau khi Du tiên sinh giãi bày nỗi uất ức về số phận, Táo Thần Trương Nhất ôn tồn nhưng nghiêm khắc vạch trần chân tướng:

"Ta biết rõ chuyện nhà ông từ lâu. Ông mang ý ác thâm căn, nhưng bên ngoài lại thích cầu hư danh lộng lẫy. Lá sớ của ông dâng lên đầy lời oán trách trời đất, khiến quỷ thần thịnh nộ!"

Táo Thần chỉ rõ bốn cội rễ giả thiện của Du Đô:
- Khẩu nghiệp châm biếm sâu cay: Du tiên sinh cậy mình có tài ăn nói sắc sảo, mỗi khi đàm luận với bạn bè thường thích dùng lời giễu cợt, móc mỉa khuyết điểm của người khác để khoe tài trí. Lời nói mỉa mai tuy làm thỏa dạ trong chốc lát, nhưng tổn hại âm đức nghiêm trọng, quỷ thần ghi chép không sót một chữ.
- Phóng sinh theo phong trào đãi bôi: Đi cùng hội bạn thì tỏ vẻ nhân từ phóng sinh, nhưng trong gian bếp nhà mình hàng ngày vẫn giết cua xẻ cá để đãi đằng khách khứa, miệng nói thương xót loài vật mà lòng không có chút xót thương chân thật.
- Tà dâm khởi trong ý niệm vi tế: Khi nhìn thấy phụ nữ có nhan sắc, mắt nhìn đăm đắm, trong tâm dấy lên tà niệm cuồn cuộn; chẳng qua vì hoàn cảnh ngăn trở không thể thực hiện, chứ trong tâm thức đã phạm tội dâm rồi.
- Tâm tật đố và giả thiện cầu danh: Thấy người ta hơn mình thì trong lòng ấm ức ghen tị; thấy người ta sa cơ lỡ bước thì thầm vui mừng; làm việc tốt chỉ vì muốn được người đời ngợi khen, tán thướng.

Táo Thần kết luận: "Ý niệm của ông toàn là tham, sân, đố kỵ và dối trá. Quỷ thần ngày ngày ghi chép ác niệm của ông đầy sổ sách nơi cõi âm. Trời cao chưa giáng sét đánh trừng phạt đã là đại từ bi, cớ sao ông còn dám dâng sớ oán trách trời Phật?".

**3. Cuộc chuyển hóa kỳ diệu thành Tịnh Ý Đạo Nhân**
Nghe xong những lời ấy, Du tiên sinh rúng động cả tâm can, toàn thân run rẩy, quỳ sụp xuống đất khóc lóc thảm thiết, dập đầu đến chảy máu xin được cứu vớt. Táo Thần khuyên ông: "Từ nay về sau, hãy quét sạch mọi niệm tham sân, tật đố, hư danh. Bất kể việc thiện lớn hay nhỏ, hễ làm được thì dốc lòng làm mà không cầu đền đáp; việc gì không làm được thì giữ tâm chân thành chúc phúc cho người; kiên trì bền bỉ không thối chuyển, tự nhiên sẽ có cảm ứng". Dứt lời, vị khách đi thẳng vào gian bếp rồi biến mất.

Kể từ đêm Trừ tịch định mệnh đó, Du Đô đổi hiệu là Tịnh Ý Đạo Nhân. Ông lập bàn thờ Quan Thế Âm Bồ Tát, phát lời thề nguyện dốc lòng tu sửa. Mỗi ngày, hễ trong tâm manh nha khởi lên một niệm tham lam, ghen ghét hay châm chọc, ông liền lập tức niệm danh hiệu Phật A Di Đà để dập tắt; luôn âm thầm giúp đỡ mọi người mà không để ai biết đến.

Ba năm ròng rã tịnh hóa tâm ý, vận mệnh của ông chuyển biến thần kỳ:
- Năm năm mươi tuổi, ông thi đỗ tiến sĩ, được triều đình bổ nhiệm làm quan tại kinh thành, đại thần Trương Cư Chính hết mực kính trọng đức độ của ông.
- Trong một lần đến nhà thái giám Dương Công chơi, ông nhận ra một thiếu niên hầu cận có vết chàm son hình nốt ruồi kép dưới bàn chân trái, đó chính là đứa con trai Bính Cố bị bắt cóc năm xưa. Hai cha con ôm nhau khóc lòa trong niềm xúc động tột cùng.
- Khi rước con về nhà, người mẹ mù lòa ôm lấy mặt con khóc nghẹn ngào, lấy lưỡi liếm quanh mắt con thì đôi mắt mù lòa bấy lâu nay bỗng nhiên sáng lại rõ ràng.

Du tiên sinh sống thọ ngoài tám mươi tuổi, con cháu đời sau đều thành đạt đỗ đạt vẻ vang.

**4. Bài học tâm thức quý giá**
Câu chuyện Du Tịnh Ý Công nhắc nhở chúng ta: Tu tâm không phải là biểu diễn hình thức bên ngoài cho người khác thấy, mà là cuộc chiến thầm lặng bên trong tấc dạ. Canh giữ ý niệm, dứt trừ tâm tật đố, giữ khẩu đức thanh tịnh chính là chìa khóa mở ra cánh cửa an lạc và cải biến số mạng.`;
  }

  // 4. DU TỊNH Ý CÔNG: KHẨU NGHIỆP & TÂM TẬT ĐỐ
  if (query.includes('khẩu nghiệp') || query.includes('châm chọc') || query.includes('tật đố') || query.includes('ghen tị')) {
    return `**Nam Mô A Di Đà Phật.**

Thưa đạo hữu, câu hỏi của đạo hữu chạm đúng vào một trong những nguyên nhân tàn phá âm đức âm thầm và nặng nề nhất của người đời: khẩu nghiệp giễu cợt và tâm tật đố ghen tị.

**1. Tác hại vi tế của khẩu nghiệp mỉa mai**
Người có chút tài năng ăn nói thường rất dễ mắc lỗi cậy tài khinh người, dùng sự hoạt ngôn của mình để chọc ngoáy vào điểm yếu hoặc nỗi đau của người khác. Mỗi lời mỉa mai tuy làm bản thân hả hê trong chớp mắt, nhưng lại gieo một vết thương sâu hoắm vào lòng người nghe, biến công đức tu tập bấy lâu nay thành tro bụi.

Kinh Pháp Cú câu 133, Đức Thế Tôn dạy:
"Chớ nói lời ác độc,
Nói ác bị ác dội.
Lời đả kích đau đớn,
Họa chuốc lại thân mình."

Cổ đức cũng từng răn dạy: Một đốm lửa sân có thể thiêu rụi cả rừng công đức; một lời ác khẩu có thể xua đuổi hết phúc thần bảo hộ.

**2. Lời cảnh tỉnh từ thiên truyện Táo Thần Ký**
Táo Thần Trương Nhất từng chỉ thẳng vào mặt tiên sinh Du Đô: Ông là bậc có học thức, đáng lẽ phải dùng lời nói để an ủi, giúp đỡ người hoạn nạn, nhưng mỗi khi đàm luận lại thích dùng sự sắc sảo để dồn ép, bêu xấu người khác, làm trò cười cho đám đông. Những lời giễu cợt ấy âm thầm tích lũy thành ác nghiệp dày đặc, tiêu tán hết sạch phúc ấm của tổ tiên.

**3. Pháp đối trị chuyển hóa: Tùy Hỷ Công Đức & Tu Khẩu Đức**
Để dập tắt tâm tật đố và khẩu nghiệp, hành giả cần thực hành hai pháp căn bản:
- Pháp quán Tùy Hỷ: Khi thấy người khác thành công, giàu có, xinh đẹp hay làm được việc thiện, thay vì so sánh ghen ghét, hãy lập tức mỉm cười và thầm khởi niệm chúc phúc: "Thật lành thay! Cầu mong cho họ luôn giữ được sự an lạc, thành tựu và hạnh phúc này". Nhờ tâm tùy hỷ chân thành, công đức của ta sinh ra ngang bằng với công đức của người làm việc tốt đó.
- Quy tắc dừng ba giây trước khi mở lời: Trước khi nói bất cứ điều gì, tự hỏi lòng ba điều: Lời này có đúng sự thật không? Lời này có xuất phát từ lòng từ bi không? Lời này có đem lại lợi ích hay làm tổn thương người nghe không? Nếu không đem lại sự an vui, hãy giữ sự im lặng thanh tịnh như chánh niệm.`;
  }

  // 5. TỊNH ĐỘ - ĐỨC PHẬT A DI ĐÀ
  if (query.includes('a di đà') || query.includes('bổn nguyện') || query.includes('tịnh độ') || query.includes('niệm phật') || query.includes('ấn quang') || query.includes('vãng sinh')) {
    return `**Nam Mô A Di Đà Phật.**

Thưa thiện tri thức, bần đạo vô cùng hoan hỷ khi đạo hữu hướng lòng về pháp môn Tịnh Độ và danh hiệu Đức Phật A Di Đà - con đường cứu độ đại từ bi xoa dịu mọi nỗi thống khổ sinh tử của kiếp nhân sinh.

**1. Bổn nguyện cứu độ đại từ bi của Đức Phật A Di Đà**
Trong Kinh Vô Lượng Thọ, khi còn là Tỳ-kheo Pháp Tạng tu hạnh Bồ-tát trước Đức Phật Thế Tự Tại Vương, Ngài đã phát bốn mươi tám lời đại nguyện thù thắng, kiến lập cõi Tây Phương Cực Lạc thanh tịnh trang nghiêm.

Đặc biệt trong Nguyện thứ 18 (bổn nguyện tiếp dẫn căn bản): Nếu mười phương chúng sinh nghe danh hiệu Ta, chí tâm tin ưa, muốn sinh về cõi nước Ta, nhẫn đến mười niệm xưng danh, nếu không được vãng sinh thì Ta thề không ở ngôi Chánh Giác. Đây là cánh cửa từ bi mở rộng không điều kiện cho tất cả chúng sinh, bất kể trí hay ngu, chỉ cần đầy đủ Tín, Nguyện, Hạnh tha thiết.

**2. Mối liên hệ mật thiết giữa Tịnh Độ và Liễu Phàm Tứ Huấn**
Đại sư Ấn Quang (vị Tổ thứ mười ba của Tịnh Độ Tông) và cố Hòa thượng Tịnh Không cả đời hoằng hóa đã chỉ dạy tường tận: Muốn niệm Phật vãng sinh chắc thật, người tu phải lấy Liễu Phàm Tứ Huấn, Cảm Ứng Thiên và Du Tịnh Ý Công Ngộ Táo Thần Ký làm nền tảng tu nhân tích đức:
- Niệm Phật là chánh hạnh để nương tựa nguyện lực Phật A Di Đà và thanh tịnh hóa dòng tâm thức.
- Đoạn ác tu thiện theo Liễu Phàm Tứ Huấn là trợ hạnh thiết yếu. Người niệm Phật mà tâm địa còn mưu mô, gian dối, ghen ghét, giả thiện như Du Đô thuở trước thì tâm ấy không thể tương ưng với tâm đại từ bi của Đức Phật A Di Đà ("Tâm tịnh ắt cõi Phật tịnh").

**3. Pháp hành trì niệm Phật an tâm mỗi ngày:**
- Giữ ba món tư lương Tín - Nguyện - Hạnh bền bỉ: Tin chắc có cõi Cực Lạc và Đức Phật A Di Đà; nguyện tha thiết lìa khổ Ta-bà; chuyên tâm xưng niệm sáu chữ hồng danh Nam Mô A Di Đà Phật.
- Mỗi sớm mai và buổi tối: Ngồi tĩnh tọa ngay ngắn từ mười đến ba mươi phút, thở đều, niệm Phật rõ ràng từng câu từng chữ, tâm lắng nghe tiếng niệm Phật của chính mình.
- Đem công đức niệm Phật và việc thiện lành trong ngày hồi hướng cho cửu huyền thất tổ, gia đạo bình an và khắp pháp giới chúng sinh đồng vãng sinh Tây Phương Cực Lạc.`;
  }

  // DEFAULT EXPANSIVE COMPASSIONATE DISCOURSE
  return `**Nam Mô A Di Đà Phật.**

Thưa thiện tri thức, bần đạo xin được lắng lòng cùng đạo hữu soi sáng tận tường mối trăn trở: "${userQuery}".

**1. Soi rọi vấn đề dưới ánh sáng Nhân Quả và Phật Pháp**
Đức Phật từng dạy trong Kinh Pháp Cú: "Tâm dẫn đầu muôn pháp, tâm làm chủ, tâm tạo tác". Mọi cảnh ngộ thuận hay nghịch xảy đến trong đời người không phải là điều ngẫu nhiên hay may rủi, mà đều bắt nguồn từ mạng lưới nhân quả nghiệp báo sâu xa qua nhiều đời kiếp gắn liền với tâm niệm hiện tại.

Khi đối diện với thử thách hay khúc mắc:
- Nếu ta sinh tâm oán trách, giận hờn hay cam chịu bất lực, vô tình ta đang tạo thêm một mắt xích phiền não mới trói buộc tâm hồn.
- Ngược lại, nếu ta nhận diện đây là duyên nghiệp cũ cần trả nợ, đồng thời là cơ hội để rèn luyện đức nhẫn nhục và bồi dưỡng tâm từ bi, thì nghịch cảnh lập tức chuyển hóa thành chất liệu giác ngộ.

**2. Bài học cải tạo vận mạng từ hai bộ sách báu**
- Học theo Viên Liễu Phàm trong Liễu Phàm Tứ Huấn: Hiểu rõ đạo lý "Mệnh do ngã tác, phúc tự kỷ cầu". Không cam chịu số phận buông trôi, mà dũng cảm phát ba tâm sửa lỗi (sỉ tâm, úy tâm, dũng tâm) và thực hành tích thiện để chuyển hóa vận mệnh.
- Học theo Du Đô trong Du Tịnh Ý Công Ngộ Táo Thần Ký: Canh giữ ý niệm từ cội rễ, quét sạch tâm tật đố, khẩu nghiệp châm chọc và thói làm việc tốt để mưu cầu hư danh.

**3. Pháp hành trì cụ thể:**
- Mỗi ngày dành mười lăm phút tĩnh tâm, xưng niệm Nam Mô A Di Đà Phật để lắng đọng tâm thức.
- Âm thầm giúp đỡ người khác bằng những việc làm thiết thực mà không cần người biết đến để vun bồi âm đức.
- Chúc nguyện cho đạo hữu thân tâm thường an lạc, trí tuệ sáng ngời và luôn vững bước trên con đường hướng thiện.`;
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
  dynamicInstruction += `\n\n[CHỈ DẪN QUAN TRỌNG VỀ ĐỘ SÂU & CHI TIẾT CỦA BÀI LUẬN GIẢI]:
- Câu hỏi của đạo hữu: "${lastUserMsg}".
- YÊU CẦU ĐẶC BIỆT TỪ NGƯỜI DÙNG: BÀI PHÂN TÍCH PHẢI ĐẶC BIỆT CHI TIẾT, TOÀN DIỆN, ĐÀO SÂU TẬN GỐC RỄ, ĐẦY ĐỦ TỪ ĐIỂN CỐ KINH ĐIỂN ĐẾN PHÁP HÀNH TRÌ THỰC TẾ.
- Tuyệt đối không trả lời ngắn gọn, tóm tắt sơ sài hoặc đưa ra vài ý khái quát.
- BẮT BUỘC BÁM SÁT KINH ĐIỂN VÀ SÁCH BÁU:
  1. Trích dẫn nguyên văn hoặc mổ xẻ tường tận các điển tích, tích truyện, lời thoại, lời quở trách, lời khuyên trong "Liễu Phàm Tứ Huấn" (Thiên 1 Lập Mệnh, Thiên 2 Cải Quá, Thiên 3 Tích Thiện, Thiên 4 Khiêm Đức) và "Du Tịnh Ý Công Ngộ Táo Thần Ký" (4 ý ác thâm căn, khẩu nghiệp châm biếm, tâm tật đố, cuộc chuyển hóa 3 năm).
  2. Kết nối với giáo lý Tịnh Độ (48 đại nguyện Phật A Di Đà, nguyện 18, 3 tư lương Tín - Nguyện - Hạnh, lời dạy Tổ Ấn Quang) hoặc Kinh Điển Căn Bản (Kinh Pháp Cú, Bát Chánh Đạo, Thập Thiện Nghiệp Đạo, Tứ Diệu Đế, Nhân Quả Ba Đời).
  3. Bóc tách cặn kẽ tâm lý vi tế của con người trong đời sống: sự tự dối mình, tâm mong cầu hư danh, tâm oán trời trách người, sự cam chịu định mệnh sai lầm.
  4. Đưa ra lộ trình tu sửa cụ thể từng bước từ ý niệm đến hành vi trong cuộc sống mỗi ngày.
- BỐ CỤC BÀI GIẢNG BẮT BUỘC:
  - Câu xưng niệm mở đầu luôn in đậm: **Nam Mô A Di Đà Phật.**
  - Phân chia thành các mục số rõ ràng và luôn in đậm tiêu đề mục:
    **1. Cội Nguồn Vấn Đề Dưới Lăng Kính Kinh Điển & Nhân Quả**
    **2. Đối Chiếu Điển Tích Sâu Sắc Từ Sách Báu (Liễu Phàm Tứ Huấn / Du Tịnh Ý Công)**
    **3. Bóc Tách Vi Tế Tâm Thức & Những Ngộ Nhận Thường Gặp**
    **4. Pháp Hành Trì Cụ Thể Từng Bước Trong Đời Sống Hàng Ngày**
    (Hoặc các tiêu đề số tương tự bám sát nội dung câu hỏi).
  - Nội dung phân tích bên dưới giữ chữ bình thường, sáng rõ, thanh thoát, khúc chiết, không in đậm tùy tiện.`;

  if (focusArea === 'lieu_pham') {
    dynamicInstruction += '\n[CHUYÊN ĐỀ]: Liên hệ thêm bài học Liễu Phàm Tứ Huấn nếu phù hợp với câu hỏi.';
  } else if (focusArea === 'du_tinh_y') {
    dynamicInstruction += '\n[CHUYÊN ĐỀ]: Liên hệ thêm bài học Du Tịnh Ý Công Ngộ Táo Thần Ký nếu phù hợp với câu hỏi.';
  } else if (focusArea === 'a_di_da') {
    dynamicInstruction += '\n[CHUYÊN ĐỀ]: Liên hệ thêm pháp môn Niệm Phật & Tịnh Độ A Di Đà nếu phù hợp với câu hỏi.';
  } else if (focusArea === 'kinh_dien') {
    dynamicInstruction += '\n[CHUYÊN ĐỀ]: Liên hệ thêm Kinh Điển Căn Bản nếu phù hợp với câu hỏi.';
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

Dựa trên giáo lý Phật pháp uyên thâm cùng tinh thần phản tỉnh cốt tủy của Viên Liễu Phàm (Liễu Phàm Tứ Huấn) và Du Tịnh Ý Công (Du Tịnh Ý Ngộ Táo Thần Ký), Thầy hãy đưa ra lời soi sáng từ bi, chân thật, sâu sắc và chi tiết:
1. "insight": Phân tích sâu sắc dòng tâm thức (nhận định khách quan, chỉ rõ ưu điểm và bóc tách những chỗ ngấm ngầm vi tế cần lưu ý, không khen chê hời hợt).
2. "storyParallel": Sự soi chiếu tương đồng trực tiếp với lời dạy của Thiền sư Vân Cốc hoặc lời quở trách / điểm hóa của Táo Thần Trương Nhất (giúp đạo hữu giật mình phản tỉnh nếu còn vướng "giả thiện" hoặc an tâm tinh tấn nếu đang đi đúng đường).
3. "multiAngleReview": Đa chiều quán chiếu từ kinh giáo:
   - "langNghiemLens": Quán chiếu chân tâm thanh tịnh đối chiếu với vọng niệm khách trần theo Kinh Lăng Nghiêm.
   - "liaoFanLens": Soi chiếu theo Liễu Phàm Tứ Huấn (Lập mệnh chi học & 3 tâm sửa lỗi: Sỉ tâm, Úy tâm, Dũng tâm).
   - "duJingyiLens": Bóc trần ý ác thâm căn và tâm cầu danh theo Du Tịnh Ý Công Ngộ Táo Thần Ký.
4. "practiceAdvice": 3-4 việc tu sửa tâm tánh cụ thể, tuần tự và thiết thực cho ngày mai.
5. "encouragement": Một bài kệ bốn câu hoặc lời sách tấn ấm lòng, đượm nhuần đạo vị.

Hãy trả về định dạng JSON thuần túy:
{
  "insight": "...",
  "storyParallel": "...",
  "multiAngleReview": {
    "langNghiemLens": "...",
    "liaoFanLens": "...",
    "duJingyiLens": "..."
  },
  "practiceAdvice": ["...", "...", "..."],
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
    insight: `Đạo hữu đã có công phu tỉnh thức đáng quý khi nhận diện chân thật: việc lành "${goodDeeds || 'hướng thiện'}" và chỗ vướng mắc nơi ý niệm "${mentalFaults || 'tâm vi tế'}". Nhận diện được lỗi lầm chính là bước đầu của giác ngộ. Trong việc tu tâm, khó nhất không phải là tránh né điều ác lộ liễu bên ngoài, mà là soi thấu những tì vết vi tế đang ẩn nấp dưới lớp vỏ bọc thói quen thường nhật.`,
    storyParallel: `Xưa kia Du Tịnh Ý Công gặp Táo Thần, điều đau đớn nhất không phải là không làm việc thiện, mà là không nhìn ra tâm tật đố, khẩu nghiệp châm chọc và tâm cầu danh ngấm ngầm bên trong. Đạo hữu đã biết tự soi gương tâm thức, dám nhìn thẳng vào chỗ bất thiện của mình, chính là đang noi gương Tịnh Ý Đạo Nhân chuyển họa thành phúc vậy.`,
    multiAngleReview: {
      langNghiemLens: `Theo Kinh Lăng Nghiêm, ý niệm bất thiện chỉ là bụi trần (vọng niệm khách trần) chợt đến chợt đi, không phải là bản tánh thanh tịnh xưa nay của đạo hữu. Khi niệm ác dấy khởi, chỉ cần "biết mà không theo", không đồng hóa mình với cơn giận hay lòng đố kỵ thì tự nhiên mây tan trăng sáng.`,
      liaoFanLens: `Trong Liễu Phàm Tứ Huấn, Tiên sinh dạy ba tâm sửa lỗi: Sỉ tâm (hổ thẹn trước thánh hiền), Úy tâm (kính sợ quỷ thần) và Dũng tâm (dũng mãnh đoạn trừ). Đạo hữu đã phát khởi được cái mầm của Sỉ tâm khi dám ghi lại lỗi lầm này, hãy dùng thêm Dũng tâm để dứt khoát chuyển hóa.`,
      duJingyiLens: `Táo Thần Trương Nhất từng điểm hóa Du Đô: Đừng để ngoài miệng nói thiện mà trong tâm vẫn dung dưỡng ý niệm sân si, cầu danh. Hãy noi gương Tịnh Ý Đạo Nhân: mỗi khi niệm xấu manh nha, lập tức xưng niệm Phật hiệu Nam Mô A Di Đà Phật để tịnh hóa từ gốc rễ.`
    },
    practiceAdvice: [
      'Mỗi khi khởi tâm làm việc thiện, hãy tự hỏi: "Ta làm điều này vì lợi ích chân thật của người hay vì mong cầu được ghi nhận?". Giữ tâm vô cầu, tam luân không tịch.',
      'Khi ý niệm bất thiện (sân giận, tật đố, chán nản) manh nha xuất hiện, hãy dừng lại 3 giây, hít sâu và niệm thầm một câu Nam Mô A Di Đà Phật để cắt đứt dòng liên tưởng.',
      'Cuối ngày trước khi ngủ, tự vấn lương tâm theo pháp phản tỉnh của Liễu Phàm, tùy hỷ với việc thiện đã làm và sám hối thanh tịnh những sơ suất trong ngày.'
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
  const httpServer = http.createServer(app);

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: {
          server: httpServer,
        },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  httpServer.listen(PORT, () => {
    console.log(`Server is running at http://localhost:${PORT}`);
  });
}

setupServer();
