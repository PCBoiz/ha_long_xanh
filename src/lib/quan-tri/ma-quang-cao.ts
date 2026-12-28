/**
 * Mã quảng cáo gắn từ trang quản trị.
 *
 * CHỈ nhận mã số đúng khuôn, không nhận đoạn mã tuỳ ý: thứ gì dán vào đây sẽ
 * chạy trên máy của mọi khách. Dán cả đoạn mã mẫu của Meta/Google cũng được,
 * phần mã số được tự nhặt ra, phần còn lại bị bỏ.
 */
export interface MaQuangCao {
  /** Meta (Facebook) Pixel, chỉ gồm chữ số. */
  metaPixel: string;
  /** `AW-123456789`, hoặc kèm nhãn chuyển đổi `AW-123456789/AbC-D_efG`. */
  googleAds: string;
  /** `GTM-XXXXXXX`. Chạy được mọi thứ trên trang nên chỉ chủ trang đổi được. */
  gtm: string;
}

export const MA_QUANG_CAO_TRONG: MaQuangCao = { metaPixel: "", googleAds: "", gtm: "" };

const NHAT: Record<keyof MaQuangCao, (tho: string) => string | null> = {
  metaPixel: (tho) =>
    /^\d{10,20}$/.exec(tho)?.[0] ??
    /fbq\(\s*['"]init['"]\s*,\s*['"](\d{10,20})['"]/.exec(tho)?.[1] ??
    null,
  googleAds: (tho) =>
    // Đoạn mã chuyển đổi có cả `AW-…` trơn lẫn `AW-…/nhãn`; lấy bản có nhãn.
    /\bAW-\d{6,15}\/[\w-]{5,60}/.exec(tho)?.[0] ?? /\bAW-\d{6,15}\b/.exec(tho)?.[0] ?? null,
  gtm: (tho) => /\bGTM-[A-Z0-9]{4,12}\b/.exec(tho.length < 20 ? tho.toUpperCase() : tho)?.[0] ?? null,
};

/** `""` = để trống (gỡ mã); `null` = có dán gì đó nhưng không nhận ra mã. */
export function nhatMa(loai: keyof MaQuangCao, tho: string): string | null {
  const sach = tho.trim();
  return sach === "" ? "" : NHAT[loai](sach);
}
