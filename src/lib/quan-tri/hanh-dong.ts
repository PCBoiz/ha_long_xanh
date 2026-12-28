"use server";

import { randomUUID, timingSafeEqual } from "node:crypto";
import { refresh } from "next/cache";
import { cookies, headers } from "next/headers";
import { demMotLuotTuHeader } from "@/lib/gioi-han-tan-suat";
import { TEN_COOKIE_DUYET, phienHopLe } from "@/lib/phien-duyet";
import { suaKho, docKho, xoaKhach, type KhoQuanTri, type TaiKhoan } from "./kho";
import { DAI_MAT_KHAU_TOI_THIEU, type KetQuaQuanTri, type VaiTro } from "./kieu";
import { nhatMa } from "./ma-quang-cao";
import { bamMatKhau, matKhauKhop, sinhMatKhau } from "./mat-khau";
import { SO_GIAY_PHIEN_QUAN_TRI, TEN_COOKIE_QUAN_TRI, taoPhienQuanTri } from "./phien";
import { nguoiDangVao } from "./quyen";

/**
 * Mọi việc bấm được trên `/quan-tri`.
 *
 * Mỗi hàm ở đây là một địa chỉ gọi được từ ngoài, nên hàm nào cũng TỰ kiểm
 * quyền. Giấu nút trên màn hình không phải là chặn.
 */

const loi = (thongBao: string): KetQuaQuanTri => ({ trangThai: "loi", thongBao });
const xong = (thongBao: string, them: Partial<KetQuaQuanTri> = {}): KetQuaQuanTri => ({
  trangThai: "xong",
  thongBao,
  ...them,
});

/** Lỗi do người dùng nhập, ném ra từ trong `suaKho` để huỷ lượt ghi. */
class LoiNhap extends Error {}

async function chay(viec: () => Promise<KetQuaQuanTri>): Promise<KetQuaQuanTri> {
  try {
    return await viec();
  } catch (e) {
    if (e instanceof LoiNhap) return loi(e.message);
    console.error("[quan-tri]", e);
    return loi("Máy chủ chưa ghi được. Thử lại sau vài giây.");
  }
}

async function qua(cong: string): Promise<boolean> {
  return !demMotLuotTuHeader(cong, await headers(), 10, 60).vuot;
}

function chu(duLieu: FormData, ten: string): string {
  return String(duLieu.get(ten) ?? "").trim();
}

function tenHopLe(tho: string): string {
  const ten = tho.toLowerCase();
  if (!/^[a-z0-9._@+-]{3,60}$/.test(ten)) {
    throw new LoiNhap("Tên đăng nhập viết liền, không dấu, ít nhất 3 ký tự.");
  }
  return ten;
}

// Mật khẩu KHÔNG cắt khoảng trắng: khoảng trắng có thể là một phần của nó.
function matKhauMoi(duLieu: FormData): string {
  const mk = String(duLieu.get("matKhau") ?? "");
  if (mk.length < DAI_MAT_KHAU_TOI_THIEU || mk.length > 200) {
    throw new LoiNhap(`Mật khẩu cần ít nhất ${DAI_MAT_KHAU_TOI_THIEU} ký tự.`);
  }
  return mk;
}

async function datCookie(biMat: string, tk: TaiKhoan): Promise<void> {
  (await cookies()).set(TEN_COOKIE_QUAN_TRI, taoPhienQuanTri(biMat, tk.id, tk.phienBan), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    // Cả trang, vì chủ trang dùng chung phiên này ở `/duyet-bai`.
    path: "/",
    maxAge: SO_GIAY_PHIEN_QUAN_TRI,
  });
}

function taiKhoanMoi(
  tenDangNhap: string,
  matKhauBam: string,
  vaiTro: VaiTro,
  phaiDoiMatKhau: boolean,
): TaiKhoan {
  return {
    id: randomUUID(),
    tenDangNhap,
    matKhauBam,
    vaiTro,
    dangKhoa: false,
    phaiDoiMatKhau,
    phienBan: 1,
    taoLuc: new Date().toISOString(),
    vaoLuc: null,
  };
}

/**
 * Lập tài khoản chủ trang bằng khoá duyệt bài (`INGEST_TOKEN`).
 *
 * Dùng hai lúc: lần đầu, và khi chủ trang quên mật khẩu. Người đã mở
 * `/duyet-bai` bằng khoá trên máy này thì khỏi dán lại, nhưng CHỈ ở lần đầu:
 * khi đã có tài khoản thì phải đưa chính khoá đó ra.
 */
export async function lapChuTrang(_: KetQuaQuanTri, duLieu: FormData): Promise<KetQuaQuanTri> {
  return chay(async () => {
    const token = process.env.INGEST_TOKEN;
    if (!token) return loi("Máy chủ chưa cấu hình INGEST_TOKEN.");

    const khoa = chu(duLieu, "khoa");
    let bangKhoa = false;
    if (khoa) {
      // Chung hạn mức với `/duyet-bai`: cùng một khoá thì không được có cửa nào
      // cho dò thêm lượt.
      const a = Buffer.from(khoa, "utf8");
      const b = Buffer.from(token, "utf8");
      bangKhoa = (await qua("duyet-bai")) && a.length === b.length && timingSafeEqual(a, b);
      if (!bangKhoa) return loi("Khoá duyệt bài không đúng.");
    } else if (!phienHopLe(token, (await cookies()).get(TEN_COOKIE_DUYET)?.value)) {
      return loi("Dán khoá duyệt bài vào ô đầu tiên.");
    }

    const ten = tenHopLe(chu(duLieu, "tenDangNhap"));
    const bam = await bamMatKhau(matKhauMoi(duLieu));
    const { biMat, tk } = await suaKho((kho) => {
      if (!bangKhoa && kho.taiKhoan.length > 0) {
        throw new LoiNhap("Trang đã có tài khoản. Hãy đăng nhập ở /quan-tri.");
      }
      let tk = kho.taiKhoan.find((t) => t.tenDangNhap === ten);
      if (tk) {
        tk.matKhauBam = bam;
        tk.vaiTro = "chu";
        tk.dangKhoa = false;
        tk.phaiDoiMatKhau = false;
        tk.phienBan++;
      } else {
        tk = taiKhoanMoi(ten, bam, "chu", false);
        kho.taiKhoan.push(tk);
      }
      tk.vaoLuc = new Date().toISOString();
      return { biMat: kho.biMat, tk };
    });
    await datCookie(biMat, tk);
    refresh();
    return xong("Đã lập tài khoản chủ trang.");
  });
}

// Tên không tồn tại vẫn băm một lần, để thời gian trả lời không cho biết tên
// nào có thật.
let bamGia: Promise<string> | undefined;

export async function dangNhap(_: KetQuaQuanTri, duLieu: FormData): Promise<KetQuaQuanTri> {
  return chay(async () => {
    if (!(await qua("quan-tri"))) return loi("Thử quá nhiều lần. Đợi một phút rồi thử lại.");
    const ten = chu(duLieu, "tenDangNhap").toLowerCase();
    const mk = String(duLieu.get("matKhau") ?? "").slice(0, 200);

    const tk = (await docKho()).taiKhoan.find((t) => t.tenDangNhap === ten);
    bamGia ??= bamMatKhau(randomUUID());
    const dung = await matKhauKhop(mk, tk?.matKhauBam ?? (await bamGia));
    if (!tk || !dung) return loi("Tên đăng nhập hoặc mật khẩu không đúng.");
    if (tk.dangKhoa) return loi("Tài khoản đang bị khoá. Liên hệ chủ trang.");

    const biMat = await suaKho((kho) => {
      const t = kho.taiKhoan.find((x) => x.id === tk.id);
      if (t) t.vaoLuc = new Date().toISOString();
      return kho.biMat;
    });
    await datCookie(biMat, tk);
    refresh();
    return xong("Đã đăng nhập.");
  });
}

export async function dangXuat(): Promise<void> {
  (await cookies()).delete(TEN_COOKIE_QUAN_TRI);
  refresh();
}

export async function doiMatKhau(_: KetQuaQuanTri, duLieu: FormData): Promise<KetQuaQuanTri> {
  return chay(async () => {
    const toi = await nguoiDangVao();
    if (!toi) return loi("Phiên đã hết. Đăng nhập lại.");
    if (!toi.phaiDoiMatKhau) {
      if (!(await qua("quan-tri"))) return loi("Thử quá nhiều lần. Đợi một phút rồi thử lại.");
      if (!(await matKhauKhop(String(duLieu.get("matKhauCu") ?? "").slice(0, 200), toi.matKhauBam))) {
        return loi("Mật khẩu đang dùng không đúng.");
      }
    }
    const moi = matKhauMoi(duLieu);
    if (await matKhauKhop(moi, toi.matKhauBam)) return loi("Chọn một mật khẩu khác mật khẩu cũ.");
    const bam = await bamMatKhau(moi);
    const { biMat, tk } = await suaKho((kho) => {
      const tk = timTaiKhoan(kho, toi.id);
      tk.matKhauBam = bam;
      tk.phaiDoiMatKhau = false;
      tk.phienBan++;
      return { biMat: kho.biMat, tk };
    });
    await datCookie(biMat, tk);
    refresh();
    return xong("Đã đổi mật khẩu. Các máy khác đang đăng nhập sẽ phải vào lại.");
  });
}

function timTaiKhoan(kho: KhoQuanTri, id: string): TaiKhoan {
  const tk = kho.taiKhoan.find((t) => t.id === id);
  if (!tk) throw new LoiNhap("Không còn tài khoản này. Tải lại trang.");
  return tk;
}

/** Người đang vào, đã đổi mật khẩu lần đầu, và đúng vai trò cần có. */
async function canQuyen(chiChuTrang: boolean): Promise<TaiKhoan> {
  const toi = await nguoiDangVao();
  if (!toi || toi.phaiDoiMatKhau) throw new LoiNhap("Phiên đã hết. Đăng nhập lại.");
  if (chiChuTrang && toi.vaiTro !== "chu") throw new LoiNhap("Việc này chỉ chủ trang làm được.");
  return toi;
}

export async function taoTaiKhoan(_: KetQuaQuanTri, duLieu: FormData): Promise<KetQuaQuanTri> {
  return chay(async () => {
    await canQuyen(true);
    const ten = tenHopLe(chu(duLieu, "tenDangNhap"));
    const vaiTro: VaiTro = chu(duLieu, "vaiTro") === "chu" ? "chu" : "quangCao";
    const matKhau = sinhMatKhau();
    const bam = await bamMatKhau(matKhau);
    await suaKho((kho) => {
      if (kho.taiKhoan.some((t) => t.tenDangNhap === ten)) {
        throw new LoiNhap("Tên đăng nhập này đã có. Chọn tên khác.");
      }
      kho.taiKhoan.push(taiKhoanMoi(ten, bam, vaiTro, true));
    });
    refresh();
    return xong("Đã tạo tài khoản.", { banGiao: { tenDangNhap: ten, matKhau, vaiTro } });
  });
}

/** Khoá, mở, đặt lại mật khẩu hoặc xoá một tài khoản KHÁC của mình. */
export async function suaTaiKhoan(_: KetQuaQuanTri, duLieu: FormData): Promise<KetQuaQuanTri> {
  return chay(async () => {
    const toi = await canQuyen(true);
    const id = chu(duLieu, "id");
    const viec = chu(duLieu, "viec");
    // Không tự khoá hay xoá mình: đó cũng là thứ giữ cho trang luôn còn ít nhất
    // một chủ trang vào được.
    if (id === toi.id) return loi("Không làm việc này với chính tài khoản đang dùng.");

    if (viec === "datLai") {
      const matKhau = sinhMatKhau();
      const bam = await bamMatKhau(matKhau);
      const tk = await suaKho((kho) => {
        const tk = timTaiKhoan(kho, id);
        tk.matKhauBam = bam;
        tk.phaiDoiMatKhau = true;
        tk.phienBan++;
        return tk;
      });
      refresh();
      return xong("Đã đặt lại mật khẩu.", {
        banGiao: { tenDangNhap: tk.tenDangNhap, matKhau, vaiTro: tk.vaiTro },
      });
    }

    if (viec !== "khoa" && viec !== "mo" && viec !== "xoa") return loi("Việc không hợp lệ.");
    const ten = await suaKho((kho) => {
      const tk = timTaiKhoan(kho, id);
      if (viec === "xoa") kho.taiKhoan = kho.taiKhoan.filter((t) => t.id !== id);
      else tk.dangKhoa = viec === "khoa";
      return tk.tenDangNhap;
    });
    refresh();
    return xong(`${{ khoa: "Đã khoá", mo: "Đã mở lại", xoa: "Đã xoá" }[viec]} tài khoản ${ten}.`);
  });
}

export async function luuMaQuangCao(_: KetQuaQuanTri, duLieu: FormData): Promise<KetQuaQuanTri> {
  return chay(async () => {
    const toi = await canQuyen(false);
    const metaPixel = nhatMa("metaPixel", chu(duLieu, "metaPixel"));
    const googleAds = nhatMa("googleAds", chu(duLieu, "googleAds"));
    const gtm = nhatMa("gtm", chu(duLieu, "gtm"));
    if (metaPixel === null) return loi("Mã Meta Pixel là một dãy số, ví dụ 1234567890123456.");
    if (googleAds === null) return loi("Mã Google Ads có dạng AW-123456789 hoặc AW-123456789/nhãn.");
    if (gtm === null) return loi("Mã Tag Manager có dạng GTM-XXXXXXX.");
    await suaKho((kho) => {
      kho.maQuangCao = {
        metaPixel,
        googleAds,
        gtm: toi.vaiTro === "chu" ? gtm : kho.maQuangCao.gtm,
      };
    });
    refresh();
    return xong("Đã lưu. Mã chạy trên trang trong khoảng một phút.");
  });
}

export async function xoaMotKhach(_: KetQuaQuanTri, duLieu: FormData): Promise<KetQuaQuanTri> {
  return chay(async () => {
    await canQuyen(true);
    await xoaKhach(chu(duLieu, "id"));
    refresh();
    return xong("Đã xoá khách khỏi danh sách này.");
  });
}
