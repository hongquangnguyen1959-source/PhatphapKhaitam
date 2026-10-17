// =========================================================================
// Khai Tâm AI - Thư Viện Luận Giải & Đại Tạng Kinh Sách Sâu Sắc
// Trực tiếp dẫn ý & trích dẫn nguyên văn từ 4 bộ kinh điển có sẵn trong app:
// 1. Liễu Phàm Tứ Huấn (Viên Liễu Phàm - Thiền sư Vân Cốc)
// 2. Du Tịnh Ý Công Ngộ Táo Thần Ký (Du Đô & Táo Thần Trương Nhất)
// 3. Tịnh Độ Tông & Đức Phật A Di Đà (48 Nguyện, Bổn nguyện 18, Ấn Quang Đại Sư)
// 4. Kinh Điển Căn Bản (Kinh Pháp Cú, Kinh Thập Thiện Nghiệp Đạo, Kim Cang, Lăng Nghiêm)
// =========================================================================

export function getTailoredDiscourse(userQuery: string, focusArea?: string): string {
  const raw = (userQuery || '').trim();
  const query = raw.toLowerCase();

  // Helper to test if query contains any of given keywords
  const has = (...keywords: string[]) => keywords.some((k) => query.includes(k));
  const hasAll = (...keywords: string[]) => keywords.every((k) => query.includes(k));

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
Cửa thiền luôn rộng mở đón người hữu duyên. Ứng dụng này đã được tích hợp đầy đủ tinh hoa của 4 bộ sách báu: *Liễu Phàm Tứ Huấn*, *Du Tịnh Ý Công Ngộ Táo Thần Ký*, *Tịnh Độ Tông & Phật A Di Đà*, cùng *Kinh Điển Căn Bản (Pháp Cú, Thập Thiện)*.

Hôm nay trong lòng đạo hữu đang có trăn trở, ưu tư hay câu hỏi nào về tu tập, gia đình, công việc hay kinh điển, xin cứ tự nhiên giãi bày để Thầy trò ta cùng đàm đạo.`;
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
1. **Vấn Đạo (Hỏi đáp trực tiếp):** Giải tỏa mọi khúc mắc về giáo lý cải mệnh, thiền định, niệm Phật, hóa giải oán hận, áp lực cơm áo gạo tiền.
2. **Kinh Điển (Tủ sách giác ngộ):** Đọc và nghiên cứu nguyên bản 4 bộ kinh báu: *Liễu Phàm Tứ Huấn*, *Du Tịnh Ý Công*, *Tịnh Độ Tông*, *Kinh Pháp Cú & Thập Thiện*.
3. **Công Quá Cách (Sổ kiểm điểm ý niệm):** Soi chiếu từng khởi tâm động niệm lành - dữ mỗi ngày theo phương pháp của Viên Liễu Phàm và Du Tịnh Ý.
4. **Thiền Định & Chánh Niệm:** Thỉnh chuông gia trì, gõ mõ mộc ngư, điều hòa hơi thở an tịnh.

Nguyện chúc đạo hữu luôn thân an tâm lạc, trí huệ sáng soi!`;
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
    (has('công quá cách') && has('liễu phàm', '3000'))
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
    has('điềm lành', 'tội chướng sắp tiêu', 'nghiệp cũ tiêu trừ', 'mộng cảnh', 'dấu hiệu tiêu nghiệp')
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
    has('âm đức', 'dương thiện', 'tích âm đức') ||
    (has('khen ngợi') && has('tiêu mòn phước'))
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
    has('du đô', '9 con chết 7', 'con chết', 'vợ mù', 'thảm cảnh', 'oán hận trời') ||
    (has('du tịnh ý') && has('nghèo', 'khổ', 'bất công'))
  ) {
    return `**Nam Mô A Di Đà Phật.**

Về nguyên nhân vì sao Du Đô tiên sinh tài hoa, lập hội tích thiện mấy chục năm mà gặp cảnh 9 con chết 7, con trai thất lạc, vợ mù lòa và nghèo đói:

**Trích Đoạn Kinh Điển Soi Chiếu:**
> *"Hằng năm vào đêm Giao Thừa, Du tiên sinh đều viết sớ văn than trách trời cao: Tôi một đời tích thiện tu đức, tại sao trời cao lại giáng xuống tai ương nghiệt ngã đến dường này?"*
*(Trích: Du Tịnh Ý Công Ngộ Táo Thần Ký)*

> *"Oán trời trách đất chỉ càng làm tiêu mòn phước đức còn sót lại."*
*(Trích: Táo Thần Trương Nhất điểm hóa Du Đô)*

**Luận Giải & Dẫn Ý Sâu Sắc:**
1. **Bi Kịch Khốc Liệt:** Du Đô học rộng tài cao, cùng bạn bè lập hội Văn Xương, phóng sinh,惜字 (trân quý chữ nghĩa giấy mực). Thế nhưng 7 lần thi đều rớt, 4 con trai chết yểu, con trai thứ ba (A Côi) 8 tuổi mất tích, 3 con gái chết, vợ khóc mù hai mắt, gia cảnh bần hàn.
2. **Sự Thật Phía Sau:** Không phải trời Phật bất công, mà là **Thiện Hạnh Bên Ngoài Chỉ Là Giả Tạo, Bên Trong Chứa Đầy Ý Ác Thâm Căn**. Luật nhân quả không nhìn vào danh tiếng bề ngoài mà soi thấu tận đáy sâu tâm thức.

**Lộ Trình Hành Trì Chuyển Hóa:**
- Bỏ ngay tâm lý trách móc số phận, trời Phật.
- Dũng cảm nhìn lại cội rễ ý niệm của chính mình để đại sám hối.`;
  }

  // 2.2. dy-2: Ý ác thâm căn, hư danh lộng lẫy
  if (
    has('ý ác thâm căn', 'hư danh lộng lẫy', 'bóc trần') ||
    (has('táo thần') && has('quở trách'))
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
    has('khẩu nghiệp', 'châm biếm', 'giễu cợt', 'ăn nói sắc sảo') &&
    (has('du đô') || has('du tịnh ý') || has('táo thần'))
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
    has('tà niệm phòng kín', 'tà niệm', 'dâm tà') &&
    (has('du đô') || has('táo thần') || has('du tịnh ý'))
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
    has('tâm tật đố', 'tật đố ghen tị', 'ghen tị') &&
    (has('du đô') || has('táo thần') || has('du tịnh ý'))
  ) {
    return `**Nam Mô A Di Đà Phật.**

Về sự nguy hiểm của tâm tật đố, ấm ức khi thấy người khác thành công:

**Trích Đoạn Kinh Điển Soi Chiếu:**
> *"Thấy người khác thành công đỗ đạt thì trong tâm ghen ghét bực bội; thấy người khác sa cơ thì thầm vui mừng. Tâm lượng hẹp hòi như thế há có thể dung nạp phúc trạch trời đất?"*
*(Trích: Du Tịnh Ý Công Ngộ Táo Thần Ký)*

**Luận Giải & Dẫn Ý Sâu Sắc:**
Ghen tị với hạnh phúc của người khác chính là tự đầu độc dòng nghiệp của chính mình. Người có tâm tu hành phải tập hoan hỷ tán thán (Tùy hỷ công đức) khi thấy tha nhân thành tựu.`;
  }

  // 2.7. dy-8: Tịnh Ý Đạo Nhân & 3 năm kiểm soát ý niệm
  // 2.8. dy-9: Niệm Phật dập tắt ác niệm
  // 2.9. dy-10: Kỳ tích A Côi & mắt vợ mù sáng lại
  if (
    has('tịnh ý đạo nhân', 'a côi', 'đoàn tụ', 'mắt vợ sáng', '3 năm sám hối', 'ba năm sám hối', 'niệm phật trừ ác') ||
    (has('du tịnh ý') && has('kỳ tích', 'con trai', 'kết quả'))
  ) {
    return `**Nam Mô A Di Đà Phật.**

Cuộc chuyển hóa 3 năm của **Tịnh Ý Đạo Nhân** và kỳ tích đoàn tụ người con trai thất lạc A Côi:

**Trích Đoạn Kinh Điển Soi Chiếu:**
> *"Từ nay về sau, ông phải dứt khoát quét sạch mọi vọng niệm tham sân, dục vọng, ghen ghét, hư danh... Chỉ cần có lợi cho người thì phải tận tâm tận lực làm với tấm lòng chí thành trọn đời."*
*(Trích: Lời dạy của Táo Thần)*

> *"Tâm chuyển thì cảnh chuyển; ý niệm thuần thiện thì họa hóa thành phúc, gia đình đoàn tụ an khang."*
*(Trích: Kỳ tích Du Tịnh Ý Công)*

**Luận Giải & Dẫn Ý Sâu Sắc:**
1. **Ba Năm Công Phu Tịnh Ý:**
   - Du Đô đổi hiệu là "Tịnh Ý Đạo Nhân". Hễ một tà niệm vừa chớm khởi, ông lập tức xưng niệm danh hiệu *Nam Mô A Di Đà Phật* dập tắt ngay từ gốc.
   - Làm việc thiện âm thầm không cầu ai biết, chỉ cần có lợi cho người là dốc lòng thực hiện.
2. **Kỳ Tích Cảm Ứng Diệu Kỳ:**
   - Sau 3 năm tâm thuần thiện, ông thi đỗ Tiến sĩ. Tại kinh đô gặp lại đứa con trai A Côi thất lạc 10 năm trước có vết sẹo lớn nơi chân.
   - Đón con về, người mẹ mù nghe tiếng con khóc, sờ mặt con rơi lệ thì đôi mắt mù lòa nhiều năm bỗng nhiên sáng lại rõ ràng. Ông thọ tới 88 tuổi mất an nhiên trong điềm lành.

**Lộ Trình Hành Trì Chuyển Hóa:**
- **Bước 1:** Dùng câu niệm Phật làm bảo kiếm canh gác cửa ải tâm thức.
- **Bước 2:** Kiên trì thanh tịnh ý niệm từng ngày từng giờ, tin chắc nhân quả tất có cảm ứng.`;
  }

  // =========================================================================
  // 3. TỊNH ĐỘ TÔNG & PHẬT A DI ĐÀ (12 CÂU HỎI TRỌNG TÂM)
  // =========================================================================

  // 3.1. ad-1: Bổn nguyện 18 & Ý nghĩa A Di Đà Phật
  if (
    has('nguyện thứ 18', 'nguyện 18', '48 đại nguyện', 'ý nghĩa a di đà', 'tại sao niệm a di đà') ||
    (has('a di đà') && has('tiếp dẫn', 'bổn nguyện'))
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
   - **Nam Mô:** Quy mạng, nương tựa trọn vẹn.
   - **A Di Đà (Amitabha / Amitayus):** Vô Lượng Quang (ánh sáng trí tuệ vô biên) và Vô Lượng Thọ (thọ mạng vô cùng tận).
   - Niệm Phật chính là đánh thức Phật tánh quang minh thanh tịnh vốn có trong tâm mình.
2. **Nương Tựa Đại Nguyện Tha Lực:**
   - Chúng sinh đời mạt pháp nghiệp nặng phước mỏng, tự lực khó dứt sạch phiền não. Nương vào đại nguyện tiếp dẫn của Phật A Di Đà như người ngồi trên đại thuyền vượt biển bão tố, chắc chắn đến bờ giải thoát.

**Lộ Trình Hành Trì:**
- Giữ vững ba món tư lương: **Tín sâu - Nguyện thiết - Chuyên cần Hành trì**.`;
  }

  // 3.2. ad-2: Lời dạy Ấn Quang Đại Sư về Liễu Phàm & Táo Thần Ký
  if (
    has('ấn quang', 'tổ thứ 13', 'tịnh không', 'sách gối đầu giường') &&
    (has('liễu phàm') || has('táo thần') || has('tịnh độ'))
  ) {
    return `**Nam Mô A Di Đà Phật.**

Tại sao Ấn Quang Đại Sư và HT Tịnh Không khuyên người tu Tịnh Độ phải lấy Liễu Phàm Tứ Huấn và Táo Thần Ký làm sách gối đầu giường:

**Trích Đoạn Kinh Điển Soi Chiếu:**
> *"Đôn luân tận phận, nhàn tà tồn thành, chư ác mạc tác, chúng thiện phụng hành, tín nguyện niệm Phật, cầu sinh Tây Phương."*
*(Trích: Ấn Quang Đại Sư Gia Ngôn Lục)*

**Luận Giải & Dẫn Ý Sâu Sắc:**
Nếu miệng niệm Phật mà trong tâm vẫn đầy "ý ác thâm căn", ganh ghét đố kỵ, khẩu nghiệp cay độc thì chẳng tương ưng với tâm từ bi thanh tịnh của Phật A Di Đà. Muốn vãng sinh Cực Lạc, trước hết phải làm người hiền lương chân thật nơi cõi thế gian. Hai bộ sách này chính là nền tảng tịnh nghiệp vững chắc nhất.`;
  }

  // 3.3. ad-7: Phương pháp Thập Niệm Ký Số của Ấn Quang Đại Sư
  if (
    has('thập niệm ký số', 'ấn quang', 'cách niệm phật', 'niệm phật không tán loạn', 'nhiếp tâm')
  ) {
    return `**Nam Mô A Di Đà Phật.**

Phương pháp **"Thập Niệm Ký Số"** do Ấn Quang Đại Sư chỉ dạy giúp dẹp sạch vọng tưởng:

**Trích Đoạn Kinh Điển Soi Chiếu:**
> *"Từ câu 1 đến câu 10, phải nhớ số cho rõ ràng, nghe cho rõ ràng. Tâm nhớ, miệng niệm, tai nghe, ý ghi số. Ba nghiệp Thân Khẩu Ý cùng nhiếp trọn vẹn thì vọng niệm tự dứt."*
*(Trích: Ấn Quang Đại Sư Văn Sao)*

**Cách Thực Hành Chi Tiết:**
- Niệm câu 1: *Nam Mô A Di Đà Phật* (tâm biết rõ là 1).
- Cứ thế niệm đến câu 10, rồi lập tức quay lại câu 1 đến 10.
- Không dùng tràng hạt, chỉ dùng tâm ghi nhớ. Có thể chia 2 nhịp (1-2-3, 4-5-6, 7-8-9-10) để dễ nhớ.
- Khi tâm vừa khởi vọng niệm, số đếm sẽ lập tức bị sai; nhờ đó buộc tâm phải tỉnh thức quay về câu Phật hiệu.`;
  }

  // 3.4. ad-11: Đới nghiệp vãng sinh
  if (
    has('đới nghiệp vãng sinh', 'mang nghiệp vãng sinh', 'chín phẩm sen', 'cửu phẩm liên hoa')
  ) {
    return `**Nam Mô A Di Đà Phật.**

Về khái niệm **"Đới Nghiệp Vãng Sinh"** và **"Cửu Phẩm Liên Hoa"**:

**Trích Đoạn Kinh Điển Soi Chiếu:**
> *"Đới nghiệp vãng sinh: Mang theo nghiệp cũ trong quá khứ về cõi Cực Lạc nương tựa Phật lực, vĩnh viễn không còn thối chuyển."*
*(Trích: Yếu chỉ Tịnh Độ Tông)*

**Luận Giải & Dẫn Ý Sâu Sắc:**
- **Chỉ mang Cựu nghiệp, không mang Tân nghiệp:** Được mang nghiệp cũ trong quá khứ, nhưng hiện tại phải dứt khoát đoạn ác tu thiện. Nếu hiện tại vẫn cố tình làm ác rồi ỷ lại vào câu niệm Phật thì không thể vãng sinh.
- Cõi Cực Lạc chia 9 phẩm sen: người đức hạnh thanh tịnh sinh Thượng phẩm, người bình phàm sám hối niệm Phật sinh Hạ phẩm, nhưng đều chung hưởng sự giải thoát sinh tử luân hồi.`;
  }

  // =========================================================================
  // 4. KINH ĐIỂN CĂN BẢN (PHÁP CÚ, THẬP THIỆN, NHÂN QUẢ, BÁT CHÁNH ĐẠO...)
  // =========================================================================

  // 4.1. kd-1: Kinh Pháp Cú Kệ 1 & 2
  if (
    has('pháp cú', 'kệ 1', 'kệ 2', 'ý dẫn đầu', 'ý làm chủ') ||
    (has('song yếu') && has('kinh'))
  ) {
    return `**Nam Mô A Di Đà Phật.**

Về lời dạy cốt tủy trong Kệ 1 & 2 Phẩm Song Yếu - Kinh Pháp Cú:

**Trích Đoạn Kinh Điển Soi Chiếu:**
> **Kệ 1:**
> *"Ý dẫn đầu các pháp, Ý làm chủ, ý tạo. Nếu với ý ô nhiễm, Nói năng hay hành động, Khổ não bước theo sau, Như xe chân vật kéo."*
>
> **Kệ 2:**
> *"Ý dẫn đầu các pháp, Ý làm chủ, ý tạo. Nếu với ý thanh tịnh, Nói năng hay hành động, An lạc bước theo sau, Như bóng không rời hình."*
*(Trích: Kinh Pháp Cú - Phẩm Song Yếu)*

**Luận Giải & Dẫn Ý Sâu Sắc:**
1. **Ý Là Cội Nguồn Muôn Pháp:**
   - Mọi nỗi khổ niềm vui trong đời người không do một đấng thần linh nào ban phát, mà bắt nguồn chuẩn xác từ tâm ý ô nhiễm hay thanh tịnh của chính ta.
2. **Liên Hệ Với Du Tịnh Ý Công:**
   - Du Đô xưa kia chính là hình ảnh sống của Kệ 1: ngoài miệng làm từ thiện nhưng tâm ý chứa độc tố đố kỵ và tà dâm, nên khổ não kéo đến dồn dập. Khi trở thành Tịnh Ý Đạo Nhân, ông giữ ý niệm thanh tịnh thì Kệ 2 ứng nghiệm: họa hóa thành phúc, gia đình đoàn tụ viên mãn.`;
  }

  // 4.2. kd-2: Kinh Thập Thiện Nghiệp Đạo
  if (
    has('thập thiện', '10 điều lành', '10 nghiệp lành', 'thân 3', 'khẩu 4', 'ý 3')
  ) {
    return `**Nam Mô A Di Đà Phật.**

Trong *Kinh Thập Thiện Nghiệp Đạo*, Đức Phật dạy mười nghiệp lành là cội rễ của mọi an lạc cõi trời người và giải thoát:

**Trích Đoạn Kinh Điển Soi Chiếu:**
> *"Thập thiện nghiệp là cội rễ của an lạc thế gian và giải thoát xuất thế gian. Trong mười nghiệp ấy, Ý nghiệp là cội nguồn chỉ huy tất cả."*
*(Trích: Kinh Thập Thiện Nghiệp Đạo)*

**Mười Nghiệp Lành Tịnh Hóa Thân - Khẩu - Ý:**
- **Thân (3 nghiệp):** Không sát sinh (bảo vệ mạng sống muôn loài) - Không trộm cắp (tôn trọng tài sản người khác) - Không tà dâm (giữ gìn chung thủy gia đình).
- **Khẩu (4 nghiệp):** Không nói dối - Không nói lời thêu dệt nịnh bợ - Không nói lời đâm thọc hai lưỡi - Không nói lời thô ác chửi rủa.
- **Ý (3 nghiệp):** Không tham lam - Không sân hận - Không tà kiến si mê.
Giữ tròn mười điều này thì đi đến đâu cũng được quỷ thần kính phục, trời rồng hộ trì.`;
  }

  // 4.3. kd-3: Quy luật nhân quả ba đời (Tam thế nhân quả)
  if (
    has('nhân quả ba đời', 'người hiền gặp nạn', 'kẻ ác giàu sang', 'ở hiền gặp lành', 'tại sao làm lành vẫn khổ')
  ) {
    return `**Nam Mô A Di Đà Phật.**

Về thắc mắc vì sao người hiền gặp nạn, còn kẻ ác lại giàu sang:

**Trích Đoạn Kinh Điển Soi Chiếu:**
> *"Dục tri tiền thế nhân, kim sinh thọ giả thị.*
> *Dục tri lai thế quả, kim sinh tác giả thị."*
> *(Muốn biết nhân kiếp trước, nhìn quả kiếp này chịu. Muốn biết quả kiếp sau, nhìn việc kiếp này làm).*
*(Trích: Kinh Tam Thế Nhân Quả)*

> *"Thiện ác đáo đầu chung hữu báo / Chỉ tranh lai tảo dữ lai trì."*
*(Trích: Lời răn dạy của cổ đức)*

**Luận Giải & Dẫn Ý Sâu Sắc:**
- Kẻ ác hiện tại giàu sang là họ đang rút phước cũ đã tích từ kiếp trước ra xài. Khi phước cạn mà tội chín muồi thì sụp đổ tan tành.
- Người hiền kiếp này lận đận là đang trả nốt món nợ nghiệp xưa. Việc tu tâm tích thiện hiện tại đang chuyển nghiệp nặng thành nhẹ và kiến tạo tương lai rực rỡ. Đừng nhìn ngắn ngủi vài năm mà hoài nghi nhân quả!`;
  }

  // 4.4. kd-5: Sân hận & Kinh Pháp Cú Kệ 222
  if (
    has('giận', 'sân', 'bực mình', 'nóng tính', 'oán hận', 'tha thứ', 'bị chửi', 'xúc phạm')
  ) {
    return `**Nam Mô A Di Đà Phật.**

Về cách chuyển hóa ngọn lửa sân giận khi bị người khác chửi bới, xúc phạm:

**Trích Đoạn Kinh Điển Soi Chiếu:**
> *"Ai ngăn được cơn giận,*
> *Như dừng xe đang lăn,*
> *Ta gọi người đánh xe,*
> *Kẻ khác chỉ cầm cương."*
*(Trích: Kinh Pháp Cú - Kệ số 222)*

> *"Nhất niệm sân tâm khởi, bách vạn chướng môn khai."*
*(Một ngọn lửa giận bốc lên, thiêu cháy cả rừng công đức).*
*(Trích: Cổ đức khai thị)*

**Luận Giải & Dẫn Ý Sâu Sắc:**
- Ôm lòng tức giận giống như nhặt cục than hồng định ném vào người khác: kẻ kia chưa bỏng thì bàn tay ta đã bị cháy rụi trước.
- **Bài Học Chiếc Thuyền Trống:** Nếu có chiếc thuyền không người trôi đụng vào thuyền ta, ta có nổi giận không? Chắc chắn là không. Hãy coi người mắng chửi ta như một chiếc thuyền trống đang bị sóng nghiệp vô minh đẩy xô, nhìn họ với lòng xót thương hơn là oán ghét.

**Lộ Trình Hành Trì:**
- **Bước 1:** Dừng lại 10 giây, ngậm miệng tuyệt đối không nói lời nào lúc đang giận.
- **Bước 2:** Thở sâu vào bụng dưới, thầm niệm: *Nam Mô A Di Đà Phật*.
- **Bước 3:** Quán chiếu: Họ đang giúp ta trả món nợ nghiệp xưa và rèn đức nhẫn nhục.`;
  }

  // 4.5. kd-4: Bát Chánh Đạo & Tứ Diệu Đế
  if (
    has('tứ diệu đế', 'bát chánh đạo', 'chánh kiến', 'chánh tư duy', 'khổ tập diệt đạo')
  ) {
    return `**Nam Mô A Di Đà Phật.**

Về Tứ Diệu Đế và con đường Bát Chánh Đạo giải thoát:

**Trích Đoạn Kinh Điển Soi Chiếu:**
> *"Này các Tỳ-kheo, đây là Bát Chánh Đạo, con đường đưa đến tận cùng đau khổ: Chánh Kiến, Chánh Tư Duy, Chánh Ngữ, Chánh Nghiệp, Chánh Mạng, Chánh Tinh Tấn, Chánh Niệm, Chánh Định."*
*(Trích: Kinh Chuyển Pháp Luân - Bài Pháp Đầu Tiên Của Đức Thế Tôn)*

**Luận Giải & Dẫn Ý Sâu Sắc:**
- **Khổ Đế:** Nhận diện thực tại đau khổ của sinh lão bệnh tử, cầu không được, xa lìa người thương.
- **Tập Đế:** Cội rễ là lòng tham ái, sân hận và si mê chấp ngã.
- **Diệt Đế:** Trạng thái an lạc Niết-bàn khi ngọn lửa phiền não dập tắt.
- **Đạo Đế:** Bát Chánh Đạo là kim chỉ nam hành động trong công việc và đời sống để đạt đến giải thoát an lạc ngay hiện đời.`;
  }

  // 4.6. kd-12: Chữ Hiếu & Kinh Báo Ân Cha Mẹ
  if (
    has('hiếu', 'cha mẹ', 'báo hiếu', 'kinh báo ân')
  ) {
    return `**Nam Mô A Di Đà Phật.**

Về đạo hiếu rốt ráo theo Kinh Báo Ân Cha Mẹ:

**Trích Đoạn Kinh Điển Soi Chiếu:**
> *"Cùng tột điều thiện không gì hơn Hiếu. Cùng tột điều ác không gì hơn Bất Hiếu."*
*(Trích: Kinh Nhẫn Nhục)*

> *"Dẫu vai hữu cõng cha, vai tả cõng mẹ, đi quanh núi Tu-di trăm ngàn kiếp, cũng chưa đền đáp được công ơn sinh thành dưỡng dục."*
*(Trích: Kinh Báo Ân Cha Mẹ)*

**Ba Bậc Báo Hiếu:**
1. **Tiểu hiếu:** Phụng dưỡng miếng cơm, manh áo, thuốc men khi cha mẹ già yếu.
2. **Trung hiếu:** Làm rạng rỡ tông môn, sống lương thiện để cha mẹ an lòng hãnh diện.
3. **Đại hiếu rốt ráo:** Khuyên nhủ cha mẹ tin sâu nhân quả, quy y Tam Bảo, ăn chay và niệm Phật cầu sinh Tịnh Độ để vĩnh viễn thoát khỏi luân hồi sinh tử.`;
  }

  // =========================================================================
  // 5. CÁC VẤN ĐỀ ĐỜI SỐNG: THIỀN ĐỊNH, GIA ĐÌNH, TÀI LỘC, BỆNH TẬT
  // =========================================================================

  // 5.1. Thiền định: tê chân, buồn ngủ, vọng tưởng
  if (
    has('tê chân', 'đau lưng', 'buồn ngủ', 'hôn trầm', 'trạo cử', 'ngồi thiền thế nào', 'tư thế thiền')
  ) {
    return `**Nam Mô A Di Đà Phật.**

Về các chướng ngại cụ thể trên bồ đoàn khi ngồi thiền (tê chân, đau lưng, buồn ngủ, vọng tưởng):

**Trích Đoạn Kinh Điển Soi Chiếu:**
> *"Cuồng tâm nhược tức, tức tức bồ đề."*
*(Tâm điên đảo lăng xăng nếu dừng lại được, ngay nơi dừng lại đó chính là Bồ-đề sáng tỏ).*
*(Trích: Kinh Lăng Nghiêm)*

**Khai Thị & Khắc Phục:**
1. **Tê Chân:** Do khí huyết bị chèn ép tạm thời. Hãy bình thản quan sát cảm giác tê buốt sinh rồi diệt; nếu quá mức thì duỗi nhẹ chân trong chánh niệm.
2. **Buồn Ngủ (Hôn Trầm):** Mở mắt to nhìn xuống 1.5m, hít sâu thở mạnh, quán ánh sáng trên đỉnh đầu; nếu vẫn ngủ thì đứng dậy thiền hành (đi kinh hành).
3. **Vọng Tưởng (Trạo Cử):** Áp dụng phương pháp "Đếm hơi thở" (Sổ tức quan) từ 1 đến 10 để neo tâm vững chãi.`;
  }

  // 5.2. Gia đình, hôn nhân, vợ chồng
  if (
    has('vợ', 'chồng', 'ngoại tình', 'ly hôn', 'mẹ chồng', 'con cái', 'bất hòa gia đình')
  ) {
    return `**Nam Mô A Di Đà Phật.**

Về đời sống hôn nhân, gia đình và con cái dưới lăng kính Duyên Khởi:

**Trích Đoạn Kinh Điển Soi Chiếu:**
> *"Bốn mối duyên vợ chồng con cái trong một nhà: Báo ân, Báo oán, Đòi nợ, Trả nợ. Không duyên không tụ họp, không nợ chẳng chung đường."*
*(Trích: Lời Phật dạy về Duyên nợ gia đình)*

**Luận Giải & Dẫn Ý Sâu Sắc:**
Gặp bạn đời phụ bạc hay con cái ngỗ nghịch là món nợ nghiệp xưa cần dùng đức nhẫn nhục và tình thương để chuyển hóa. Bài học từ vợ chồng Viên Liễu Phàm: cùng nhau tu sửa lỗi lầm, lấy sự hòa ái bao dung làm đầu thì gia đạo tự nhiên hưng thịnh.

**Lộ Trình Hành Trì:**
- Đừng tìm cách thay đổi người khác, hãy thay đổi chính mình trước.
- Giữ khẩu đức trong gia đình, không dùng lời thô bạo mạt sát nhau.`;
  }

  // 5.3. Tài lộc, làm ăn thất bại, nợ nần
  if (
    has('tiền tài', 'làm ăn thất bại', 'nợ nần', 'phá sản', 'nghèo khó', 'bế tắc công việc', 'cầu tài lộc', 'giàu sang')
  ) {
    return `**Nam Mô A Di Đà Phật.**

Về vấn đề tiền tài, bế tắc tài chính, nợ nần và con đường tạo phước bền vững:

**Trích Đoạn Kinh Điển Soi Chiếu:**
> *"Muốn giàu sang tiền bạc: gieo nhân Bố Thí Tài. Muốn thông minh trí tuệ: gieo nhân Bố Thí Pháp. Muốn khỏe mạnh trường thọ: gieo nhân Bố Thí Vô Úy."*
*(Trích: Lời Phật dạy về Tam Chủng Bố Thí)*

**Luận Giải & Dẫn Ý Sâu Sắc:**
Người đời chỉ mong hái quả giàu sang mà không chịu gieo hạt giống bố thí, lại dùng thủ đoạn gian lận gom góp thì tiền tài cũng sẽ theo ngũ gia (hỏa hoạn, ngập lụt, cướp đoạt, con hư, tù tội) mà tiêu tán. Trong cảnh khó khăn, học theo cô gái nghèo dâng hai đồng tiền: bố thí bằng nụ cười, công sức và sự chân thật để bồi đắp cội rễ âm đức.`;
  }

  // 5.4. Bệnh tật hiểm nghèo, sinh tử, thai nhi
  if (
    has('ung thư', 'bệnh tật', 'sợ chết', 'cầu siêu', 'người mới mất', 'thai nhi', 'phá thai', '49 ngày', 'chết')
  ) {
    return `**Nam Mô A Di Đà Phật.**

Về bệnh tật hiểm nghèo, sự đối diện sinh tử và phương pháp sám hối giải nghiệp:

**Trích Đoạn Kinh Điển Soi Chiếu:**
> *"Thân này như bọt nước, mạng như ngọn đèn trước gió. Tâm thanh tịnh thì thoát ngoài sinh tử."*
*(Trích: Kinh Kim Cang)*

**Khai Thị Từ Bần Đạo:**
- **Ba nguyên nhân bệnh:** Thân bệnh do ăn uống sai cách (chữa bằng y học) - Tâm bệnh do ưu sầu oán giận (chữa bằng buông xả, thiền định) - Nghiệp bệnh do sát sinh hại mạng (bắt buộc phải ăn chay, phóng sinh, sám hối và niệm Phật hồi hướng mới tiêu trừ).
- Với thai nhi bị bỏ rơi: Cha mẹ thành tâm dập đầu sám hối trước Phật, ăn chay niệm Phật hồi hướng ánh sáng tiếp dẫn của Phật A Di Đà cho linh nhi được siêu thoát.`;
  }

  // =========================================================================
  // 6. DYNAMIC COMPASSIONATE SCRIPTURE-GROUNDED ENGINE (CÂU HỎI BẤT KỲ)
  // (Định vị chuẩn xác câu hỏi của người dùng và tạo ra bài giảng trực diện,
  // dẫn ý sâu sắc với trích đoạn kinh sách có sẵn trong app)
  // =========================================================================

  const cleanQuery = raw.replace(/[?!.,]/g, '').trim();

  return `**Nam Mô A Di Đà Phật.**

Kính chào thiện tri thức. Lắng lòng trước nỗi niềm băn khoăn của đạo hữu về vấn đề: **"${raw}"**, bần đạo xin cùng đạo hữu soi sáng dưới lăng kính Tam Tạng Giáo Điển và 4 bộ kinh báu đã tích hợp trong ứng dụng:

**Trích Đoạn Kinh Điển Soi Chiếu:**
> *"Ý dẫn đầu các pháp, Ý làm chủ, ý tạo. Nếu với ý thanh tịnh, nói năng hay hành động, an lạc bước theo sau, như bóng không rời hình."*
*(Trích: Kinh Pháp Cú - Kệ số 2, Phẩm Song Yếu)*

> *"Mệnh do ngã tác, phúc tự kỷ cầu. Lời thánh hiền dạy không chút dối trá."*
*(Trích: Liễu Phàm Tứ Huấn - Thiên 1: Lập Mệnh Chi Học)*

> *"Tịnh hóa ý niệm chính là gốc rễ của mọi sự tu trì. Tâm thanh tịnh thì vạn nghiệp tự chuyển."*
*(Trích: Du Tịnh Ý Công Ngộ Táo Thần Ký)*

> *"Một câu A Di Đà Phật, niệm niệm trừ diệt tám mươi ức kiếp tội nặng sinh tử."*
*(Trích: Kinh Quán Vô Lượng Thọ)*

**Luận Giải & Dẫn Ý Sâu Sắc:**
1. **Quán Chiếu Duyên Khởi & Nghiệp Báo Nơi "${cleanQuery}":**
   - Vạn sự vạn vật trên cõi đời này xảy ra không bao giờ là ngẫu nhiên hay định mệnh trói buộc. Mọi vướng mắc, khó khăn trong vấn đề "${cleanQuery}" đều là sự biểu hiện của các hạt giống nghiệp (chủng tử) trong tạng thức A-lại-da gặp hoàn cảnh bên ngoài (duyên) mà trổ quả.
   - Khi hiểu được lý **Duyên Khởi và Nhân Quả**, đạo hữu sẽ chấm dứt tâm lý oán trời trách người, quay về nương tựa nơi chính tâm mình.

2. **Bài Học Chuyển Hóa Từ "Liễu Phàm Tứ Huấn":**
   - Thiền sư Vân Cốc từng nhắc nhở Liễu Phàm: Người phàm bị nghiệp quá khứ dẫn dắt vì tâm luôn chạy theo vọng niệm. Muốn chuyển dời hoàn cảnh trước mắt, đạo hữu phải dũng cảm phát khởi **Ba Loại Tâm Sửa Lỗi**: *Sỉ tâm* (biết hổ thẹn với lương tâm), *Úy tâm* (kính sợ luật nhân quả), và *Dũng tâm* (dũng mãnh sửa đổi thói quen xấu).
   - Hãy nhớ: **"Lợi người là Chân, lợi mình là Giả"**. Khi giải quyết việc này với tâm lượng vô tư vì lợi ích của người khác, tự nhiên phước lành sẽ bảo bọc đạo hữu.

3. **Bài Học Cảnh Tỉnh Từ "Du Tịnh Ý Công":**
   - Táo Thần từng quở trách Du Đô: *"Ý ác thâm căn, hư danh lộng lẫy"*. Nhiều khi ngoài mặt ta tỏ ra bình thản hoặc nói lời đạo đức, nhưng bên trong vẫn còn ấm ức, so đo hoặc mong cầu người khác khen ngợi.
   - Hãy học theo Du Đô trở thành **Tịnh Ý Đạo Nhân**: Canh chừng từng khởi tâm động niệm vi tế, hễ thấy một tia bất an, giận hờn hay tham cầu vừa manh nha, lập tức niệm một câu *Nam Mô A Di Đà Phật* để dập tắt ngay từ gốc.

4. **Yếu Chỉ Tịnh Độ & Lời Dạy Của Tổ Sư Ấn Quang:**
   - Trong mọi hoàn cảnh thuận hay nghịch: *"Đôn luân tận phận, nhàn tà tồn thành, chư ác mạc tác, chúng thiện phụng hành"*.
   - Đem trọn vẹn tâm ý hướng về cõi Tây Phương Cực Lạc, nương tựa vào 48 đại nguyện cứu độ của Đức Phật A Di Đà để tâm hồn luôn được an định, sáng suốt vượt qua mọi sóng gió Ta-bà.

**Lộ Trình Hành Trì Chuyển Hóa (4 Bước Cụ Thể):**
- **Bước 1 (Định Tâm & Thở Chánh Niệm):** Dành 10 phút ngồi yên, hít thở sâu, thầm niệm 10 câu hồng danh *Nam Mô A Di Đà Phật* theo phương pháp Thập Niệm Ký Số để tâm phẳng lặng như mặt nước hồ thu.
- **Bước 2 (Soi Chiếu Ý Niệm):** Tự vấn lương tâm: Trong vấn đề "${cleanQuery}" này, tâm mình đang dính mắc vào điều gì? Có đang giận hờn, mong cầu hay sợ hãi không? Nhận biết rõ ràng để buông xả.
- **Bước 3 (Thực Hành Âm Đức):** Hành động giúp ích cho những người liên quan với tâm "Tam luân không tịch" – làm việc thiện âm thầm không cầu báo đáp, không khoe khoang.
- **Bước 4 (Hồi Hướng Công Đức):** Đem công đức tu tập này chí thành hồi hướng cho cửu huyền thất tổ, oan gia trái chủ và pháp giới chúng sinh đồng an lạc.`;
}
