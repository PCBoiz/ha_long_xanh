import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Khung } from "@/components/ui/khung";
import { BangDuyet } from "@/components/site/bang-duyet";
import { DUONG_NOI_BO } from "@/lib/duong-dan";
import { laChuTrang } from "@/lib/quan-tri/quyen";

/**
 * Màn hình duyệt bài. Chưa đăng nhập bằng tài khoản chủ trang thì chuyển sang
 * `/quan-tri`.
 *
 * ⚠️ TRANG NÀY DỰNG RA MỘT VỎ RỖNG. ĐỪNG ĐỌC HÀNG CHỜ Ở ĐÂY. Bản đầu dựng cả
 * hàng chờ ra HTML và chỉ kiểm quyền khi bấm nút, nên ai mở địa chỉ cũng đọc
 * được bài chưa duyệt. Hàng chờ về qua `layHangCho`, và hàm đó tự kiểm quyền.
 */
export const metadata: Metadata = {
  title: "Duyệt bài",
  robots: { index: false, follow: false },
};

export default async function TrangDuyetBai() {
  if (!(await laChuTrang())) redirect(DUONG_NOI_BO.quanTri);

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
          <Link
            href={DUONG_NOI_BO.quanTri}
            className="link-underline mt-4 inline-flex min-h-11 items-center text-small text-jade"
          >
            Về trang quản trị
          </Link>
        </div>

        <div className="mt-10">
          <BangDuyet />
        </div>
      </Khung>
    </section>
  );
}
