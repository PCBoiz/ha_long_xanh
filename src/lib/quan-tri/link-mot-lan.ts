import { createHash } from "node:crypto";

/**
 * Link lập tài khoản chủ trang, dùng một lần: `/quan-tri#ma=<mã>`.
 *
 * Thay cho khoá duyệt bài, vốn vừa dài vừa phải đi tìm. Kho mã chỉ giữ bản băm
 * SHA-256 của một mã ngẫu nhiên 256 bit, nên đọc kho không suy ra được mã. Mã
 * nằm sau dấu `#` nên trình duyệt không gửi nó vào nhật ký máy chủ.
 *
 * Mất hết tài khoản chủ trang thì thêm một dòng mới vào đây:
 *   node -e 'const c=require("crypto"),m=c.randomBytes(32).toString("base64url");console.log(m,c.createHash("sha256").update(m).digest("hex"))'
 * Chuỗi đầu đưa cho chủ trang, chuỗi sau dán vào `bam`.
 */
export interface LinkMotLan {
  bam: string;
  hetHan: string;
}

export const LINK_MOT_LAN: readonly LinkMotLan[] = [
  { bam: "88629ed35ee4d38de52b402c8cf09c0ae1c8ee4b6848b679c40659ca256c712f", hetHan: "2027-01-10T17:00:00Z" },
];

/** Bản băm của mã nếu mã có thật và còn hạn. Đã dùng hay chưa thì kho mới biết. */
export function bamLinkHopLe(
  ma: string,
  bayGioMs = Date.now(),
  danhSach: readonly LinkMotLan[] = LINK_MOT_LAN,
): string | null {
  const bam = createHash("sha256").update(ma).digest("hex");
  const link = danhSach.find((l) => l.bam === bam);
  return link && bayGioMs < Date.parse(link.hetHan) ? bam : null;
}
