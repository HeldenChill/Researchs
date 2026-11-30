// Hand copy of .cursor/plans/implement/2026-11-26-sandworm-rung01.md. If they differ, the plan wins.
// The last leaf of each path: which part of the logical space theory the task builds or checks.
export type Part = 'V' | 'S' | 'A' | 'O' | 'W' | 'Y' | 'check';
export type Leaf = {part: Part; text: string};

export const PARTS: {part: Part; symbol: string; name: string}[] = [
  {part: 'V', symbol: '𝒱', name: "Từ vựng"},
  {part: 'S', symbol: '𝒮', name: "Trạng thái"},
  {part: 'A', symbol: '𝒜', name: "Hành động"},
  {part: 'O', symbol: 'Ô', name: "Toán tử"},
  {part: 'W', symbol: 'Ω', name: "Điều kiện kết thúc"},
  {part: 'check', symbol: '✓', name: "Mốc duyệt và nguyên tắc"},
  {part: 'Y', symbol: 'Y', name: "Thông tin người chơi thấy"},
];

// Progress recorded in the plan on 2026-11-26. G1 and G2 come from the owner's replies.
export const RECORDED = ['G1', 'G2', 'T0', 'T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T8', 'T9', 'T10', 'T11', 'T12', 'T13', 'T14'];

export const LEAVES: Record<string, Leaf> = {
  G1: {part: 'check', text: "P1 · Xác nhận giả định rung 1"},
  G2: {part: 'check', text: "L10 · Duyệt bảng thông số"},
  G3: {part: 'check', text: "L14 · Duyệt ngưỡng đo trước khi chạy"},
  G4: {part: 'check', text: "L12 · Duyệt kết quả rung 1"},
  T0: {part: 'check', text: "L11 · Ghi nhận điểm xuất phát"},
  T1: {part: 'V', text: "Khai báo và kiểm tra cấu hình"},
  T2: {part: 'check', text: "L10 · Tính bảng năng lực tiếp nhận"},
  T3: {part: 'S', text: "Lưu trạng thái, seed và bất biến"},
  T4: {part: 'O', text: "S0 · Đưa thức ăn vào miệng"},
  T5: {part: 'O', text: "O5 · Di chuyển giữa miệng và bể"},
  T6: {part: 'O', text: "O6 · Nhặt và đặt thức ăn"},
  T7: {part: 'O', text: "O18 · Vá lỗ thủng bằng tay"},
  T8: {part: 'O', text: "O14 · Tiêu hóa song song"},
  T9: {part: 'O', text: "O16 · Cho thức ăn bị bỏ quên tạo lỗ thủng"},
  T10: {part: 'O', text: "O19, O17 · Tính hao hunger và sát thương"},
  T11: {part: 'W', text: "P4 · Ghép thứ tự bước và kiểm tra kết thúc"},
  T12: {part: 'A', text: "Tạo bot thành viên"},
  T13: {part: 'check', text: "L16 · Đo tải và khóa lượt quét chờ duyệt"},
  T14: {part: 'check', text: "P3 · Chạy hai kịch bản kiểm chứng"},
  T15: {part: 'check', text: "P6 · Quét các bộ thông số"},
  T16: {part: 'check', text: "Kiểm tra và ghi kết quả"},
};

export type PlanTask = {
  id: string;
  title: string;
  goal: string;
  after: string[];
  covers?: string;
  relies?: string;
  proof: string;
  checks?: string[];
};
export type PlanBranch = {name: string; mine?: boolean; tasks?: PlanTask[]; branches?: PlanBranch[]};

export type WorkGraphSpec = {
  id: string;
  label: string;
  rootTitle: string;
  rootSub: string;
  first: string;
  storageKey: string;
  recorded: string[];
  leaves: Record<string, Leaf>;
  plan: PlanBranch[];
};

export const CREW1_LEAVES: Record<string, Leaf> = {
  CG1: {part: 'check', text: "P1 · Duyệt thao tác và luật chơi của Crew"},
  CG2: {part: 'check', text: "L12 · Duyệt lượt chơi thử Crew"},
  CT1: {part: 'V', text: "Khai báo thông số Crew"},
  CT2: {part: 'S', text: "Crew Save Data"},
  CT3: {part: 'A', text: "Hành vi của Crew"},
  CT4: {part: 'O', text: "O5 · Đi và chạy khi mang đồ"},
  CT5: {part: 'O', text: "O6 · Nhặt, thả và đổi Slot"},
  CT6: {part: 'O', text: "O7 · Ném vật qua phòng"},
  CT11: {part: "O", text: "Khiêng đôi và dùng xe đẩy"},
  CT7: {part: 'O', text: "O8 · Xử lý vấp ngã và choáng"},
  CT8: {part: 'O', text: "O18 · Vá vết thương cho worm"},
  CT12: {part: "O", text: "Crew nhận Damage"},
  CT10: {part: 'W', text: "Ghép luật và chạy thử Crew"},
};

export const CREW1_PLAN: PlanBranch[] = [
  {
    name: "Việc cần bạn duyệt",
    mine: true,
    tasks: [
      {
        id: 'CG1', title: "Duyệt thao tác và luật chơi của Crew", after: [],
        goal: "Duyệt thao tác, vận chuyển và các tình huống Crew nhận Damage theo GD.",
        covers: "P1 · Phạm vi và cơ sở",
        proof: "Duyệt các nhóm hành vi theo GD §3.2–3.6 và ghi lại các chi tiết cần chốt.",
        checks: [
          "Crew di chuyển 8 hướng, giữ Shift để Sprint. Va phụ kiện Vô cơ hoặc khối nghiền lớn khi Sprint có thể làm rơi vật đang cầm.",
          "Hai Slot với một vật đang cầm. Crew có thể nhặt, thả, ném vòng cung, khiêng đôi và dùng Tool.",
          "Vá vết thương cho worm bằng Bio-Sprayer. Quái tấn công, rơi vào Hố Axit và Axit tràn có thể gây Damage cho Crew.",
        ],
      },
      {
        id: 'CG2', title: "Duyệt lượt chơi thử Crew", after: ['CT10'],
        goal: "Xem lượt chạy hoàn chỉnh và đánh giá các thao tác của Crew.",
        covers: "L12 · Lên rung hoặc dừng",
        proof: "Xác nhận các thao tác Crew, phối hợp vận chuyển và các nguồn Damage theo GD §3.2–3.6.",
      },
    ],
  },
  {
    name: "Thông số Crew",
    tasks: [
      {
        id: 'CT1', title: "Khai báo thông số Crew", after: ['CG1'],
        goal: "Đưa thông số vào cấu hình để luật đọc được theo thuộc tính.",
        covers: "Luật đọc thông số vật phẩm",
        relies: "Phạm vi CG1",
        proof: "Kiểm tra thông số hợp lệ và đối chiếu các giá trị Demo.",
        checks: [
          "Thông số Demo trong HTML GD: đi bộ 100%, Sprint 145%, vác nặng solo khoảng 45% và khiêng đôi khoảng 85%.",
          "Crew có 100 HP trong Demo. Choáng do vấp khoảng 0,8–1,2 giây.",
          "Cấu hình tốc độ vá bằng Bio-Sprayer và thông số ném vòng cung theo bản thử.",
        ],
      },
      {
        id: 'CT2', title: "Crew Save Data", after: ['CT1'],
        goal: "Khai báo trạng thái Crew và bộ kiểm tra trạng thái hợp lệ.",
        covers: "S2 · Trạng thái Crew, IV4 · Một vật mỗi Slot, L5 · Giá trị dẫn xuất",
        relies: "Cấu hình CT1",
        proof: "Kiểm tra đúng hai Slot, Slot đang chọn hợp lệ, HP trong giới hạn và thời gian choáng không âm.",
        checks: [
          "Lưu vị trí, vận tốc, HP, hai Slot, Slot đang chọn, thời gian choáng và hướng ngắm.",
          "Tính tốc độ hiện tại từ chế độ di chuyển và trạng thái vận chuyển.",
        ],
      },
    ],
  },
  {
    name: "Thao tác trong khoang",
    branches: [
      {
        name: "Di chuyển và vấp ngã",
        tasks: [
          {
            id: 'CT3', title: "Hành vi của Crew", after: ['CT2'],
            goal: "Ánh xạ điều khiển Crew cho di chuyển, hai Slot, thao tác theo ngữ cảnh và dùng Tool.",
            covers: "GD §3.5 · Điều khiển Crew",
            relies: "Trạng thái CT2",
            proof: "Kiểm tra từng input trong bản thử, gồm nhấn G và giữ G.",
            checks: [
              "WASD di chuyển 8 hướng, giữ Shift để Sprint. Crew không có Hop hoặc Dash.",
              "Chuột trái nhặt, khiêng đôi, tương tác trạm hoặc dùng Tool. Chuột phải Prime/ngắm khi đang cầm súng.",
              "Nhấn G để thả xuống sàn, giữ G để ném vòng cung. Q đổi Slot theo Markdown và HTML portable. Dashboard full đặt đổi Slot ở Tab và dùng Q xoay camera.",
            ],
          },
          {
            id: 'CT4', title: "Đi và chạy khi mang đồ", after: ['CT2', 'CT3'],
            goal: "Di chuyển Crew 8 hướng ở góc nhìn 3D isometric và giảm tốc khi Crew vác đồ nặng.",
            covers: "O5 · Di chuyển thành viên",
            relies: "Thông số CT1 và Slot đang chọn ở CT2",
            proof: "So tốc độ đi bộ, Sprint và vác nặng solo trong bản thử.",
            checks: [
              "Giữ Shift để Sprint. Áp dụng tốc độ solo theo loại vật nặng đang vận chuyển.",
              "Khiêng đôi và xe đẩy được kiểm tra ở CT11.",
            ],
          },
          {
            id: 'CT7', title: "Xử lý vấp ngã và choáng", after: ['CT4', 'CT5'],
            goal: "Xử lý vấp khi Crew đang Sprint và va vào phụ kiện Vô cơ hoặc khối nghiền lớn nằm trên sàn.",
            covers: "O8 · Vấp ngã",
            relies: "Sprint CT4 và vật đang cầm CT5",
            proof: "Đi bộ qua vật không kích hoạt luật vấp do Sprint. Khi vấp, Crew choáng khoảng 0,8–1,2 giây và rơi vật đang cầm.",
            checks: [
              "Giữ nguyên vật ở Slot còn lại.",
            ],
          },
        ],
      },
      {
        name: "Cầm đồ, vá vết thương cho worm và nhận Damage",
        tasks: [
          {
            id: 'CT5', title: "Nhặt, thả và đổi Slot", after: ['CT2', 'CT3'],
            goal: "Quản lý hai Slot của Crew và vật đang cầm.",
            covers: "GD §3.5 · Hai Slot và Drop",
            relies: "Hai Slot và Slot đang chọn ở CT2",
            proof: "Nhặt và đổi Slot giữ đúng vật ở từng Slot. Nhấn G thả đúng vật đang cầm xuống sàn.",
            checks: [
              "Dùng chuột trái để nhặt theo ngữ cảnh. Mỗi Slot chứa tối đa một vật hoặc Tool.",
              "Đổi Slot đang dùng bằng Q theo bản portable. Nhấn G chỉ thả vật đang cầm.",
            ],
          },
          {
            id: 'CT6', title: "Ném vật qua phòng", after: ['CT5'],
            goal: "Giữ G để ném vật đang cầm theo vòng cung vào Hố Axit hoặc chuyền cho Crew khác.",
            covers: "O7 · Vật lý trong khoang",
            relies: "Vật đang cầm từ CT5",
            proof: "Vật rời Slot đang dùng và có thể chạm sàn, vào Hố Axit hoặc được Crew khác đón để ném tiếp.",
            checks: [
              "Tính quỹ đạo theo hướng ném và xử lý điểm rơi.",
              "Kiểm tra đường chuyền qua hành lang và cú ném vào Hố Axit.",
            ],
          },
          {
            id: 'CT11', title: "Khiêng đôi và dùng xe đẩy", after: ['CT4', 'CT5', 'CT6'],
            goal: "Cho hai Crew cùng giữ hai đầu khối nặng hoặc dùng xe đẩy chở nhiều vật.",
            covers: "GD §3.3A, §3.6",
            proof: "So vác solo và khiêng đôi. Thử quăng khối vào Axit, xe lật khi rung và đồng đội dọn đường.",
            checks: [
              "Crew đang ôm đồ nặng cần đồng đội xử lý vật cản hoặc quái. Xe đẩy có thể chuyển vật tới Axit hoặc Hậu môn.",
            ],
          },
          {
            id: 'CT8', title: "Vá vết thương cho worm", after: ['CT3', 'CT5'],
            goal: "Dùng Bio-Sprayer (Súng phun thuốc) để làm lành vết thủng thành ruột.",
            covers: "O18 · Vá vết thương cho worm",
            relies: "Dùng Tool theo CT3 và CT5",
            proof: "Khi chữa xong, vết thủng biến mất và worm hết nhận DPS từ vết đó.",
            checks: [
              "Dùng Bio-Sprayer lên vết thủng trong phòng.",
              "Xóa lỗ thủng khỏi phòng khi đã chữa trị xong.",
            ],
          },
          {
            id: 'CT12', title: "Crew nhận Damage", after: ['CT4'],
            goal: "Trừ HP Crew khi bị quái tấn công, rơi vào Hố Axit, hoặc đứng trong vùng Axit tràn.",
            covers: "GD §3.2, §3.3C, §3.5",
            proof: "Mỗi nguồn Damage tác động đúng mục tiêu. Crew đứng gần vết thủng vẫn giữ HP, vết thủng làm giảm HP worm.",
          },
        ],
      },
    ],
  },
  {
    name: "Ghép luật và chạy thử",
    tasks: [
      {
        id: 'CT10', title: "Ghép luật và chạy thử Crew", after: ['CT4', 'CT6', 'CT7', 'CT8', 'CT11', 'CT12'],
        goal: "Chạy thử điều khiển, vận chuyển và xử lý sự cố trong khoang.",
        covers: "GD §3.2–3.6 · Kiểm thử Crew",
        relies: "Các luật thành viên ở trên",
        proof: "Chạy kịch bản trên với cả Crew solo và cặp Crew. Kiểm tra HP Crew và HP worm riêng.",
        checks: [
          "Nhặt → đổi Slot → Sprint va khối lớn → rơi vật đang cầm → nhặt và ném vòng cung.",
          "Khiêng đôi hoặc dùng xe đẩy chuyển khối nặng. Thử rơi vào Axit và vá vết thủng bằng Bio-Sprayer.",
        ],
      },
    ],
  },
];

export const PLAN: PlanBranch[] = [
  {
    name: "Việc cần bạn duyệt",
    mine: true,
    tasks: [
      {
        id: 'G1', title: "Xác nhận giả định rung 1", after: [],
        goal: "Duyệt giả định của mô phỏng Rung 1. Các luật giản lược bên dưới dùng để đo tải và không áp dụng cho game đầy đủ.",
        proof: "Ghi nhận giả định được chấp thuận và điểm cần đổi.",
        checks: [
          "A-1: Claude triển khai, Gemini có thể theo cùng kế hoạch.",
          "A-2: TypeScript, Node 24, không thêm gói, thư mục prototypes/sandworm-coop.",
          "A-3: Nhánh này chứa việc bạn cần duyệt.",
          "A-4: Bể đầy từ chối thức ăn, vật rơi xuống sàn thay cho hàng chờ.",
          "A-5: Vật bị bỏ quên biến mất và tạo lỗ thủng.",
          "A-6: Vá bằng tay không, một ô tay, tiến độ lưu trên lỗ thủng.",
          "A-7: Khoang có hai điểm là miệng và bể acid, có thời gian đi bộ giữa chúng.",
        ],
      },
      {
        id: 'G2', title: "Duyệt bảng thông số", after: ['T2'],
        goal: "Kiểm tra có cả cấu hình vận hành được lẫn cấu hình thất bại, và khoảng vận hành có hợp lý.",
        proof: "Đọc results/rung0.md. Ghi giá trị cũ và mới nếu đổi thông số tạm.",
      },
      {
        id: 'G3', title: "Duyệt ngưỡng đo trước khi chạy", after: ['G1'],
        goal: "Chốt tiêu chí thành công trước khi đo. Điền approvedBy và approvedOn trong thresholds.json.",
        proof: "Cả hai trường được bạn điền. Quét tham số yêu cầu đủ hai trường.",
        checks: [
          "Mỗi lượt 6000 bước, bỏ 600 bước đầu, chạy 20 seed và cần 16 seed đồng thuận.",
          "Ổn định: sống sót, tải P95 tối đa 2 mỗi thành viên, tăng trưởng tối đa 1, rảnh 15–60%.",
          "Quá tải: mất hết máu, tăng trưởng trên 2 hoặc tải trên 4 mỗi thành viên.",
          "P1: Ít nhất 3 cấu hình ổn định liền kề.",
          "P2: Ít nhất 70% cấu hình còn lại thuộc nhóm rảnh hoặc quá tải.",
          "P3: Biên nằm trong 25% thay đổi khoảng cách giữa hai lượt thức ăn đến, tại 2 trong 3 độ dài đường đi.",
          "Hồi phục: Từ hunger 20%, ít nhất 16/20 seed đạt 50% và sống sót.",
          "Tải là tổng số thức ăn trên sàn và lỗ thủng đang mở.",
          "Rảnh là đứng chờ ở miệng khi hết việc. Đi bộ về vẫn tính là làm việc.",
        ],
      },
      {
        id: 'G4', title: "Duyệt kết quả rung 1", after: ['T16'],
        goal: "Đọc các dự đoán đạt và trượt rồi chọn lên rung 2, đổi luật hoặc dừng.",
        proof: "Ghi lại quyết định, kể cả khi dự đoán trượt.",
      },
    ],
  },
  {
    name: "Rung 0 · Tính thông số",
    tasks: [
      {id: 'T0', title: "Ghi nhận điểm xuất phát", after: ['G1'], goal: "Ghi trạng thái Git và phiên bản Node.", proof: "node --version bắt đầu bằng v24. Kế hoạch gốc yêu cầu thư mục đích chưa tồn tại."},
      {id: 'T1', title: "Khai báo và kiểm tra cấu hình", after: ['T0'], goal: "Định nghĩa kiểu dữ liệu, thông số tạm và bộ kiểm tra. Từ chối thức ăn không thể vừa bể.", covers: "Luật đọc thuộc tính", relies: "Q-24 · Giả định sức chứa tính theo kích thước", proof: "Chạy node --test."},
      {id: 'T2', title: "Tính bảng năng lực tiếp nhận", after: ['T1'], goal: "So nhu cầu ăn, nhịp thức ăn đến, tốc độ tiêu hóa và vận chuyển. Phân loại bất khả thi, thiếu ăn, quá tải hoặc ổn định.", covers: "Điều kiện đạt rung 0", relies: "Các thông số đang dùng là giá trị tạm", proof: "Chạy node --test rồi node src/numbers.ts để tạo results/rung0.md. Có ít nhất một cấu hình ổn định và một cấu hình thất bại."},
    ],
  },
  {
    name: "Rung 1 · Mô phỏng",
    branches: [
      {
        name: "Trạng thái",
        tasks: [
          {id: 'T3', title: "Lưu trạng thái, seed và bất biến", after: ['G2'], goal: "Khai báo dữ liệu lưu, tính giá trị dẫn xuất khi cần và phát hiện trạng thái bất hợp lệ.", covers: "IV2, IV3, IV4, IV10, IV12 · Dùng số nguyên", relies: 'A-4, A-6, A-7', proof: "Chạy node --test."},
        ],
      },
      {
        name: "Toán tử",
        tasks: [
          {id: 'T4', title: "Đưa thức ăn vào miệng", after: ['T3'], goal: "Tạo thức ăn theo khoảng thời gian ngẫu nhiên tái lập bằng seed.", covers: 'S0', relies: 'A-7', proof: "Chạy node --test."},
          {id: 'T5', title: "Di chuyển giữa miệng và bể", after: ['T3'], goal: "Đi giữa hai điểm. Vật đang cầm càng nặng thì đi càng chậm.", covers: 'O5', relies: 'A-7', proof: "Chạy node --test."},
          {id: 'T6', title: "Nhặt và đặt thức ăn", after: ['T3'], goal: "Mỗi thành viên cầm một vật. Đặt cạnh bể chỉ nạp vào bể khi còn chỗ.", covers: 'O6', relies: "SW-2 đã chốt. A-4, A-6, Q-24, Q-25, Q-27", proof: "Chạy node --test."},
          {id: 'T7', title: "Vá lỗ thủng bằng tay", after: ['T3'], goal: "Tay trống có thể vá. Lỗ giữ tiến độ và cộng đóng góp của hai thành viên.", covers: 'O18', relies: 'A-6', proof: "Chạy node --test."},
          {id: 'T8', title: "Tiêu hóa song song", after: ['T3'], goal: "Mọi vật đã vào bể cùng tiêu hóa và tăng hunger khi hoàn thành.", covers: 'O14', relies: "SW-2 đã chốt", proof: "Chạy node --test."},
          {id: 'T9', title: "Cho thức ăn bị bỏ quên tạo lỗ thủng", after: ['T3'], goal: "Thức ăn trên sàn tích tuổi và biến thành lỗ thủng. Nhặt lên thì tuổi tạm dừng.", covers: 'O16', relies: 'A-5, Q-16', proof: "Chạy node --test."},
          {id: 'T10', title: "Tính hao hunger và sát thương", after: ['T3'], goal: "Hunger giảm theo thời gian. Mỗi lỗ thủng làm mất máu worm.", covers: 'O19, O17', relies: "Hao cố định, chưa hồi máu", proof: "Chạy node --test."},
        ],
      },
      {
        name: "Thứ tự bước và bot",
        tasks: [
          {id: 'T11', title: "Ghép thứ tự bước và kiểm tra kết thúc", after: ['T4', 'T5', 'T6', 'T7', 'T8', 'T9', 'T10'], goal: "Ghép một hàm cập nhật. Lưu, tải và phát lại cho cùng kết quả. Lệnh ngẫu nhiên giữ các bất biến.", covers: "Điều kiện kết thúc, thứ tự bước và mọi bất biến", relies: "Thứ tự bước ở mục 6.5, Q-2", proof: "Chạy node --test."},
          {id: 'T12', title: "Tạo bot thành viên", after: ['T11'], goal: "Đo bot ưu tiên vá và dùng bot ưu tiên cho ăn làm đối chứng.", relies: "Bot đọc được toàn bộ trạng thái", proof: "Chạy node --test."},
        ],
      },
      {
        name: "Đo và ghi kết quả",
        tasks: [
          {id: 'T13', title: "Đo tải và khóa lượt quét chờ duyệt", after: ['T12'], goal: "Đo tải, tăng trưởng, tỷ lệ rảnh và phân loại lượt. Yêu cầu duyệt trước khi quét.", covers: "Đặc tả mục 7", relies: "Ngưỡng đang đề xuất", proof: "Chạy node --test."},
          {id: 'T14', title: "Chạy hai kịch bản kiểm chứng", after: ['T13'], goal: "Dùng chuỗi lệnh cố định để chứng minh cho ăn, bỏ quên và vá hoạt động.", covers: "P3 · Kịch bản kiểm chứng", proof: "Sau 9 bước, hunger là 1410. Lượt hai kết thúc với máu 986 và hunger 430."},
          {id: 'T15', title: "Quét các bộ thông số", after: ['T14', 'G3'], goal: "Chạy 162 cấu hình với 20 seed, báo đạt, trượt hoặc chưa thể đánh giá cho từng dự đoán.", covers: 'R1-P1, R1-P2, R1-P3, R1-V1', relies: "Ngưỡng đã được bạn duyệt", proof: "Chạy node src/sweep.ts với ngày hiện hành để ghi báo cáo."},
          {id: 'T16', title: "Kiểm tra và ghi kết quả", after: ['T15'], goal: "Ghi số test thực tế, khả năng tái lập và giới hạn vào README. Kiểm tra luật đọc thuộc tính vật.", proof: "Mỗi dòng có kết quả quan sát hoặc đánh dấu PENDING kèm lý do."},
        ],
      },
    ],
  },
];

export const WORM_LEAVES: Record<string, Leaf> = {
  WG1: {part: 'check', text: "P1 · Chốt phạm vi cho worm"},
  WG2: {part: 'check', text: "L12 · Duyệt lượt chạy thử worm"},
  WT1: {part: 'V', text: "Khai báo thông số worm và cơ quan"},
  WT2: {part: 'S', text: "Định nghĩa dữ liệu lưu của worm"},
  WT3: {part: 'A', text: "Điều khiển và Ping của Driver"},
  WT4: {part: 'O', text: "O2, O3, O4 · Di chuyển, va chạm và cắn"},
  WT11: {part: 'Y', text: "Radar, cảnh báo khoang và Ping hai chiều"},
  WT5: {part: 'O', text: "O1 · Phân bổ điểm Tim"},
  WT6: {part: 'O', text: "O14 · Tiêu hóa và cộng phần thưởng"},
  WT7: {part: 'O', text: "O15 · Xử lý phản ứng dị ứng"},
  WT8: {part: 'O', text: "O19 · Tính hao hunger và hồi máu"},
  WT9: {part: 'O', text: "O20, O21, O22 · Thải đồ, chế tạo và tiến hóa"},
  WT10: {part: 'W', text: "Ghép luật worm và chạy thử"},
};

export const WORM_PLAN: PlanBranch[] = [
  {
    name: "Việc cần bạn duyệt",
    mine: true,
    tasks: [
      {
        id: 'WG1', title: "Chốt phạm vi cho worm", after: [],
        goal: "Duyệt các luật điều khiển, cơ quan và tiến hóa của worm.",
        covers: "P1 · Phạm vi và cơ sở",
        proof: "Xác nhận các quy tắc hoặc ghi rõ chỗ cần đổi.",
        checks: [
          "Crew tương tác Tim để chia ngân sách cho Speed, Regen và Bite.",
          "Driver tích đà, bật lên và Auto-Bite. Va cứng hoặc đập bụng truyền rung vào khoang.",
          "Hố Axit xử lý Hữu cơ, Vô cơ và chất dị ứng theo luật riêng. Tiến hóa tăng năng lực và mức hao Hunger.",
        ],
      },
      {
        id: 'WG2', title: "Duyệt lượt chạy thử worm", after: ['WT10'],
        goal: "Xem lượt chạy hoàn chỉnh và đánh giá khả năng tích hợp.",
        covers: "L12 · Lên rung hoặc dừng",
        proof: "Duyệt hành vi và chọn bước tích hợp tiếp theo.",
      },
    ],
  },
  {
    name: "Thông số và dữ liệu lưu",
    tasks: [
      {
        id: 'WT1', title: "Khai báo thông số worm và cơ quan", after: ['WG1'],
        goal: "Tạo cấu hình cho các luật của worm.",
        covers: "Luật đọc thông số vật phẩm",
        relies: "Phạm vi WG1",
        proof: "Chạy node --test. Từ chối sức chứa âm hoặc ngân sách sai.",
        checks: [
          "Tốc độ nền, tốc độ xoay, ngưỡng va chạm và sức cắn.",
          "Ngân sách Tim theo cấp tiến hóa n, mỗi chỉ số từ 0–4 (IV1).",
          "Sức chứa acid C, mức hao hunger nền, tốc độ hồi máu và công thức chế tạo.",
        ],
      },
      {
        id: 'WT2', title: "Định nghĩa dữ liệu lưu của worm", after: ['WT1'],
        goal: "Khai báo trạng thái worm và kiểm tra các giới hạn.",
        covers: "S1 · Trạng thái worm, IV1, IV2, IV12",
        relies: "Cấu hình WT1",
        proof: "Chạy node --test. Phát hiện vượt ngân sách Tim, tiền âm hoặc bể quá sức chứa.",
        checks: [
          "Lưu vị trí, vận tốc, momentum m, hunger h, máu H, Tim (s,r,b), shock_timer, chiều dài, tiền và tiến hóa.",
          "Kiểm tra IV1 (s+r+b ≤ ngân sách), IV2 (0≤h≤100, 0≤H≤Hmax) và IV12 (lượng trong bể ≤ C).",
        ],
      },
    ],
  },
  {
    name: "Luật vận hành của worm",
    branches: [
      {
        name: "Lái, va chạm và cắn",
        tasks: [
          {
            id: 'WT3', title: "Điều khiển và Ping của Driver", after: ['WT2'],
            goal: "Lái worm từ Não bằng WASD hoặc phím mũi tên. Driver Ping để phối hợp với Crew.",
            covers: "A1 · Lệnh Driver",
            relies: "Trạng thái WT2",
            proof: "Driver đổi hướng được và Crew nhận Ping báo mẻ lớn hoặc yêu cầu chỉnh Tim.",
            checks: [
              "Cắn tự động khi chạm mục tiêu hợp lệ. Các thao tác Tim, Craft và Hậu môn dùng tương tác Crew tại trạm.",
            ],
          },
          {
            id: 'WT4', title: "Di chuyển, va chạm và cắn", after: ['WT2', 'WT3'],
            goal: "Lặn lấy Momentum, bật lên theo quỹ đạo parabol, đáp xuống và Auto-Bite.",
            covers: "O2 · Di chuyển, O3 · Va chạm, O4 · Cắn",
            relies: "Ngưỡng WT1 và lệnh lái WT3",
            proof: "Thử ba nấc khóa, cả hai mức đà ở nấc 2, đường vòng và cú đáp đập bụng.",
            checks: [
              "Bán kính cua tăng theo chiều dài worm. Chỉ chỉnh hướng nhẹ trên không. Cắm mũi đáp giữ đà. Đập bụng mất đà và hất Crew.",
              "Nấc 1 cần Bite ≥ 2. Nấc 2 cần Bite 4/4, đà thấp/vừa gặm khoảng 1–1,5 giây, đà cao phá ngay và giữ đà.",
              "Nấc 3 cần tiến hóa hàm hoặc đi vòng. Đâm khóa chưa đủ điều kiện bị dội, mất đà và tạo cảnh báo. Nấc 2–3 mất hết đà và rung mạnh.",
              "Auto-Bite đưa sản phẩm mẻ cắn vào Mồm.",
            ],
          },
          {
            id: 'WT11', title: "Radar, cảnh báo khoang và Ping hai chiều", after: ['WT3', 'WT4'],
            goal: "Hiển thị thông tin theo vai và dùng Ping để phối hợp giữa Driver với Crew.",
            covers: "GD §3.1, §5.2–5.3",
            proof: "Driver đọc được nấc khóa từ radar trước khi chạm và Crew nhận cảnh báo trước mẻ cắn lớn.",
            checks: [
              "Driver thấy radar mồi và nguy hiểm, Momentum, chế độ Tim và tín hiệu tình trạng khoang. Radar báo vàng/cam/đỏ theo nấc, nấc 3 có biểu tượng khóa.",
              "Crew thấy cảnh báo Mồm, độ đầy và độc tố Hố Axit. Hai vai thấy Hunger, máu worm, tiến trình A → B và khoảng cách Tận thế.",
              "Kiểm tra Ping báo mẻ lớn từ Driver và Ping yêu cầu chỉnh Tim từ Crew.",
            ],
          },
        ],
      },
      {
        name: "Tim, acid và trao đổi chất",
        tasks: [
          {
            id: 'WT5', title: "Phân bổ điểm Tim", after: ['WT2'],
            goal: "Cho Crew ở Tim phân bổ điểm Speed, Regen và Bite trong ngân sách hiện có.",
            covers: "O1 · Phân bổ Tim, IV1",
            relies: "Trạng thái Tim WT2",
            proof: "Không vượt ngân sách, và Driver thấy chế độ Tim đổi khi Crew phân bổ.",
            checks: [
              "Dùng ngân sách theo cấu hình tiến hóa. GD nêu ví dụ Tim đầu có 4 điểm, hai Tim có 7 điểm.",
            ],
          },
          {
            id: 'WT6', title: "Tiêu hóa và cộng phần thưởng", after: ['WT2'],
            goal: "Tiêu hóa theo loại và kích thước vật, rồi cấp Hunger và Currency đúng loại.",
            covers: "O14 · Tiêu hóa, IV6, IV8",
            relies: "Sức chứa bể WT2",
            proof: "Hữu cơ chỉ hồi Hunger. Vô cơ hồi Hunger ít và thải Currency khi tiêu hóa xong. Bom và bình ga không tiêu hóa được.",
            checks: [
              "Kiểm tra thời gian Vô cơ nguyên khối và từng mảnh theo bảng GD, và sức chứa Hố Axit hiện tại.",
              "Cho sinh vật hiền đã bắt vào Axit để hồi nhiều Hunger.",
            ],
          },
          {
            id: 'WT7', title: "Xử lý phản ứng dị ứng", after: ['WT2'],
            goal: "Khi chất dị ứng của trận vào Hố Axit, worm bị sốc, nôn ngược, giảm tốc và mất Hunger.",
            covers: "O15 · Dị ứng, IV11",
            relies: "Vật trong bể WT2",
            proof: "Kiểm tra đúng nhóm dị ứng của trận và các tình huống Axit tràn hoặc Tumor phát sinh.",
            checks: [
              "Axit tràn gây Damage cho Crew trong vùng ngập. Tumor xuất hiện trong khoang hoặc hành lang và bung quái nếu chưa xử lý kịp.",
              "Mức mất Hunger của từng mảnh theo tỷ lệ của mảnh, theo SW-3.",
            ],
          },
          {
            id: 'WT8', title: "Tính hao hunger và hồi máu", after: ['WT5', 'WT6', 'WT7'],
            goal: "Cập nhật mức hao Hunger, hồi máu worm theo Regen và giảm tốc khi kiệt sức.",
            covers: "O19 · Trao đổi chất",
            relies: "Tim WT5, tiêu hóa WT6 và dị ứng WT7",
            proof: "Tiến hóa cao hao Hunger nhanh hơn. Hunger cạn làm worm giảm tốc. Regen hồi máu worm theo phân bổ Tim.",
            checks: [
              "Áp dụng DPS vết thủng vào HP tổng của worm cho đến khi được vá.",
            ],
          },
          {
            id: 'WT9', title: "Thải đồ, chế tạo và tiến hóa", after: ['WT2', 'WT6'],
            goal: "Cho Crew xả vật ở Hậu môn và tiêu Currency tại Bàn Craft. Mở tiến hóa theo mốc hoặc tài nguyên hiếm.",
            covers: "O20 · Thải đồ, O21 · Chế tạo, O22 · Tiến hóa",
            relies: "Tiền và tiến hóa WT2",
            proof: "Thải được chất dị ứng hoặc bom trước khi nổ. Craft mới và nâng cấp tiêu đúng Currency. Tiến hóa mở đúng năng lực.",
            checks: [
              "Nguồn Currency Craft là Vô cơ tiêu hóa ở Hố Axit. Craft bù Tool đã mất, nâng cấp Tool và phụ tùng khoang.",
              "Các nhánh tiến hóa trong GD gồm hàm, Hố Axit, Tim thứ hai, tốc độ lặn/bật và cộng sinh.",
            ],
          },
        ],
      },
    ],
  },
  {
    name: "Ghép luật và chạy thử",
    tasks: [
      {
        id: 'WT10', title: "Ghép luật worm và chạy thử", after: ['WT4', 'WT8', 'WT9', 'WT11'],
        goal: "Ghép vòng lặp Driver–Crew từ Mồm đến Hố Axit, Tim và tiến hóa.",
        covers: "Ω · Điều kiện kết thúc, P4 · Thứ tự bước, P3 · Kịch bản kiểm chứng",
        relies: "Các luật worm ở trên",
        proof: "Chạy thử mẻ cắn đi vào khoang, Crew xử lý, rồi Hunger và Tim tác động trở lại lên Driver.",
        checks: [
          "Thử gọi Crew chỉnh Bite trước khóa cứng, tiêu hóa mồi, xử lý dị ứng và tiến hóa để vượt chướng ngại.",
        ],
      },
    ],
  },
];

export const WORLD_LEAVES: Record<string, Leaf> = {
  EG1: {part: 'check', text: "P1 · Chốt phạm vi mô phỏng thế giới"},
  EG2: {part: 'check', text: "L12 · Duyệt lượt chạy thử thế giới"},
  ET1: {part: 'V', text: "Khai báo bảng vật phẩm và môi trường"},
  ET2: {part: 'S', text: "Định nghĩa dữ liệu lưu thế giới"},
  ET3: {part: 'O', text: "O7 · Truyền rung vào đồ trong khoang"},
  ET10: {part: "O", text: "Sinh các khoang bên trong worm"},
  ET4: {part: 'O', text: "O10 · Đập vật thành các mảnh"},
  ET5: {part: 'O', text: "O16 · Tạo lỗ thủng từ vật bỏ quên"},
  ET6: {part: 'O', text: "O9, O11, O12 · Rượt bắt Prey và chống quái dữ"},
  ET11: {part: "O", text: "Giá Tool, hòm Loot và vật có hẹn giờ"},
  ET7: {part: 'O', text: "O13, O23 · Khóa cửa Não và quét dị ứng"},
  ET8: {part: 'O', text: "O24, O25 · Tạo tuyến A → B và áp lực Tận thế"},
  ET9: {part: 'W', text: "Ghép luật thế giới và chạy thử"},
};

export const WORLD_PLAN: PlanBranch[] = [
  {
    name: "Việc cần bạn duyệt",
    mine: true,
    tasks: [
      {
        id: 'EG1', title: "Chốt phạm vi mô phỏng thế giới", after: [],
        goal: "Duyệt luật cho vật, lỗ thủng, sinh vật và áp lực truy đuổi.",
        covers: "P1 · Phạm vi và cơ sở",
        proof: "Xác nhận các quy tắc hoặc ghi rõ chỗ cần đổi.",
        checks: [
          "Vật bị bỏ quên tạo vết thủng gây DPS lên worm. Crew dùng Bio-Sprayer để vá.",
          "Vô cơ Vừa tối đa 2 mảnh, Vô cơ To tối đa 3 mảnh. Bom và bình ga phát nổ khi bị giã.",
          "Bản đồ có các cơ quan nối với nhau. Tuyến A → B có ba Zone và Tận thế đuổi phía sau.",
        ],
      },
      {
        id: 'EG2', title: "Duyệt lượt chạy thử thế giới", after: ['ET9'],
        goal: "Xem kết quả và đánh giá khả năng ghép với worm và thành viên khoang.",
        covers: "L12 · Lên rung hoặc dừng",
        proof: "Xác nhận hành vi và chọn bước tích hợp.",
      },
    ],
  },
  {
    name: "Thông số và dữ liệu lưu",
    tasks: [
      {
        id: 'ET1', title: "Khai báo bảng vật phẩm và môi trường", after: ['EG1'],
        goal: "Tạo cấu hình vật, lỗ thủng, sinh vật, cửa, bộ sinh vật thể và tốc độ bão.",
        covers: "Luật đọc thuộc tính vật phẩm",
        relies: "Phạm vi EG1",
        proof: "Chạy node --test. Từ chối số mảnh sai và bộ đếm âm.",
        checks: [
          "Vật: mass, size, rolls, obstructs, break_toughness, max_pieces, neglect_limit.",
          "Sinh vật: health, speed, restrain_time, harm.",
          "Thời gian chờ sinh theo vùng và tốc độ tăng apocalypse_pos.",
        ],
      },
      {
        id: 'ET2', title: "Định nghĩa dữ liệu lưu thế giới", after: ['ET1'],
        goal: "Khai báo vật, lỗ thủng, sinh vật, cửa, apocalypse_pos và seed.",
        covers: "S2/S3 · Trạng thái thế giới, IV3, IV7, IV8, IV10",
        relies: "Bảng cấu hình ET1",
        proof: "Chạy node --test. Phát hiện ID trùng, thiếu vị trí hoặc bão lùi.",
        checks: [
          "Lưu nextInstanceId tăng dần và vị trí chính xác của từng vật (IV3, IV10).",
          "Lưu apocalypse_pos và critical_timer. Vị trí bão không lùi (IV7).",
          "checkInvariants kiểm tra IV3, IV7, IV8 và IV10.",
        ],
      },
    ],
  },
  {
    name: "Luật môi trường và áp lực",
    branches: [
      {
        name: "Vật phẩm và khoang",
        tasks: [
          {
            id: 'ET3', title: "Truyền rung vào đồ trong khoang", after: ['ET2'],
            goal: "Truyền rung từ va khóa cứng hoặc đáp đập bụng sang Crew, vật rời và xe đẩy.",
            covers: "O7 · Vật lý trong khoang",
            relies: "Thuộc tính rolls/mass ET1 và vị trí ET2",
            proof: "Lốp lăn, xe có thể lật và Crew có thể trượt vào Hố Axit nếu đứng sát mép.",
            checks: [
              "Kiểm tra cả tín hiệu rung lẫn xô lệch vật lý trong khoang.",
            ],
          },
          {
            id: 'ET10', title: "Sinh các khoang bên trong worm", after: ['ET2'],
            goal: "Tạo mạng khoang và hành lang theo vai trò của từng cơ quan trong GD.",
            covers: "GD §3.2, §4.1",
            proof: "Có tuyến Mồm → Ruột 1 → Dạ dày ↔ Tim ↔ Não, có lối tới Hậu môn và không có khoang cô lập.",
            checks: [
              "Đặt Dạ dày ở trung tâm. Giữ các nhánh đi tới khoang ruột ngắn.",
              "Kiểm tra mở ống thông hoặc khoang mới qua tiến hóa theo gợi ý GD.",
            ],
          },
          {
            id: 'ET4', title: "Đập vật thành các mảnh", after: ['ET2'],
            goal: "Dùng Búa chia vật lớn thành các mảnh dễ mang và tiêu hóa nhanh hơn.",
            covers: "O10 · Đập vật, IV5, IV9, IV11",
            relies: "break_toughness và max_pieces ở ET1",
            proof: "Vô cơ Nhỏ không chia. Vô cơ Vừa tối đa 2 mảnh, Vô cơ To tối đa 3. Đập bom hoặc bình ga gây nổ.",
            checks: [
              "Thịt to cũng có thể giã để vận chuyển. Mỗi mảnh có ID riêng theo SW-1.",
              "Giữ tỷ lệ mất Hunger do dị ứng theo SW-3. Thời gian Vô cơ Vừa khoảng 5–6 giây nguyên khối hoặc 2 giây/mảnh. Vô cơ To khoảng 10–12 giây nguyên khối hoặc 3 giây/mảnh.",
            ],
          },
          {
            id: 'ET5', title: "Tạo lỗ thủng từ vật bỏ quên", after: ['ET2'],
            goal: "Theo dõi Hữu cơ và Vô cơ bị bỏ mặc. Cảnh báo trước hạn và tạo vết thủng khi quá hạn.",
            covers: "O16 · Bỏ quên, IV8",
            relies: "neglect_limit ở ET1",
            proof: "Khoảng 70% hiện cảnh báo vàng/cam. Đến 100% tạo vết thủng gây DPS cho worm đến khi Crew vá.",
            checks: [
              "Hiện cảnh báo đỏ và hiệu ứng ăn mòn khi tạo vết thủng. GD chưa chốt vật còn lại hay biến mất sau khi tạo vết thủng.",
            ],
          },
        ],
      },
      {
        name: "Sinh vật, môi trường và bão",
        tasks: [
          {
            id: 'ET6', title: "Rượt bắt Prey và chống quái dữ", after: ['ET2'],
            goal: "Tạo hành vi Prey chạy trốn và quái dữ tấn công Crew, thành ruột hoặc tiến về Tim và Não.",
            covers: "O9 · Sinh vật, O11 · Khống chế, O12 · Sát thương",
            relies: "Thông số sinh vật ET1",
            proof: "Bắt giữ Prey để đưa vào Axit. Có thể chặn hoặc tiêu diệt quái dữ bằng Tool phù hợp.",
            checks: [
              "Net Gun bắt Prey hoặc giữ chân quái dữ. Bẫy gấu giữ quái trên đường. Shotgun gây Damage và đẩy lùi.",
              "Quái dữ chết để lại thịt và Lõi Đột biến. Vết thủng do quái tạo gây DPS lên worm.",
            ],
          },
          {
            id: 'ET11', title: "Giá Tool, hòm Loot và vật có hẹn giờ", after: ['ET2'],
            goal: "Đặt Tool khởi đầu, mở hòm Loot bằng giữ tương tác và xử lý bom hoặc bình ga.",
            covers: "GD §3.3B–C, §3.6",
            proof: "Giá đầu trận có đúng bốn Tool cơ bản. Giữ tương tác mở hòm. Bom nổ khi hết giờ hoặc bị giã, và có thể xả qua Hậu môn trước hạn.",
            checks: [
              "Giá Tool có Búa gỗ, Bio-Sprayer, xe đẩy và Allergen Scanner. Net Gun, bẫy gấu và Shotgun được Craft.",
              "Hòm Loot trả Tool, vũ khí, nguyên liệu, buff hoặc điểm tiến hóa theo nội dung hòm.",
            ],
          },
          {
            id: 'ET7', title: "Khóa cửa Não và quét dị ứng", after: ['ET2'],
            goal: "Cho Crew khóa/mở khóa cửa tự động của Não và dùng Allergen Scanner để đánh dấu vật dị ứng.",
            covers: "O23 · Cửa, O13 · Soi nhãn",
            relies: "Cửa và vật ET2",
            proof: "Cửa tự mở/đóng khi chưa khóa. Khi khóa, quái bị chặn và Crew có thể mở khóa. Scanner đánh dấu vật đúng nhóm dị ứng của trận.",
            checks: [
              "Nhóm dị ứng thay đổi theo trận. Crew có thể chuyển vật đã đánh dấu về Hậu môn.",
            ],
          },
          {
            id: 'ET8', title: "Tạo tuyến A → B và áp lực Tận thế", after: ['ET2'],
            goal: "Sinh tuyến theo ba Zone, điều tiết tải đầu vào theo GD và cho Tận thế đuổi từ phía A.",
            covers: "O24 · Bộ sinh vật thể, O25 · Bão, IV7",
            relies: "seed và apocalypse_pos ở ET2",
            proof: "Có đường vòng qua khóa cứng, Tận thế tiếp tục đuổi khi worm dừng và tới B an toàn thì thắng.",
            checks: [
              "Zone 1 từ 0–25%, Zone 2 từ 25–65%, Zone 3 từ 65–100%. Kiểm tra mật độ, độ khó và các khoảng nghỉ theo nhịp sóng.",
              "Khi cắn công trình, chọn 1–2 phụ kiện tiêu biểu theo bảng tỷ lệ. Workload Director giảm mẻ phức tạp theo tải, cooldown và số người.",
              "Thử đề xuất Hấp hối 10–15 giây ở GD §6 khi Hunger hoặc HP worm về 0. Kiểm tra cơ hội cứu trước khi Tận thế chạm tới.",
            ],
          },
        ],
      },
    ],
  },
  {
    name: "Ghép luật và chạy thử",
    tasks: [
      {
        id: 'ET9', title: "Ghép luật thế giới và chạy thử", after: ['ET3', 'ET4', 'ET5', 'ET6', 'ET7', 'ET8', 'ET10', 'ET11'],
        goal: "Chạy thử tuyến A → B và các tình huống phát sinh trong khoang cho đội 4 và 5 người.",
        covers: "Ω · Điều kiện kết thúc, P4 · Thứ tự bước, P3 · Kịch bản kiểm chứng",
        relies: "Các luật thế giới ở trên",
        proof: "Kiểm tra đường đi, nhịp tăng tải, cảnh báo, cứu vãn khi Hấp hối và điều kiện tới B.",
        checks: [
          "So bố cục khoang, mức hao Hunger và tần suất rác/quái theo số người, theo GD §6.",
        ],
      },
    ],
  },
];

export const GRAPHS: Record<string, WorkGraphSpec> = {
  crew1: {
    id: 'crew1',
    label: "crew",
    rootTitle: "Chạy thử Crew",
    rootSub: "Phạm vi bản thử",
    first: 'CG1',
    storageKey: 'sandworm-crew1-graph',
    recorded: [],
    leaves: CREW1_LEAVES,
    plan: CREW1_PLAN,
  },
  worm: {
    id: 'worm',
    label: "Worm và điều khiển",
    rootTitle: "Chạy thử các luật của worm",
    rootSub: "Phạm vi bản thử",
    first: 'WG1',
    storageKey: 'sandworm-worm-graph',
    recorded: [],
    leaves: WORM_LEAVES,
    plan: WORM_PLAN,
  },
  world: {
    id: 'world',
    label: "Môi trường và vật phẩm",
    rootTitle: "Chạy thử luật môi trường",
    rootSub: "Phạm vi bản thử",
    first: 'EG1',
    storageKey: 'sandworm-world-graph',
    recorded: [],
    leaves: WORLD_LEAVES,
    plan: WORLD_PLAN,
  },
  rung1: {
    id: 'rung1',
    label: "Rung 1 · Mô phỏng giản lược",
    rootTitle: "Kiểm chứng tuyến tiếp nhận",
    rootSub: "Mục tiêu mô phỏng",
    first: 'G3',
    storageKey: 'sandworm-rung01-graph',
    recorded: RECORDED,
    leaves: LEAVES,
    plan: PLAN,
  },
};
