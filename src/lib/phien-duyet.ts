import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Phiên đăng nhập của màn duyệt bài — nhập khoá MỘT LẦN, dùng 30 ngày.
 *
 * ═══════════════════════════════════════════════════════════════════════════
 * VÌ SAO ĐỔI "CỐ Ý KHÔNG NHỚ KHOÁ" (22/12/2026)
 *
 * Bản cũ bắt dán lại khoá 64 ký tự mỗi lần mở trang. Lý do lúc đó đúng: cất
 * khoá vào `localStorage` thì mọi đoạn mã chạy trên trang đều đọc được. Nhưng
 * cái giá là người duyệt ngại mở, và bài nằm lại trong hàng chờ.
 *
 * Cookie ở đây KHÔNG mang khoá. Nó mang `<lúc hết hạn>.<chữ ký>`, chữ ký là
 * HMAC của lúc hết hạn với chính `INGEST_TOKEN`:
 *
 *   · Lộ cookie thì KHÔNG lộ khoá — không gửi bài vào `/api/ingest` được.
 *   · `httpOnly` nên mã chạy trên trang không đọc được.
 *   · Đổi `INGEST_TOKEN` là mọi phiên đang mở hết hiệu lực ngay, không cần bảng
 *     phiên trong cơ sở dữ liệu.
 *
 * Tệp này THUẦN (không đọc cookie, không đọc biến môi trường) để kiểm được —
 * xem `scripts/kiem-phien-duyet.ts`.
 * ═══════════════════════════════════════════════════════════════════════════
 */
export const TEN_COOKIE_DUYET = "phien_duyet";
export const SO_GIAY_PHIEN = 30 * 24 * 60 * 60;

function chuKy(khoa: string, hetHan: string): Buffer {
  return createHmac("sha256", khoa).update(`duyet-bai:v1:${hetHan}`).digest();
}

export function taoPhien(khoa: string, bayGioMs = Date.now()): string {
  const hetHan = String(Math.floor(bayGioMs / 1000) + SO_GIAY_PHIEN);
  return `${hetHan}.${chuKy(khoa, hetHan).toString("base64url")}`;
}

export function phienHopLe(
  khoa: string | undefined,
  phien: string | undefined,
  bayGioMs = Date.now(),
): boolean {
  // Thiếu khoá phải là TỪ CHỐI: HMAC với khoá rỗng vẫn ra một chữ ký hợp lệ mà
  // ai cũng tự tính được.
  if (!khoa || !phien) return false;
  const m = /^(\d{1,12})\.([\w-]{43})$/.exec(phien);
  if (!m) return false;
  if (Number(m[1]) * 1000 <= bayGioMs) return false;
  const nhan = Buffer.from(m[2], "base64url");
  const dung = chuKy(khoa, m[1]);
  return nhan.length === dung.length && timingSafeEqual(nhan, dung);
}
