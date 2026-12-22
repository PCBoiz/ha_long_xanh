// Neon ngủ dậy chậm thì truy vấn phải CHỜ ĐƯỢC, còn lỗi thật thì phải báo ngay.
// Số đo sinh ra phép kiểm này: 22/12/2026, một lần thử lại (2,7 giây) chưa đủ.
import net from "node:net";
import { layDb, thuLaiKhiNguDay } from "../src/db/index";

console.warn = () => {};
let hong = 0;
let tong = 0;
function kiem(ten: string, dat: boolean) {
  tong++;
  if (!dat) hong++;
  console.log(`${dat ? "  ok  " : "  HỎNG"} ${ten}`);
}

/** Hỏng `n` lần đầu rồi mới trả lời. */
async function thu(n: number, loi: unknown) {
  let goi = 0;
  const kq = await thuLaiKhiNguDay(async () => {
    goi++;
    if (goi <= n) throw loi;
    return "ok";
  }, [1, 1, 1]).catch((e) => e);
  return { goi, kq };
}

async function chay() {
  const ngu = new Error("fetch failed");
  const that = Object.assign(new Error("Failed query"), { cause: { code: "42P01" } });
  const dangDay = Object.assign(new Error("Failed query"), { cause: { code: "57P03" } });

  let r = await thu(0, ngu);
  kiem("chạy được ngay thì gọi đúng một lần", r.kq === "ok" && r.goi === 1);
  r = await thu(3, ngu);
  kiem("ngủ sâu, lần thứ tư mới dậy → vẫn ra kết quả", r.kq === "ok" && r.goi === 4);
  r = await thu(99, ngu);
  kiem("chết hẳn → ném lỗi gốc sau 4 lần, không lặp mãi", r.kq === ngu && r.goi === 4);
  r = await thu(99, that);
  kiem("lỗi Postgres thật (bảng không có) → báo ngay, không thử lại", r.kq === that && r.goi === 1);
  r = await thu(1, dangDay);
  kiem("Postgres báo 'đang khởi động' → chờ rồi thử lại", r.kq === "ok" && r.goi === 2);

  // Neon ở Mỹ, một vòng 250–285ms. Để mặc định 250ms của Node là kết nối mới
  // hỏng hàng loạt — xem `CHO_MOI_DIA_CHI_MS`.
  process.env.DATABASE_URL = "postgresql://thu:placeholder@localhost/thu";
  layDb();
  kiem("mở kết nối mới chờ ít nhất 2 giây cho mỗi địa chỉ", net.getDefaultAutoSelectFamilyAttemptTimeout() >= 2000);

  console.log(hong ? `✗ ${hong}/${tong} hỏng` : `✓ ${tong}/${tong} đạt`);
  process.exit(hong ? 1 : 0);
}
void chay();
