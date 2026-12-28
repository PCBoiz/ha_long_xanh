// Trang quản trị: mật khẩu, phiên, mã quảng cáo và kho tệp.
import { createHash } from "node:crypto";
import { mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { demThem, docDem, docKhach, docKho, suaKho, themKhach, xoaKhach } from "../src/lib/quan-tri/kho";
import { LINK_MOT_LAN, bamLinkHopLe } from "../src/lib/quan-tri/link-mot-lan";
import { nhatMa } from "../src/lib/quan-tri/ma-quang-cao";
import { bamMatKhau, matKhauKhop, sinhMatKhau } from "../src/lib/quan-tri/mat-khau";
import { SO_GIAY_PHIEN_QUAN_TRI, docPhienQuanTri, taoPhienQuanTri } from "../src/lib/quan-tri/phien";

let hong = 0;
let tong = 0;
function kiem(ten: string, dat: boolean) {
  tong++;
  if (!dat) hong++;
  console.log(`${dat ? "  ok  " : "  HỎNG"} ${ten}`);
}

async function main() {
  const bam = await bamMatKhau("mật khẩu dài");
  kiem("đúng mật khẩu thì khớp, sai thì không", (await matKhauKhop("mật khẩu dài", bam)) && !(await matKhauKhop("mật khẩu dàí", bam)));
  kiem("chữ có dấu gõ kiểu tổ hợp vẫn khớp", await matKhauKhop("mật khẩu dài".normalize("NFD"), bam));
  kiem("bản băm không chứa mật khẩu, và mỗi lần băm một khác", !bam.includes("mật khẩu") && bam !== (await bamMatKhau("mật khẩu dài")));
  kiem("bản băm hỏng thì từ chối", !(await matKhauKhop("", "")) && !(await matKhauKhop("x", "abc")));
  kiem("mật khẩu tạm đúng khuôn và không trùng", /^([a-z2-9]{4}-){3}[a-z2-9]{4}$/.test(sinhMatKhau()) && sinhMatKhau() !== sinhMatKhau());

  const luc = Date.parse("2026-12-28T00:00:00Z");
  const p = taoPhienQuanTri("bi-mat", "id-1", 3, luc);
  const doc = docPhienQuanTri("bi-mat", p, luc);
  kiem("phiên vừa tạo đọc lại đúng người", doc?.id === "id-1" && doc.phienBan === 3);
  kiem("quá hạn thì hết", docPhienQuanTri("bi-mat", p, luc + SO_GIAY_PHIEN_QUAN_TRI * 1000) === null);
  kiem("đổi id hay phiên bản thì chữ ký không khớp", docPhienQuanTri("bi-mat", p.replace("id-1", "id-2"), luc) === null && docPhienQuanTri("bi-mat", p.replace(".3.", ".4."), luc) === null);
  kiem("khoá ký khác hoặc trống thì từ chối", docPhienQuanTri("khac", p, luc) === null && docPhienQuanTri("", taoPhienQuanTri("", "id-1", 3, luc), luc) === null);

  const bamMa = createHash("sha256").update("ma-thu").digest("hex");
  const link = [{ bam: bamMa, hetHan: "2026-12-29T00:00:00Z" }];
  kiem("link đúng mã, còn hạn thì nhận", bamLinkHopLe("ma-thu", luc, link) === bamMa);
  kiem("link sai mã, trống hoặc quá hạn thì từ chối", [bamLinkHopLe("ma-khac", luc, link), bamLinkHopLe("", luc, link), bamLinkHopLe(bamMa, luc, link), bamLinkHopLe("ma-thu", luc + 86_400_000, link)].every((k) => k === null));
  kiem("mọi link trong kho mã là SHA-256 và có hạn đọc được", LINK_MOT_LAN.every((l) => /^[0-9a-f]{64}$/.test(l.bam) && Number.isFinite(Date.parse(l.hetHan))));

  kiem("nhặt Pixel từ mã số và từ đoạn mã mẫu", nhatMa("metaPixel", " 1234567890123456 ") === "1234567890123456" && nhatMa("metaPixel", "<script>fbq('init', '1234567890123456'); fbq('track','PageView')</script>") === "1234567890123456");
  kiem("Google Ads ưu tiên bản có nhãn", nhatMa("googleAds", "gtag('config','AW-123456789'); send_to: 'AW-123456789/AbC-D_efG'") === "AW-123456789/AbC-D_efG" && nhatMa("googleAds", "AW-123456789") === "AW-123456789");
  kiem("Tag Manager nhận cả chữ thường", nhatMa("gtm", "gtm-ab12cd3") === "GTM-AB12CD3");
  kiem("để trống là gỡ mã, dán bậy là không nhận", nhatMa("gtm", " ") === "" && nhatMa("metaPixel", "<script>alert(1)</script>") === null && nhatMa("googleAds", "G-ABC123") === null);

  const thuMuc = mkdtempSync(path.join(os.tmpdir(), "kiem-quan-tri-"));
  const cu = process.cwd();
  process.chdir(thuMuc);
  try {
    kiem("chưa có tệp nào thì trống, không lỗi", (await docKho()).taiKhoan.length === 0 && (await docKhach()).length === 0);
    await Promise.all(Array.from({ length: 20 }, () => demThem("goi")));
    kiem("20 lượt đếm cùng lúc không mất lượt nào", Object.values(await docDem())[0]?.goi === 20);

    const khach = (n: number) => ({ thoiDiem: new Date(luc + n).toISOString(), dienThoai: `090000000${n}`, hoTen: "", uuTien: "", quanTam: "", ghiChu: "" });
    for (const n of [1, 2, 3]) await themKhach(khach(n));
    const [moiNhat, giua] = await docKhach();
    await xoaKhach(giua.id);
    kiem("khách mới đứng trước, xoá đúng một người", moiNhat.dienThoai === "0900000003" && (await docKhach()).map((k) => k.dienThoai).join() === "0900000003,0900000001");

    await suaKho((kho) => void (kho.maQuangCao.gtm = "GTM-AAAA"));
    const biMat = (await docKho()).biMat;
    await suaKho(() => { throw new Error("huỷ"); }).catch(() => undefined);
    await suaKho(() => undefined);
    kiem("khoá ký giữ nguyên qua các lần ghi, lượt hỏng không làm kẹt", biMat.length > 30 && (await docKho()).biMat === biMat && (await docKho()).maQuangCao.gtm === "GTM-AAAA");
    kiem("tệp tài khoản chỉ chủ tiến trình đọc được", process.platform === "win32" || (statSync(".data/quan-tri.json").mode & 0o077) === 0);

    writeFileSync(".data/quan-tri.json", "{hỏng");
    const nem = await suaKho(() => undefined).then(() => false, () => true);
    kiem("tệp hỏng thì báo lỗi, không ghi đè thành trống", nem && readFileSync(".data/quan-tri.json", "utf8") === "{hỏng");
  } finally {
    process.chdir(cu);
    rmSync(thuMuc, { recursive: true, force: true });
  }

  console.log(hong ? `✗ ${hong}/${tong} hỏng` : `✓ ${tong}/${tong} đạt`);
  process.exit(hong ? 1 : 0);
}

void main();
