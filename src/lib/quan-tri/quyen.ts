import { cookies } from "next/headers";
import { docKho, type TaiKhoan } from "./kho";
import { TEN_COOKIE_QUAN_TRI, docPhienQuanTri } from "./phien";

/**
 * Ai đang đăng nhập. Đọc lại tài khoản MỖI LẦN, nên khoá tài khoản hay đổi mật
 * khẩu có hiệu lực ngay chứ không đợi cookie hết hạn.
 */
export async function nguoiDangVao(): Promise<TaiKhoan | null> {
  const phien = (await cookies()).get(TEN_COOKIE_QUAN_TRI)?.value;
  if (!phien) return null;
  const kho = await docKho();
  const khai = docPhienQuanTri(kho.biMat, phien);
  if (!khai) return null;
  const tk = kho.taiKhoan.find((t) => t.id === khai.id);
  return tk && !tk.dangKhoa && tk.phienBan === khai.phienBan ? tk : null;
}

/**
 * Chủ trang đã vào hẳn (không còn nợ bước đổi mật khẩu lần đầu).
 *
 * Dùng ở `/duyet-bai`. Không đọc được tài khoản thì coi như không phải, để màn
 * đó vẫn mở được bằng khoá.
 */
export async function laChuTrang(): Promise<boolean> {
  try {
    const tk = await nguoiDangVao();
    return tk?.vaiTro === "chu" && !tk.phaiDoiMatKhau;
  } catch (loi) {
    console.error("[quan-tri] Không đọc được tài khoản:", loi);
    return false;
  }
}
