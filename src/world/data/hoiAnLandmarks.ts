import type { LandmarkSpec } from '../../types/game';

export const HOI_AN_LANDMARKS: LandmarkSpec[] = [
  {
    id: 'nha-co-tan-ky',
    name: 'Nhà Cổ Tấn Ký',
    category: 'Kiến trúc Di sản',
    position: [-5.4, 0.15, 26],
    radius: 4.5,
    summary:
      'Ngôi nhà cổ hơn 200 năm tuổi, biểu tượng giao thoa kiến trúc Việt – Nhật – Hoa ngay giữa lòng phố cổ.',
    history:
      'Được xây dựng vào cuối thế kỷ XVIII bởi gia tộc họ Lê, Nhà Cổ Tấn Ký là một trong những nhà ống thương mại cổ nguyên vẹn nhất tại Hội An. Kết cấu gỗ lim chạm khắc tinh xảo không dùng đinh sắt mà liên kết hoàn toàn bằng mộng gỗ.',
    funFacts: [
      'Thanh xà nhà khắc họa hình ảnh "chồng rường giả thủ" cùng 5 quả đào tượng trưng cho Ngũ phúc.',
      'Mặt tiền hướng ra phố buôn bán, mặt hậu thông ra bến sông Hoài để thuận tiện giao thương.',
      'Được công nhận là Di tích Lịch sử – Văn hóa cấp Quốc gia từ năm 1990.',
    ],
    accentColor: '#D97706',
    badgeTitle: 'Người Giữ Hồn Nhà Cổ',
  },
  {
    id: 'khu-pho-den-long',
    name: 'Khu Phố Đèn Lồng',
    category: 'Không gian Văn hóa',
    position: [0, 0.05, 10],
    radius: 4.6,
    summary:
      'Trục đường rực rỡ sắc màu với hàng chục dải đèn lồng lụa thủ công đung đưa dưới mái ngói âm dương.',
    history:
      'Nghề làm đèn lồng Hội An có truyền thống hàng trăm năm, gắn liền với thương cảng Faifo sầm uất. Mỗi chiếc đèn khung tre bọc lụa tơ tằm mang thông điệp cầu bình an, may mắn và sum vầy.',
    funFacts: [
      'Đèn lồng Hội An có nhiều dáng cổ điển: hình tròn, hình tỏi, hình lục giác, hình kim cương.',
      'Khi hoàng hôn buông xuống, cả dãy phố thắp sáng tạo nên khung cảnh lung linh huyền ảo.',
    ],
    accentColor: '#E11D48',
    badgeTitle: 'Thợ Săn Ánh Sáng',
  },
  {
    id: 'cho-hoi-an',
    name: 'Góc Chợ & Ẩm Thực Phố Cổ',
    category: 'Đời sống & Ẩm thực',
    position: [5.4, 0.15, 4.5],
    radius: 4.5,
    summary:
      'Không gian ẩm thực và hàng quán mộc mạc nơi du khách thưởng thức Cao Lầu, Mì Quảng và nước Mót thảo mộc.',
    history:
      'Dọc các tuyến phố Trần Phú và Nguyễn Thái Học, những gian hàng truyền thống dưới mái hiên cổ luôn giữ nhịp sống hiền hòa của thương cảng xưa với hương vị đặc trưng miền Trung.',
    funFacts: [
      'Sợi Cao Lầu truyền thống được chế biến công phu với nước giếng Bá Lễ và tro củi Cù Lao Chàm.',
      'Người bán hàng thường bày sạp gỗ ngay dưới hiên nhà ống có mái che vươn rộng.',
    ],
    accentColor: '#EA580C',
    badgeTitle: 'Thực Khách Sành Điệu',
  },
  {
    id: 'chua-cau',
    name: 'Chùa Cầu (Lai Viễn Kiều)',
    category: 'Biểu tượng Hội An',
    position: [0, 0.1, -43.8],
    radius: 4.8,
    summary:
      'Cây cầu có mái che độc đáo bắc qua con lạch nhỏ thông ra sông Hoài, biểu tượng lịch sử của đô thị cổ Hội An.',
    history:
      'Được các thương nhân Nhật Bản khởi dựng vào đầu thế kỷ XVII và chúa Nguyễn Phúc Chu ban tên "Lai Viễn Kiều" (cầu đón khách phương xa) vào năm 1719. Bên hông cầu có ngôi miếu nhỏ thờ Bắc Đế Trấn Võ.',
    funFacts: [
      'Chùa Cầu dài khoảng 18 mét, nổi bật với mái ngói âm dương cong vút và phần miếu nhô ra cạnh hông.',
      'Hình ảnh Chùa Cầu được in trang trọng trên tờ tiền polymer 20.000 VNĐ của Việt Nam.',
    ],
    accentColor: '#B91C1C',
    badgeTitle: 'Khách Phương Xa',
  },
  {
    id: 'song-hoai',
    name: 'Bờ Sông Hoài & Bến Thuyền',
    category: 'Cảnh quan Sông nước',
    position: [4.5, 0.05, -60.5],
    radius: 5.2,
    summary:
      'Dòng sông thơ mộng gắn liền với những chuyến thuyền gỗ đèn hoa đăng và nhịp thở thương cảng Faifo.',
    history:
      'Sông Hoài (một nhánh của sông Thu Bồn) từng là tuyến đường thủy huyết mạch đón thuyền buôn từ khắp châu Á và châu Âu cập bến Hội An từ thế kỷ XVI–XVII.',
    funFacts: [
      'Mỗi buổi tối, du khách thường đi thuyền gỗ trên sông Hoài và thả hoa đăng cầu bình an.',
      'Từ bờ kè sông Hoài có thể phóng tầm mắt ngắm trọn dãy phố cổ rêu phong và Chùa Cầu.',
    ],
    accentColor: '#0D9488',
    badgeTitle: 'Lữ Khách Sông Hoài',
  },
];

export function getQuestRewardBadge(discoveredCount: number, total: number): string {
  if (discoveredCount >= total) return 'Đại Sứ Di Sản Hội An';
  if (discoveredCount >= 3) return 'Nhà Thám Hiểm Phố Cổ';
  if (discoveredCount >= 1) return 'Du Khách Khởi Hành';
  return 'Chưa có huy hiệu';
}


export function getNextTourLandmark(discoveredIds: string[]): LandmarkSpec | null {
  for (const lm of HOI_AN_LANDMARKS) {
    if (!discoveredIds.includes(lm.id)) {
      return lm;
    }
  }
  return null;
}
