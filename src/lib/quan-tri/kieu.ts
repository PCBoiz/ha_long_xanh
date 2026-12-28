/**
 * Kiểu và hằng của trang quản trị. Ở tệp riêng vì `hanh-dong.ts` mở đầu bằng
 * `"use server"` nên chỉ được export hàm async (xem `duyet-bai-kieu.ts`).
 */

/** `chu`: làm được mọi việc. `quangCao`: chỉ gắn mã và xem số đếm. */
export type VaiTro = "chu" | "quangCao";

export const TEN_VAI_TRO: Record<VaiTro, string> = {
  chu: "Chủ trang",
  quangCao: "Bên quảng cáo",
};

/** Thông tin tài khoản được phép đưa ra trình duyệt: KHÔNG có mật khẩu đã băm. */
export interface TaiKhoanHien {
  id: string;
  tenDangNhap: string;
  vaiTro: VaiTro;
  dangKhoa: boolean;
  /** Đã định dạng theo giờ Việt Nam; rỗng nghĩa là chưa vào lần nào. */
  vaoLanCuoi: string;
}

export interface KhachHien {
  id: string;
  luc: string;
  dienThoai: string;
  hoTen: string;
  uuTien: string;
  quanTam: string;
  ghiChu: string;
}

export interface KetQuaQuanTri {
  trangThai: "cho" | "xong" | "loi";
  thongBao?: string;
  /** Chỉ có ngay sau khi tạo hoặc đặt lại: hiện MỘT lần rồi không lấy lại được. */
  banGiao?: { tenDangNhap: string; matKhau: string; vaiTro: VaiTro };
}

export const ketQuaQuanTriBanDau: KetQuaQuanTri = { trangThai: "cho" };

export const DAI_MAT_KHAU_TOI_THIEU = 10;
