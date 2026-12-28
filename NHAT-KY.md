# Nhật ký — halongxanh360.vn

Mới nhất ở trên. Đọc tệp này **trước khi bắt tay vào việc**, đừng suy lại từ đầu
từ mã nguồn.

Sổ này KHÔNG chép lại git log — git đã ghi từng thay đổi và lý do rồi. Sổ giữ
đúng phần git không giữ được: trạng thái bắc qua nhiều phiên, việc nằm ngoài
kho, và những kết luận đã kiểm chứng để khỏi kiểm lại.

Kho anh em: `D:\Dự án cô Giang` (Antigravity OS) — nơi sinh ra bài đăng lên đây.

---

## 28/12/2026 — VÒNG 37 · bỏ khoá duyệt bài, chỉ còn đăng nhập bằng tài khoản

Người dùng không phải giữ khoá nào nữa. `/duyet-bai` chỉ mở cho chủ trang đang
đăng nhập ở `/quan-tri`; chưa đăng nhập thì chuyển sang đó.

- **Tài khoản đầu tiên lập bằng link dùng một lần** (`/quan-tri#ma=…`). Kho mã chỉ
  giữ bản băm và hạn dùng, ở `src/lib/quan-tri/link-mot-lan.ts`.
- **Mất hết đường vào** (chủ trang quên mật khẩu mà không còn chủ trang nào khác,
  hay mất ổ `.data/`): thêm một link mới theo hướng dẫn trong tệp đó rồi đưa lên.
- ⚠️ `INGEST_TOKEN` **vẫn phải có trong `.env`**: Antigravity dùng nó để gửi bài
  sang. Nó không còn mở được màn nào cho người.

---

## 28/12/2026 — VÒNG 36 · trang quản trị `/quan-tri` để bàn giao cho khách

Trước vòng này trang chỉ có `/duyet-bai` mở bằng một khoá chung, không có tài
khoản nào để giao cho người khác. Giờ có hai loại: **chủ trang** (khách để lại số,
mã quảng cáo, duyệt bài, tài khoản) và **bên quảng cáo** (chỉ gắn Meta Pixel,
Google Ads và xem số lượt; không thấy số điện thoại khách).

- **Không cần đụng máy chủ.** Tài khoản, mã quảng cáo, bản sao khách và số đếm nằm
  trong `.data/` (ổ đĩa Docker), không thêm bảng Neon, không thêm biến `.env`.
  ⚠️ Mất ổ đĩa đó là mất tài khoản (cách lập lại: vòng 37). Khách vẫn còn trong
  Google Sheets.
- **Tag Manager chỉ chủ trang đổi được**, vì nó chạy được mã bất kỳ trên trang.
- Mã quảng cáo lấy lúc chạy qua `/api/ma-do-luong`, không dựng sẵn: lúc dựng ảnh
  Docker thì `.data/` chưa có mặt.

---

## 22/12/2026 — VÒNG 35 · "Neon ngủ dậy" thật ra là kết nối bị cắt ở 250ms

Sau vòng 34, HSTS đã có trên trang thật và tự cập nhật chạy đúng lần đầu không
cần người. Nhưng `/api/suc-khoe` vẫn trả 503 sau 9.363ms, tức **cả bốn lần thử
đều hỏng**. Trừ thời gian chờ thì mỗi lần hỏng khoảng 790ms, bằng ba lần 250ms.

Node chỉ chờ 250ms cho mỗi địa chỉ khi mở kết nối mới, còn Neon đặt ở Mỹ cách một
vòng 250–285ms. Dựng lại được: chờ 250ms thì hỏng sau 783ms, chờ 3 giây thì được.
Đã nâng lên 2,5 giây trong `src/db/index.ts`.

⚠️ Lời giải thích cũ ("Neon ngủ, lần đầu luôn hỏng") đứng trong mã từ 07/09 vì số
đo lúc đó cũng khớp với nó. Con số lặp lại đều đặn (761ms) mới là manh mối.

Chuyển Neon về Singapore (mục A, `BAT-DAU-TAI-DAY.md`) vẫn đáng làm: mỗi truy vấn
nhanh hơn khoảng 5 lần.

---

## 22/12/2026 — VÒNG 34 · bản vòng 33 ĐÃ LÊN TRANG; vì sao HSTS vẫn không có

Chủ trang chạy `./trien-khai.sh` lúc gần 20:00. Đo trên trang thật ngay sau đó:
`/api/suc-khoe` báo `phienBan: a3c6d00`, 31/31 địa chỉ trong sitemap trả 200,
bảng hàng có "Hỏi căn này", `/llms.txt` có câu giá, tự cập nhật đã BẬT.

**HSTS vẫn vắng, dù script có `caddy reload` từ 18/09.** Nguyên nhân thật: Docker
gắn Caddyfile theo chính tệp đó, còn `git pull` thay bằng tệp mới cùng tên. Hộp
chứa vẫn cầm tệp cũ, nên reload nạp lại đúng cấu hình cũ mà không báo lỗi. Giờ
script so nội dung hai bên, khác thì dựng lại hộp chứa Caddy (ngắt vài giây).

⚠️ Bài học: "lệnh không báo lỗi" chưa phải là "đã có tác dụng". Muốn biết thì đo
đúng thứ mình cần, ở đây là header trên trang thật.

---

## 22/12/2026 — VÒNG 33 · bớt thao tác cho khách, cho người duyệt bài và cho việc đưa trang lên — ĐÃ DEPLOY

Chủ trang yêu cầu: "cải tiến tất cả, thêm quy trình tự động hóa, tối giản thao
tác cho người dùng dễ hiểu". Đo trước rồi mới sửa.

**⚠️ TRANG THẬT ĐANG CHẠY BẢN CŨ (đo 22/12).** Không có header HSTS, `/llms.txt`
chưa có câu giá, `/du-an` chưa có nhãn vùng cuộn. Tức là các bản từ sau 18/09
chưa lên. Cần chạy `./trien-khai.sh` trên máy chủ **một lần nữa**; từ lần đó
trang tự cập nhật.

**Khách:**

- Bảng hàng trên điện thoại dài **199.441 px (236 màn hình)** vì in cả 616 căn.
  Giờ hiện 20 căn một lượt, lọc được theo khoảng giá, chọn được cách xếp →
  **14.954 px**. Mỗi căn có "Hỏi căn này", biểu mẫu điền sẵn mã căn.
- **Biểu mẫu xoá trắng khi khách gõ sai số điện thoại.** React 19 tự xoá form
  sau mỗi `action`, kể cả khi trả về lỗi. Giờ giữ nguyên chữ và đưa con trỏ về
  ô sai. ⚠️ Form mới nào dùng `<form action>` + `useActionState` cũng dính.
- Tiêu đề các trang nói rõ "Vinhomes Global Gate Hạ Long" (việc C4 bên
  `VIEC-CAN-LAM.md`): trang thiếu tên dự án ở H1 lẫn hai đoạn đầu từ 30/31 còn
  **1/31** (`/voucher-vinhomes`, cố ý để nguyên).

**Người duyệt bài:** khoá dán một lần, máy nhớ 30 ngày. Cookie chỉ mang chữ ký,
không mang khoá; đổi `INGEST_TOKEN` là mọi phiên hết hiệu lực. "Gỡ hẳn" hỏi lại
một lần.

**Vận hành:**

- `tu-cap-nhat.sh`: máy chủ tự kéo `main` mỗi 10 phút. `trien-khai.sh` tự quay
  về bản trước khi bản mới hỏng, và tự đặt cả hai lịch.
  **Gộp vào `main` = lên trang thật.**
- `scripts/kiem-tu-cap-nhat.mjs` chạy thật cả hai script với docker giả: 14/14,
  gồm cả lúc bản mới hỏng. Docker thật trên máy chủ thì CHƯA thử được từ đây.
- Neon ngủ dậy chậm hơn một lần thử lại: đo thấy `/api/suc-khoe` trả 503 hai lần
  liền rồi mới 200. Giờ thử lại tối đa ba lần (1,2 → 2 → 3 giây).
- GitHub Actions trước giờ **chưa chạy thành công lần nào**: "account is locked
  due to a billing issue". 22/12 nó chạy lại được, và lộ ngay hai lỗi bị che bấy
  lâu: bộ quét bí mật nhầm số khách giả `090000000x` là số thật, và `typecheck`
  trên máy sạch thiếu kiểu do Next sinh (`PageProps`). Đã sửa cả hai, cái sau
  bằng `next typegen` chạy trước `tsc`.
- Kho GitHub đang **công khai**, trong khi tài liệu bảo phải Private.

**Đo lại:** 24 phép kiểm, 23 đạt; `kiem-ai-search` không chạy được vì máy làm
việc bị chặn mạng tới tên miền thật. Soát tiếp cận 31 trang × 2 cỡ màn: 0 vi phạm.

**Còn chờ chủ trang:** bảng hàng vẫn là file ngày **09/09/2026**. Cần file Excel
mới thì mới làm mới giá được.

---

## 30/09/2026 — VÒNG 32 · soát tiếp cận CẢ 31 TRANG (không phải một trang): 3 bảng không ai dùng bàn phím xem được — CHƯA DEPLOY

Lighthouse cho trang này 100 điểm từ 13/09. Nhưng đó là điểm của MỘT trang, đo
MỘT lần — không nói gì về 30 trang còn lại. Mang bộ soát vừa dựng cho
Antigravity (vòng 99 bên kia) sang đây: `scripts/soat-tiep-can.mjs`, axe-core,
luật WCAG 2.1 A/AA, chạy trên BẢN DỰNG THẬT, **cả 31 địa chỉ trong sitemap**.

**Đo:** 1 loại vi phạm, mức nghiêm trọng, 3 chỗ trên 3 trang (`/du-an`,
`/vi-tri-…`, `/tien-ich`): `scrollable-region-focusable`. Bảng rộng hơn màn
hình điện thoại nên cuộn ngang, mà bên trong không có liên kết hay nút nào để
đặt tiêu điểm vào — **ai không dùng chuột thì không bao giờ xem được các cột
bị khuất**. Khách của trang này phần lớn là người mua nhà tuổi trung niên trở
lên, nhóm dùng bàn phím và phóng chữ nhiều hơn mức người làm trang hay nghĩ.

**Sửa:** không vá từng chỗ. Năm bảng cùng một lý do → một thành phần dùng
chung `components/ui/vung-cuon-ngang.tsx` (`tabIndex`, `role="group"`, nhãn
nói rõ bảng gì). Ghi thẳng trong đó: **viết tay `overflow-x-auto` quanh một
bảng là lỗi ấy quay lại** — lần này nó đã quay lại ở ba trang khác nhau. Sửa
cả 5 bảng, kể cả `bang-hang` (`hidden lg:block`, cỡ điện thoại không chạm tới
nên máy soát không thấy).

⚠️ Lần đầu làm hỏng: chèn chú thích JSX ngay sau `return (` và trong một nhánh
ba ngôi → hai phần tử JSX cạnh nhau, không hợp lệ. `git checkout` về bản sạch
rồi làm lại bằng thành phần dùng chung — hoá ra cách đúng hơn hẳn.

**Đo lại — cả HAI cỡ màn** (thêm `CO=may-tinh`; soát mỗi cỡ điện thoại thì
không bao giờ chạm tới khối `hidden lg:block`): 31 trang × 2 cỡ →
**0 vi phạm**.

**Chứng minh bằng hành vi thật, không chỉ bằng điểm số:** ở cỡ 390px, khung
342px chứa bảng 640px; đặt tiêu điểm vào thì máy đọc màn hình đọc đúng nhãn
"Bảng quỹ căn theo dòng sản phẩm — cuộn ngang…", bấm mũi tên phải thì
`scrollLeft` chạy 0 → 240. (Phép thử đầu ở cỡ máy tính cho `false` — vì ở đó
bảng vừa màn hình nên không có gì để cuộn; lỗi của phép thử, không phải của
bản sửa.)

Cổng: typecheck 0 · lint 0 · build 0 · `npm run kiem` 21/21.
Gói mới: `@axe-core/playwright` (devDependency, MPL-2.0); `npm audit` 0.
⚠️ Playwright của kho này chưa tải trình duyệt — chạy `npx playwright install
chromium` một lần, hoặc chạy kịch bản từ kho Antigravity (đã có sẵn).

## 30/09/2026 — VÒNG 31 · llms.txt cuối cùng cũng có GIÁ; soát cả 31 trang: 30 trang trợ lý AI không trích được — CHƯA DEPLOY

Vòng lặp cải tiến, vòng 3. Định áp cách "câu tự đứng được" (vòng 30) sang các
trang khác, nhưng **đo trước khi sửa**.

**Đo — `scripts/soat-cau-mo-dau.mjs` (mới, giữ lại để đo lại về sau):** lấy
sitemap, bỏ đầu/chân trang, đọc H1 + hai đoạn đầu của từng trang, hỏi một câu:
có tên dự án không. Kết quả: **30/31 trang KHÔNG có**. Ví dụ:
- `/` → H1 "Nơi kỳ quan trở thành nhà"
- `/gia-…` → H1 "Giá bao nhiêu", đoạn đầu "Số dưới đây đọc từ bảng hàng…"
- `/tien-do-…` → "Công trường đang tới đâu"
- `/vi-tri-…` → "Nằm giữa ba trung tâm"
Lời văn hay, nhưng cắt khỏi trang thì không nói đang nói về CÁI GÌ — nên
không trợ lý nào trích. Đây là chuyện TOÀN TRANG, không phải vài trang lẻ.

**Không tự sửa 30 trang.** Đổi H1 và lời mở đầu là đổi thiết kế, thuộc quyền
chủ dự án (đã ghi ở vòng 30). Ghi thành việc chờ quyết trong VIEC-CAN-LAM.

**Sửa phần MÁY ĐỌC, không đụng chữ chị thấy:** `llms.txt` — tệp viết riêng cho
trợ lý AI — soạn rất kỹ (hỏi đáp, nguồn, câu rào) nhưng **không có một mức giá
nào**: mục "Giá bán bao nhiêu?" trả lời bằng một đường dẫn. Trợ lý đọc xong
vẫn không có gì để trích. Trớ trêu: chú thích ngay trong mã đã hứa mảng ấy
"trả lời bằng số có nguồn" từ đầu — ý định có, số chưa bao giờ được thêm.

Giờ mảng "Quỹ căn và giá" mở đầu bằng (đọc từ bản dựng thật):
> Giá Vinhomes Global Gate Hạ Long theo bảng hàng đọc ngày 09/09/2026: từ 5,8
> tỷ (liền kề) tới 138,0 tỷ (đơn lập), tính theo giá đầy đủ đã gồm thuế giá
> trị gia tăng và phí bảo trì.
kèm câu rào "616 căn ĐANG MỞ BÁN… KHÔNG phải bảng giá toàn dự án" và khoảng
giá từng dòng (liền kề 5,8–30,8 · song lập 11,4–36,2 · đơn lập 19,0–138,0).
Mọi số tính từ `quy-can.generated.json` — cùng file trang Giá đang đọc.

**`scripts/kiem-gia-trong-llms.mjs` (mới, tự vào cổng vì tên `kiem-*`)** giữ 5
điều: đọc bảng hàng thật · tính từ cột giá đầy đủ · câu mở có tên dự án · có
câu rào · có ngày đọc; và bắt mọi mức giá gõ tay. **Đã chứng minh:** trả
`route.ts` về bản cũ → phép kiểm đỏ đúng 5 lý do; phục hồi → xanh.

Cổng: typecheck 0 · lint 0 · build 0 · `npm run kiem` **21/21** (thêm phép mới).

## 20/09/2026 — VÒNG 30 · AI search (Bing Copilot / ChatGPT tìm kiếm / Google AI Overview): đo lại + câu trả lời giá tự đứng được — CHƯA DEPLOY

Chị gửi ảnh (18/09): Bing trả lời "bảng giá vin global gate" bằng một câu trích
từ `vinhomeglobalgate.com` ("… hiện có giá từ 4,5 tỷ đồng cho nhà liền kề đến
hơn 90 tỷ đồng cho biệt thự …"), không có halongxanh360. Chị hỏi kiểm AI search.

**Đo 20/09:**
- Bing `site:halongxanh360.vn`: **"Không có kết quả"** — vẫn 0 trang (như 15/09,
  18/09). DuckDuckGo `site:`: 0. Bingbot/Googlebot vào trang giá: 200, 0,18 s,
  75 KB. Sitemap 31 địa chỉ. IndexNow đã báo 31 địa chỉ từ 11/09 (vòng trước).
- Hệ quả: **Bing Copilot, ChatGPT tìm kiếm và DuckDuckGo đều dựa vào chỉ mục
  Bing** — trang chưa vào chỉ mục thì KHÔNG trợ lý nào trích được, dù nội dung
  tốt đến đâu. Việc gỡ vẫn là **A7 của chị** (Bing Webmaster: Sitemaps → nộp
  `https://halongxanh360.vn/sitemap.xml`; URL Inspection → Request indexing
  cho trang chủ + trang giá). Không có lỗi kỹ thuật phía mã.
- Google AI Overview dùng chỉ mục Google (GSC 15/09: 2 lượt hiện) — cùng gốc:
  ít trang được lập chỉ mục + chưa có bài mới (A2/C2 bên Antigravity).

**Sửa phía mã (một chỗ, có lý do đo được):** trang `/gia-global-gate-ha-long`,
câu khoảng giá. Trợ lý AI trích MỘT câu; bản cũ "Toàn bộ quỹ căn hiện có trải
từ X tới Y" cắt khỏi trang thì không nói giá của dự án nào, dòng nào, ngày nào.
Bản mới (đọc từ HTML đã dựng):
> Giá Vinhomes Global Gate Hạ Long theo bảng hàng ngày 09/09/2026: từ 5,8 tỷ
> (liền kề) tới 138,0 tỷ (đơn lập), tính theo giá đầy đủ — đã gồm thuế giá trị
> gia tăng và phí bảo trì.
Mọi số vẫn tính từ `quy-can.generated.json` (dòng của căn rẻ/đắt nhất tìm từ
chính bảng); không thêm số nào. Giữ nguyên H1 "Giá bao nhiêu" (quyết định
thiết kế — không đổi khi chưa hỏi chị).

Cổng: typecheck 0 · lint 0 · build 0 · `npm run kiem` 20/20.

**Chưa làm, đáng cân nhắc (cần chị quyết):** H1 các trang chủ đề ("Giá bao
nhiêu"…) không có tên dự án — máy tìm kiếm và AI dựa vào H1 để hiểu trang nói
về gì. Đổi là đổi thiết kế nên hỏi trước.

## 18/09/2026 — VÒNG 29 · deploy đã lên (đo được); GA đã có trên trang; và vì sao HSTS mất suốt hơn một tuần

**Đo trang thật sau khi chủ dự án deploy (chiều 18/09):** `X-Powered-By` đã mất,
`/tin-tuc` có chỗ giữ sạp (bản 16/09), thẻ GA `G-14M4741BTK` xuất hiện 3 lần +
`gtag.js` tải — tức bản vá bảo mật + GA **đã lên**. `http://` → 308 `https://`.

**HSTS vẫn vắng, và lý do là một lỗi quy trình thật:**
- `git log -p Caddyfile`: HSTS bị comment 27/08 (`51d9c09`), bật lại 09/09
  (`8af38c6`, `max-age=86400`). Máy chủ bật lần đầu với bản 27/08.
- `trien-khai.sh` có `git pull` (cập nhật tệp trên đĩa) rồi `docker compose up
  -d` — lệnh này **không khởi động lại Caddy** khi chỉ tệp mount đổi. Caddy chạy
  cấu hình nạp từ lần bật đầu tiên suốt hơn một tuần; mọi lần deploy đều "thành
  công", không phép kiểm nào đỏ. Bằng chứng khớp: `-Server` (có ở cả hai bản)
  chạy, HSTS (chỉ bản mới) không.
- Sửa: thêm bước 4b `docker compose exec -T caddy caddy reload --config
  /etc/caddy/Caddyfile` sau `up -d`, có `|| vang` để không bao giờ làm hỏng lần
  deploy; cú pháp đã được `caddy validate` ở bước 2 nên reload không thể chết vì
  cú pháp. `sh -n` OK, 20/20 phép kiểm.
- Việc chủ dự án: chạy lại `./trien-khai.sh` (hoặc một lần tay: `docker compose
  exec caddy caddy reload --config /etc/caddy/Caddyfile`). Sau đó đo lại: phải
  thấy `Strict-Transport-Security: max-age=86400`. Nấc kế của thang (1 tuần)
  chỉ lên khi nấc 1 ngày chạy trọn không sự cố — tính từ lúc header THẬT SỰ có
  mặt, không phải từ 09/09.

**Bing:** ảnh chủ dự án gửi 18/09 cho thấy site **đã xác minh** trong Bing
Webmaster từ trước — tôi từng ghi "chưa xác minh" là **sai** (suy từ `site:` ra
0 trang). Bing 0 hiển thị/0 bấm 9–16/09: có site nhưng chưa lập chỉ mục. Việc
còn lại: Sitemaps đã nộp chưa, URL Inspection nói gì, Site Scan. Đã sửa A7.

## 18/09/2026 — VÒNG 28 · vá lỗ hổng nghiêm trọng Next (RCE qua `/_next/image`); Google Analytics fail-closed — CHƯA DEPLOY, KHẨN HƠN CÁC ĐỢT TRƯỚC

### Bảo mật
- `npm audit --omit=dev`: **1 critical + 2 high**. Critical: Next ≤ 16.3.2 —
  *Unauthenticated Remote Code Execution in Image Optimization API when AVIF
  files…* (GHSA-2xp9-vwfh-vxw4). Trang **đang bật** bộ tối ưu ảnh (mọi ảnh đi qua
  `/_next/image`), tức lỗ hổng chạm được từ ngoài. Đây là lý do A1 giờ **khẩn**,
  không còn là "đợt sửa đẹp".
- Đã nâng `next` 16.3.0 → **16.3.5**, `sharp` → 0.35.4, `nanoid` vá → **0 lỗ hổng**.
  typecheck 0 · lint 0. Build + 20 phép kiểm chạy ở cổng chung vòng này.
- Header trang thật: có X-Frame-Options DENY, nosniff, Referrer-Policy,
  Permissions-Policy; **thiếu HSTS** dù Caddyfile có khai `max-age=86400` (cố
  ý 1 ngày, thang tăng 1 ngày → 1 tuần → 1 tháng → 1 năm) — bản deploy đang chạy
  cũ hơn Caddyfile. Sau A1 phải đo lại; nấc kế (1 tuần) chỉ lên khi nấc 1 ngày
  chạy trọn không sự cố.
- Lộ `X-Powered-By: Next.js` (Caddyfile đã giấu `Server` nhưng Next tự thêm dòng
  này) → `poweredByHeader: false` trong `next.config.ts`.

### Bẫy: `npm audit fix --omit=dev` xoá devDependencies
Sau lệnh đó `tsc`/`eslint` biến mất khỏi `node_modules/.bin`, cổng trả mã 1 với
`'tsc' is not recognized`. Chữa bằng `npm install` đầy đủ. Lockfile không mất
gì (473 gói `dev: true`).

### Google Analytics 4 — fail-closed
Trang thật **không có bộ đếm lượt truy cập nào** (chỉ có chuyển đổi tự dựng và
log máy chủ). Thêm `components/site/do-luong-google.tsx`: chỉ tải khi có
`NEXT_PUBLIC_GA_ID`, `afterInteractive` để không chen vào LCP; `ghiSuKien` gửi
song song sang `gtag` khi có (gọi/Zalo/biểu mẫu/tài liệu/tìm căn). Biến là
`NEXT_PUBLIC_*` nên đi qua Dockerfile `ARG`+`ENV`, compose `build.args` +
`environment`, `.env.example`; `kiem-bien-moi-truong` qua (7 biến). Chưa đặt
biến → trang không tải Google gì cả.

**Chị cần:** A1 `./trien-khai.sh` (giờ mang cả bản vá bảo mật); A9 tạo GA4 rồi
đặt `NEXT_PUBLIC_GA_ID` trong `.env` trên VPS và chạy lại `./trien-khai.sh`.

## 18/09/2026 — VÒNG 27 · kiểm lại "sao chưa có truy vấn": không gì chặn bot; Bing/DDG vẫn 0 trang; nguyên nhân gốc là chưa có nội dung mới

Chủ dự án hỏi lại vì Search Console vẫn không hiện truy vấn. Đo lại bằng bằng
chứng mới, không lặp lại kết luận 15/09.

**Kỹ thuật — không gì chặn máy tìm kiếm (gõ bằng UA Googlebot):**
- `robots.txt`: `Allow: /` cho mọi bot, kể cả GPTBot/ClaudeBot.
- Header trang chủ: **không có `X-Robots-Tag`**; `Cache-Control: s-maxage=31536000`.
- 4 trang mẫu (`/`, `/gia…`, `/tin-tuc`, `/du-an`): **không có `<meta name="robots">`**
  (tức không noindex), canonical đúng chính nó.

**Bên ngoài (18/09):**
- Bing `site:halongxanh360.vn`: **0 URL, trang báo "no results"** — y như 15/09.
- DuckDuckGo (ăn chỉ mục Bing) `site:`: 0 kết quả thật; tìm "vinhomes global
  gate ha long": halongxanh360 không có mặt.
- Google: không gõ được từ máy này (chặn bot; WebSearch hết hạn mức phiên). Số
  Google duy nhất vẫn là Search Console chủ dự án chụp 15/09: 2 lượt hiện, 1
  bấm, vị trí TB 3,0, bảng truy vấn trống vì Google ẩn truy vấn quá ít người gõ.

**Kết luận, xếp theo mức chặn:**
1. Không có lỗi kỹ thuật nào để sửa ở phía mã.
2. Bing chưa lập chỉ mục dù IndexNow đã nhận 31 địa chỉ từ 11/09 — IndexNow là
   "báo có", không phải "cam kết lập chỉ mục". Việc còn thiếu là **A7**: xác minh
   site trong Bing Webmaster + nộp sitemap (nhanh nhất: *Import from Google
   Search Console*).
3. Nguyên nhân gốc của "ít truy vấn" là **nội dung**: 31 trang tĩnh từ lúc ra
   mắt, **0 bài mới** (vòng 24–25 đo `/tin-tuc` trắng). Truy vấn đến từ những
   thứ người ta gõ mà trang có bài trả lời; máy viết bài chưa chạy lần nào vì
   thiếu nhịp gõ (**A2** bên Antigravity) và bài ra vẫn cần khách duyệt (**C2**).

Không đổi mã. Không bấm lại IndexNow: đã nộp rồi, nộp nữa không thay đổi gì.

## 17/09/2026 — VÒNG 26 · rà chuyển động theo luật emilkowalski/skills: hai sửa, hai "không phải lỗi" — CHƯA DEPLOY

Chủ dự án bảo nghiên cứu hai kho kỹ năng rồi cải tiến. Luật đọc từ
`github.com/emilkowalski/skills` (`skills/animate/SKILL.md`,
`skills/review-animations/STANDARDS.md`) và `github.com/cathrynlavery/diagram-design`.

### Hai lỗi thật, đã sửa
1. **`.preloader` dùng `ease-in`** (`globals.css`): luật cấm `ease-in` cho giao
   diện vì nó khởi đầu chậm, trì hoãn đúng lúc mắt người xem đang chờ — ở đây là
   khoảnh khắc màn kéo lên lộ ra trang. Đổi sang đường cong ease-out mạnh
   `cubic-bezier(0.23, 1, 0.32, 1)`. **Giữ nguyên 1,15s**: đây là màn mở đầu của
   trang tiếp thị, không phải một nút bấm, và thời lượng do chủ dự án chốt.
2. **`so-do-phan-khu.tsx` dùng `transition-all`**: đổi thành ba thuộc tính thật
   sự đổi (`background-color,border-color,transform`).

### Hai nghi ngờ KHÔNG thành lỗi — kiểm rồi mới kết luận
- **`hover:scale` ở 6 tệp**: luật đòi bọc `@media (hover: hover)` vì màn cảm ứng
  bắn hover giả. Nhưng **Tailwind v4 đã tự bọc** `hover:` trong đúng media query
  đó; kho này dùng `tailwindcss: ^4`. Không sửa.
- **`so-do-ket-noi.tsx` có `<svg aria-hidden="true">`**: hợp đồng trợ năng của
  diagram-design đòi `role="img"` + `title` + `desc`. Nhưng hợp đồng đó chỉ áp
  khi hình MANG thông tin — ở đây `<dl>` ngay dưới lặp lại đúng những con số ấy
  và **hiện ở mọi khổ màn hình** (không `lg:hidden`). Ẩn hình khỏi trình đọc màn
  hình là ĐÚNG, tránh đọc trùng. Không sửa.

### Kiểm bằng mắt, không chỉ bằng cổng
Dải ảnh chụp màn mở đầu sau khi đổi đường cong: qua đủ chặng `anh` → `chu` →
`mo` → `xong`; khung giữa lúc mờ đi cho thấy ảnh đang lao xuyên và trang thật
hiện dần phía sau — đúng ý đồ cũ.

**Cổng:** typecheck 0 · lint 0 · build 0 · `npm run kiem` **20/20**.
**Chị cần:** `./trien-khai.sh` (A1) — giờ có bốn đợt sửa chưa lên trang thật.

## 16/09/2026 — VÒNG 25 · kiểm kỹ `/lien-he` và `/du-an`: KHÔNG giữ thay đổi mã nào — và vì sao đó là kết quả đúng

Mục đích ghi: để phiên sau **khỏi làm lại** ba hướng đã đo và đã loại.

**Khởi đầu:** trong mọi lượt `audit-sau.mjs`, `/lien-he` luôn chậm bất thường
(LCP máy bàn 1,5–1,7 s, các trang khác ~250 ms) — mà đây là trang khách để lại số.

### Hướng 1 — "hiệu ứng hiện dần chờ JS nên chặn khung hình đầu" → SAI cho FCP
- `Reveal`/`SplitReveal` chờ `useInView` gắn `data-shown`; CSS giữ `.reveal` mờ 0.
- Phép thử quyết định: điện thoại bóp 1,6 Mbps / CPU 4×, BẬT và TẮT JS, hai lượt:
  `/lien-he` FCP bật 1.876/2.108 ms — tắt 1.800/1.676 ms; `/du-an` bật 1.808/1.808
  — tắt 2.160/1.836 ms. Tắt JS không nhanh hơn → JS không chặn FCP.

### Hướng 2 — Lighthouse (bóp mô phỏng, điện thoại) báo LCP "Render Delay" 88–90 %
- `/lien-he`: 87 điểm, FCP 1,2 s, LCP 3,9 s; phần tử LCP là đoạn văn trong
  `<ClipReveal delay={120}>`; Render Delay 3.394 ms.
- `/du-an`: 82 điểm, FCP 1,4 s, LCP 4,5 s; LCP là ảnh hero, tải ảnh 0 ms, Render
  Delay 4.051 ms.
- Đo LCP thật trên trình duyệt (CDP `PerformanceTimeline`, bóp như trên), bật/tắt
  JS: `/lien-he` LCP **= FCP** ở cả hai chế độ (bật 2.568/2.100, tắt 1.948/1.968
  ms); `/du-an` bật JS LCP 2.424/2.436 ms, **tắt JS còn chậm hơn** 2.900/2.876 ms.
- → Trên điện thoại chậm thật, hiệu ứng KHÔNG đẩy LCP lùi. "Render Delay" của
  Lighthouse phần lớn là do nó mô phỏng lại từ bản ghi chạy trên máy nhanh, nơi
  hiệu ứng che chữ trước khung hình đầu. **Không sửa hiệu ứng chỉ để làm đẹp
  điểm Lighthouse** — người dùng thật không được gì.

### Hướng 3 — `fetchPriority="high"` cho ảnh LCP → đo 4×4, KHÔNG có lợi, đã trả lại
- Lighthouse báo `/du-an` trượt "fetchpriority=high should be applied". Next 16
  bỏ `priority`, tài liệu khuyên `loading="eager"` hoặc `fetchPriority="high"`
  thay `preload` (`node_modules/next/dist/docs/01-app/03-api-reference/02-components/image.md`).
- Sửa `ProjectImage` theo tài liệu, dựng, đo — rồi dựng lại bản cũ và đo cùng
  điều kiện máy:

| `/du-an` | 4 lượt | Trung vị | LCP | TBT |
|---|---|---|---|---|
| `priority` (cũ) | 82 / 78 / 80 / 78 | **79** | 4,63 s | 194 ms |
| `eager` + `fetchPriority` | 75 / 72 / 80 / 78 | **76,5** | 4,77 s | 234 ms |

- Không có lợi đo được, nếu có thì hơi kém → `git checkout` hai tệp, kho sạch.
  `priority` tuy bị đánh dấu bỏ nhưng vẫn chạy ở Next 16.3.

### Bài học đo — quan trọng hơn cả ba hướng
- **Một lượt Lighthouse không kết luận được gì trên máy này**: cùng một bản dựng
  ra 82 rồi 78. Lượt 82 đầu tiên là lượt "may" (TBT 92 ms, các lượt sau 170–226).
  So sánh phải ≥ 4 lượt mỗi bên, lấy trung vị, đo xen kẽ cùng điều kiện máy.
- **FCP ≠ LCP.** Phép thử tắt JS đầu tiên chỉ đo FCP; suýt kết luận sai cho LCP.
- **Trang tắt JS thì hẹn giờ trong trang không chạy** — kịch bản đọc LCP bằng
  `PerformanceObserver` + `setTimeout` qua `Runtime.evaluate` treo vĩnh viễn. Đọc
  LCP bằng sự kiện CDP `PerformanceTimeline.timelineEventAdded`.
- Lighthouse cũng chỉ ra luồng chính 2,3–2,5 s: "Style & Layout" 670–760 ms,
  gói lớn nhất (`4561u…js`, 229 KB) là **React DOM** — không bỏ được.

Lighthouse chạy qua `npx --yes lighthouse@12` (12.8.2, không thêm vào dự án); mã
thoát 1 mọi lượt nhưng tệp JSON đều ghi đủ và đọc được.

---

## 16/09/2026 — VÒNG 24 · tối ưu có số đo: /tin-tuc hết màn trắng khi đệm lạnh; trang chủ bớt một ảnh hero tải thừa — CHƯA DEPLOY

**Cách đo** (để lần sau đo lại được và so được): bản `next build` thật; Chrome
điện thoại 390px; bóp băng thông 1,6 Mbps xuống / trễ 150 ms / CPU chậm 4×
(xấp xỉ "Slow 4G" của Lighthouse). Đọc `first-paint`, `first-contentful-paint`,
LCP kèm **phần tử** LCP, và mười tài nguyên nặng nhất kèm lúc tải xong.

### 1. `/tin-tuc` — màn trắng khi bộ đệm còn lạnh
- Đo: HTML về sau **12.276 ms** khi Neon ngủ hẳn; **3.576 ms** khi Neon đã thức
  nhưng đệm trong tiến trình còn lạnh; 30 ms khi đệm ấm. FCP **14.020 ms** —
  suốt quãng đó máy chủ chưa gửi một byte nào của trang.
- Sửa: phần không đụng cơ sở dữ liệu (tiêu đề, mô tả) gửi đi ngay; phần đọc bài
  nằm trong `<Suspense>` chảy về sau. **FCP lạnh 14.020 → 1.620 ms.**
- **Giới hạn thật trên trang chạy:** `trien-khai.sh` đã mở `/tin-tuc` ngay sau
  khi bật hộp chứa, nên lần đọc lạnh sau DEPLOY không rơi vào khách. Chỗ còn hở
  là hộp chứa tự khởi động lại mà không qua deploy (sập, VPS khởi động lại) —
  bản sửa này che đúng chỗ đó, không hơn.
- KHÔNG chuyển sang ISR dù nhanh hơn: làm thế bắt `next build` phải gọi được
  Neon, mà bản dựng chạy trong Docker trên VPS thì chưa chắc có biến môi trường
  đó — hỏng bước dựng là hỏng cả lần deploy.
- Tác dụng phụ tôi tự gây rồi tự sửa, ghi đủ ba bước vì con số dạy nhiều hơn kết
  luận: chỗ giữ sạp một dòng chữ → CLS 0 → **0,0416**; đổi sang sạp dáng bài nổi
  bật (cao hơn ô "chưa có bài") → **0,0621**, tệ hơn; đặt chiều cao tối thiểu
  chung cho cả hai trạng thái (`min-h-[30rem] md:min-h-[40rem]`) → **CLS 0**
  (đo lạnh).
- ⚠️ Cơ sở dữ liệu hiện **không có bài nào đã đăng** → trang đang hiện ô "Chưa
  có bài viết". Số CLS ở trên là cho trường hợp đó. Khi có bài, khối bài nổi bật
  cao hơn chiều cao tối thiểu thì có thể còn xê dịch nhỏ — chưa đo được, vì tôi
  không ghi bài thử vào cơ sở dữ liệu thật.

### 2. Trang chủ — một ảnh hero tải thừa
- Đo: **ba** ảnh 1440px cùng được preload (~450 KB), tấm cuối 6.834 ms mới xong,
  trên màn hình 390px chỉ dùng tới một tấm. Hai trong ba là ảnh màn mở đầu: máy
  chủ dựng ảnh số 0, trình duyệt bốc ngẫu nhiên lại ở khung hình sau, và cả hai
  đều mang `priority`.
- Sửa: ảnh do trang chọn lúc dựng (`src/lib/anh-mo-dau.ts`). Phải tách khỏi
  `preloader.tsx` vì tệp đó là `"use client"` — Next chặn máy chủ gọi hàm xuất
  từ mô-đun client, bản dựng đầu gãy đúng chỗ này. Mỗi đợt dựng một cảnh khác,
  mỗi lượt khách tải một tấm. **Tổng tải về 1.271 → 1.159 KB.**

### 3. Trang chủ — màn mở đầu tự chạy bằng CSS
- Hai chặng đầu (ảnh lùi, chữ trồi) chuyển từ `data-phase` do JS đặt sang
  `@keyframes` neo vào lúc trang vẽ; cùng đường cong, cùng trễ 520 ms; có nhánh
  `prefers-reduced-motion`. Dải ảnh chụp xác nhận: ở 150 ms hoạt ảnh đã giữ
  trạng thái đầu (chữ mờ 0, ảnh scale 1.2), rồi qua đủ `chu` → `mo` → `xong`.
- **Nói thẳng: việc này KHÔNG cải thiện FCP trang chủ** (3.420 → 3.444 ms, trong
  sai số). Lý do đo được: `first-paint` cũng 3.596 ms, dù HTML xong ở 349 ms và
  CSS ở 708 ms — gần 3 giây trình duyệt không vẽ gì. Đó là CPU dựng một trang rất
  dài (216 KB HTML); trang ngắn hơn như `/du-an` vẽ lúc 2.136 ms. Vẫn giữ thay
  đổi vì trên máy nhanh hiệu ứng không còn phải đợi JS.
- Cố ý **KHÔNG** dùng `content-visibility: auto` cho các mảng dưới màn hình, dù
  đó là cách đúng cho trang dài: trang dùng GSAP ScrollTrigger khắp nơi, mà
  ScrollTrigger đo vị trí phần tử — kích thước ước lượng của content-visibility
  làm lệch mốc kích hoạt. Không kiểm được hết từng hiệu ứng thì không làm.

### Bẫy đo đã mắc — ghi để khỏi mắc lại
- **Cổng 3100 bị một dự án khác chiếm** (`next start -p 3100`, trang
  "ProgrammingEdu × TopHSA"). `next start` của tôi báo `EADDRINUSE`, còn vòng chờ
  `until curl …` vẫn qua vì cổng CÓ trả lời → một lượt audit đo nhầm trang người
  khác (JS 141 KB đồng loạt, dò được 1 liên kết thay vì 40). **Chờ sẵn sàng phải
  kiểm ĐÚNG TRANG** (grep "Global Gate"), không chỉ kiểm có kết nối.
- Lượt `audit-sau.mjs` đầu tiên trên máy chủ vừa bật đo LCP trang chủ ~5,4 s: bộ
  nén ảnh `/_next/image` đang sinh ảnh lần đầu. Muốn so thì so lượt ấm.
- Git Bash đổi tham số `/` thành `C:/Program Files/Git/` → `MSYS_NO_PATHCONV=1`.

**Cổng:** typecheck 0 · lint 0 · build 0 · `npm run kiem` 20/20 (chạy trên mã cuối).
**Chị cần:** `./trien-khai.sh` trên VPS (A1) — lên cả vòng 23 lẫn vòng này.

---

## 13/09/2026 — VÒNG 23 · kiểm trước khi gặp khách: khách không đợi Neon dậy; accessibility 100 cả 31 trang; SEO meta gọn — CHƯA DEPLOY

Đợt rà toàn bộ trước buổi chị mang cho khách chiều 13/09 (báo cáo đầy đủ ở
`D:\Dự án cô Giang\docs\kiem-truoc-khi-gap-khach-13-09.md`). Điều git không giữ:

- **Trang thật đã là bản có sửa 13/09** (đo HTML: chân trang `/60`, lưới ảnh
  `46vw`) — chị đã deploy đợt trước. Hai commit hôm nay (`d5ed3e5`, `c586ce3`)
  **chưa lên**: chị chạy `./trien-khai.sh`.
- **`/tin-tuc` lạnh 8,4 s** (Neon ngủ; `thuLaiKhiNguDay` chờ nó dậy), các lần
  sau 0,4 s → bộ nhớ đệm trong tiến trình cho `docBaiViet`/`docMotBai`: trả
  ngay bản đang có, làm mới ở nền; ghi/duyệt/gỡ bài xoá đệm; làm mới hỏng thì
  giữ bản cũ. `scripts/kiem-dem-bai.ts` 6 ca. `trien-khai.sh` vốn đã mở
  `/tin-tuc` sau khi bật (hâm nóng ảnh) nên lần đọc lạnh đầu tiên sau deploy
  không rơi vào khách; sau đó Neon ngủ thì khách vẫn được trả ngay bản cũ.
- Quét 31 URL sitemap bằng trình duyệt điện thoại: 0 ảnh vỡ, 0 thiếu alt, 0
  chữ lộ, mỗi trang 1 h1, console sạch. Lighthouse trang thật: a11y/bp/seo 100
  ở 9/12 trang; **phân khu 90** (`<ul>` → `<div>` ClipReveal → `<li>` sai HTML;
  nhãn "Khu trước/Khu tiếp" 3,4:1), quỹ căn 97 (số đếm bộ lọc 3,4:1), tài liệu
  96 (câu miễn trừ 4,0:1). Cùng lỗi `<ul>` còn ở lịch thanh toán, danh sách
  tin tức, "Bài khác" — chỉ hiện khi ≥ 2 bài nên Lighthouse chưa bắt. Sửa:
  `ClipReveal` nhận `as="li"`; ba chỗ chữ mờ lên /60, /80, /60. Bản build:
  ba trang 100.
- Mô tả 201–232 ký tự (gia, tien-do, vi-tri) → 143–154; tiêu đề phân khu
  tuyệt đối "Tên (English) — Global Gate Hạ Long": dài nhất 73 → 64.
- Hiệu năng trang thật: trang chủ 73 / LCP 5,5 s (chị chọn B — giữ hiệu ứng),
  du-an 90, tin-tuc 92, gia 91, phân khu 89.
- Tìm kiếm ngoài (Bing/DDG/bộ tìm của tôi — không phải Google VN) chưa thấy
  tên miền; số thật ở Search Console qua Antigravity `/analytics`.
- `llms.txt` mọi link sống; robots cho 15 bot AI; JSON-LD 2 khối hợp lệ.
- Không có HSTS — ghi nhận, chưa làm.
- `npm run kiem` 20/20, lint, build xanh.

## 13/09/2026 — VÒNG 22 · Lighthouse HIỆU NĂNG trên trang chủ thật: 74, LCP 5,7 giây

Đo bằng Lighthouse CLI (điện thoại, có bóp mạng) trên `https://halongxanh360.vn/`:
performance **74**, FCP 1,2 s, **LCP 5,7 s** (chuẩn Google ≤ 2,5), TTI 5,9 s,
main-thread 4,3 s, CLS 0.

- **LCP là chữ mở đầu** "Nơi kỳ quan trở thành nhà": TTFB 180 ms, còn lại là
  *element render delay* 2,2 s + đợi màn mở đầu. Cơ chế: `.split-word > span`
  nằm ngoài ô (`translateY(115%)`) tới khi JS gắn `data-shown` và
  `data-preloaded` — tức là chữ lớn nhất trang chỉ vẽ sau khi tải xong JS,
  hydrate, IntersectionObserver và màn mở đầu kéo lên. Đây là hiệu ứng cố ý
  (ghi chú trong CSS), nên là **việc chị chọn**, không tự sửa — ghi ở mục 22
  `VIEC-CAN-LAM.md` của Antigravity kèm hai lựa chọn.
- **Ảnh tải to gấp bốn**: lưới sản phẩm `grid-cols-2` từ điện thoại nhưng
  `sizes` khai `100vw` → tải ảnh 828 px cho ô 211 px; đo trong trình duyệt
  thật ở 412 px. Sửa `sizes="(min-width: 1024px) 31vw, 46vw"`: tổng tải trang
  chủ **1.323 → 1.010 KiB**. Phần "lãng phí" còn lại Lighthouse gán chủ yếu
  cho "nén mạnh hơn" (q=75 WebP) — không hạ chất lượng ảnh vì vài chục KB.
- 19/19 phép kiểm, build xanh. **Chưa deploy** (A1).

## 13/09/2026 — VÒNG 21 · Lighthouse điện thoại trên trang thật: 94 → 100 accessibility

Đo `https://halongxanh360.vn/` bằng Lighthouse (điện thoại): SEO 100, Best
practices 100, **Accessibility 94** — hai lỗi thật, không phải lỗi đẹp:

- **Chữ mờ quá mức đọc được.** Đoạn miễn trừ ở chân trang (thứ khách CẦN đọc
  trước khi tin một con số) ở `text-paper/35`: tương phản đo được **2,9:1**,
  chuẩn chữ nhỏ là 4,5. Băng chữ chạy (marquee) ở `/25`: **2,06:1**. Sửa:
  chân trang và nhãn nhỏ `/35 → /60` (≈5,4:1), băng chữ `/25 → /45` (chữ lớn
  cần 3:1). Vẫn mờ đúng ý thiết kế, nhưng người lớn tuổi đọc được.
- **`<dl>` sai cấu trúc ở 5 trang** — trình đọc màn hình mất cả danh sách số
  liệu: trang chủ (nguồn số liệu là `<p>` đứng ngoài `<dd>`), `/du-an` và
  `/san-pham/*` (hai lớp `<div>` giữa `<dl>` và `<dt>` — chỉ được một, nên
  lưới đặt thẳng lên Reveal/ClipReveal), `/phap-ly` (câu giải thích thành
  `<dd>` thứ hai), `/tien-do` (đoạn giải thích đưa ra ngoài `<dl>`).

Đo lại trên bản build ở máy, 8 trang (trang chủ, du-an, san-pham/lien-ke,
gia, phap-ly, lien-he, tien-do, tin-tuc): **100/100/100** tất cả.
`npm run build` xanh. **Chưa deploy** — chị chạy `./trien-khai.sh` (mục A1 ở
VIEC-CAN-LAM của Antigravity; các commit từ 9ba235f tới nay đều chưa lên).

## 12/09/2026 — VÒNG 20 · kiểm HÀNH VI khi cơ sở dữ liệu hỏng, không chỉ kiểm mã nguồn

`scripts/kiem-hang-cho-that.ts`: trỏ `DATABASE_URL` vào cổng chết rồi gọi thật
`docBaiChoDuyetThat()` — đòi nó trả `{ok:false, lyDo}` chứ không phải danh sách
rỗng, và đòi `docBaiViet()` (trang công khai) vẫn trả rỗng để trang còn sống.
Cộng hai ca chẩn đoán mã lỗi Postgres (42P01 → chạy migrate, 28P01 → lấy lại
chuỗi kết nối).

Vì sao thêm dù đã có `kiem-hang-cho.mjs`: cái kia đọc mã nguồn, nên đổi cách
bắt lỗi *bên trong* là nó vẫn xanh trong khi màn duyệt lại nói dối như hôm
12/09. Phép kiểm dừng ở `docBaiChoDuyetThat` chứ không gọi `layHangCho`, vì
hàm đó dùng `headers()` của Next — chỉ sống trong một request thật.

19/19 phép kiểm.

## 12/09/2026 — VÒNG 19 · màn duyệt nói "khoá duyệt bài" thay vì "INGEST_TOKEN"

Một thay đổi chữ ở `bang-duyet.tsx` (rà UX cho người không rành, xem
`docs/ra-soat-luong-tu-dong-cho-nguoi-khong-ranh.md` bên Antigravity):
placeholder "Dán khoá duyệt bài vào đây"; chú thích nói khoá do người kỹ thuật
đưa một lần, cất ở ứng dụng ghi chú/mật khẩu; tên biến lùi xuống dòng kỹ
thuật. Cơ chế không đổi (vẫn không nhớ khoá). **Chưa deploy** — `./trien-khai.sh`
mang theo vòng 15–19.

## 12/09/2026 — VÒNG 18 · báo Bing bài hẹn ngày tới hạn; ảnh bìa ở danh sách tin

Commit `c63aaee`. `/api/bao-bai-toi-ngay` — nửa sau của lỗ IndexNow (6bcdb13):
chọn bài đã duyệt có `ngayDang` = hôm nay, báo IndexNow, idempotent theo ngày
qua `.data/indexnow-bao/`. Antigravity gõ mỗi ngày một lần; gọi tay cũng được:
`curl -X POST -H "Authorization: Bearer <INGEST_TOKEN>" https://halongxanh360.vn/api/bao-bai-toi-ngay`.
`/tin-tuc`: bài nổi bật có ảnh kèm thì hiện ảnh bìa. `kiem-bao-toi-ngay` 4 ca.
**Chưa deploy** — `./trien-khai.sh` mang theo vòng 15–18.

## 12/09/2026 — VÒNG 17 · cổng nhận bài nhận ẢNH KÈM (bìa + trong bài)

Commit `53b0e90`. Chi tiết thiết kế ở đầu `src/lib/anh-bai.ts`. Tóm tắt:
- `anh` ≤2, ≤3 MB, webp/jpg/png, kiểm chữ ký tệp; ghi `.data/anh/<slug>/`;
  phục vụ `/anh-bai/<slug>/<tệp>`; bìa = `<figure data-anh-bia>` đầu `noiDung`
  (không thêm cột); trang bài tách ra làm ảnh đầu bài + og:image.
- `kiem-anh-bai.ts` 24 ca; chạy thật ở máy (chế độ tệp) + trình duyệt.
- **Chưa deploy** — `./trien-khai.sh` mang theo cả vòng 15–17.

## 12/09/2026 — VÒNG 16 · màn duyệt in "Hàng chờ trống" khi cơ sở dữ liệu hỏng

Antigravity báo "đã nhận, chờ duyệt"; `/duyet-bai` in "Hàng chờ trống."; link
bài → 404. Ba màn, hai nói ngược nhau. Commit `b8a4d4f`.

- **404 là cố ý**: bài chưa duyệt không mở được bằng địa chỉ (đúng luật
  `docMotBaiGoc`). Bên Antigravity link giờ mở `/duyet-bai` thay vì bài.
- **"Hàng chờ trống" có thể là nói dối.** `layHangCho` dùng `docBaiChoDuyet`
  — bọc `docAnToan`, trả `[]` khi DB hỏng (đúng cho trang công khai). Neon
  vừa ngủ dậy chưa kịp trả lời (thử lại một lần vẫn hỏng) → màn duyệt in
  "trống" và chủ trang tin. Giờ `docBaiChoDuyetThat` trả `{ok:false, lyDo}`,
  màn in *"Không đọc được hàng chờ — <chẩn đoán>. Bấm lại sau vài giây. Bài
  đã nhận KHÔNG mất."* `kiem-hang-cho` khoá tĩnh (bản cũ: đỏ 3 dòng).
- Không kết luận được lần đó là DB hỏng hay chủ trang mở hàng chờ trước khi
  lượt viết lại xong — không có log lúc bấm. Sau deploy, nếu còn "trống" mà
  Antigravity ghi "chờ duyệt" thì màn sẽ nói lý do thay vì im.
- Ingest trả thêm `luuO: "db" | "tep"` — Antigravity cảnh báo khi website
  đang lưu bài ra tệp tạm.

16/16 · build. **Chưa deploy** — `./trien-khai.sh`.

## 12/09/2026 — VÒNG 15 · ba ảnh AI "đã gỡ" 10/09 vẫn chạy trên trang chủ

Đi soi ảnh rạp xiếc (`tien-ich-01`, chủ dự án đồng ý gỡ) thì thấy chuyện lớn
hơn: **ba tấm bị cấm ngày 10/09** (`giai-tri-cong-vien-nuoc`, `-rap-xiec`,
`-lang-tuyet`) **vẫn nằm trong dải ảnh trang chủ** (`dai-anh-lon.tsx`) và trong
kho ảnh gắn cho bài "Sự kiện" (`anh-cho-bai.ts`). Đo trên
`https://halongxanh360.vn/` thật: cả ba tên tệp có trong HTML. Lần gỡ 10/09 chỉ
sửa `/tien-ich`; cổng `kiem-anh-treo` dùng danh sách cấm để **không báo treo**
chứ không đỏ khi ảnh cấm được dùng — bộ kiểm xanh suốt hai ngày, đúng kiểu
hỏng tệ nhất.

- `kiem-anh-treo` giờ **đỏ khi ảnh cấm được gọi tên trong src** (chạy trên
  cách dùng cũ: đỏ đúng 4 tấm).
- Trang chủ thay bằng 3 phối cảnh **có bản gốc 2560px** của chủ đầu tư; kho
  bài "Sự kiện" thay 2 tấm.
- `tien-ich-01` vào danh sách cấm (biển cổng ghi "ƂHAIAAHIANGR"). **Không thay
  bằng ảnh AI** — chủ dự án nói "khả năng phải tự tạo", nhưng tự tạo là lặp
  đúng cách ba tấm 10/09 đã lọt vào; nhóm còn 3 ảnh thật.
- `/tien-ich` hai câu dẫn đếm sai nữa: "Bốn hạng mục gắn với mặt nước" khi mảng
  còn ba; "kiến trúc đứng một mình, không một bóng người" khi ảnh Ai Cập và
  Babylon đầy người. **Số đếm giờ lấy từ mảng** (`ChuSoHoa(anh.length)`).
- Commit `7905425`. 15/15 · build · `next start` soi HTML: không còn tên ảnh
  cấm, ba câu dẫn đều "Ba". **Chưa deploy** — chờ `./trien-khai.sh`.

## 12/09/2026 — VÒNG 14 · bảng khách trống vì compose quên một biến

### Nguyên nhân thật của "form báo Đã nhận mà bảng trống" (39304d7)

Chủ dự án thử form khuya 11/09: màn cảm ơn hiện, bảng Sheets trống.
`.dockerignore` loại `.env` khỏi ảnh (đúng), nên hộp chứa **chỉ thấy biến khai
trong `services.web.environment`** của compose. Mã đọc `LEAD_WEBHOOK_TOKEN` từ
11/09, `.env.example` có dòng đó, hướng dẫn bảo dán vào `.env` — nhưng compose
chỉ có `LEAD_WEBHOOK_URL`. Website gửi khách đi không kèm token → cổng nhận của
Antigravity trả 401 → khách rơi về `.data/dang-ky.jsonl` → khách vẫn thấy "Đã
nhận". **Dù chủ dự án làm đúng bước 6, bảng vẫn trống.**

- `docker-compose.yml`: thêm `LEAD_WEBHOOK_TOKEN`.
- **Phép kiểm mới `kiem-bien-moi-truong`**: mọi `process.env.X` mà `src/` đọc
  phải có trong compose (`NEXT_PUBLIC_*` phải có trong `build.args`). Chạy trên
  compose cũ: **đỏ đúng biến này**. Sau sửa: xanh, 6 biến. Loại lỗi này sẽ lặp
  lại mỗi lần thêm biến mới — chỗ khai và chỗ dùng nằm ở hai tệp khác ngôn ngữ.
- `trien-khai.sh` cảnh báo thêm hai ca: URL không bắt đầu `https://` (thẻ
  Antigravity từng hiện đường dẫn tương đối — dán nguyên thế là `fetch` ném lỗi)
  và URL trỏ về Antigravity mà thiếu token. Thử 5 ca `.env` trên bản sao khối
  lệnh, kể cả giá trị có ngoặc kép.
- Log 401 khi thiếu token giờ ghi thẳng "hộp chứa không thấy LEAD_WEBHOOK_TOKEN".

**Khách rơi về tệp từ trước tới giờ không mất** — lượt gửi thành công đầu tiên
sau khi deploy bản này sẽ đẩy bù hết sang bảng, nguồn ghi "gửi bù".

⚠️ Báo động giả đã kiểm: `git show HEAD:trien-khai.sh` trên máy Windows in ra
CRLF (autocrlf đổi lúc in). Blob thật: `git cat-file blob` → **0 ký tự CR**. VPS
nhận bản LF.

### Khách tồn trong tệp tự đẩy bù sang bảng (37c81aa)

Khách để lại số từ lúc trang lên tới khi có webhook nằm trong
`.data/dang-ky.jsonl` mà chưa ai mở. `src/lib/lead/day-khach-ton.ts`: mỗi lần
gửi được một khách mới (webhook đang sống) thì `after()` rút hàng đợi — tối đa
50 dòng/lượt, nhớ vị trí trong `dang-ky-da-day.txt`, khoá trong tiến trình để
hai lượt không gửi trùng. Dòng hỏng bỏ qua, không chặn hàng. Không chạy trên
Vercel (không có tệp). `kiem-day-khach-ton`: 10 ca.

### Bài hẹn ngày sau: IndexNow báo sớm (6bcdb13)

Duyệt bài có `ngayDang` tương lai → trang bài trả 404 tới đúng ngày (cố ý),
nhưng `baoTimKiem` báo IndexNow ngay lúc duyệt: Bing ghé, gặp 404, tới ngày thì
không ai báo lại. Giờ duyệt bài chưa tới ngày thì **chưa báo**. Nửa còn lại —
báo khi tới ngày — cần một nhịp chạy hằng ngày; nằm trong kế hoạch tự động đăng
bài (`docs/nghien-cuu-tu-dong-dang-bai.md` bên kho Antigravity).

### Ảnh cần chủ dự án quyết

`tien-ich-01.webp` — dùng ở `/tien-ich` với chú thích "Quảng trường rạp xiếc
lúc chiều buông". Nhìn kỹ ảnh: **chữ trên biển là chữ AI méo** ("ƂHAIAAHIANGR")
và có dòng miễn trừ của chủ đầu tư. Chưa gỡ — chờ chủ dự án chọn: gỡ khỏi trang,
hay giữ tới khi có ảnh thật từ media kit.

15/15 phép kiểm đạt.

## 11/09/2026 — ghi chú khuya: Bing, và tên miền .com không phải của mình

Chủ dự án tra "halongxanh360" trên Bing (ảnh khuya 11/09): kết quả đầu là
**`halongxanh360.com`** — một trang mẫu *"NexLink | CRM Admin Dashboard
Template"*, **không phải của mình**. Tiếp theo là hai trang đối thủ
(`vinhomehalongxanh.vn`, `vinhomeshalongxanh.vn`). `halongxanh360.vn` chưa có.

- Chưa có là đúng lịch: site mới thêm vào Bing Webmaster sáng nay (Bing tự ghi
  "tới 48 giờ"), IndexNow gửi 31 địa chỉ lúc tối (202 = đang xác minh khoá).
- `.com` của người khác đứng đầu cho truy vấn đúng tên thương hiệu là rủi ro
  thật về lâu dài, và không sửa được từ kho này. Khi `.vn` được lập chỉ mục thì
  nó có nội dung thật về đúng tên, còn `.com` là trang mẫu — nhưng đừng hứa thứ
  hạng. Nếu `.com` rao bán thì đáng cân nhắc mua để trỏ về `.vn`; chưa tra được
  chủ sở hữu.
- Đo cùng lúc: trang thật **đã có** dải liên kết chân trang và `llms.txt` mở đầu
  `# Hạ Long Xanh 360` — chủ dự án đã deploy đợt tối 11/09.

## 11/09/2026 — VÒNG 13 · khách liên hệ vào Google Sheets, và webhook hỏng thì không mất khách

- `dang-ky-action.ts` gửi token trong `Authorization: Bearer` (không trong URL —
  URL nằm trong log truy cập). Đích thật: cổng nhận khách của Antigravity
  (`/api/v1/lien-he/[projectId]`), ghi vào Google Sheet của chủ trang. Không đặt
  `LEAD_WEBHOOK_TOKEN` thì không gửi header — Apps Script, n8n vẫn dùng như cũ.
- **Webhook hỏng thì rơi về `.data/dang-ky.jsonl`, không ném lỗi.** Trước đây
  hỏng webhook là khách thấy "chưa gửi được" và số điện thoại biến mất. `.data/`
  có gắn ổ đĩa nên giữ qua deploy — báo "đã nhận" là nói thật. Trên Vercel không
  ghi được nên vẫn báo lỗi như cũ. Log nói to, không ghi số điện thoại.
- `.env.example`: `LEAD_WEBHOOK_TOKEN` + cách lấy cả hai giá trị từ Antigravity.

**Chưa deploy.** Đi cùng bước 6 mục 0 của `VIEC-CAN-LAM.md` bên Antigravity, kèm
dải chân trang và `llms.txt` tên mới của vòng 11–12.

**Vòng sau:** khách rơi về tệp chưa có đường đẩy lại vào bảng khi webhook hết
hỏng. Ảnh Drive → bài đăng cần cổng `/api/ingest` nhận ảnh — chờ chủ dự án chọn.

13/13 phép kiểm · lint sạch.

## 11/09/2026 — VÒNG 12 · Google trả số thật, và 14 trang được quá ít trang trỏ tới

### Số thật đầu tiên (soi bằng URL Inspection API từ Antigravity, 21:14)

**16/31 đã vào chỉ mục.** Trang chủ Google crawl **20:46 11/09** — sau deploy
(xong trước 20:35), tức tên site mới đã được đọc trong vòng một giờ. 15 chưa
vào: 7/9 phân khu, 4/5 sản phẩm, cộng `/dau-tu` `/lien-he` `/tin-tuc`. Sitemap
chủ dự án nộp lại: 31/31 đã khám phá.

### Nguyên nhân cấu trúc, đo được

Đếm liên kết từ 16 trang đã vào chỉ mục tới từng trang chưa vào:

```
bốn trang trên thanh điều hướng     16/16 trang trỏ tới
mỗi trang phân khu / sản phẩm        3–4/16
```

Google xếp lịch crawl theo mật độ đó. Chú thích trong `site-footer.tsx` đã ghi
từ trước: *"một trang không được trang nào trỏ tới là trang gần như không tồn
tại… thêm một trang thì thêm luôn một dòng ở đây"* — 14 trang này dựng SAU câu
đó và không ai thêm. **Quy tắc viết bằng chữ thì bị quên.**

Đã thêm dải liên kết gọn ở chân trang (flex-wrap, `min-h-11`, không phình chiều
cao điện thoại). Đo trên bản dựng: mọi trang trỏ tới 14/14 → mỗi trang từ 3–4
lên 31 liên kết. **Chờ deploy.**

### Cổng kiểm mới: `kiem-mat-do-lien-ket`

Đo trên `.next/server/app/*.html` — chỉ HTML đã dựng cho con số thật. Ngưỡng ≥10
trang trỏ tới mỗi trang. Chưa có bản dựng thì bỏ qua có báo, không đỏ.

⚠️ **Lần thử làm nó đỏ đầu tiên không ăn** — `sed -i` trong Git Bash không áp
được lên đường dẫn Windows — và tôi suýt tin cổng đã chạy. Thử lại bằng Python:
phá 32 tệp → `0/29 /phan-khu/festa-bay`, khôi phục → xanh. **Một cổng chưa từng
đỏ là một cổng chưa được kiểm.**

### Hai trạng thái Google, một nghĩa

Hai lần soi cách 7 phút cho hai tập "không xác định được URL" khác nhau. Cả
"không xác định được" lẫn "đã phát hiện" đều là *chưa crawl*; ranh giới giữa
chúng đồng bộ không đều giữa máy chủ Google. Chỉ "đã vào chỉ mục" là mốc thật.

13/13 phép kiểm · lint sạch · build sạch.

### Vòng sau nên làm

- Deploy (dải chân trang + `llms.txt` tên mới) rồi soi lại 11 trang "đã phát
  hiện" sau 3–5 ngày.
- 7 trang phân khu vẫn ~490 từ — liên kết giúp Google *ghé*, không giúp Google
  *giữ*. Chờ mục 5 (dữ liệu chủ đầu tư).

## 11/09/2026 — VÒNG 11 · deploy xong, Bing nhận, và llms.txt cũng sai tên

- **Chủ dự án deploy VPS.** Tệp khoá IndexNow sống; `npm run bao-bing` gửi 31
  địa chỉ, **Bing nhận HTTP 202**; `og:site_name` trên trang thật = "Hạ Long Xanh
  360". Đo lại trang chủ: `WebSite.name` và `alternateName` đúng như commit.
- **Search Console: "Trang đã lập chỉ mục"** — nhưng là bản CŨ, crawl trước
  deploy. Đã ghi vào `VIEC-CAN-LAM.md` mục 2: cần bấm Yêu cầu lập chỉ mục.
- **`llms.txt` mở đầu `# Vinhomes Global Gate Hạ Long`.** Quy ước llmstxt.org:
  H1 là tên site — tệp viết riêng cho AI mà cùng lỗi tên với JSON-LD. Sửa thành
  `benBan.ten`, blockquote nêu vai trò. Kèm ba việc tồn từ vòng 6: 14 link sang
  `[tên](url)`, mốc ngày dùng `homNayVN()`. `kiem-ten-site` giữ chỗ thứ 5.
- **GBP để sau theo ý chủ dự án.** Hướng dẫn đã viết
  (`HUONG-DAN-GOOGLE-BUSINESS.md`), mọi quy tắc trích Google. Điểm quyết định:
  môi giới BĐS là "individual practitioner", tên hồ sơ `[Sàn]: [Tên]` — không
  đặt "Hạ Long Xanh 360" vì video xác minh cần giấy tờ khớp tên. Có cửa xác
  minh tức thì qua Search Console (cùng tài khoản, cùng website).
- Facebook 356k like không phải của chủ dự án — bỏ. Zalo OA hoãn.

Bên Antigravity: `/analytics` có ô chọn dự án và khối "Google đã lập chỉ mục
trang nào" (URL Inspection API) — chi tiết ở nhật ký kho đó, vòng 11.

12/12 phép kiểm · lint sạch · build sạch.

## 11/09/2026 — VÒNG 10 · site tự xưng là dự án của Vinhomes, nên không ai tìm thấy nó

Chủ dự án: "tra halongxanh360 vẫn chưa ra trang của mình". Đo trước khi đoán.

### Đo được gì

- Tra `halongxanh360`: toàn Facebook/YouTube hashtag "halongxanh". Không có trang này.
- `site:halongxanh360.vn`: **0 trang** từ tên miền. Toàn tên miền na ná —
  `halongxanh.com.vn`, `halongxanh.com`, `halongxanhquangninh.com`.
- Kỹ thuật: robots mở, không `noindex`, không `x-robots-tag`. **Không có gì chặn.**
- Tuổi: kho khởi tạo 24/08, Search Console xác nhận lập chỉ mục 09/09. Hai tuần
  sống, hai ngày trong chỉ mục.

### Nguyên nhân — nhìn thấy được trong JSON-LD trang chủ

Tài liệu Google (`developers.google.com/search/docs/appearance/site-names`) nói
tên site được quyết định từ: **(1)** `WebSite` JSON-LD trên trang chủ — quan
trọng nhất; **(2)** chữ trên trang chủ và *tham chiếu tới nó trên web*; **(3)**
`og:site_name`, `<title>`, heading.

Đo trang chủ đang chạy, cả bốn chỗ:

```
WebSite.name       = "Vinhomes Global Gate Hạ Long"    ← tên DỰ ÁN
Organization.name  = "Liên danh Vingroup – Vinhomes"   ← CHỦ ĐẦU TƯ, đứng trần
og:site_name       = "Vinhomes Global Gate Hạ Long"
<title>            = "Vinhomes Global Gate Hạ Long (Hạ Long Xanh)"
chữ vị trí logo    = "Global Gate Hạ Long"
```

"Hạ Long Xanh 360" chỉ có ở chân trang, 3 lần. Chuỗi "halongxanh360" không có
trong trường nào, chỉ trong URL. **Với Google, site này tên là dự án của
Vinhomes — y hệt mười đối thủ — và thực thể "halongxanh360" không tồn tại.**
Người gõ đúng chữ đó nhận về thứ gần nhất: các tên miền có "halongxanh".

Chuyện `Organization` còn tệ hơn chuyện tên: một tổ chức đứng trần trên trang
chủ, không nút nào trỏ tới bằng `@id`, bị đọc là "tổ chức đứng sau trang này".
Tức là dữ liệu có cấu trúc khai đây là trang của Vingroup, trong khi chân trang
nói ngược lại. Hai câu ngược nhau, và câu sai là câu máy đọc.

### Vì sao vòng 7 không thấy

Vòng 7 sửa tiêu đề để phủ **từ khoá** ("Vinhomes", "Hạ Long Xanh") — đúng cho
truy vấn chủ đề. Nhưng "từ khoá trong tiêu đề" và "tên của site" là hai chuyện
khác nhau, và vòng 7 chỉ nhìn chuyện thứ nhất. Tác giả khối JSON-LD cũng vậy:
chú thích đầu tệp nói "mô tả một dự án bất động sản ở Quảng Yên" — nghĩ về dự
án, không nghĩ về website, nên `WebSite.name = duAn.ten` trông hoàn toàn tự
nhiên lúc viết.

**Lỗi này không có triệu chứng khi dùng thử.** Trang vẫn dựng, vẫn đẹp. Nó chỉ
lộ ra khi đi tra tên mình — việc không ai làm mỗi ngày. Nên `kiem-ten-site` giờ
khoá cả bốn chỗ lại.

### Đã sửa, và đã đo lại trên bản dựng

Cả bốn chỗ đọc từ `benBan.ten`. `WebSite` thêm `alternateName` đúng chuỗi người
ta gõ, `publisher` → `RealEstateAgent`, `about` → `Place` — ba nút trước đây là
ba hòn đảo. `Organization` chủ đầu tư bỏ, tên chủ đầu tư vào `Place.description`
đúng chỗ của nó. `Place.url` bỏ — nó từng trỏ về chính trang này, tức tự nhận là
trang của dự án.

Tiêu đề trang chủ: `Hạ Long Xanh 360 — Tư vấn Vinhomes Global Gate Hạ Long`
(54 ký tự). **Khuôn trang con giữ nguyên** — Google chỉ đọc tên site từ trang
chủ, và hậu tố "· Vinhomes…" là cách vòng 7 đưa từ khoá vào 17/17 tiêu đề.

Đo lại: "Hạ Long Xanh 360" trong chữ hiển thị 3 → 5 lần; ba nút nối nhau bằng
`@id`; header không còn "Global Gate Hạ Long" đứng riêng.

### Nửa còn lại không nằm trong kho

Google nói nguồn thứ hai là *tham chiếu trên web*. "halongxanh360" hiện không
xuất hiện ở đâu ngoài chính site: Facebook không, Zalo không, YouTube không,
GBP không. Thương hiệu có đúng một nguồn thì Google chưa tin. Việc đó đã vào
`VIEC-CAN-LAM.md` mục 7b, xếp theo tác động ÷ công sức — Request indexing là 1
phút và đứng đầu.

`sameAs` cố ý **chưa** khai: chưa hồ sơ nào mang đúng tên, khai link tới trang
tên khác là nối sai thực thể.

### Thêm

- `bao-bing`: gửi cả sitemap cho IndexNow một lần sau deploy. Hook lúc duyệt
  bài chỉ bắt bài MỚI; 31 địa chỉ đang có chưa qua cửa đó. Tự từ chối khi tệp
  khoá chưa sống — thử: đúng là từ chối, vì chưa deploy.
- Tra `site:` trên Bing qua fetch trả về rác (nó bỏ toán tử, tra chữ khác) —
  **không kết luận gì từ Bing** bằng cách đó.

### Kỳ vọng

Google tự ghi "several days to several weeks" cho crawl lại. Truy vấn đúng tên
thương hiệu, sau khi cả hai nửa xong, thường 1–3 tuần — không đối thủ nào tên
"halongxanh360". Truy vấn chung ("hạ long xanh giá bán") là chuyện khác hẳn:
5,7% trang mới lọt top 10 trong một năm. Đừng lẫn hai mục tiêu.

12/12 phép kiểm (thêm `kiem-ten-site`) · lint sạch · build sạch.

## 10/09/2026 — VÒNG 8 · IndexNow, và một tuyến chạy đúng mà lấy mất trang 404

### Việc đã deploy rồi mà tệp bàn giao vẫn ghi là chưa

`VIEC-CAN-LAM.md` xếp "redeploy VPS" là mục gấp nhất cả tệp, kèm cảnh báo ba ảnh
AI **vẫn đang hiển thị**. Kiểm trang thật trước khi tin — và cả ba dấu vết đều
cho thấy bản mới ĐÃ lên:

| Dấu vết | Đo được | Thuộc commit |
|---|---|---|
| Tiêu đề trang chủ | `Vinhomes Global Gate Hạ Long (Hạ Long Xanh)` | vòng 7 |
| `sitemap.xml` | 31 URL, **0 `lastmod`** | vòng 6 |
| `FAQPage` | trang chủ 1 · `/gia-…` 0 · `/quy-can-…` 0 | vòng 6 |
| Ba ảnh AI trên `/tien-ich` | không còn | vòng 1 |

⚠️ **Ngày 09/09 tôi đã đính chính một báo cáo bảo chủ dự án đi làm ba việc đã
xong. Hôm nay tệp của chính tôi làm đúng như thế.** Trạng thái ghi trên giấy hỏng
nhanh hơn người ta tưởng.

### IndexNow — và bản đầu tiên chạy đúng nhưng làm hỏng thứ khác

Chủ dự án vừa nộp trang vào Bing Webmaster (nhập từ Search Console, nên Bing tự
mang sitemap sang). Đây là lúc IndexNow đáng giá nhất: Google **không** dùng
IndexNow và nói rõ vậy, nhưng Bing cấp dữ liệu cho **ChatGPT Search và Copilot** —
đúng kênh trang này đang nhắm.

Bản đầu: tuyến động `src/app/[khoaIndexNow]/route.ts`, khoá đọc từ biến môi
trường. Thử đúng hai thứ mình định làm — tệp khoá trả 200, khoá sai trả 404 — và
cả hai đều đạt.

**Rồi thử một thứ mình KHÔNG định làm.** Đo trên bản dựng thật:

```
/khong-ton-tai/abc   (hai đoạn, không bị bắt)   404 · 40.708 byte HTML
/khong-ton-tai-dau   (một đoạn, bị bắt)         404 ·      0 byte
```

Tuyến động một đoạn ở GỐC bắt luôn mọi địa chỉ lạ. Mọi địa chỉ gõ sai — `/du-a`,
`/gia`, `/tien-ic` — nhận **trang trắng** thay vì trang 404 của site. Thêm một
tính năng cho máy tìm kiếm mà lấy mất trang lỗi của người thật.

`notFound()` không cứu được: tài liệu Next 16 (`node_modules/next/dist/docs/`) ghi
nó *"serves a 404 to the caller"* — 404 trần, không dựng giao diện 404. Đã thử,
đã đo, vẫn 0 byte.

**Cách đúng: tệp tĩnh trong `public/`.** Khoá IndexNow vốn không phải bí mật — cả
cơ chế của nó là "tệp này đọc được công khai trên tên miền, nên ai gửi được nó thì
chứng tỏ có quyền ghi lên tên miền". Giấu vào biến môi trường không thêm an toàn
nào, mà tạo hai nguồn sự thật. Đo lại sau khi sửa: cả ba trường hợp đều đúng, và
`xxd` xác nhận tệp khoá đúng 32 byte — không dư ký tự xuống dòng nào.

`kiem-indexnow` khoá hai thứ lại, **so từng byte không `.trim()`** — vì dấu xuống
dòng thừa ở cuối là kiểu lệch khó thấy nhất: nhìn hai bên giống hệt nhau.

### Hai ảnh cuối cùng của mục "cần mắt người" — đã xem, đã kết luận

- **`vbm-hoan-thien-02` và `song-dai-lo-mua-hoa` là MỘT ảnh.** Cùng chiếc xe cam,
  cùng khinh khí cầu, cùng hàng cây. Khác đúng một điểm: bản cũ còn nguyên dải
  chữ *"(*) Thông tin hình ảnh chỉ mang tính chất minh hoạ, tham khảo"* ở mép
  dưới; bản kia đã cắt theo quy ước `CAT_CHU_CHAN`.

  ⚠️ **Và alt của bản cũ ghi "Dãy nhà HOÀN THIỆN tại Vịnh Bình Minh"** — giới
  thiệu một phối cảnh như công trình đã xây xong, đặt đúng trên trang nói về giá
  trị tài sản. Chính dòng chữ in trên mặt tấm ảnh đó đã nói ngược lại. **Cùng
  loại lỗi với ba ảnh AI, chỉ khác là ảnh này thật** — nên nó nguy hiểm hơn: một
  ảnh AI có dấu vết để bắt, một ảnh thật bị chú sai thì không.

- **`giai-tri-thuy-cung` là ảnh CHỤP bể Kuroshio, thuỷ cung Churaumi (Okinawa,
  Nhật Bản).** Ba con cá nhám voi cùng cá đuối nạng trong một bể, trước tấm kính
  phẳng, đám đông in bóng đen — khung hình được chụp lại nhiều nhất thế giới. Rất
  ít thuỷ cung nuôi nổi cá nhám voi và Việt Nam không có nơi nào. Alt ghi "Phối
  cảnh…" nên **sai hai lần**: không phải phối cảnh, và không phải của dự án này.

- **`giai-tri-nha-hang-duoi-nuoc` lấy từ Drive chủ đầu tư** (mã Drive có trong
  `fetch-assets.mjs`) — nhưng Drive đó **không phải bằng chứng**: chú thích ngay
  trong chính tệp ấy đã ghi bộ bán hàng có lẫn ảnh chiếu ý tưởng không thuộc dự án
  (một ngôi chùa có thật, "LÀNG BIA" là lễ hội bia châu Âu, "CÔNG VIÊN ỐC ĐẢO"
  kiểu Anh). Giữ cấm.

### Hai cổng kiểm được sửa để chúng còn đáng đọc

- `kiem-anh-trung` giờ **bỏ qua ảnh đã cấm dùng** — cùng lý do đã ghi trong
  `kiem-anh-treo`: phải phân biệt ảnh BỊ QUÊN với ảnh CỐ Ý KHÔNG DÙNG. Tệp .webp
  vẫn nằm trên đĩa (phải vậy — `npm run assets` tải lại mỗi lần), nên không lọc
  thì nó báo y hệt như trước khi sửa. **Một cổng báo mãi một việc đã làm xong thì
  người ta thôi đọc nó**, và ngày nó báo một cặp trùng THẬT cũng không ai đọc.
  Nó vẫn in ra số ảnh đã bỏ qua — một phép kiểm âm thầm loại bớt mẫu rồi báo
  "đạt" là phép kiểm không đáng tin.

- `eslint` bỏ qua `.tmp/`. `.gitignore` đã bỏ qua thư mục nháp đó nhưng
  `globalIgnores` **ghi đè** danh sách mặc định chứ không cộng thêm, nên cổng lint
  đang đỏ vì hai tệp nháp không bao giờ lên trang.

### Số đo cuối vòng

11/11 phép kiểm đạt (thêm `kiem-indexnow`) · lint sạch · typecheck sạch · build
sạch. Trước vòng này là 10/10 và lint đỏ.

### Vòng sau nên làm

- **IndexNow chưa gửi thật lần nào** — cần deploy để tệp khoá sống, rồi duyệt một
  bài mới để xem Bing có nhận không. Chừng nào tệp khoá chưa lên, mọi lần ping
  trả 403 và chỉ rơi vào một dòng `console.info`.
- Ba việc còn treo từ vòng 7: đối thủ có video nhúng còn trang này có 0 · viết cho
  truy vấn đuôi dài dạng câu hỏi · `llms.txt` còn 14/31 link ở dạng `- Tên: url`
  thay vì `[tên](url)`, và mốc `Cập nhật:` dùng giờ UTC nên lệch ngày với giờ Việt
  Nam (kho đã có sẵn `homNayVN()` mà chỗ này không dùng).

## 10/09/2026 — VÒNG 7 · nghiên cứu GEO/SEO và việc có tác động cao nhất

### Việc có tác động cao nhất hoá ra nhỏ nhất — và tôi đã nhìn qua nó nhiều lần

Tên miền là `halongxanh360.vn` mà **0/17 tiêu đề có chữ "Hạ Long Xanh"**. Chỉ
2/17 có "Vinhomes". Khuôn tiêu đề dùng tên ngắn "Global Gate Hạ Long" — tiết kiệm
9 ký tự, nhưng 9 ký tự đó đúng là chữ người ta gõ vào ô tìm kiếm.

**Đây là hai cụm truy vấn TÁCH BIỆT:** người gõ "hạ long xanh giá bán" ra một
nhóm trang hoàn toàn khác nhóm "vinhomes global gate". Trang chỉ phủ một nửa, và
nửa bị bỏ chính là nửa trùng tên miền của mình.

| | Trước | Sau |
|---|---|---|
| "Vinhomes" trong tiêu đề | 2/17 | **17/17** |
| "Hạ Long Xanh" | **0/17** | 3/17 |
| "2026" | 1/17 | 4/17 |
| Tiêu đề vượt 65 ký tự | 1 | 0 |

Tiêu đề trang chủ bỏ khẩu hiệu (71 → 43 ký tự) vì Google cắt ở khoảng 60, mà cắt
thì mất đúng phần đuôi. Khẩu hiệu vẫn ở H1, ở `og:title`, và trong dữ liệu có
cấu trúc.

### Ba kết luận nghiên cứu làm đổi thứ tự ưu tiên

1. **Bất động sản là ngành AI Overviews xuất hiện ÍT NHẤT** — 4,48–5,8% truy vấn
   (Ahrefs 146 triệu SERP; Conductor 21,9 triệu truy vấn), thấp nhất mọi ngành.
   Và khi lọt vào, người dùng **chỉ bấm link trong đó 1% số lần** (Pew, 68.879
   truy vấn). Đổ công riêng cho AIO là cược vào chỗ gần như không tồn tại.

2. **"GEO" chủ yếu vẫn là SEO tốt.** Tổng hợp 54 nghiên cứu: thứ hạng tìm kiếm
   9,4/10, **JSON-LD chỉ 5,6**, **llms.txt 2,0 — thấp nhất trong 23 yếu tố**.

3. **FAQ schema BỊ DỮ LIỆU BÁC BỎ.** Seer (8.500 từ khoá, 6.354 trang): nhóm có
   tỷ lệ FAQ schema cao nhất (69%) **thua 10 lần**. "Article + Breadcrumb là đủ,
   phần còn lại là markup lãng phí."

⚠️ **Tự hiệu chỉnh:** bản vá `FAQPage` ở vòng 6 vẫn đúng **nhưng vì lý do khác** —
nó sửa một vi phạm chính sách (khai câu hỏi ở trang không hiển thị), không phải
để tăng thứ hạng. Và khối `DuLieuQuyCan` tôi thêm cùng vòng nằm ở mức **trung
bình** về tác động, không cao như tôi tưởng lúc bắt tay. Phần đáng giá của nó
không phải bản thân JSON-LD mà là **số liệu cụ thể có mốc thời gian** (8,3/10).

### Chỗ trang này đang thắng — đo trên HTML đối thủ

| | halongxanh360 | đối thủ |
|---|---|---|
| Số địa chỉ trong sitemap | 31 | 185–270 |
| Từ ở trang quỹ căn | **34.322** | không ai có |
| Video nhúng | 0 | 3–7 |

Trên các trang khác, riêng dòng liền kề giá lan truyền từ **3,8 tỷ tới 9,9 tỷ**
— chênh 2,6 lần — và không trang nào ghi rõ trước hay sau thuế. Người mua không
có cách nào so sánh. **10/10 đối thủ top đều tự xưng "Thông Tin Chính Thức Chủ
Đầu Tư"**, nên góc tư vấn độc lập là chỗ trống thật.

Cách lấp khoảng cách 31 so với 270 **không phải viết thêm 200 bài** mà đào sâu
hai chỗ trên.

### Kỳ vọng thời gian, có số
Ahrefs (~2 triệu từ khoá): **chỉ 5,7% trang mới lọt top 10 trong một năm**; với
từ khoá lượng tìm cao là 0,3%. Google tự nói "bốn tháng đến một năm". **Sáu tháng
tới khách đến từ Zalo, nhóm Facebook, sàn đăng tin** — không từ tìm kiếm.

### Vòng sau nên làm
- Đối thủ có video nhúng, trang này có 0.
- Viết cho truy vấn đuôi dài dạng câu hỏi (≥7 chữ kích hoạt AIO 46,4% so với 1
  chữ 9,5%).
- `llms.txt` còn 14/31 link ở dạng URL trần, và mốc `Cập nhật:` dùng giờ UTC nên
  lệch ngày với giờ Việt Nam (kho đã có sẵn `homNayVN()` mà chỗ này không dùng).

Toàn bộ: `KE-HOACH-LEN-TIM-KIEM.md` (+ PDF).

## 10/09/2026 — VÒNG 6 · hai lỗi dữ liệu có cấu trúc

Tìm ra bằng một tác tử audit riêng, tôi kiểm lại từng cái trước khi sửa.

### 1. `sitemap.ts` là tệp động DUY NHẤT bị bỏ sót `force-dynamic`

`robots.ts`, `llms.txt/route.ts`, `tin-tuc/page.tsx`, `tin-tuc/[slug]` đều đã khai
cờ này. Riêng `sitemap.ts` thì không — nên Next dựng sẵn lúc build rồi phục vụ
bản đóng băng.

**Hậu quả đúng bằng điều chú thích trong chính tệp đó nói là phải tránh:** bài đầu
tiên do Antigravity đăng sẽ hiện ngay ở `/tin-tuc` nhưng **không bao giờ vào
sitemap** cho tới lần dựng lại. Chú thích đúng ý định, chỉ hành vi là sai.

Nhân tiện bỏ luôn `lastModified` của trang tĩnh: cả 31 địa chỉ mang cùng một mốc
`new Date()` lúc build, nhảy theo mỗi lần deploy chứ không theo nội dung. Google
bỏ qua `lastmod` khi thấy không nhất quán. **Một mốc bịa tệ hơn không có mốc.**
Bài viết có ngày đăng thật thì vẫn giữ.

### 2. `FAQPage` phát trên MỌI trang, trong khi FAQ chỉ hiện ở trang chủ

`DuLieuCoCauTruc` gắn ở `layout.tsx:126` nên nó đi theo mọi trang. Khối `FAQPage`
9 câu hỏi vì thế xuất hiện cả ở `/gia-…` và `/quy-can-…` — những trang **không hề
hiển thị câu hỏi nào**.

Google yêu cầu dữ liệu có cấu trúc phải khớp nội dung nhìn thấy được. Khai câu hỏi
không hiển thị là vi phạm, và hình phạt không phải mất riêng khối sai — **mà là bỏ
qua cả khối đang đúng ở trang chủ.**

Chú thích ngay trên khối đó đã viết *"đang HIỂN THỊ trên trang chủ"* từ đầu. Ý định
đúng, chỗ đặt sai, và không ai thấy vì trang vẫn dựng được.

Đã sửa: `coFaq` mặc định tắt, cộng một thành phần `DuLieuFaq` riêng đặt ngay cạnh
`CauHoiThuongGap` ở trang chủ — hai thứ đi cùng nhau thì không rời nhau được nữa.
**Đo lại: trang chủ 1 khối `FAQPage`, `/gia-…` và `/quy-can-…` đều 0.**

### Đã kiểm và KHÔNG cần sửa
- `robots.txt` tốt, đúng thực hành 2026: 13/14 bot AI có nhóm riêng, và `*` phủ
  phần còn lại nên **không bot nào bị chặn**. Có dòng `Sitemap:`.
- `llms.txt` đúng quy ước llmstxt.org, **31/31 link trỏ tới tuyến có thật, 0 link chết**.
- `sitemap.xml` 31 URL, khớp đúng 21 `page.tsx` (17 tĩnh + 9 phân khu + 5 sản phẩm).
- `/duyet-bai` cố ý ngoài sitemap và có `noindex, nofollow` — đúng.
- **Không có chuẩn mới nào của 2026 mà trang đang thiếu.** llms.txt vẫn chưa được
  hãng nào cam kết đọc; Google xác nhận không hỗ trợ. Chú thích trong kho mô tả
  đúng tình trạng đó.

### Vòng sau nên làm
- Trang quỹ căn chưa có `Product`/`Offer` schema — bảng giá từng căn là dữ liệu AI
  trích dẫn nhiều nhất, mà hiện không có gì cho máy đọc.
- 14/31 link trong `llms.txt` ở dạng URL trần thay vì `[tên](url)`.
- `Cập nhật:` trong `llms.txt` dùng giờ UTC (lệch ngày với giờ Việt Nam) — kho đã
  có sẵn `homNayVN()` mà chỗ này không dùng.

## 09/09/2026 — VÒNG 1 tự chủ · audit ảnh

### Tìm ra: ba ảnh AI đang nằm trên trang đang chạy

`/tien-ich` giới thiệu ba tấm này như tiện ích của dự án, cả ba là **ảnh sinh
bằng AI**. Bằng chứng nhìn thấy được, không phải suy đoán:

| Ảnh | Bằng chứng |
|---|---|
| `giai-tri-lang-tuyet` | Biển ghi **"NORTH S POLE"** — chữ vỡ, khoảng cách sai; biển nhà gỗ là ký tự vô nghĩa |
| `giai-tri-cong-vien-nuoc` | Biển ghi **"Công viên Nước Đ5 chề mts"** — chữ Việt nát; chủ đề "INCA EMPIRE" giữa vịnh Hạ Long |
| `giai-tri-rap-xiec` | Còn nguyên **hình mờ của trình sinh ảnh** ở góc phải dưới |

Hai tấm nữa bị cách ly vì chưa xác minh được nguồn: `giai-tri-nha-hang-duoi-nuoc`
(trông như ảnh chụp một nhà hàng thuỷ cung đã tồn tại, và "nhà hàng dưới nước"
KHÔNG có trong `hangMucTienIch`) và `giai-tri-thuy-cung` (1400×920, cùng dải với
ảnh tải từ web, khác hẳn bộ gốc 2560px).

### Nguyên nhân gốc — đáng nhớ hơn cả phát hiện

Chú thích thẩm định ngay trên mảng đó viết *"Ba tấm này lấy từ bộ tài liệu 06/09
của chủ đầu tư"* — **nhưng mảng đã có SÁU tấm.** Ba tấm thêm sau không ai thẩm
định, và đúng ba tấm đó là ảnh AI.

**Bài học không phải "kiểm ảnh kỹ hơn" mà là: một chú thích đếm số thì phải đếm
lại khi thêm.** Chú thích nói ba mà mảng có sáu là chú thích đang nói dối, và nó
nói dối đúng lúc người đọc tin nó nhất.

### Đã sửa
- Gỡ 4 ảnh khỏi `/tien-ich`, 1 ảnh khỏi dải ảnh lớn.
- Tạo `src/data/anh-cam-dung.ts` — danh sách cấm kèm **bằng chứng từng tấm**, để
  không phải thẩm định lại và để người sau không đưa lại.
- Dạy `kiem-anh-treo` phân biệt **ảnh bị quên** với **ảnh cố ý cách ly**. Không có
  phân biệt đó thì mỗi lần cách ly là một lần cổng đỏ, và cách người ta xử một
  cổng đỏ mãi không xanh được là tắt nó đi.
- ⚠️ Và phải loại `anh-cam-dung.ts` khỏi phép `git grep` của bộ kiểm — vì nó CHỨA
  TÊN ảnh, không loại thì ảnh vừa cấm lại được đếm là "đang dùng". Bộ kiểm nói
  dối theo hướng trấn an là kiểu hỏng tệ nhất.

### Dương tính giả — đừng điều tra lại
- `kiem-anh-trung` cụm 1 (ba mặt bằng) và cụm 2 (bãi tắm ↔ nhà hàng): **không
  phải trùng**. Bản vẽ nét trên nền trắng, và ảnh cùng tông xanh, thì băm tri
  giác nào cũng báo giống nhau. Máy so pixel; mắt so tài vật.
- `giai-tri-cong-vien-chu-de` **giữ lại**: đó là ảnh quảng cáo chính thức của
  VinWonders, không phải ảnh AI. VinWonders có trong danh sách tiện ích đã xác minh.

### VÒNG 2 — không phép kiểm nào bị quên được nữa

Vòng 1 tìm ra: `scripts/` có 21 tệp, `package.json` chỉ gọi 14. Bảy tệp không
chạy được bằng `npm run`, **trong đó có hai bộ `kiem-*`**.

Cách chữa **không phải** đăng ký hai cái đó — hôm nay xanh, nhưng lần sau thêm
phép kiểm thứ ba mà quên đăng ký thì lặp lại đúng chuyện. Đã bỏ hẳn bước đăng ký:
`npm run kiem` **tự tìm** mọi tệp tên `kiem-*` rồi chạy hết. Không có gì để quên.

**9/9 phép kiểm đạt** — gồm cả hai cái trước đây không ai chạy được.

Một phép kiểm hỏng KHÔNG dừng cả bộ: chạy hết rồi mới báo, vì khi sửa người ta
cần biết tất cả cái đang hỏng, không phải cái đầu tiên.

Kèm `scripts/thu-nho-anh.mjs` để soi ảnh 2560px bằng mắt (vượt giới hạn công cụ
đọc ảnh). ⚠️ Bản đầu dùng `file://` trong `setContent` — trình duyệt chặn, ảnh
không nạp, và ảnh chụp ra là **khung vuông trống**. Có tệp đầu ra, đúng tên, chỉ
là không có ảnh. Đã đổi sang nhúng `data:` URI.

### VÒNG 4 — bộ kiểm liên kết chết

Kho có `kiem-anh-treo` canh ảnh, nhưng **liên kết thì chưa có gì canh** — trong
khi liên kết chết nhìn từ phía người dùng còn tệ hơn ảnh thiếu: ảnh thiếu là một
khoảng trống, liên kết chết là một lần bấm rơi vào trang lỗi.

Và đây đúng loại lỗi biên dịch được mà vẫn hỏng: `href="/quy-hoac"` thiếu một
chữ vẫn qua `tsc`, qua `eslint`, qua `next build`. Đúng hình dạng của lỗi đã làm
vỡ `/quy-hoach` trước đây.

`npm run kiem` giờ chạy **10/10**, gồm `kiem-lien-ket` mới: 18 tuyến tĩnh, 3
tuyến động, 9 chuyển hướng 301, kiểm 25 liên kết — không cái nào trỏ vào hư không.

**⚠️ Đã CHỨNG MINH nó biết báo lỗi**, không chỉ biết báo đạt: tạo một tệp tạm có
`href="/tuyen-khong-ton-tai"`, bộ kiểm bắt đúng và chỉ ra tệp:dòng. Một phép kiểm
chưa bao giờ báo lỗi thì chưa chứng minh được nó biết báo lỗi — và một phép kiểm
luôn xanh còn nguy hiểm hơn không có, vì nó làm người ta yên tâm.

Hai thứ cố ý tính là HỢP LỆ, đừng "sửa": tuyến động (`/phan-khu/[ma]` khớp mọi
mã), và chuyển hướng 301 (`/bang-hang` không còn là tuyến nhưng vẫn sống — coi
là lỗi thì bộ kiểm đang bảo gỡ đúng thứ được cố ý giữ cho link cũ khỏi chết).

### CHƯA XÉT — đừng tưởng đã xong
`kiem-anh-trung` cụm 3: `song-dai-lo-mua-hoa` ↔ `vbm-hoan-thien-02`, lệch 10 bit.
**Tôi không xem được hai tấm này** — công cụ đọc ảnh từ chối kể cả sau khi thu
xuống 760px. Đây là hạn chế phía công cụ, không phải kết luận rằng chúng ổn.
Cần một người mở hai tệp đó ra nhìn.

### Vòng sau nên làm
- 7 script trong `scripts/` không đăng ký trong `package.json` nên không chạy được
  bằng `npm run` — trong đó có **hai bộ `kiem-*`**. Một phép kiểm không ai chạy
  được là một phép kiểm không chạy. **Đã đăng ký 2 cái, còn 5 tệp công cụ.**
- Thêm một phép kiểm meta: mọi `scripts/kiem-*.mjs` phải có mặt trong `package.json`.

## 09/09/2026 — kế hoạch bốn việc (chủ dự án giao cả bốn, tự xếp thứ tự)

### Đo thật trước khi xếp (09/09, đếm trên trang đang chạy)

```
  329–353  /phan-khu/*  (9 trang, gần như GIỐNG HỆT nhau)
  355      /tin-tuc     ← KHÔNG phải trang mỏng, xem ghi chú dưới
  377–486  /san-pham/*  (bản vá 502 từ đã commit, CHƯA deploy)
  477      /tai-lieu
  618      /quy-hoach
  694      /tien-ich
  783–1347 chín trang tiền — đều ổn
```

⚠️ **`/tin-tuc` mỏng vì ĐANG RỖNG, không vì thiếu chữ.** Nó hiện khối "Chưa có
bài viết nào". Nhồi chữ vào đó là chữa sai bệnh — nó tự đầy khi có bài được
duyệt. Đừng đưa trang này vào đợt viết thêm.

**Bề mặt hỏng lớn nhất là 9 trang phân khu**: vừa mỏng vừa trùng lặp gần như
hoàn toàn. Trên một tên miền mới chưa có uy tín, chín trang na ná nhau ở mức
330 từ là đúng hình dạng mà Google gọi là nội dung mỏng.

### Thứ tự đã chốt, và lý do

1. **Nghiên cứu từ khoá** — làm TRƯỚC vì nó quyết định nội dung của việc 2.
   Viết thêm 600 từ vào `/quy-hoach` mà chưa biết người ta gõ gì là đoán.
   Không có CSV Keyword Planner nên tra SERP thật + trang đối thủ; **KHÔNG bịa
   số lượng tìm kiếm** — chỉ ghi cụm truy vấn kèm nguồn tra được.
2. **Chín trang phân khu + `/tai-lieu` + `/quy-hoach` + `/tien-ich`**, và **cắt
   chữ thừa NGAY TRONG CÙNG MỘT LƯỢT**. Hai việc này sửa đúng cùng những đoạn
   văn; tách ra là đọc hai lần, sửa hai lần, và lần sau giẫm lên lần trước.
3. **Bố cục + ảnh bài đăng** — để CUỐI, vì cần một bài thật đã duyệt để đo.
   Việc đó đang chờ chủ dự án duyệt bài đầu tiên.

### Ảnh crawl từ Facebook / trang khác — ĐÃ TỪ CHỐI (09/09)

Chủ dự án đề nghị crawl ảnh từ trang khác và Facebook, cắt ghép xoá logo và số
điện thoại của bên kia trước khi dùng. Tôi không làm, vì cắt logo chỉ giải quyết
một trong ba vấn đề:

1. **Bản quyền.** Gỡ thông tin ghi nhận tác giả rồi đăng lại bị đánh giá nặng
   hơn đăng nguyên trạng, không nhẹ hơn.
2. **Không xác minh được nguồn.** Hai ảnh mẫu chủ dự án gửi gần như chắc chắn là
   ảnh AI (thuỷ phi cơ, dãy biệt thự lặp đều) — đúng loại chủ dự án đã tự bác khi
   phát hiện 204 tệp Drive có tên là câu lệnh sinh ảnh.
3. **Vi phạm chính luật chủ dự án đặt ra.** Ảnh mẫu in sẵn "12 tỷ + VOUCHER 30%
   = 8.4 tỷ" trên mặt ảnh — công khai đúng thứ đã cấm viết (chắc chắn có voucher,
   mức chiết khấu). Tấm infographic chính sách kết bằng "Kính chúc Quý Đại Lý",
   là tài liệu nội bộ gửi đại lý, chứa lãi suất HTLS và quà vàng — thuộc "cơ chế
   thương mại nội bộ" đã cấm công khai.

**Đường hợp lệ đã đề xuất:** chủ dự án là đại lý chính thức → xin **media kit
của chủ đầu tư** (render gốc, quyền dùng rõ ràng, phân giải cao hơn ảnh chụp màn
hình). Đang chờ.

### Ảnh: chủ dự án đã chốt (09/09)
**Chỉ dùng 66 ảnh thật trong kho.** Không sinh ảnh AI. Giữ đúng lằn ranh chủ dự
án đã vạch khi bác hai thư mục Drive — tên tệp là câu lệnh sinh ảnh, và có ảnh
chụp nơi khác gắn nhãn Hạ Long.

### Lỗi tìm được khi đo, không phải khi đoán (09/09)

**`/du-an` đang nhúng cả bảng 616 căn** — 1,45 MB HTML, 34.442 từ, gần bằng
chính trang bảng hàng. Phát hiện ra vì con số 34.442 đứng lệch hẳn khỏi phần
còn lại khi đếm từ toàn trang, chứ không phải vì mở trang ra xem.

Hai hậu quả, cái thứ hai âm thầm hơn: nặng; và **trùng nội dung** với
`/quy-can-global-gate-ha-long` — hai địa chỉ cùng mang một khối lớn thì Google
tự chọn cái nào đáng xếp hạng, và có thể chọn trang mình không muốn.

Đã thay bằng tóm tắt: **1.450 KB → 129 KB · 34.452 từ → 916 từ**. Bảng vẫn ở
nguyên một nơi duy nhất. `/phan-khu/*` cũng tăng 345 → 492 từ nhờ khối tóm tắt.

Bài học ghi lại: **đếm từ toàn bộ trang là phép đo rẻ mà bắt được lỗi cấu trúc.**
Nên chạy lại sau mỗi đợt sửa lớn.

### ⚠️ MÂU THUẪN CHƯA GIẢI — tiểu khu thuộc phân khu nào (09/09)

Bảng hàng SalePro **chỉ có cột tiểu khu**, không có cột phân khu. Nên không suy
ra được "tiểu khu này thuộc phân khu kia" từ dữ liệu.

- **Chủ trang trả lời (09/09):** cả "Vịnh Bình Minh 1" (345 căn) và "Thiên Đường
  Nhiệt Đới 1" (271 căn) đều thuộc **Vịnh Thiên Đường**.
- **Tra chéo lại thì ngược:** vinhomeshalongxanhquangninh.com (trang mặt bằng
  Paradise Bay) mô tả Thiên Đường Nhiệt Đới là *"khu vực bãi biển nhân tạo ngay
  phía Nam"* **CỦA** Vịnh Thiên Đường, và liệt kê ba khu giáp ranh là Thiên
  Đường Xanh / Đảo Thiên Đường / Vịnh Hoàng Hôn — tức nằm CẠNH, không nằm TRONG.
- **Nhưng một trang khác lại nói nằm TRONG.** Hai nguồn ngoài mâu thuẫn nhau nên
  không phân xử được, và không đủ sức bác người đang giữ tài liệu gốc.

**Đã xử lý:** viết câu đúng dưới CẢ HAI cách hiểu — "toàn dự án hiện mở bán 616
căn ở hai tiểu khu X và Y", lấy thẳng từ hệ thống chủ đầu tư. Khối này hiện trên
cả chín trang phân khu (`bang-hang-quanh-day.tsx`).

**🔓 Mở khoá khi nào:** khi có mặt bằng chính thức của chủ đầu tư ghi rõ ranh
giới phân khu. Lúc đó tách được theo từng khu, và `/phan-khu/paradise-bay` sẽ
nói được điều mạnh hơn hẳn hiện nay.

### Ba dữ liệu chủ trang xác nhận LÀ CÓ trong tài liệu, nhưng chưa gửi (09/09)
1. Diện tích từng phân khu (ha)
2. Lộ trình mở bán từng khu (chỉ cần thứ tự đợt, không cần ngày)
3. Phân khu nào bán dòng sản phẩm nào

Chín trang phân khu mỏng vì **kho chỉ giữ ba gạch đầu dòng + một toạ độ mỗi
khu**. Ba dữ liệu trên là thứ duy nhất làm chúng dày lên mà không phải bịa.
Không có chúng thì đừng viết thêm — nói vòng còn tệ hơn ngắn.

### Tra từ khoá — kết quả đầu tiên (09/09, tra SERP thật)

- Đối thủ xếp hạng bằng **tên tiếng Việt** của phân khu: "Vịnh Thiên Đường
  (Paradise Bay)", "Đảo Pha Lê", "Đảo Kỳ Quan", "Vịnh Lễ Hội". Trang mình CÓ tên
  tiếng Việt — tốt, không phải sửa.
- **Trang mình KHÔNG có chữ "mặt bằng"**, trong khi tiêu đề đang xếp hạng của đối
  thủ là *"Mặt Bằng Phân Khu Vịnh Thiên Đường (Paradise Bay) — Tiện Ích & Quy
  Hoạch"*. Đây là cụm người ta gõ thật mà trang mình không đáp.
- ⚠️ KHÔNG có số lượng tìm kiếm ở đây và sẽ không bịa ra. Chưa có CSV Keyword
  Planner; đây là cụm truy vấn quan sát được từ SERP, tra lại được.

---

## 09/09/2026

### Đã làm
- `21c1e01` — nối liên kết nội bộ tự động trong thân bài (`src/lib/noi-lien-ket.ts`),
  gắn vào `/tin-tuc/[slug]`. Kèm `npm run kiem-noi-lien-ket`.
- `b112886` — khối số liệu thật cho năm trang `/san-pham/*` (338–365 từ → 502).

### Đã chứng minh
- **Bài tự động có đúng 0 liên kết nội bộ.** Không phải suy đoán: các module viết
  bài bên Antigravity không một dòng nào nhắc tới liên kết, và không chỗ nào đưa
  danh sách địa chỉ trang cho mô hình. Nên nếu bài có liên kết thì đó là địa chỉ
  bịa. Vì vậy nối ở phía trang, địa chỉ lấy từ `DUONG_DAN` để trình biên dịch kiểm.
- `kiem-noi-lien-ket` 11/11 đạt · `kiem-anh-treo` 66 ảnh, 0 treo · `tsc`, `eslint`,
  `next build` sạch.
- **`https://halongxanh360.vn/` ĐÃ được Google lập chỉ mục** (Search Console:
  "URL nằm trên Google", "Trang đã lập chỉ mục"). Câu hỏi treo từ hôm ChatGPT bảo
  không tìm ra trang — đã có đáp án. Từ đây mới có dữ liệu thật để nghiên cứu từ khoá.

### Chủ dự án cần làm
- **Redeploy VPS.** Kho này chạy trên VPS + Caddy, KHÔNG dính Vercel — không có
  tự động deploy. Nhiều commit đã đẩy mà chưa lên: HSTS, JSON-LD từng bài, ảnh
  đầu bài, khối số liệu sản phẩm, và nối liên kết.
- **Thu hồi khoá OpenAI `sk-proj-77fD…`** đã lộ trong hội thoại (đã dùng 5 lần).

### Đang chặn
- **Chưa đo được bộ nối liên kết trên bài thật.** `/tin-tuc` chưa có bài công khai
  nào; bài duy nhất còn nằm ở hàng chờ duyệt và không mở được nếu không có khoá.
  Nếu mô hình luôn viết "tiến độ dự án" chứ không viết trơn "tiến độ" thì bộ nối
  chạy đúng nhưng nối được ít. **Duyệt bài đầu tiên xong → đếm lại → chỉnh danh
  sách cụm trong `noi-lien-ket.ts` cho khớp giọng thật.**
- Nghiên cứu từ khoá: chờ CSV Keyword Planner của chủ dự án. Dữ liệu Search Console
  giờ đã mở đường (trang đã index) nhưng cần thời gian tích luỹ.

### Trang còn mỏng, chưa đụng
`/tin-tuc` 360 từ · `/phan-khu/*` ~350 · `/tai-lieu` 481 · `/quy-hoach` 627.

### Đang CHỜ LỆNH, không tự làm
Đợt rà soát cắt chữ thừa (giọng máy) trên toàn bộ trang.

### Sai lầm đã mắc, đừng lặp lại
- `scripts/kiem-anh-treo.mjs` bản đầu **làm vỡ `/quy-hoach`**: nó tìm chuỗi
  nguyên văn nên không thấy tên ảnh dựng lúc chạy (`` `khu-${ma}` ``), báo 9 ảnh
  là treo, và tôi xoá. `tsc`/`eslint`/`next build` đều xanh vì ảnh thiếu chỉ thành
  `null`. **Chủ dự án phát hiện bằng cách mở trang.** Bộ kiểm đọc mã nguồn không
  thay được việc nhìn.
