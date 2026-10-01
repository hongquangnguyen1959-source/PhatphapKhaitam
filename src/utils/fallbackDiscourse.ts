// High-Fidelity Knowledge Base & Buddhist Master Discourse Engine
export function getTailoredDiscourse(userQuery: string, focusArea?: string): string {
  const query = (userQuery || '').toLowerCase().trim();

  // 1. CHIA SẺ PHẬT PHÁP / ĐĂNG APP / ĐĂNG BÀI LÊN DIỄN ĐÀN BỊ CHẶN / THAM SÂN SI CẢN TRỞ
  if (
    query.includes('đăng') ||
    query.includes('diễn đàn') ||
    query.includes('cản trở') ||
    query.includes('chia sẽ') ||
    query.includes('chia sẻ') ||
    query.includes('lan tỏa') ||
    query.includes('hoằng pháp') ||
    query.includes('bị chặn') ||
    query.includes('không đăng được') ||
    query.includes('tham sân si') && (query.includes('tâm tôi') || query.includes('bị'))
  ) {
    return `**Nam Mô A Di Đà Phật.**

Chào thiện tri thức, bần đạo rất thấu hiểu và trân quý tâm nguyện lành của đạo hữu khi muốn chia sẻ những giá trị Phật pháp cao đẹp đến với mọi người. Nhưng khi gặp sự cản trở trên các diễn đàn, đạo hữu lại trăn trở: *"Có phải do tâm tôi còn tham sân si nên mới bị cản trở?"*. Đây là một nghi vấn xuất phát từ sự tự soi xét rất đáng quý, bần đạo xin cùng đạo hữu bóc tách tường tận:

**1. Phân Định Rõ Ràng: Giữa "Quy Định Thế Gian" Và "Chướng Ngại Tâm Linh"**

Trước hết, đạo hữu chớ vội tự trách mình quá nặng nề:
- **Về mặt kỹ thuật & quy định thực tế:** Hầu hết các diễn đàn, hội nhóm mạng xã hội ngày nay đều cài đặt bộ lọc tự động và nội quy kiểm duyệt cực kỳ khắt khe đối với các bài đăng có chứa liên kết ngoài (link ứng dụng, link trang web) nhằm ngăn chặn tin nhắn rác (spam) hoặc lừa đảo. Do đó, việc bài đăng chưa được duyệt phần lớn xuất phát từ thuật toán kiểm duyệt và quy chế kiểm soát của ban quản trị, chứ không hẳn là do trời phạt hay quả báo tâm linh huyền bí nào cản trở.
- **Về mặt nhân duyên:** Đức Phật từng dạy: *"Vạn pháp do duyên sinh, cũng do duyên mà diệt"*. Một hạt giống tốt (tâm nguyện chia sẻ chánh pháp) muốn nảy mầm thành cây xanh bóng mát cần phải có đủ đất, nước, ánh sáng và thời gian (duyên lành hội tụ). Khi duyên chưa chín muồi, việc bị chậm lại chính là cơ hội để ta nhìn lại cách làm và rèn luyện tâm tánh.

**2. Soi Soi Tâm Thức: Hạt Giống "Tham, Sân, Si" Ẩn Tàng Ở Đâu?**

Ý định chia sẻ Phật pháp là thiện niệm, nhưng bên dưới thiện niệm đó đôi khi vẫn có những hạt giống vi tế mà chính ta chưa nhận diện ra:
- **Tâm Tham vi tế (Tham công đức, nôn nóng cầu thành tựu):** Ta khao khát muốn ứng dụng được nhiều người biết đến, mong mỏi người khác đón nhận và tán thán. Khi tâm còn mong cầu kết quả nhanh chóng, ta vô tình tạo ra sự bồn chồn, thiếu đi sự điềm tĩnh và trầm lắng cần có của người học Phật.
- **Tâm Sân manh nha (Buồn bực, hoang mang khi bị từ chối):** Khi bài không đăng được, nếu trong lòng ta dấy lên sự ấm ức, thất vọng hoặc tự dằn vặt mình, thì đó chính là ngọn lửa sân đang âm ỉ đốt cháy niềm an lạc nội tại.
- **Tâm Si (Ngộ nhận về việc hành thiện):** Cho rằng cứ làm việc thiện là mọi chuyện phải suôn sẻ ngay lập tức, mà quên mất rằng các bậc Bồ-tát khi đi hoằng hóa độ sinh đều phải trải qua muôn vàn khảo nghiệm, chê bai và chướng ngại để tôi luyện đức nhẫn nhục.

**3. Bài Học Từ Các Bậc Tiền Hiền Về Hạnh Hành Thiện Vô Cầu**

- **Bài học từ Liễu Phàm Tứ Huấn:** Tiên sinh Viên Liễu Phàm dạy về tâm "Tam luân không tịch" khi hành thiện: không thấy mình là người ban ơn, không dính mắc vào việc thiện mình làm, và không mong cầu người khác phải đền đáp hay công nhận. Làm việc lành với tâm rỗng rang thì phước đức mới trọn vẹn (Mãn thiện).
- **Nguyên lý "Hữu xạ tự nhiên hương":** Người xưa dạy, hoa có hương thơm tự nhiên ắt ong bướm sẽ tìm đến. Muốn người khác tin tưởng Phật pháp, trước hết hãy để chính cuộc sống, lời nói, ánh mắt và sự an hòa của mình trở thành bài giảng sống động nhất. Khi người xung quanh thấy đạo hữu bớt nóng giận, sống từ bi và an vui, họ sẽ tự khắc tìm đến hỏi đạo.

**4. Lời Khuyên Hành Trì Thực Tế Để Thuận Duyên Lan Tỏa**

- **Bước 1: Tôn trọng quy định của từng diễn đàn:** Đừng vội chia sẻ link ứng dụng vào các bài viết chung. Hãy bắt đầu bằng cách tham gia chia sẻ những câu chuyện chân thành, những bài học ngắn gọn gũi, hữu ích cho người đọc mà không đòi hỏi bất kỳ điều gì. Khi ai đó thật sự có duyên và mong muốn tìm hiểu sâu hơn, hãy nhắn tin riêng gửi tặng ứng dụng.
- **Bước 2: Giữ tâm tùy duyên, bất biến giữa vạn biến:** Đăng được thì tùy hỷ cảm ơn cuộc đời; không đăng được thì mỉm cười xem như nhân duyên chưa tới, không buồn phiền, không tự trách.
- **Bước 3: Hồi hướng tâm nguyện thanh tịnh:** Mỗi tối khi tĩnh tâm hoặc niệm Phật, hãy thầm phát nguyện: *"Con xin đem tâm nguyện nhỏ bé này hồi hướng cho tất cả những ai hữu duyên đều tìm thấy ánh sáng Phật pháp và niềm an lạc tự tâm"*.`;
  }

  // 2. THIỀN ĐỊNH / NGỒI THIỀN / KHÔNG HẠNH PHÚC / BẾ TẮC / VỌNG TƯỞNG
  if (
    query.includes('thiền') ||
    query.includes('ngồi thiền') ||
    query.includes('hạnh phúc') ||
    query.includes('không an') ||
    query.includes('vọng tưởng') ||
    query.includes('tập trung') ||
    query.includes('đau lưng') ||
    query.includes('buồn ngủ')
  ) {
    return `**Nam Mô A Di Đà Phật.**

Thưa thiện tri thức, câu hỏi của đạo hữu chạm đúng vào nỗi trăn trở rất sâu kín và phổ biến của người thực hành thiền: *"Tại sao bỏ công ngồi thiền nhiều mà lòng vẫn không thấy hạnh phúc, tâm vẫn còn nặng trĩu khổ đau?"*. Bần đạo xin chia sẻ cùng đạo hữu những điểm mấu chốt để chuyển hóa:

**1. Gốc Rễ Khổ Não: Khi Thiền Trở Thành Một Hình Thức Đè Nén Và Mong Cầu**

Trong Kinh Quán Niệm Hơi Thở (Anapanasati) và Kinh Tứ Niệm Xứ, Đức Phật dạy thiền là con đường quán chiếu thực tại "như nó đang là" (như thị), chứ không phải là phương tiện để trốn chạy hay áp đặt tâm trí. Người ngồi thiền mà vẫn khổ thường rơi vào hai cái bẫy vi tế:
- **Tâm tham cầu kết quả:** Ngồi xuống với kỳ vọng "mình phải đạt được an lạc", "phải hết phiền não", "phải tĩnh lặng tuyệt đối". Càng mong cầu thì tâm càng tạo ra sự đối kháng gay gắt với những khó chịu, bất an đang hiện hữu.
- **Lấy đá đè cỏ thay vì soi sáng:** Cố gắng dập tắt, xua đuổi các suy nghĩ tiêu cực hoặc cảm giác đau đớn. Thiền không phải là tiêu diệt vọng niệm, mà là nhận biết vọng niệm khởi lên và lặng lẽ để nó tự sinh tự diệt mà không bám víu.

**2. Điển Tích Khai Thị: Bài Học "Mài Gạch Làm Gương" Của Thiền Tông**

Thuở xưa, Mã Tổ Đạo Nhất ngày ngày ngồi thiền miệt mài tại am cỏ. Thiền sư Hoài Nhượng thấy vậy liền lấy một viên gạch nhám ngồi trước am mài cật lực. Mã Tổ ngạc nhiên hỏi: *"Thầy mài gạch để làm gì?"*. Thiền sư đáp: *"Mài để làm gương soi"*. Mã Tổ cười bảo: *"Gạch làm sao mài thành gương được?"*. Thiền sư Hoài Nhượng liền khai thị: *"Mài gạch đã không thành gương, vậy ngồi thiền há có thể thành Phật được sao?"*.
Bài học sâu sắc ở đây là: Ngồi thiền mà dính mắc vào tướng ngồi, tâm trí vẫn còn bản ngã "ta đang thiền", "ta muốn an lạc" thì cái ngồi đó chỉ là si định vô hồn. Cốt tủy của giải thoát là sự buông xả nơi tâm thức ngay trong đời sống hàng ngày, chứ không chỉ gói gọn trong khoảng thời gian trên bồ đoàn.

**3. Bóc Tách Vi Tế: Ngộ Nhận Giữa "An Lạc Giả Tạm" Và "Giải Thoát Chân Thật"**

- **Tách biệt thiền với cuộc sống:** Lúc ngồi trên bồ đoàn thì thấy êm đềm, nhưng khi đứng dậy bước vào cơm áo gạo tiền, gặp người trái ý nghịch lòng liền nổi sân hận. Đó là vì chưa rèn luyện "Động trung thiền" – giữ chánh niệm trong từng bước đi, lời nói, cách lắng nghe người thân.
- **Bỏ quên nền tảng Giới Đức và Tích Thiện:** Người tu tâm nếu bên ngoài còn nói lời mỉa mai, còn ghen ghét đố kỵ, còn tham lam tính toán thì nội tâm bên dưới là sóng ngầm cuộn trào. Như Du Tịnh Ý Công xưa kia, làm việc lành đãi bôi nhưng tâm đầy ý ác ngấm ngầm thì dù đọc kinh hay tọa thiền bao nhiêu năm tâm vẫn không thể an định.

**4. Pháp Hành Trì Cụ Thể Từng Bước Để Tháo Gỡ Ngay Hôm Nay**

- **Bước 1: Chuyển từ "Cố gắng kiểm soát" sang "Lắng nghe thuần khiết":** Khi ngồi xuống, hãy cho phép thân thể và tâm trí được thả lỏng hoàn toàn. Nếu có cảm giác buồn bực, cô đơn hay đau nhức trỗi dậy, đừng xua đuổi, hãy mỉm cười ghi nhận: *"Tâm đang có nỗi bất an"*. Sự thấu hiểu và chấp nhận chính là khởi đầu của hạnh phúc đích thực.
- **Bước 2: Nương tựa hơi thở tự nhiên:** Không ép thở sâu hay thở chậm, chỉ theo dõi luồng gió ra vào nơi đầu mũi hoặc bụng phập phồng. Thở vào biết thở vào, thở ra biết thở ra.
- **Bước 3: Thực hành chánh niệm trong mọi sinh hoạt:** Khi rửa chén biết mình đang rửa chén, khi uống nước biết mình đang uống nước, khi trò chuyện trọn vẹn lắng nghe người đối diện mà không phán xét.`;
  }

  // 3. NÓNG GIẬN / SÂN HẬN / BỨC XÚC / THÙ GHÉT / MÂU THUẪN
  if (
    query.includes('giận') ||
    query.includes('sân') ||
    query.includes('bực') ||
    query.includes('hận') ||
    query.includes('nóng tính') ||
    query.includes('mâu thuẫn') ||
    query.includes('ức chế')
  ) {
    return `**Nam Mô A Di Đà Phật.**

Thưa đạo hữu, cơn giận là một ngọn lửa dữ dội thiêu đốt người mang nó trước khi lan tỏa làm tổn thương người khác. Đức Phật dạy trong Kinh Pháp Cú câu 222: *"Ai ngăn được cơn giận / Như dừng xe đang lăn / Ta gọi người đánh xe / Kẻ khác chỉ cầm cương"*. Bần đạo xin cùng đạo hữu soi sáng cội rễ và phương pháp chuyển hóa tâm sân:

**1. Cội Nguồn Cơn Nóng Giận Dưới Lăng Kính Phật Giáo**

Cơn giận không phải tự nhiên ập đến, mà nó phát sinh khi cái "Ngã" (cái Tôi) bị va chạm:
- Khi quyền lợi, danh dự, thể diện hay ý muốn của mình bị người khác xúc phạm hoặc không như ý.
- Khi ta mang trong lòng sự kỳ vọng quá lớn rằng người khác phải cư xử theo đúng tiêu chuẩn mà ta mong muốn.
- Tổ sư dạy: *"Nhất niệm sân tâm khởi, bách vạn chướng môn khai"* (Một niệm sân hận dấy lên, trăm vạn cửa chướng ngại đồng mở). Một đốm lửa sân có thể thiêu rụi cả một rừng công đức tu tập bấy lâu.

**2. Điển Tích Nhân Quả & Bài Học Sâu Sắc**

- **Kinh nghiệm từ Du Tịnh Ý Công:** Tiên sinh Du Đô ngày xưa cậy tài ăn nói sắc sảo, thường hay châm biếm, giễu cợt người khác để hả hê cái tôi. Trong lòng chứa đầy sự ấm ức oán trời trách người vì số phận lận đận. Táo Thần vạch trần: chính khẩu nghiệp gay gắt và tâm oán hận ấy đã biến gia đạo thành thảm cảnh. Chỉ khi ông dập đầu sám hối, chuyển sang nhẫn nhục và từ ái thì vận mạng mới xoay chuyển.
- **Lời dạy của Liễu Phàm về Pháp "Cải Quá":** Người sửa lỗi ở bậc thấp thì cố gắng kìm nén hành động (cải từ sự); người bậc trung thì dùng lý lẽ nhân quả để hiểu rằng người làm tổn thương ta là đang giúp ta trả nghiệp cũ (cải từ lý); người bậc thượng thì thấy tâm mình rỗng lặng, cơn giận chỉ như đám mây nổi qua bầu trời, chẳng có gì để bám chấp (cải từ tâm).

**3. Những Ngộ Nhận Khi Đối Diện Cơn Giận**

- **Lầm tưởng xả giận ra ngoài là tốt:** Nhiều người nghĩ phải mắng chửi, trút giận cho hả dạ mới không uất ức. Nhưng thực chất, mỗi lần bộc phát là một lần ta làm sâu thêm cái rãnh nghiệp sân hận trong não bộ và tâm thức.
- **Đóng vai nạn nhân hoàn hảo:** Cho rằng hoàn toàn do người kia xấu xa, vô lý mà quên rằng nếu trong tâm ta không có sẵn ngòi nổ sân hận thì dù người khác có châm lửa cũng không thể bùng cháy.

**4. Pháp Hành Trì Cụ Thể Để Chuyển Hóa Cơn Nóng Tính**

- **Khoảng dừng chánh niệm 10 giây:** Khi thấy tim đập nhanh, máu dồn lên mặt, lập tức dừng lại, khép miệng lại, tuyệt đối KHÔNG nói bất kỳ lời nào và KHÔNG đưa ra quyết định gì vào lúc đó.
- **Hít thở bụng và chuyển hướng tâm thức:** Hít 3 hơi thật sâu xuống bụng dưới, thở ra thật chậm và niệm thầm danh hiệu: *"Nam Mô A Di Đà Phật"* hoặc *"Cầu cho người này được an vui, bình an"*.
- **Quán chiếu từ bi đối với người gây chuyện:** Hãy nhìn người làm mình giận bằng con mắt xót thương: họ đang bị vô minh và phiền não sai khiến, họ đang gieo ác nghiệp và sẽ phải chịu quả báo đau khổ trong tương lai.`;
  }

  // 4. GIA ĐÌNH / VỢ CHỒNG / CON CÁI / NGOẠI TÌNH / LY HÔN / HIẾU THẢO
  if (
    query.includes('vợ') ||
    query.includes('chồng') ||
    query.includes('con') ||
    query.includes('gia đình') ||
    query.includes('ly hôn') ||
    query.includes('ngoại tình') ||
    query.includes('cha mẹ') ||
    query.includes('mẹ chồng') ||
    query.includes('bất hòa')
  ) {
    return `**Nam Mô A Di Đà Phật.**

Thưa đạo hữu, gia đình là đạo tràng tu tập chân thật và khảo nghiệm công phu sâu sắc nhất. Cổ đức dạy: *"Trăm năm tích lũy mới chung thuyền, ngàn kiếp tu duyên mới chung gối"*. Không có mối quan hệ ruột thịt hay vợ chồng nào là ngẫu nhiên, mà đều do ân oán nhân duyên từ nhiều đời nhiều kiếp hội tụ mà thành.

**1. Bản Chất Các Mối Quan Hệ Gia Đình Theo Lăng Kính Duyên Khởi**

Kinh Phật dạy, con cái đến với cha mẹ hay vợ chồng đến với nhau thường qua bốn mối duyên lớn:
- **Báo ân:** Kiếp trước ta có ân đức với họ, kiếp này họ đến để chăm sóc, kính trọng và đền đáp.
- **Báo oán:** Kiếp trước ta gây tổn thương, thiệt thòi cho họ, kiếp này họ đến để gây nghịch cảnh, phá tán, làm ta đau khổ.
- **Đòi nợ:** Họ đến để đòi lại những món nợ vật chất hoặc tinh thần ta từng thiếu nợ.
- **Trả nợ:** Họ đến để đem công sức, của cải nuôi dưỡng và lo lắng cho ta.
Khi hiểu được điều này, trước những mâu thuẫn hay ngỗ nghịch của bạn đời, con cái, ta sẽ không còn than trời trách đất, mà hiểu rằng đây là món nợ nghiệp ta cần dùng lòng từ bi và đức nhẫn nhục để hóa giải trọn vẹn.

**2. Bài Học Từ Các Bậc Tiền Hiền**

- **Điển tích Liễu Phàm:** Viên Liễu Phàm cùng phu nhân đồng lòng tích thiện. Phu nhân tuy xuất thân bình dị nhưng khi Liễu Phàm bận việc quan, bà ở nhà may áo ấm cho người nghèo, giúp chồng ghi chép từng việc thiện vào Sổ Công Quá. Sự hòa thuận và đồng lòng tu sửa tâm tánh đã chuyển hóa định mệnh tuyệt tự thành sinh được quý tử hiếu thuận rạng rỡ tông môn.
- **Khai thị của Ấn Quang Đại Sư:** Muốn gia đạo êm ấm, người làm cha mẹ, vợ chồng phải giữ đúng đạo nghĩa cương thường: chồng lấy sự độ lượng và trách nhiệm làm đầu, vợ lấy sự dịu dàng nhu hòa làm trọng, cha mẹ lấy đức hạnh để làm gương chứ không lấy quyền uy để áp đặt.

**3. Bóc Tách Vi Tế: Căn Bệnh Mong Cầu Thay Đổi Người Khác**

- Sai lầm lớn nhất trong đời sống gia đình là ta luôn muốn "uốn nắn", "thay đổi" người khác theo ý mình mà không chịu tự sửa đổi chính mình. Càng cố gắng chỉ trích thì đối phương càng dựng lên bức tường phòng thủ và chống đối.
- Kinh Pháp Cú dạy: *"Oán thù diệt oán thù / Đời này không thể có / Từ bi diệt oán thù / Là định luật ngàn thu"*.

**4. Pháp Hành Trì Cụ Thể Cho Gia Đạo An Vui**

- **Pháp 1: Tu khẩu đức trong gia đình:** Dừng ngay những lời châm biếm, cằn nhằn, so sánh người thân với người ngoài. Dùng "Ái ngữ" – những lời nói chân thành, tôn trọng và ấm áp.
- **Pháp 2: Tự sửa mình trước khi trách người:** Mỗi khi có bất hòa, hãy tự hỏi: *"Phần lỗi của mình ở đâu trong chuyện này?"*. Lòng khiêm hạ sẽ làm dịu đi 80% xung đột.
- **Pháp 3: Lập hạnh hồi hướng phước đức:** Mỗi ngày niệm Phật hoặc làm một việc thiện nhỏ, hãy thành tâm hồi hướng công đức đó cho bạn đời và con cái để tiêu trừ túc nghiệp oan trái.`;
  }

  // 5. TIỀN TÀI / CÔNG VIỆC / LÀM ĂN THẤT BẠI / NỢ NẦN / NGHÈO KHÓ
  if (
    query.includes('tiền') ||
    query.includes('làm ăn') ||
    query.includes('thất bại') ||
    query.includes('nợ') ||
    query.includes('công việc') ||
    query.includes('phá sản') ||
    query.includes('nghèo') ||
    query.includes('sự nghiệp')
  ) {
    return `**Nam Mô A Di Đà Phật.**

Thưa đạo hữu, trong đời sống thế gian, tiền tài và sự nghiệp là phương tiện sinh nhai cần thiết. Nhưng khi công việc bế tắc, làm ăn thua lỗ hay nợ nần bủa vây, con người rất dễ rơi vào hoảng loạn, trầm cảm. Bần đạo xin được soi sáng gốc rễ vấn đề dưới lý nhân quả công bình:

**1. Cội Nguồn Tài Lộc Theo Lời Phật Dạy**

Trong Kinh Phật dạy rõ về luật nhân quả của tài sản:
- **Nhân của giàu sang:** Chính là hạnh Bố Thí, cúng dường, giúp đỡ người nghèo khổ và tâm rộng lượng không keo kiệt tham lam trong quá khứ.
- **Quả của bần cùng, thất thoát:** Xuất phát từ sự bủn xỉn, gian lận, chiếm đoạt của người khác hoặc lãng phí phúc báo của chính mình.
- Tiền tài trong thế gian thuộc về "Ngũ gia sở hữu" (nước cuốn, lửa cháy, trộm cướp, quan sai tịch thu, và con cái bất hiếu phá tán). Người cố gắng bươn chải bằng mọi thủ đoạn mà không có phước thì như người gánh nước bằng rổ rách.

**2. Điển Tích Chuyển Mệnh Của Viên Liễu Phàm**

Viên Liễu Phàm từng bị đoán số cả đời chỉ làm quan nhỏ, bổng lộc ít ỏi, không có danh vọng lớn. Nhưng nhờ thấu suốt lời Thiền sư Vân Cốc: *"Mệnh do ngã tác, phúc tự kỷ cầu"*, ông đã lập nguyện làm 3.000 việc thiện, dùng Sổ Công Quá Cách mỗi ngày ghi nhận việc tốt xấu, làm việc công tâm vì muôn dân. Nhờ tích lũy âm đức sâu dày mà đường công danh của ông khai mở rực rỡ, đỗ tiến sĩ và cuộc sống luôn sung túc đủ đầy.
Ngược lại, nếu chỉ dựa vào mánh khóe hay sự may rủi mà không bồi đắp cội rễ phúc đức, thì dù có kiếm được ngàn vàng cũng nhanh chóng tiêu tán.

**3. Những Sai Lầm Khi Gặp Khủng Hoảng Tài Chính**

- **Tâm sốt ruột, làm liều:** Khi thua lỗ lại càng muốn đánh quả lớn để gỡ gạc, dễ rơi vào bẫy lừa đảo, cờ bạc hoặc phạm pháp, khiến nghiệp chướng chồng chất.
- **Than trời trách phận, mất phương hướng:** Than vãn chỉ làm hao tổn sinh khí và chiêu cảm thêm năng lượng tiêu cực xung quanh.

**4. Phương Pháp Từng Bước Để Vượt Qua Bế Tắc Sự Nghiệp**

- **Bước 1: Chấp nhận hiện thực để định tĩnh tâm trí:** Hiểu rằng đây là quả báo trả nợ cũ. Bình tĩnh ngồi lại rà soát nợ nần, chi tiêu tằn tiện, sống chân thật và minh bạch với chủ nợ.
- **Bước 2: Gieo nhân lành mới ngay từ khi nghèo khó:** Không có nhiều tiền thì bố thí bằng nụ cười, lời nói nâng đỡ, công sức giúp đỡ người khác. Điển tích cô gái nghèo cúng 2 đồng tiền cho thấy: tâm chí thành trong lúc gian khó đem lại phước báo vô lượng vô biên.
- **Bước 3: Làm ăn chánh mạng:** Tuyệt đối không làm những việc tổn hại đến sinh mạng muôn loài, không lừa lọc dối trá. Lấy sự uy tín và chân thành làm nền tảng gây dựng lại sự nghiệp.`;
  }

  // 6. BỆNH TẬT / ĐAU ĐỚN / SINH LÃO BỆNH TỬ / CÁI CHẾT / SỢ CHẾT
  if (
    query.includes('bệnh') ||
    query.includes('ung thư') ||
    query.includes('ốm') ||
    query.includes('chết') ||
    query.includes('mất người thân') ||
    query.includes('sợ chết') ||
    query.includes('sức khỏe') ||
    query.includes('tuổi già')
  ) {
    return `**Nam Mô A Di Đà Phật.**

Thưa thiện tri thức, thân người là một cỗ xe tứ đại (đất, nước, gió, lửa) hợp thành, chịu sự chi phối không thể tránh khỏi của quy luật Thành - Trụ - Hoại - Không và Sinh - Lão - Bệnh - Tử. Khi đối diện với bệnh tật hiểm nghèo hay sự chia lìa sinh tử, bần đạo xin cùng đạo hữu soi sáng tâm thức để vượt qua nỗi sợ hãi:

**1. Nguồn Gốc Thân Bệnh Dưới Lăng Kính Phật Pháp**

Phật giáo phân chia bệnh tật thành ba nhóm chính:
- **Thân bệnh do tứ đại bất hòa:** Do ăn uống sai cách, thời tiết thay đổi, sinh hoạt không điều độ. Loại này cần nương tựa vào y học, thuốc men và lối sống lành mạnh.
- **Tâm bệnh do phiền não:** Do lo âu, sân giận, oán hận, uất ức kéo dài khiến khí huyết ứ trệ mà sinh ra ung thư, suy nhược.
- **Nghiệp bệnh do túc trái tiền khiên:** Do nghiệp sát sinh, làm hại thân mạng của chúng sinh trong quá khứ trổ quả. Nghiệp bệnh đòi hỏi phải dùng công phu sám hối, phóng sinh và niệm Phật chân thành mới có thể thuyên giảm.

**2. Bài Học Từ Sự Tịnh Hóa Tâm Thức Của Du Tịnh Ý Công**

Gia đình tiên sinh Du Đô từng liên tiếp gặp đại nạn bệnh tật: 7 người con chết yểu, vợ vì khóc thương con mà mù lòa hai mắt, bản thân ông sống trong đau đớn tuyệt vọng. Nhưng sau khi được Táo Thần điểm hóa, ông dốc lòng 3 năm sám hối, dứt sạch ý ác, buông xả oán hận và chuyên tâm làm lành niệm Phật. Cảm ứng đạo giao vi diệu đã khiến mắt người vợ sáng lại, gia đạo thoát khỏi bóng ma tật bệnh.
Khi tâm ta thanh tịnh, trường năng lượng của thân thể sẽ tự động được chữa lành kỳ diệu.

**3. Bóc Tách Vi Tế: Nỗi Sợ Cái Chết Bắt Nguồn Từ Đâu?**

- Con người sợ chết vì ái chấp vào tấm thân xác này, tưởng rằng thân này là "Ta", chết là mất hết tất cả.
- Thực chất, cái chết chỉ như việc thay một bộ quần áo đã rách nát để khoác lên một bộ y phục mới theo nghiệp lực dẫn dắt. Nếu một đời biết làm lành, giữ tâm trong sạch và niệm Phật, thì giây phút xả bỏ báo thân chính là thời khắc an lành bước sang cõi sáng.

**4. Pháp Trì Thân & Tâm Khi Đối Diện Nghịch Cảnh Bệnh Tật**

- **Hợp tác y khoa với tâm bình an:** Vẫn uống thuốc, trị liệu theo y lệnh của bác sĩ, nhưng giữ tinh thần lạc quan, không lo sợ hoảng hốt.
- **Thực hành hạnh phóng sinh & ăn chay:** Cứu mạng chúng sinh, bớt gieo nghiệp sát để tích lũy dương khí và trường thọ.
- **Chuyên tâm trì niệm danh hiệu Phật A Di Đà:** Mỗi ngày nằm hay ngồi đều lắng nghe từng câu niệm Phật: *"Nam Mô A Di Đà Phật"*. Câu Phật hiệu là phương thuốc màu nhiệm xua tan mọi đau đớn, u uất nơi tâm hồn.`;
  }

  // 7. LIỄU PHÀM TỨ HUẤN: 3000 VIỆC THIỆN / CẢI MỆNH / SỔ CÔNG QUÁ
  if (
    query.includes('3000') ||
    query.includes('3.000') ||
    query.includes('liễu phàm') ||
    query.includes('công quá') ||
    query.includes('lập mệnh') ||
    query.includes('vân cốc') ||
    query.includes('khổng tiên sinh')
  ) {
    return `**Nam Mô A Di Đà Phật.**

Chào thiện tri thức, câu hỏi của đạo hữu chạm đúng vào cốt tủy của "Liễu Phàm Tứ Huấn" – cuốn sách gối đầu giường về phương pháp cải biến vận mệnh thực tiễn và khoa học nhất của Nho - Phật:

**1. Cội Nguồn: Vì Sao Con Người Bị Số Mệnh Trói Buộc?**

Khổng tiên sinh đoán trúng từng kỳ thi, từng hộc gạo và cái chết năm 53 tuổi của Viên Liễu Phàm vì cuộc đời người phàm phu bị chi phối bởi "Nghiệp lực" đã tích lũy từ quá khứ. Người phàm không làm chủ được ý nghĩ của mình, để cho tham sân si dẫn dắt nên số mệnh hiện ra chính xác như một bản lập trình có sẵn.
Nhưng Thiền sư Vân Cốc đã khai thị: *"Kẻ cực thiện thì số mệnh không thể trói buộc, kẻ cực ác thì số mệnh không thể giữ gìn"*. Vận mệnh hoàn toàn do chính tâm ta tạo tác ở hiện tại ("Mệnh do ngã tác, phúc tự kỷ cầu").

**2. Hành Trình 3.000 Việc Thiện Của Viên Liễu Phàm**

- **Chí thành lập nguyện:** Không cầu xin suông, ông viết sớ sám hối túc nghiệp trước bàn Phật, lập nguyện làm 3.000 việc thiện để cầu đỗ cử nhân.
- **Thực hiện tỉ mỉ qua Sổ Công Quá Cách:** Mỗi ngày ghi chép rõ ràng việc tốt vào cột công, ý niệm xấu vào cột quá. Mất hơn 10 năm kiên trì cùng phu nhân mới hoàn thành và thi đỗ cử nhân.
- **Tiến lên Mãn thiện:** Khi cầu sinh con trai, ông lại lập nguyện 3.000 việc thiện với tâm vô cầu (tam luân không tịch). Sau đó, khi làm tri huyện Bảo Trì, chỉ bằng một quyết định giảm thuế cho toàn bộ nông dân, một niệm vì muôn dân đã tương đương 10.000 việc thiện, giúp ông sống thọ đến 74 tuổi an nhiên.

**3. Những Ngộ Nhận Khi Làm Việc Thiện**

- Làm việc tốt nhưng trong lòng mong cầu được khen ngợi, đăng hình khoe khoang. Đó chỉ là "Dương thiện", phước báo đổi thành danh ảo rồi tan biến.
- Tiếc của khi bố thí, so đo thiệt hơn khiến công đức bị khiếm khuyết (Bán thiện).

**4. Pháp Hành Trì Cải Mệnh Của Liễu Phàm Cho Đời Nay**

- **Mỗi ngày phản tỉnh:** Dành 5 phút trước khi ngủ tự hỏi hôm nay mình đã làm được việc gì lợi ích cho người, và có khởi lên ý nghĩ xấu nào cần sám hối không.
- **Tập làm việc thiện âm thầm:** Giúp đỡ người trong khả năng mà không mong cầu ai biết đến (tích lũy Âm đức).
- **Phát khởi Ba Tâm sửa lỗi:** Sỉ tâm (hổ thẹn trước thánh hiền), Úy tâm (kính sợ nhân quả), và Dũng tâm (dũng mãnh đoạn trừ thói quen xấu).`;
  }

  // 8. DU TỊNH Ý CÔNG: Ý ÁC THÂM CĂN / KHẨU NGHIỆP / GIẢ THIỆN
  if (
    query.includes('du tịnh ý') ||
    query.includes('du đô') ||
    query.includes('táo thần') ||
    query.includes('ý ác') ||
    query.includes('thâm căn') ||
    query.includes('khẩu nghiệp') ||
    query.includes('tật đố')
  ) {
    return `**Nam Mô A Di Đà Phật.**

Thưa thiện tri thức, tích truyện "Du Tịnh Ý Công Ngộ Táo Thần Ký" là bài học thức tỉnh chấn động nhất về căn bệnh "giả thiện cầu danh" và những ý ác ngấm ngầm trong tâm khảm người tu:

**1. Bi Kịch Của Sự Giả Thiện Bề Ngoài**

Tiên sinh Du Đô học rộng, lập hội làm thiện mấy chục năm nhưng số phận bi thảm tột cùng (7 lần trượt thi, 9 con chết 7 mất 1, vợ mù lòa, nghèo đói rách rưới). Đêm giao thừa ông viết sớ than trách trời Phật bất công. Táo Thần Trương Nhất giáng trần chỉ rõ: Miệng nói điều lành nhưng trong lòng đầy 4 căn bệnh độc:
- **Khẩu nghiệp châm biếm:** Cậy tài ăn nói sắc sảo, thích mỉa mai xoi mói khuyết điểm của người khác để làm vui.
- **Phóng sinh đãi bôi:** Đi với bạn thì thả rùa phóng sinh, về nhà vẫn mổ cá mổ cua thiết đãi khách.
- **Tà dâm dấy khởi trong tâm:** Thấy nhan sắc người khác liền ngắm nhìn đăm đắm, khởi niệm thèm muốn bên trong.
- **Tâm tật đố và cầu danh:** Ghen ghét khi thấy người khác hơn mình, làm việc tốt chỉ vì muốn được người đời ngợi khen.

**2. Cuộc Chuyển Hóa 3 Năm Thành Tịnh Ý Đạo Nhân**

Tỉnh ngộ sâu sắc, Du tiên sinh dập đầu sám hối, đổi tên thành Tịnh Ý. Suốt 3 năm ròng rã, ông thực hiện phương châm: hễ khởi lên một niệm ác liền dùng câu niệm Phật dập tắt, âm thầm làm việc thiện không mong ai biết. Nhờ tâm thuần thiện cảm ứng, ông tìm lại được con trai thất lạc, mắt vợ sáng lại, đỗ tiến sĩ làm quan triều đình, thọ ngoài 80 tuổi.

**3. Pháp Hành Trì Quét Sạch Ý ÁC Trong Đời Sống**

- **Tu khẩu đức triệt để:** Dừng lại 3 giây trước khi phát ngôn. Tuyệt đối không đem lỗi lầm của người khác ra làm trò đùa.
- **Tâm Tùy Hỷ:** Thấy người khác thành công, xinh đẹp hay làm được việc thiện, hãy thành tâm chúc phúc và vui mừng cho họ.
- **Dùng danh hiệu Phật định tâm:** Mỗi khi thấy tâm nổi sóng tham, sân hay ghen tị, hãy thầm niệm Nam Mô A Di Đà Phật liên tục để trả tâm về trạng thái thanh tịnh.`;
  }

  // 9. TỊNH ĐỘ - PHẬT A DI ĐÀ - NIỆM PHẬT VÃNG SINH
  if (
    query.includes('a di đà') ||
    query.includes('niệm phật') ||
    query.includes('tịnh độ') ||
    query.includes('vãng sinh') ||
    query.includes('cực lạc')
  ) {
    return `**Nam Mô A Di Đà Phật.**

Thưa thiện tri thức, pháp môn Niệm Phật và Bản nguyện của Đức Phật A Di Đà là con đường đại từ bi thù thắng nhất, giúp hàng phàm phu giải thoát sinh tử luân hồi ngay trong một đời:

**1. Uy Lực Cứu Độ Của Nguyện Thứ 18**

Trong Kinh Vô Lượng Thọ, Đức Phật A Di Đà phát 48 đại nguyện. Nguyện thứ 18 khẳng định: Mười phương chúng sinh chí tâm tin ưa, muốn sinh về cõi nước Ngài và xưng niệm danh hiệu nhẫn đến mười niệm, nếu không được vãng sinh thì Ngài không trụ ở ngôi Chánh Giác. Đây là pháp môn nương tựa vào Phật lực vô lượng, như người đi thuyền lớn vượt biển giông bão an toàn.

**2. Ba Món Tư Lương: Tín - Nguyện - Hạnh**

- **Tín (Lòng Tin chân thật):** Tin sâu vào lý nhân quả, tin chắc có cõi Tây Phương Cực Lạc và Đức Phật A Di Đà đang dang tay tiếp dẫn.
- **Nguyện (Tha thiết phát nguyện):** Xem cõi Ta-bà này chỉ là chốn quán trọ tạm bợ đầy khổ não, dốc lòng hướng về cảnh giới Cực Lạc thanh tịnh.
- **Hạnh (Chuyên tâm hành trì):** Giữ câu niệm Phật Nam Mô A Di Đà Phật trong từng hơi thở, khi đi, đứng, nằm, ngồi.

**3. Lời Dạy Cốt Tử Của Ấn Quang Đại Sư**

Tổ thứ 13 Tịnh Độ Tông dạy: Người niệm Phật muốn vãng sinh vững chắc phải lấy việc "Đoạn ác tu thiện, giữ vẹn luân thường" làm nền tảng. Niệm Phật mà tâm dạ vẫn hung dữ, gian tham, lừa dối thì không tương ưng với nguyện lực của Phật. Lấy Liễu Phàm Tứ Huấn và Du Tịnh Ý Công làm bệ phóng đạo đức, lấy câu Phật hiệu làm thuyền bè đưa đường.

**4. Pháp Niệm Phật Thực Tiễn Mỗi Ngày**

- **Phương pháp Mười niệm ký số:** Niệm từ 1 đến 10 câu rõ ràng, tâm nghĩ, miệng niệm, tai lắng nghe tiếng niệm của chính mình để tâm không tán loạn.
- **Thời khóa ngắn mỗi ngày:** Sáng sớm thức dậy và tối trước khi ngủ dành 15 phút chuyên tâm niệm Phật.
- **Hồi hướng trang nghiêm:** Đem công đức niệm Phật cầu an cho gia đình, cầu siêu cho tổ tiên và nguyện khắp pháp giới chúng sinh đồng vãng sinh Cực Lạc.`;
  }

  // DYNAMIC COMPASSIONATE CONTEXTUAL FALLBACK
  return `**Nam Mô A Di Đà Phật.**

Thưa thiện tri thức, bần đạo xin được lắng lòng cùng đạo hữu đi sâu vào nỗi niềm trăn trở: *" ${userQuery.trim()} "*.

**1. Soi Rọi Căn Nguyên Dưới Lăng Kính Nhân Duyên & Thực Tại**

Đức Thế Tôn từng dạy trong Kinh Pháp Cú: *"Tâm dẫn đầu muôn pháp, tâm làm chủ, tâm tạo tác"*. Mọi biến chuyển hay chướng ngại xuất hiện trong đời sống – dù là trong công việc, sự tu tập, hay các mối tương giao xã hội – không bao giờ tách rời hai yếu tố:
- **Yếu tố khách quan (Duyên bên ngoài):** Hoàn cảnh, quy định, môi trường xung quanh và sự tiếp nhận của người khác. Khi duyên chưa đủ thì sự việc chưa thành, đó là quy luật tự nhiên, chớ vội hoang mang.
- **Yếu tố chủ quan (Tâm bên trong):** Cách thức tâm ta phản ứng khi gặp điều bất như ý. Nếu ta thấy lo lắng, tự trách, bất an hoặc oán trách, thì chính sự xao động đó mới là chướng ngại thực sự cần được soi sáng và chuyển hóa.

**2. Chuyển Hóa Cái Nhìn Từ "Bế Tắc" Sang "Bài Học Khảo Nghiệm"**

- **Thấu hiểu để buông xả:** Cổ đức dạy: *"Thuận cảnh để nuôi dưỡng chí thiện, nghịch cảnh để tôi luyện đạo tâm"*. Những điều không như ý diễn ra chính là chiếc gương soi giúp ta thấy rõ tâm mình còn bám chấp vào đâu: còn tham cầu sự thuận lợi? còn sợ hãi sự từ chối? hay còn muốn mọi việc phải theo ý mình?
- **Tâm lượng bao lớn thì phúc đức bấy nhiêu:** Khi ta làm bất cứ việc gì bằng một cái tâm trong sáng, không vụ lợi, không mưu cầu hư danh thì dù kết quả trước mắt ra sao, hạt giống lành đã được gieo sâu vào mảnh đất tâm thức, không hề mất đi một mảy may nào.

**3. Nhận Diện Những Cạm Bẫy Tâm Lý Vi Tế Thường Gặp**

- **Tự dằn vặt và bi quan:** Nghĩ rằng mình kém cỏi, nhiều tội lỗi hoặc bị quả báo nặng nề. Sự tự ti này chỉ làm tổn hao năng lượng và cản bước tiến tu.
- **Nôn nóng muốn thấy kết quả tức thì:** Hành trình tu tập hay gieo duyên lành cũng như việc trồng cây, cần thời gian bén rễ đơm hoa, không thể đốt cháy giai đoạn.

**4. Lời Khuyên Hành Trì Từng Bước Dành Cho Đạo Hữu**

- **Bước 1: Giữ tâm bình thản đón nhận:** Mỉm cười trước mọi hoàn cảnh thuận nghịch. Tự nhủ: *"Mọi sự đến và đi đều có lý do và thời điểm thích hợp của nó"*.
- **Bước 2: Phản tỉnh và điều chỉnh phương pháp:** Xem xét lại sự việc một cách khách quan, nhẹ nhàng tìm cách tháo gỡ từng bước mà không để cảm xúc tiêu cực chi phối.
- **Bước 3: Nương tựa vào danh hiệu Phật:** Thường xuyên trì niệm danh hiệu *"Nam Mô A Di Đà Phật"* để tâm trí luôn an định, sáng suốt và tràn ngập năng lượng từ bi.`;
}
