# KẾ HOẠCH TỔNG THỂ 1.000 CHỨC NĂNG — HỘI AN 3D VIRTUAL WORLD

> Tài liệu quy hoạch **1.000 chức năng** theo **20 đại phân hệ** (mỗi phân hệ 50 chức năng), triển khai cuốn chiếu theo từng Sprint.  
> **Trạng thái ký hiệu:** `[x]` Đã hoàn thành • `[~]` Đang triển khai / một phần • `[ ]` Kế hoạch tiếp theo.

---

## 1. BẦU TRỜI, MẶT TRỜI, MẶT TRĂNG, MÂY & KHÍ QUYỂN (001–050)
- [x] 001. Bầu trời động chuyển màu theo 4 khung giờ (Bình minh, Trưa, Hoàng hôn, Đêm)
- [x] 002. Đĩa Mặt Trời 3D phát sáng kèm quầng sáng (Halo)
- [x] 003. Quỹ đạo Mặt Trời xoay tự nhiên theo giờ thực trong game
- [x] 004. Đĩa Mặt Trăng 3D phát sáng ban đêm
- [x] 005. Bầu trời sao lấp lánh 420 ngôi sao (`Points`) tự hiện khi trời tối
- [x] 006. 32 đám mây 3D bồng bềnh (`InstancedMesh`) trôi liên tục trên bầu trời
- [x] 007. Mây tự đổi màu theo giờ (trắng ban ngày, vàng cam hoàng hôn, xanh đậm ban đêm)
- [x] 008. 18 cánh chim én / chim trời bay lượn theo vòng cung ban ngày
- [x] 009. Sương mù khí quyển theo khoảng cách (`Fog`) đồng màu chân trời
- [x] 010. Mưa rào nhiệt đới 3D (`InstancedMesh`) bật/tắt tùy ý
- [x] 011. Cánh hoa giấy rơi trong gió nhẹ
- [x] 012. Ánh sáng bán cầu (`HemisphereLight`) cân bằng trời – đất
- [x] 013. Ánh sáng môi trường IBL (`Environment` preset)
- [x] 014. Bóng đổ mềm mặt trời (`DirectionalLight` shadow map)
- [x] 015. Chế độ tự động trôi thời gian / tạm dừng
- [ ] 016–050. Cầu vồng sau mưa, sấm chớp xa, tia nắng xuyên mây (god rays), mặt trời mọc/lặn phản chiếu xuống sông, sương sớm bến thuyền, gió mùa thay đổi hướng mây, tuyết/lễ hội mùa đông, sao băng ban đêm, nhật thực/nguyệt thực sự kiện, thiên hà Milky Way đêm quang đãng, khói bếp chiều tà, hơi nước mặt sông buổi sáng, độ ẩm ánh sáng thay đổi theo mùa, 4 mùa Xuân–Hạ–Thu–Đông, cực quang sự kiện, vòm trời gradient shader nâng cao, đám mây tích tụ trước cơn mưa, giọt mưa bắn mặt đường, vũng nước phản chiếu bầu trời, hiệu ứng lens flare khi nhìn về mặt trời, bóng mây trôi trên mặt đất, gió thổi lay lá dừa/đèn lồng đồng bộ, bụi nắng lơ lửng trong hẻm, chớp sáng đèn lồng khi gió lớn, ánh trăng bạc chiếu mặt nước, vầng hào quang trăng rằm 15 âm lịch, sương mù vàng bình minh, đom đóm bay dày bờ sông ban đêm, chuồn chuồn bay trước mưa, sấm rền Web Audio theo khoảng cách, gió rít nhẹ khi mưa, mây tầng thấp/trung/cao nhiều lớp, màu bầu trời ô nhiễm ánh sáng nhẹ ở chợ đêm, bầu trời phản chiếu trên kính/ao sen, hiệu ứng chuyển cảnh thời gian mượt 0.25s, preset giờ 6h/12h/17h30/21h, nút tua nhanh thời gian 1x/5x/20x, thanh trượt chọn chính xác giờ trong ngày, đồng hồ lịch âm-dương trong game, cảnh báo sắp vào giờ Lễ hội Đêm Hoa Đăng, nhật ký thời tiết 7 ngày, chỉ số ánh sáng tự nhiên, hiệu ứng bình minh tím hồng, sương dày quanh Chùa Cầu đêm, màn đêm xanh thẫm kiểu cinematic.

## 2. ĐƯỜNG XÁ, VỈA HÈ, CẦU CỐNG & HẠ TẦNG GIAO THÔNG (051–100)
- [x] 051. Trục phố chính lát đá cổ Hội An (`Trần Phú`)
- [x] 052. Vỉa hè lát gạch nung & đá bó vỉa hai bên phố
- [x] 053. Đường song song phía Tây (`Nguyễn Thái Học`)
- [x] 054. Đường song song phía Đông (`Hoàng Diệu`)
- [x] 055. Ngõ hẻm ngang kết nối đường chính và đường song song
- [x] 056. Bờ kè đá vàng & lan can gỗ dọc sông Hoài (`Bạch Đằng`)
- [x] 057. Cầu Chùa Cầu (`Lai Viễn Kiều`) nối phố cổ với bến thuyền
- [x] 058. Cầu gỗ nối dài ra Đình Ngắm Trăng giữa sông
- [x] 059. Hàng đèn đường cổ Hội An dọc các tuyến phố mở rộng
- [x] 060. Cổng chào Phố Cổ phía Bắc
- [x] 061. Tường bao & hàng rào gỗ vùng ven đồng lúa
- [ ] 062–100. Vạch kẻ đường đi bộ, biển tên đường tiếng Việt cổ, cống thoát nước đá, cầu An Hội thứ hai phía Tây, đường dạo bộ ven sông kéo dài ±90m, bến đò ngang sông, bậc tam cấp xuống mặt nước, hẻm giếng Bá Lễ, đường đất đỏ làng gốm, ngã ba đèn tín hiệu khu ngoại ô, bến xe xích lô, bãi đậu xe đạp cổ, gạch lát vỡ rêu phong ngẫu nhiên, sạp hoa ven đường, vòm cổng tam quan khu Đông/Tây, lan can đá chạm khắc cầu, đường vòng quanh ao sen, lối mòn giữa ruộng lúa, biển chỉ hướng gỗ tới từng địa danh, cột mốc km lịch sử, ghế đá công viên ven sông, thùng rác gỗ du lịch, trụ cứu hỏa cổ, hệ thống dây điện ẩn ngầm/treo đèn kiểu phố cổ, ổ gà nước mưa phản chiếu, gờ giảm tốc trước Chùa Cầu, đường ưu tiên xe đạp/ván trượt, cầu treo tre mini, quảng trường trung tâm lát đá hoa cương, chiếu nghỉ ngắm cảnh bờ Nam, đê chắn sóng bờ sông, cầu tàu phao nổi, lan can xích đồng bến tàu, bản đồ đường tại ngã tư, đèn dẫn lối thấp sát mặt đất, lối đi cho xe lăn/dốc thoải, mái che dọc hẻm tránh mưa, đường rải sỏi sân vườn nhà riêng, lối đá bước qua ao sen.

## 3. KIẾN TRÚC NHÀ CỔ, MẶT SAU & ĐỊA DANH (101–150)
- [x] 101. Nhà cổ tường vàng nghệ + mái ngói âm dương `InstancedMesh`
- [x] 102. Cửa gỗ bức bàn, ban công gỗ, đầu hồi giật cấp
- [x] 103. 18+ căn nhà cổ dọc phố chính & Bạch Đằng Đông–Tây
- [x] 104. Cửa sổ & mái hiên mặt sau cho dãy nhà (không còn tường trống!)
- [x] 105. Sân Khấu Hát Bài Chòi mái ngói âm dương 2 tầng
- [x] 106. Đình Ngắm Trăng Sông Hoài mái 2 tầng
- [x] 107. Sân Nhà Riêng 3D có nội thất đặt/cất được
- [x] 108. 3 Gian Hàng Chợ Đêm Bạch Đằng có biển hiệu thư pháp vàng
- [ ] 109–150. Hội Quán Phúc Kiến, Hội Quán Quảng Đông, Nhà Cổ Quân Thắng, Bảo Tàng Gốm Sứ, Chợ Hội An có mái vòm lớn, Giếng Bá Lễ, Thư viện Hội An, Xưởng lụa thủ công, Tiệm làm đèn lồng thực tế bước vào trong được, Nội thất đầy đủ tầng 1 cho 10 nhà cổ, cầu thang gỗ lên ban công tầng 2, rêu phong bám chân tường ngẫu nhiên, vết loang thời gian PBR, ống máng xối đồng, cửa sổ mắt cửa gỗ xoay được, bảng hiệu gỗ khắc tay 20+ cửa tiệm, hàng rào tre trước nhà vùng ven, nhà chòi canh ruộng lúa, đình làng cổ phía Tây, chùa cổ ngoại ô, xưởng đóng thuyền gỗ, lò gốm Thanh Hà, giàn mướp/bầu sân sau, chum nước mưa đất nung, sân phơi lụa nhiều màu, cổng ngõ vòm rêu xanh, mái hiên ngói phụ chống mưa, đèn lồng gỗ treo dưới hiên tự đung đưa, bàn thờ ông địa/nhang khói nhẹ (tùy chọn), bình phong gỗ chạm khắc, bậc thềm đá ong, chuông gió tre kêu theo gió, ống khói bếp củi, tường gạch lộ vữa, giếng trời giữa nhà ống, hồ cá koi sân trong, chậu cảnh bonsai trước cửa, cờ hội ngũ sắc dịp lễ, đèn pha rọi kiến trúc ban đêm.

## 4. CÂY XANH, HOA GIẤY, RUỘNG LÚA, AO SEN & THIÊN NHIÊN (151–200)
- [x] 151. Cây đa / cây xanh nhiệt đới dọc phố
- [x] 152. Giàn hoa giấy hồng rực (`InstancedMesh`)
- [x] 153. Cánh đồng lúa xanh vùng ven Đông–Tây
- [x] 154. Hàng dừa nhiệt đới cao vút (`InstancedMesh`)
- [x] 155. Rặng tre làng quê dọc tường bao
- [x] 156. Ao sen ven làng có lá sen & hoa sen hồng
- [x] 157. Bụi hoa dại & thảm cỏ nhiều sắc độ
- [ ] 158–200. Lúa đung đưa theo gió bằng vertex shader, bèo tây trôi trên ao, cá koi bơi trong ao sen, hoa phượng đỏ nở mùa hè, cây sứ cổ thụ, cây chuối vườn sau, vườn rau Trà Quế có luống xanh, giàn bí ngô/dưa leo, cây tre lắc lư theo gió, hoa súng tím, lá rụng mùa thu, rêu bám đá bờ sông, cỏ lau đung đưa ven đê, dương xỉ quanh giếng, chậu lan treo hiên nhà, cây mai vàng ngày Tết, cây đào hồng, hàng rào dâm bụt, bụi sả/rau thơm, gốc đa có rễ phụ buông xuống, tán lá bóng đổ loang lổ, cây cao su/phi lao xa chân trời, núi Ngũ Hành Sơn mờ xa ở đường chân trời, cồn cát ven sông, đá cuội suối, mảng bùn ướt ven nước, nấm nhỏ sau mưa, tổ chim trên cành, bướm đậu lên hoa giấy, ong bay quanh luống hoa, ếch nhảy ở bờ ao, cá nhảy tạo vòng gợn sóng, lục bình nở tím, tán cây đổi màu nhẹ theo mùa, lá dừa phản chiếu nắng chiều, cành hoa giấy rung khi va chạm, bóng cây lay động trên tường vàng, âm thanh lá xào xạc theo gió, vườn cây ăn trái (xoài/bưởi/khế), rừng dừa nước Bảy Mẫu mini phía Đông.

## 5. NHÂN VẬT, TRANG PHỤC & BIỂU CẢM (201–250)
- [x] 201–215. Hệ thống model 3D, đổi trang phục, Nón lá, Emote Vẫy/Nhảy/Chụp ảnh, Quick Chat 3D trên đầu, Danh hiệu VIP 3D, hoạt ảnh đi/chạy/đứng mượt.
- [ ] 216–250. Tùy chỉnh màu tóc/mắt/da/chiều cao, 30+ bộ trang phục (Áo dài nam/nữ, Bà ba, Yukata, Vest, Váy vintage), ba-lô/cánh/mặt nạ/kính râm, ngồi ghế/nằm võng, cưỡi thú/bế pet, anim leo cầu thang, anim bơi dưới nước, anim trượt té hài hước, anim cầm ô khi trời mưa, anim quạt nan khi trời nắng, biểu cảm buồn/cười/ngạc nhiên/giận, bộ nhảy TikTok 5 điệu, đồng bộ nét mặt, tủ đồ thử trực tiếp xoay 360°, lưu 5 bộ phối đồ (presets).

## 6. PHƯƠNG TIỆN, VẬN ĐỘNG & DI CHUYỂN (251–300)
- [x] 251–258. Ván trượt 3D (`1.45x`), Xe đạp cổ Hội An (`1.75x`, có giỏ & chuông), Xe máy điện (`2.1x`, có đèn pha), Thuyền gỗ chèo Sông Hoài 3D (có đèn mũi & mái chèo), bánh xe quay theo tốc độ.
- [ ] 259–300. Xe xích lô người chơi tự lái chở bạn bè, thuyền thúng xoay tròn, xe điện du lịch phố cổ, ván lướt sóng mini, giày patin, bóng bay bay lơ lửng, dù lượn mini, ô tô cổ trưng bày, tốc độ tăng dần/phanh êm (drift), vệt bụi bánh xe, âm thanh động cơ điện/tiếng xích xe đạp, đèn xi-nhan & đèn hậu, bóp còi, đậu xe cố định trên vỉa hè, cửa hàng nâng cấp động cơ & sơn màu xe, bảng xăng/năng lượng xe, nhảy trick xoay 360° trên ván trượt, đường đua xe đạp ven sông tính giờ.

## 7. CÂU CÁ, BẮT BỌ, ĐÀO KHO BÁU & SINH VẬT (301–350)
- [x] 301–318. Câu cá 3D (cần tre/carbon/rồng, phao rung, 8 loài cá, túi cá, sổ tay), bắt bọ 3D (vợt 3D vung, 5 loài bọ, túi bọ), đào kho báu bờ sông (xẻng 3D vung, 6 điểm đào).
- [ ] 319–350. Mở rộng 40+ loài cá sông/ao/biển, 25+ loài côn trùng theo giờ ngày/đêm, minigame kéo căng dây câu, cá kéo thuyền trôi, mồi câu đặc biệt (mồi giun/tép/hoa đăng), kỷ lục kích thước kg/cm, trưng bày cá sống trong bể cá nhà riêng, bắt cua/ốc ven bờ, nhổ củ/thu hoạch rau Trà Quế, lồng đèn đom đóm bỏ túi, máy dò kim loại tìm cổ vật Champa.

## 8. THÚ CƯNG, ĐỘNG VẬT & CHĂM SÓC (351–400)
- [x] 351–360. 3 thú cưng 3D (Shiba, Mèo, Rùa), chạy theo mượt, vuốt ve/cho ăn, tim 3D bay lên, hào quang vàng VIP khi thân thiết >= 3.
- [ ] 361–400. 15+ loài pet (Corgi, Mèo Anh, Thỏ, Vịt vàng, Cá vàng bay, Rồng con), ấp trứng pet bí ẩn, đổi tên pet hiển thị 3D, nhà cho pet & bát ăn sân nhà, huấn luyện pet làm trò (ngồi/nhảy/bắt tay), pet nhặt sao rơi tự động, gà/vịt đi lang thang sân nhà quê, chó/mèo địa phương nằm ngủ dưới hiên, trâu gặm cỏ ven ruộng lúa, cá chép bơi thành đàn dưới sông.

## 9. CỬA HÀNG, KINH TẾ, CHỢ ĐÊM & ẨM THỰC (401–450)
- [x] 401–415. 5 điểm tương tác Cửa Hàng 3D `[E]`, Tiền Sao ⭐, Đá Quý 💎, Quà Online, Vòng Quay May Mắn, Nước Mót / Bánh Mì Phượng / Cao Lầu 3D cầm tay (+25% tốc độ), Nội thất sân nhà riêng.
- [ ] 416–450. Tự mở sạp bán hàng kiếm Sao, trả giá với chủ tiệm NPC, 25+ món ăn đường phố Hội An (Mì Quảng, Hoành thánh, Chè bắp, Cà phê muối...), minigame tự pha Nước Mót & nướng bánh, hóa đơn giảm giá giờ vàng, đấu giá cổ vật hiếm, sổ thu chi tài chính, gửi tiết kiệm nhận lãi Sao, nhiệm vụ giao hàng đồ ăn bằng xe đạp.

## 10. NHÀ RIÊNG, XÂY DỰNG & NỘI THẤT (451–500)
- [x] 451–456. Sân nhà riêng 3D đầu phố, mua & bật/tắt 4 món nội thất 3D (bàn trà, đèn lồng, chậu hoa giấy, bể cá có cá bơi).
- [ ] 457–500. Bước hẳn vào nội thất nhà riêng 2 tầng, chế độ kéo-thả/xoay/chồng đồ tự do (Grid Snap), 80+ món nội thất gỗ Hội An, thay đổi giấy dán tường/sàn gạch bông, treo ảnh chụp màn hình Album lên tường nhà, mở tiệc mời NPC/bạn bè đến chơi & chấm điểm, nâng cấp mở rộng vườn sau/hồ cá koi.

## 11. HỆ THỐNG NPC SỐNG ĐỘNG & AI (501–550)
- [x] 501–524. 24+ NPC đa dạng (du khách, cặp chụp hình, cặp trò chuyện, trẻ em, chủ tiệm, nghệ sĩ Bài Chòi, khách Chợ Đêm, người ngắm trăng), tuần tra & trò chuyện `[E]`.
- [ ] 525–550. 50+ NPC theo lịch trình sáng–trưa–tối, NPC tự che ô khi trời mưa, NPC tự tìm ghế ngồi nghỉ, NPC xích lô đón khách theo tuyến, nhóm múa lân dịp lễ hội, ông đồ viết thư pháp tặng chữ, nghệ nhân làm đèn lồng tại chỗ, phản ứng vẫy tay lại khi người chơi Emote, điểm thân thiện từng NPC mở khóa nhiệm vụ mật.

## 12. MINI-GAME, LỄ HỘI & SỰ KIỆN (551–600)
- [x] 551–562. Đêm Hoa Đăng rực sáng tự động từ 18:00, tự tay thả Hoa Đăng, Tìm 5 Đèn Lồng Vàng, 7 Rương Kho Báu 3D, Đố vui Ông Đồ, Pháo hoa 3D, Vòng Quay May Mắn.
- [ ] 563–600. Mini-game Đập Niêu, Ô Ăn Quan, Bịt Mắt Bắt Dê, Đua Thuyền Sông Hoài, Hát Bài Chòi đoán quân cờ, Thử thách tìm mèo phố cổ, Bắn đèn lồng bay, Cuộc thi câu cá cuối tuần, Lễ hội Trung Thu rước đèn, Tết Nguyên Đán có pháo hoa lớn & cây nêu, Bảng xếp hạng mini-game.

## 13. CHỤP ẢNH, QUAY PHIM & SÁNG TẠO (601–650)
- [x] 601–608. Photo Mode (`P`), 4 bộ lọc màu, khung *"Tôi ❤️ Hội An"*, flash, tải PNG trực tiếp, Album ảnh lưu tự động.
- [ ] 609–650. Camera tự do (Free Drone Cam), xóa phông (Depth of Field), chọn tư thế tạo dáng khi chụp, dán sticker 3D/chữ thư pháp lên ảnh, quay clip ngắn GIF/MP4 ngay trong trình duyệt, tạo thiệp bưu thiếp Hội An gửi bạn bè, bộ sưu tập 100 góc check-in đẹp nhất.

## 14. NHIỆM VỤ, THÀNH TÍCH & CỐT TRUYỆN (651–700)
- [x] 651–660. Nhiệm vụ hàng ngày, thanh tiến trình, nhận thưởng Sao/Đá Quý, dẫn đường 3D, theo dõi rương & đèn lồng vàng.
- [ ] 661–700. Tuyến cốt truyện chính *"Hành trình Tìm Lại Báu Vật Thương Cảng"*, 50+ thành tích dài hạn, hệ thống cấp độ (Level & XP), Pass mùa lễ hội (Season Pass miễn phí), nhiệm vụ bí mật chỉ xuất hiện lúc nửa đêm/trời mưa.

## 15. ÂM THANH, NHẠC NỀN & TIẾNG ĐỘNG (701–750)
- [x] 701–710. Web Audio API procedural SFX: bước chân, chuông xe đạp, tiếng nước thả hoa đăng, cắn câu, bắt cá theo độ hiếm, máy ảnh, pháo hoa, click UI, bật/tắt tiếng.
- [ ] 711–750. Nhạc nền đàn bầu/đàn tranh/acoustic Việt Nam nhẹ nhàng, tiếng nước vỗ bờ sông Hoài liên tục theo khoảng cách, tiếng dế kêu ban đêm, tiếng chim hót buổi sáng, tiếng rao đêm phố cổ, tiếng mưa rơi trên mái ngói, thanh trượt riêng nhạc nền/SFX/giọng nói.

## 16. MULTIPLAYER & KẾT NỐI CỘNG ĐỒNG (751–800)
- [ ] 751–800. Máy chủ WebSocket realtime, đồng bộ vị trí/xe/pet/emote/chat của nhiều người chơi, phòng riêng bằng Room Code, danh sách bạn bè, tặng quà/giao dịch, thi câu cá trực tuyến, chụp ảnh nhóm, tiệc tại Nhà Riêng.

## 17. TÍCH HỢP HỆ SINH THÁI WAYFARE (801–850)
- [ ] 801–850. Đăng nhập JWT tài khoản Wayfare, đồng bộ tên/avatar/Sao vào MySQL Backend, đăng ảnh check-in thẳng lên cộng đồng Wayfare, liên kết địa điểm thực tế `/places/:id`, quét QR Passport nhận quà, bảng xếp hạng toàn hệ thống.

## 18. BẢN ĐỒ, ĐIỀU HƯỚNG & CAMERA (851–900)
- [x] 851–862. Bản đồ 2D (`M`), chọn địa danh dẫn đường, góc nhìn 1 & 3 (`V`), camera giảm chấn chống rung khi di chuyển, raycast chống xuyên tường, phím cảm ứng Mobile.
- [ ] 863–900. Minimap tròn góc màn hình luôn xoay theo hướng nhìn, dịch chuyển nhanh (Fast Travel) tới từng khu vực, zoom camera mượt bằng con lăn chuột, camera điện ảnh (Cinematic Orbit) ở Menu chính, la bàn phương hướng Đông–Tây–Nam–Bắc.

## 19. UI/UX, HỖ TRỢ ĐA NỀN TẢNG & NGÔN NGỮ (901–950)
- [x] 901–910. Giao diện tiếng Việt đồng bộ, HUD gọn gàng, Toast phản hồi, Main Menu chọn khung giờ, hướng dẫn phím tắt (`H`), responsive mobile/tablet.
- [ ] 911–950. Chuyển đổi ngôn ngữ Tiếng Việt / Anh / Nhật / Hàn, chế độ người mù màu, tùy chỉnh phím tắt, hướng dẫn tân thủ tương tác (Tutorial), chế độ ẩn toàn bộ UI (`F1`), thanh tìm kiếm nhanh vật phẩm.

## 20. HIỆU NĂNG, ĐỒ HỌA NÂNG CAO & BẢO MẬT (951–1000)
- [x] 951–965. Bảng theo dõi hiệu năng (`F3`), 3 mức đồ họa, Adaptive DPR, `InstancedMesh`, LOD `<Detailed>`, culling NPC 34m, selector `usePlayTogetherSelector` tránh re-render, cache PBR material, ErrorBoundary, lưu bền vững `localStorage`.
- [ ] 966–1000. Code-splitting tải dần từng khu vực, nén texture KTX2/Basis, WebGPU renderer sẵn sàng, bake lightmap cho toàn bộ phố cổ, shadow cascade (CSM), SSAO / Bloom nhẹ tối ưu, xuất/nhập file save JSON, chống gian lận dữ liệu khi nối backend.
