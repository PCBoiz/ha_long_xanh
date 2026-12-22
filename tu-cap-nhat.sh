#!/usr/bin/env bash
#
# Tự đưa bản mới lên trang. Lịch gọi mỗi 10 phút — `trien-khai.sh` tự đặt lịch.
#
# Làm đúng ba việc:
#   1. Hỏi GitHub: nhánh `main` có bản nào mới hơn bản đang chạy không?
#   2. Có thì gọi `trien-khai.sh` — cùng một đường với lúc người chạy tay, nên
#      cùng mọi phép kiểm và cùng cách quay về bản trước khi hỏng.
#   3. Bản nào hỏng ba lần thì thôi, đợi bản sửa. Thử mãi một bản hỏng chỉ làm
#      máy chủ bận và làm nhật ký không đọc nổi.
#
# VÌ SAO MÁY CHỦ TỰ HỎI, KHÔNG ĐỂ GITHUB GỌI VÀO: GitHub gọi vào thì phải đưa cho
# nó một khoá vào máy chủ. Cách này không khoá nào phải rời khỏi đây.
#
# Xem đã làm gì:  tail -50 .tu-cap-nhat.log
# Tắt:            TU_CAP_NHAT=0 trong .env, rồi ./trien-khai.sh

set -uo pipefail

THU_MUC="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$THU_MUC" || exit 1
NHAT_KY="$THU_MUC/.tu-cap-nhat.log"
SO_LAN_THU=3

ghi() { echo "$(date '+%Y-%m-%d %H:%M:%S') $1" >> "$NHAT_KY"; }

# Tắt trong .env là tắt ngay, kể cả khi dòng lịch chưa được gỡ.
if grep -qE '^TU_CAP_NHAT="?0' .env 2>/dev/null; then exit 0; fi

if ! loi_mang="$(git fetch --quiet origin main 2>&1)"; then
  ghi "Không hỏi được GitHub: ${loi_mang##*$'\n'}"
  exit 0
fi

moi="$(git rev-parse origin/main)"
[[ "$moi" == "$(cat .ban-dang-chay 2>/dev/null)" ]] && exit 0

so_lan=0
if read -r ban_loi dem < .ban-loi 2>/dev/null && [[ "$ban_loi" == "$moi" ]]; then
  so_lan="$dem"
fi
(( so_lan >= SO_LAN_THU )) && exit 0

ghi "Có bản mới ${moi:0:7}, bắt đầu đưa lên."
./trien-khai.sh >> "$NHAT_KY" 2>&1
ma=$?

if (( ma == 0 )); then
  ghi "✓ Trang đang chạy bản ${moi:0:7}."
elif (( ma == 75 )); then
  ghi "Đang có người triển khai tay. Lần sau thử lại."
else
  so_lan=$((so_lan + 1))
  echo "$moi $so_lan" > .ban-loi
  ghi "✗ Bản ${moi:0:7} không lên được (lần $so_lan/$SO_LAN_THU). Trang vẫn chạy bản cũ."
  (( so_lan >= SO_LAN_THU )) && ghi "Dừng thử bản ${moi:0:7}. Cần người xem, hoặc đợi bản sửa."
fi

# Nhật ký dựng ảnh dài; giữ 2.000 dòng gần nhất để không làm đầy ổ cứng.
tail -n 2000 "$NHAT_KY" > "$NHAT_KY.tmp" 2>/dev/null && mv "$NHAT_KY.tmp" "$NHAT_KY"
exit 0
