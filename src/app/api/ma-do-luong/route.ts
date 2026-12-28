import { NextResponse } from "next/server";
import { docKho } from "@/lib/quan-tri/kho";
import { MA_QUANG_CAO_TRONG } from "@/lib/quan-tri/ma-quang-cao";

export const dynamic = "force-dynamic";

/**
 * Mã quảng cáo đang bật, cho `components/site/ma-quang-cao.tsx` đọc.
 *
 * Các trang dựng sẵn lúc build, khi `.data/` chưa có mặt, nên mã phải lấy lúc
 * chạy. Mấy mã này vốn công khai: ai mở trang cũng thấy.
 */
export async function GET(): Promise<Response> {
  const ma = await docKho()
    .then((kho) => kho.maQuangCao)
    .catch((loi) => {
      console.error("[ma-do-luong] Không đọc được:", loi);
      return MA_QUANG_CAO_TRONG;
    });
  return NextResponse.json(ma, { headers: { "Cache-Control": "public, max-age=60" } });
}
