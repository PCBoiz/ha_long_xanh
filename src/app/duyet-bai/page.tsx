import type { Metadata } from "next";
import { cookies } from "next/headers";
import { Khung } from "@/components/ui/khung";
import { BangDuyet } from "@/components/site/bang-duyet";
import { TEN_COOKIE_DUYET, phienHopLe } from "@/lib/phien-duyet";

/**
 * Màn hình duyệt bài.
 *
 * ═══════════════════════════════════════════════════════════════════════════
 * ⚠️ TRANG NÀY DỰNG RA MỘT VỎ RỖNG. ĐỪNG ĐỌC HÀNG CHỜ Ở ĐÂY.
 *
 * Bản đầu gọi `docBaiChoDuyet()` ngay trong thành phần máy chủ rồi dựng cả
 * hàng chờ ra HTML, và chỉ kiểm khoá khi BẤM nút duyệt. Nghĩa là bất kỳ ai mở
 * địa chỉ này đều đọc được toàn văn mọi bài chưa duyệt — kể cả bài do mô hình
 * ngôn ngữ viết ra với những con số chưa ai kiểm.
 *
 * Tái hiện bằng một lệnh curl không kèm khoá: bài thử chứa câu bịa "chiết khấu
 * 15% bí mật" hiện ra đầy đủ. Hàng rào dựng lên để chặn đúng loại nội dung đó,
 * lại để nó rò ra qua chính trang quản lý hàng rào.
 *
 * Giờ hàng chờ chỉ về sau khi máy chủ nhận đúng khoá — xem `layHangCho` trong
 * `lib/duyet-bai.ts`. HTML đầu tiên không mang theo một chữ nào của bài chưa
 * duyệt.
 *
 * Từ 22/12/2026 trang có biết "người này còn phiên không" (một giá trị đúng/sai)
 * để khỏi hỏi khoá lại. Nó VẪN không đọc bài nào: hàng chờ vẫn về qua
 * `layHangCho`, và chính hàm đó tự kiểm phiên lần nữa.
 *
 * `noindex, nofollow` vẫn giữ, và trang vẫn không nằm trong sitemap hay bất kỳ
 * liên kết nội bộ nào. Đó là lớp che, không phải lớp khoá; lớp khoá là token.
 * ═══════════════════════════════════════════════════════════════════════════
 */
export const metadata: Metadata = {
  title: "Duyệt bài",
  robots: { index: false, follow: false },
};

export default async function TrangDuyetBai() {
  const daVao = phienHopLe(
    process.env.INGEST_TOKEN,
    (await cookies()).get(TEN_COOKIE_DUYET)?.value,
  );

  return (
    <section className="pb-nhip pt-32 md:pt-40">
      <Khung>
        <div className="max-w-3xl">
          <h1 className="font-display text-h1 font-normal text-balance">
            Bài chờ duyệt
          </h1>
          <p className="mt-5 text-body leading-relaxed text-paper-dim">
            Bài mới nằm ở đây cho tới khi bạn duyệt. Chưa duyệt thì{" "}
            <strong className="text-paper">khách chưa nhìn thấy</strong>.
          </p>
          <p className="mt-4 max-w-[68ch] text-small leading-relaxed text-paper-dim">
            Bài do máy viết, nên hãy đọc kỹ chỗ có con số: giá, phần trăm chiết
            khấu, mốc bàn giao, khoảng cách. Những chỗ đó được đánh dấu sẵn ở
            từng bài.
          </p>
        </div>

        <div className="mt-12">
          <BangDuyet daVao={daVao} />
        </div>
      </Khung>
    </section>
  );
}
