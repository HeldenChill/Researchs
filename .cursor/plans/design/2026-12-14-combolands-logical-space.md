# Combolands: Phân Rã Không Gian Logic, Pass 1

Ngày: 2026-12-14. Trạng thái: chờ chủ dự án duyệt.

## 1. Ý định và lý do

Chủ dự án muốn nghiên cứu sâu Combolands (Crux Games, 2026), từ hai file nguồn đã nhập vào `docs/explorations/combolands-logical-space/source/` đến game thật trên thị trường. Có hai mục đích:

1. **Nền thiết kế cho game riêng.** Forest_Bloom đang bế tắc ở bước biến sandbox thành game. Combolands là bước mà chính studio của Terra Nil đã đi: bọc cơ chế "đặt đúng chỗ thì lan chuỗi" thành một roguelike có mục tiêu.
2. **Ca kiểm chứng lý thuyết.** Chạy playbook v3.9 theo kiểu kiểm toán game có sẵn (playbook mục 2).

Thứ tự đã chốt: làm xong nghiên cứu Combolands trước. Phần liên hệ với Forest_Bloom là một bước sau, có cổng duyệt riêng.

## 2. Mục tiêu, ngoài phạm vi, phản mục tiêu

| Loại | Nội dung |
|---|---|
| Mục tiêu | Bản đặc tả không gian logic có phiên bản của Combolands. Bước 0 đến 9 làm đủ trên giấy; Bước 10 đến 12 được ghi trước ngưỡng đo và detector; Bước 13 chạy kiểm tra 9 cạm bẫy |
| Mục tiêu | Phân rã riêng **lớp biến sandbox thành game**: mỗi yếu tố ghi rõ nó giới hạn cái gì theo L15 (vocabulary, trạng thái đầu, hành động, mục tiêu) |
| Ngoài phạm vi | Nghiên cứu thị trường, điểm review, doanh số, định vị (CL-2). Mô phỏng (để dành cho Pass 2, duyệt riêng). Bảng ánh xạ sang Forest_Bloom. Sửa playbook hay lý thuyết lõi (chỉ được ghi đề xuất) |
| Phản mục tiêu | Tuyên bố đạt P5, P6 hoặc P7 khi chưa có bằng chứng |
| Phản mục tiêu | Mang nhãn của case khác (Forest_Bloom, tâm lý học) vào Bước 1 |
| Phản mục tiêu | Xếp paint, tag hay affinity vào trục cơ sở khi thực chất chúng là toán tử hoặc tham số (quy tắc chống thiên kiến) |
| Phản mục tiêu | Dùng số liệu chưa có nguồn như thể là sự thật |

## 3. Ràng buộc

- Không có bản game và không có mã nguồn. Mọi cơ chế đều là thông tin thứ cấp, mỗi mục phải gắn nguồn và ghi "chưa kiểm chứng runtime".
- Thứ tự tin cậy của nguồn: wiki cộng đồng và patch notes chính thức, rồi trang Steam, rồi review báo chí, rồi diễn đàn. Bỏ qua các trang "guide" có tên guild không có trong game (xmodhub).
- Mermaid tuân theo `mermaid-diagrams.md`: nhãn không chứa `#`, `()` hay `->`.
- Tài liệu nghiên cứu và kế hoạch viết bằng **tiếng Anh** (CL-1, chủ dự án quyết 2026-12-14).

## 4. Các cách làm (đã chọn A)

| Cách | Nội dung | Đánh đổi |
|---|---|---|
| **A. Phân rã trên giấy cùng nghiên cứu thị trường** (đã chọn) | Thu thập cơ học từ nguồn gốc, chạy 13 bước trên giấy, cổng thực nghiệm để PENDING kèm ngưỡng ghi trước | Nhanh, nhưng chưa có bằng chứng nổi sinh |
| B. A cộng mô phỏng headless nhỏ | Khoảng 15 đến 20 công trình, đo M6 (ô tốt nhất so với ô ngẫu nhiên) | Có số liệu P5 và P6, nhưng tham số phải đoán nên sai số lớn. Để dành cho Pass 2 |
| C. Kiểm kê toàn catalog trước | 152 công trình và 134 heirloom | Tốn công nhất, ít ảnh hưởng tới kết luận về cấu trúc |

Lý do chọn A: cả hai mục đích đều cần cấu trúc S, A, O và lớp game trước. Mô phỏng chỉ đáng làm khi Pass 1 đã cho biết cần đo cái gì.

## 5. Sản phẩm

Đặt trong `docs/explorations/combolands-logical-space/`:

| File | Nội dung | Bước playbook |
|---|---|---|
| `README.md` | Hub: trạng thái, bảng quyết định, liên kết | |
| `00-p0-and-intent.md` | P0 viết ngược từ game: loại thú vị mục tiêu (dự kiến I6 là chính, kèm các loại khác nếu có bằng chứng), điều kiện sống còn, vòng người chơi, khoảnh khắc thú vị, progression | 0 |
| `01-raw-mechanics.md` | Nhật ký cơ học thô, có ID và nguồn. Không gắn nhãn lý thuyết | 1 |
| `02-source-discrepancies.md` | Chỗ 2 file nguồn khác với dữ liệu thị trường, và các con số chưa có nguồn | 1 |
| `03-basis-state-action-operators.md` | Độ phân giải basis, S, A (gồm meta-action), chuỗi toán tử O có thứ tự, Ω | 2 đến 6 |
| `04-gates.md` | P2 độc lập, P3 đầy đủ so với P0, P4 đại số toán tử (thứ tự kích hoạt, giới hạn số lần kích, vòng lặp). P5 đến P7 ghi trước ngưỡng và detector, trạng thái PENDING | 7 đến 12 |
| `05-game-layer.md` | Lớp biến sandbox thành game: từng yếu tố kèm vai trò theo L15, thứ nó ép lên S hay A, và bằng chứng từ review (ví dụ "quá dễ về sau" ứng với yếu tố nào) | 0 (L15), 11 |
| `07-ontology-check-and-lessons.md` | 9 cạm bẫy, rủi ro thiết kế, đề xuất bài học cho playbook (chỉ đề xuất) | 13 |

Cập nhật kèm theo: memory của phiên làm việc trong `memory/` và CLAUDE.md của dự án (một dòng chỉ mục).

```mermaid
flowchart TD
    Src["Hai file nguồn đã nhập"] --> Raw["01 Cơ học thô"]
    Web["Nguồn thị trường: wiki, Steam, patch, review"] --> Raw
    Raw --> Disc["02 Sổ khác biệt"]
    Raw --> P0["00 P0 viết ngược"]
    P0 --> SAO["03 Basis, S, A, O, Omega"]
    Raw --> SAO
    SAO --> Gates["04 Cổng P2 đến P4, P5 đến P7 ghi trước"]
    SAO --> Layer["05 Lớp game theo L15"]
    Gates --> Check["07 Cạm bẫy và bài học"]
    Layer --> Check
    Check --> Pass2["Pass 2 mô phỏng, duyệt riêng"]
    Check --> FB["Bước sau: ánh xạ Forest_Bloom, duyệt riêng"]
```

## 6. Phần chủ dự án đã quyết

- Hai mục đích: nền thiết kế game riêng và ca kiểm chứng lý thuyết.
- Làm xong Combolands trước, liên hệ với Forest_Bloom sau.
- Cách A trên giấy; mô phỏng để Pass 2.
- CL-2: chỉ nghiên cứu gameplay theo lý thuyết, không nghiên cứu thị trường.

## 7. Phần để người thực hiện quyết (quyết định của Claude, chủ dự án có thể sửa)

- Đặt tên ID: `CM-` cho cơ chế thô, `CL-n` cho quyết định của chủ dự án.
- P0 dùng tiền tố "viết ngược": ý định gốc của Crux suy ra từ nguồn, không phải ý định của chủ dự án.
- Độ phân giải basis: mức công trình theo ba thuộc tính (khi nào kích, nhìn vào đâu, làm gì); không đi xuống từng ô pixel và không gom guild thành một biến.
- Mỗi số liệu ghi kèm nguồn và ngày truy cập; số liệu thiếu nguồn ghi "chưa xác minh".
- Không commit nếu chủ dự án chưa yêu cầu; nhánh làm việc là `explore/combolands`.
