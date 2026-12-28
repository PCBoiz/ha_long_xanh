import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Phiên đăng nhập trang quản trị: cookie `<id>.<phiên bản>.<hết hạn>.<chữ ký>`.
 *
 * `phiên bản` tăng mỗi lần đổi mật khẩu, nên đổi xong là mọi máy khác đang vào
 * bằng mật khẩu cũ bị đẩy ra. Tệp này thuần để kiểm được
 * (`scripts/kiem-quan-tri.ts`).
 */
export const TEN_COOKIE_QUAN_TRI = "phien_quan_tri";
export const SO_GIAY_PHIEN_QUAN_TRI = 30 * 24 * 60 * 60;

function chuKy(biMat: string, than: string): Buffer {
  return createHmac("sha256", biMat).update(`quan-tri:v1:${than}`).digest();
}

export function taoPhienQuanTri(
  biMat: string,
  id: string,
  phienBan: number,
  bayGioMs = Date.now(),
): string {
  const than = `${id}.${phienBan}.${Math.floor(bayGioMs / 1000) + SO_GIAY_PHIEN_QUAN_TRI}`;
  return `${than}.${chuKy(biMat, than).toString("base64url")}`;
}

/** Trả về tài khoản mà cookie khai, hoặc `null` nếu cookie giả, hỏng, quá hạn. */
export function docPhienQuanTri(
  biMat: string | undefined,
  phien: string | undefined,
  bayGioMs = Date.now(),
): { id: string; phienBan: number } | null {
  if (!biMat || !phien) return null;
  const m = /^(([\w-]{1,40})\.(\d{1,9})\.(\d{1,12}))\.([\w-]{43})$/.exec(phien);
  if (!m) return null;
  const nhan = Buffer.from(m[5], "base64url");
  const dung = chuKy(biMat, m[1]);
  if (nhan.length !== dung.length || !timingSafeEqual(nhan, dung)) return null;
  if (Number(m[4]) * 1000 <= bayGioMs) return null;
  return { id: m[2], phienBan: Number(m[3]) };
}
