/**
 * Đo lường chuyển đổi — phía trình duyệt.
 *
 * Dùng `navigator.sendBeacon`, KHÔNG dùng `fetch`. Khác biệt quan trọng ở đúng
 * tình huống hay gặp nhất: người dùng bấm nút gọi, trình duyệt lập tức mở ứng
 * dụng điện thoại và bỏ trang. `fetch` đang dở dang lúc đó bị huỷ, nên chính
 * hành động đáng đo nhất lại là hành động không bao giờ ghi được.
 *
 * `sendBeacon` giao việc gửi cho trình duyệt và trình duyệt gửi tiếp kể cả sau
 * khi trang đã đóng.
 *
 * KHÔNG BAO GIỜ NÉM LỖI. Ghi nhận hỏng không được phép làm hỏng việc người dùng
 * đang làm — nếu phải chọn giữa mất một dòng số liệu và chặn một cuộc gọi, mất
 * số liệu là lựa chọn đúng, mọi lần.
 */

/** Các loại hành động được đếm. Thêm loại thì thêm ở đây, không rải chuỗi. */
export type LoaiSuKien =
  | "goi" // bấm số điện thoại
  | "zalo" // bấm nút Zalo
  | "bieu-mau" // gửi biểu mẫu thành công
  | "tai-lieu" // mở một bộ tài liệu
  | "tim-can"; // hoàn thành bộ chọn dòng sản phẩm

/** Các hàm mà mã quảng cáo gắn lên `window`. Có cái nào là do chủ trang bật. */
export type CuaSoQuangCao = Window & {
  gtag?: (...doiSo: unknown[]) => void;
  dataLayer?: unknown[];
  fbq?: ((...doiSo: unknown[]) => void) & {
    callMethod?: (...doiSo: unknown[]) => void;
    queue: unknown[];
    push: unknown;
    loaded: boolean;
    version: string;
  };
  _fbq?: unknown;
  /** `AW-…` hoặc `AW-…/nhãn`, đặt bởi `components/site/ma-quang-cao.tsx`. */
  maGoogleAds?: string;
};

/** Báo cùng hành động đó cho Meta, Google Ads và Tag Manager nếu đang bật. */
function baoQuangCao(loai: LoaiSuKien): void {
  const w = window as CuaSoQuangCao;
  if (loai === "bieu-mau") {
    w.fbq?.("track", "Lead");
    if (w.maGoogleAds?.includes("/")) w.gtag?.("event", "conversion", { send_to: w.maGoogleAds });
  } else if (loai === "goi" || loai === "zalo") {
    w.fbq?.("track", "Contact");
  }
  // Tên sự kiện để bên quảng cáo đặt trình kích hoạt trong Tag Manager.
  w.dataLayer?.push({ event: `hlx_${loai.replaceAll("-", "_")}` });
}

export function ghiSuKien(loai: LoaiSuKien, chiTiet?: string): void {
  // Chạy trên máy chủ hoặc trình duyệt cũ không có sendBeacon thì bỏ qua.
  if (typeof navigator === "undefined" || !navigator.sendBeacon) return;

  try {
    const than = JSON.stringify({
      loai,
      // `pathname` thôi, KHÔNG kèm tham số truy vấn. Tham số hay mang theo mã
      // chiến dịch quảng cáo và đôi khi cả thông tin cá nhân dán nhầm vào —
      // giữ lại là biến một bảng đếm thành một kho dữ liệu cá nhân.
      duong: window.location.pathname,
      chiTiet,
    });

    navigator.sendBeacon(
      "/api/su-kien",
      new Blob([than], { type: "application/json" }),
    );

    // Gửi SONG SONG sang Google Analytics khi trang có bật (xem
    // `components/site/do-luong-google.tsx`). Bộ đếm tự dựng ở trên vẫn là
    // nguồn chính; GA để chủ trang nhìn chuyển đổi cạnh lượt truy cập trong
    // cùng một bảng. `gtag` không có thì bỏ qua — không bao giờ ném lỗi.
    const w = window as CuaSoQuangCao;
    if (typeof w.gtag === "function") {
      w.gtag("event", loai, { duong: window.location.pathname, chi_tiet: chiTiet ?? "" });
    }
    baoQuangCao(loai);
  } catch {
    // Im lặng, có chủ ý. Xem chú thích đầu file.
  }
}
