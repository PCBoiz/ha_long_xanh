import { randomBytes, randomUUID } from "node:crypto";
import { appendFile, mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { homNayVN } from "@/lib/thoi-gian";
import { MA_QUANG_CAO_TRONG, type MaQuangCao } from "./ma-quang-cao";
import type { VaiTro } from "./kieu";

/**
 * Chỗ cất dữ liệu của trang quản trị: tệp trong `.data/`, KHÔNG phải Neon.
 *
 * `.data/` là ổ đĩa Docker sống qua mọi lần triển khai (`docker-compose.yml`).
 * Dùng tệp vì thêm bảng Neon phải có người vào máy chủ chạy migration, và vì
 * Neon chậm hay hỏng thì chủ trang vẫn phải đăng nhập được. Trang chạy MỘT tiến
 * trình Node, nên hàng đợi ghi trong bộ nhớ là đủ để không ghi đè nhau.
 *
 *   quan-tri.json   tài khoản, khoá ký phiên, mã quảng cáo
 *   khach.jsonl     bản sao khách để lại số (bản chính vẫn đi Google Sheets)
 *   dem.json        số lượt gọi / Zalo / biểu mẫu theo ngày
 */

export interface TaiKhoan {
  id: string;
  tenDangNhap: string;
  matKhauBam: string;
  vaiTro: VaiTro;
  dangKhoa: boolean;
  /** Mật khẩu do người khác đặt hộ: lần vào đầu phải đổi. */
  phaiDoiMatKhau: boolean;
  phienBan: number;
  taoLuc: string;
  vaoLuc: string | null;
}

export interface KhoQuanTri {
  biMat: string;
  taiKhoan: TaiKhoan[];
  maQuangCao: MaQuangCao;
  /** Bản băm của các link lập tài khoản đã dùng (xem `link-mot-lan.ts`). */
  linkDaDung: string[];
}

export interface Khach {
  id: string;
  thoiDiem: string;
  dienThoai: string;
  hoTen: string;
  uuTien: string;
  quanTam: string;
  ghiChu: string;
}

export type DemTheoNgay = Record<string, Record<string, number>>;

const tep = (ten: string) => path.join(process.cwd(), ".data", ten);

let hangDoi: Promise<unknown> = Promise.resolve();

/** Xếp hàng mọi lượt ghi. Lượt trước hỏng không được làm kẹt lượt sau. */
function lanLuot<T>(viec: () => Promise<T>): Promise<T> {
  const ketQua = hangDoi.then(viec);
  hangDoi = ketQua.catch(() => undefined);
  return ketQua;
}

/** Chưa có tệp thì trả `null`. Tệp hỏng thì NÉM LỖI, không coi như trống. */
async function docTep(ten: string): Promise<string | null> {
  try {
    return await readFile(tep(ten), "utf8");
  } catch (loi) {
    if ((loi as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw loi;
  }
}

/** Ghi ra tệp tạm rồi đổi tên, để mất điện giữa chừng không còn nửa tệp. */
async function ghiTron(ten: string, noiDung: string): Promise<void> {
  await mkdir(path.dirname(tep(ten)), { recursive: true });
  const tam = tep(`${ten}.tam`);
  await writeFile(tam, noiDung, { encoding: "utf8", mode: 0o600 });
  await rename(tam, tep(ten));
}

export async function docKho(): Promise<KhoQuanTri> {
  const tho = await docTep("quan-tri.json");
  const kho = tho === null ? {} : (JSON.parse(tho) as Partial<KhoQuanTri>);
  return {
    biMat: kho.biMat ?? "",
    taiKhoan: kho.taiKhoan ?? [],
    maQuangCao: { ...MA_QUANG_CAO_TRONG, ...kho.maQuangCao },
    linkDaDung: kho.linkDaDung ?? [],
  };
}

/** Đọc, sửa, ghi lại trong một lượt. `sua` ném lỗi thì không ghi gì. */
export function suaKho<T>(sua: (kho: KhoQuanTri) => T): Promise<T> {
  return lanLuot(async () => {
    const kho = await docKho();
    if (!kho.biMat) kho.biMat = randomBytes(32).toString("base64url");
    const ketQua = sua(kho);
    await ghiTron("quan-tri.json", JSON.stringify(kho, null, 2));
    return ketQua;
  });
}

export function themKhach(khach: Omit<Khach, "id">): Promise<void> {
  return lanLuot(async () => {
    await mkdir(path.dirname(tep("khach.jsonl")), { recursive: true });
    await appendFile(tep("khach.jsonl"), `${JSON.stringify({ id: randomUUID(), ...khach })}\n`, {
      encoding: "utf8",
      mode: 0o600,
    });
  });
}

/** Mới nhất trước. Dòng hỏng thì bỏ qua, không làm mất cả danh sách. */
export async function docKhach(): Promise<Khach[]> {
  const ra: Khach[] = [];
  for (const dong of ((await docTep("khach.jsonl")) ?? "").split("\n")) {
    if (!dong.trim()) continue;
    try {
      ra.push(JSON.parse(dong) as Khach);
    } catch {
      console.warn("[quan-tri] Bỏ qua một dòng hỏng trong khach.jsonl.");
    }
  }
  return ra.reverse();
}

export function xoaKhach(id: string): Promise<void> {
  return lanLuot(async () => {
    const conLai = (await docKhach()).filter((k) => k.id !== id).reverse();
    await ghiTron("khach.jsonl", conLai.map((k) => `${JSON.stringify(k)}\n`).join(""));
  });
}

const SO_NGAY_GIU = 90;

export async function docDem(): Promise<DemTheoNgay> {
  const tho = await docTep("dem.json");
  return tho === null ? {} : (JSON.parse(tho) as DemTheoNgay);
}

export function demThem(loai: string): Promise<void> {
  return lanLuot(async () => {
    const dem = await docDem();
    const ngay = homNayVN();
    dem[ngay] = { ...dem[ngay], [loai]: (dem[ngay]?.[loai] ?? 0) + 1 };
    const giu = Object.keys(dem).sort().slice(-SO_NGAY_GIU);
    await ghiTron("dem.json", JSON.stringify(Object.fromEntries(giu.map((n) => [n, dem[n]]))));
  });
}
