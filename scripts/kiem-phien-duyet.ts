// Phiên đăng nhập màn duyệt bài: chỉ đúng khoá, đúng hạn mới qua.
import { SO_GIAY_PHIEN, phienHopLe, taoPhien } from "../src/lib/phien-duyet";

let hong = 0;
let tong = 0;
function kiem(ten: string, dat: boolean) {
  tong++;
  if (!dat) hong++;
  console.log(`${dat ? "  ok  " : "  HỎNG"} ${ten}`);
}

const luc = Date.parse("2026-12-22T00:00:00Z");
const p = taoPhien("khoa-A", luc);
const [han, ky] = p.split(".");

kiem("phiên vừa tạo thì hợp lệ", phienHopLe("khoa-A", p, luc));
kiem("còn hạn tới giây cuối", phienHopLe("khoa-A", p, luc + (SO_GIAY_PHIEN - 1) * 1000));
kiem("quá 30 ngày thì hết", !phienHopLe("khoa-A", p, luc + SO_GIAY_PHIEN * 1000));
kiem("đổi INGEST_TOKEN thì phiên cũ mất hiệu lực", !phienHopLe("khoa-B", p, luc));
kiem("tự kéo dài hạn thì chữ ký không khớp", !phienHopLe("khoa-A", `${Number(han) + 999}.${ky}`, luc));
kiem("máy chủ thiếu khoá thì từ chối, kể cả phiên ký bằng khoá rỗng", !phienHopLe("", taoPhien("", luc), luc) && !phienHopLe(undefined, p, luc));
kiem("cookie rác không làm sập", ["", ".", "abc", `${han}.`, `.${ky}`, `${han}.${ky}x`].every((x) => !phienHopLe("khoa-A", x, luc)));
kiem("cookie không chứa khoá", !p.includes("khoa-A"));

console.log(hong ? `✗ ${hong}/${tong} hỏng` : `✓ ${tong}/${tong} đạt`);
process.exit(hong ? 1 : 0);
