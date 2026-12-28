import { randomBytes, randomInt, scrypt, timingSafeEqual } from "node:crypto";

/** Băm và so mật khẩu bằng scrypt có sẵn của Node, khỏi kéo thêm thư viện. */

const DAI_BAM = 32;
const THAM_SO = { N: 2 ** 15, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };

function bam(matKhau: string, muoi: Buffer): Promise<Buffer> {
  // `normalize`: bàn phím tiếng Việt có hai cách gõ ra cùng một chữ có dấu
  // (dựng sẵn và tổ hợp). Không gộp lại thì đúng mật khẩu mà đổi máy là sai.
  return new Promise((xong, hong) => {
    scrypt(matKhau.normalize("NFC"), muoi, DAI_BAM, THAM_SO, (loi, kq) =>
      loi ? hong(loi) : xong(kq),
    );
  });
}

export async function bamMatKhau(matKhau: string): Promise<string> {
  const muoi = randomBytes(16);
  return `${muoi.toString("base64url")}.${(await bam(matKhau, muoi)).toString("base64url")}`;
}

export async function matKhauKhop(matKhau: string, daBam: string): Promise<boolean> {
  const [muoi, dung] = daBam.split(".");
  if (!muoi || !dung) return false;
  const a = Buffer.from(dung, "base64url");
  const b = await bam(matKhau, Buffer.from(muoi, "base64url"));
  return a.length === b.length && timingSafeEqual(a, b);
}

// Bỏ 0/o, 1/l/i: người nhận phải gõ lại từ tin nhắn trên một máy khác.
const CHU = "abcdefghjkmnpqrstuvwxyz23456789";

/** Mật khẩu tạm dạng `xxxx-xxxx-xxxx-xxxx` (khoảng 79 bit). */
export function sinhMatKhau(): string {
  const nhom = () => Array.from({ length: 4 }, () => CHU[randomInt(CHU.length)]).join("");
  return [nhom(), nhom(), nhom(), nhom()].join("-");
}
