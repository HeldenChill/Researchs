# SandWorm — cập nhật task từ HTML vào ClickUp

Ngày 2026-11-30. Chủ dự án muốn chỉnh lại câu chữ trong HTML trước khi đồng bộ tiếp. Tạm dừng thao tác ghi ClickUp cho đến khi chủ dự án yêu cầu tiếp tục.

## Tiếp tục ở session mới trong project SandWorm

- Chủ dự án đã yêu cầu tiếp tục đồng bộ toàn bộ nhánh Crew sau khi xóa các task con cũ dưới **Crewmate**. Đã tạo trực tiếp 13 subtask dưới Crewmate, tiêu đề có mã **CG1, CG2, CT1, CT2, CT3, CT4, CT7, CT5, CT6, CT11, CT8, CT12, CT10**. Đã kiểm tra danh sách hiển thị cả 13. Giữ nguyên các task này, không tạo lại.
- Đã nhập Description xuống dòng cho **CG1** và thấy trạng thái **Saved**. CG1 và CG2 thuộc nhánh cần chủ dự án duyệt, không cần checklist theo quyết định gần nhất. Mười một task CT cần Description và Checklist thật trong ClickUp, mỗi mục checklist lấy từ HTML hiện tại. Chưa nhập Description hay checklist cho CG2 và 11 task CT. Chưa tạo dependencies. Lần trước task CT3 cũ đã bị chủ dự án xóa cùng các task con cũ, không nhầm với CT3 mới.
- Tại thời điểm ngắt đang mở task **CT1**, chưa nhập dữ liệu vào task này. Khi tiếp tục, đọc HTML mới nhất, mở lại từng task theo mã và kiểm tra hiện trạng, nhập Description, tạo Checklist, kiểm tra sau lưu. Ghi tiến độ theo từng task để tránh trùng. Không tự đánh dấu các việc hoàn thành.
- Phím Q/Tab khác nhau giữa các bản GD, HTML task đã ghi chú. Giữ nguyên câu chữ HTML, không tự quyết thay chủ dự án.

- Cây đang dùng nằm tại `D:\UnityProject\SandWorm\GD_doc\sandworm-worktree.html`, cạnh GD. Đọc bản này trước mỗi lần đồng bộ, gồm các sửa tay mới nhất. Bản trong workspace Research có thể cũ hơn.
- Lần thử chỉ gồm nhánh Crew, với 13 task tại thời điểm kiểm tra. List đích là [Sprint 1 trong SandWorm / Prototype](https://app.clickup.com/1100350000033309/v/l/li/1100350000231806). Trong List đã có cây **Crew: Character (Quái vật, Crewmate, Động vật) → Crewmate**, gồm **Thông số của Crewmate**, **Thao tác trong khoang** và **Hoàn tất hành vi của Crew và chạy thử**. Dưới **Thao tác trong khoang** có **Di chuyển và vấp ngã** và **Cầm đồ, vá vết thương cho worm và nhận Damage**. Dùng cấu trúc có sẵn để đối chiếu từng việc.
- Lần thử qua Zen bị lỗi kết nối công cụ điều khiển Windows. Firefox đã truy cập đúng List và sửa được Description sau khi chủ dự án đồng ý khởi động lại Firefox với Marionette. Dùng phiên đã đăng nhập và kiểm tra đúng List trước khi ghi.
- Đã nhập và kiểm tra Description của **CT3** trong task hiện có **Các Input -> Hành vi của Crew**. Lần nhập nguyên khối làm mất xuống dòng. Sửa bằng cách nhập từng dòng và nhấn Enter thật trong editor, rồi bấm ra ngoài và đọc lại nội dung hiển thị. Các dòng đã hiển thị riêng. Chưa xác minh sau khi tải lại.
- Chưa tạo checklist cho CT3. Chưa cập nhật các task Crew khác. Khi tiếp tục, đọc và đối chiếu lại trạng thái thực tế trước khi sửa hoặc tạo task.
- Yêu cầu đã chốt cho các đợt sau là **mỗi task phải có Checklist riêng trong ClickUp, ngoài Description**. Chuyển các mục kiểm tra trong HTML thành các mục có ô tick. Nếu một task chưa có danh sách kiểm tra, lấy các bước hoặc tiêu chí hoàn thành có sẵn trong HTML làm mục checklist. Giữ các dấu tick hiện có khi nội dung tương ứng.

Quy trình thực hiện ở [playbook §2E](../.cursor/playbooks/playbook-decompose-game-to-logical-space.md#2e-cập-nhật-task-từ-html-vào-clickup).
