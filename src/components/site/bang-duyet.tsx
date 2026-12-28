"use client";

import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import { duyetBai, layHangCho } from "@/lib/duyet-bai";
import {
  ketQuaDuyetBanDau,
  ketQuaHangChoBanDau,
} from "@/lib/duyet-bai-kieu";
import { lamSachHtml } from "@/lib/lam-sach-html";
import { dangXuat } from "@/lib/quan-tri/hanh-dong";

/**
 * Bảng duyệt bài.
 *
 * ═══════════════════════════════════════════════════════════════════════════
 * HÀNG CHỜ CHỈ VỀ KHI CHỦ TRANG ĐANG ĐĂNG NHẬP
 *
 * Thành phần này KHÔNG nhận danh sách bài qua props nữa. Trước đây trang máy
 * chủ đọc hàng chờ rồi truyền xuống — nghĩa là toàn văn bài chưa duyệt nằm sẵn
 * trong HTML của bất kỳ ai mở địa chỉ đó. Xem ghi chú ở `app/duyet-bai/page.tsx`.
 * ═══════════════════════════════════════════════════════════════════════════
 */
export function BangDuyet() {
  /** Bài đang hỏi lại "gỡ hẳn thật không". */
  const [hoiGo, datHoiGo] = useState<string | null>(null);
  const [hangCho, moHangCho, dangMo] = useActionState(
    layHangCho,
    ketQuaHangChoBanDau,
  );
  const [ketQua, guiDi, dangGui] = useActionState(duyetBai, ketQuaDuyetBanDau);

  // Tự mở hàng chờ, không bắt bấm. `useRef` để chỉ mở một lần —
  // React chạy effect hai lượt ở chế độ phát triển.
  const daTuMo = useRef(false);
  useEffect(() => {
    if (daTuMo.current) return;
    daTuMo.current = true;
    startTransition(() => moHangCho());
  }, [moHangCho]);

  // Xử lý xong bài nào thì đọc lại hàng chờ — danh sách tự đúng, kể cả khi có
  // bài mới vừa về trong lúc đang duyệt.
  useEffect(() => {
    if (ketQua.trangThai !== "xong") return;
    startTransition(() => moHangCho());
  }, [ketQua, moHangCho]);

  const daMo = hangCho.trangThai === "xong";
  // Bỏ ngay bài vừa xử lý, không đợi lượt đọc lại: để nó nằm đó thêm một giây
  // là mời người ta bấm lần nữa.
  const bai = (hangCho.bai ?? []).filter(
    (b) => !(dangMo && ketQua.trangThai === "xong" && b.slug === ketQua.slug),
  );

  return (
    <div>
      {daMo ? (
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-ink-line pb-4">
          <p aria-live="polite" className="text-body">
            {dangMo ? "Đang tải…" : `${bai.length} bài đang chờ`}
          </p>
          <div className="flex flex-wrap items-center gap-x-6">
            <button
              type="button"
              disabled={dangMo}
              onClick={() => startTransition(() => moHangCho())}
              className="link-underline inline-flex min-h-11 items-center text-small text-jade disabled:opacity-40"
            >
              Tải lại
            </button>
            <button
              type="button"
              onClick={() => startTransition(() => dangXuat())}
              className="link-underline inline-flex min-h-11 items-center text-small text-paper-dim"
            >
              Thoát
            </button>
          </div>
        </div>
      ) : hangCho.trangThai === "loi" ? (
        <button
          type="button"
          disabled={dangMo}
          onClick={() => startTransition(() => moHangCho())}
          className="nut nut-chinh disabled:opacity-40"
        >
          {dangMo ? "Đang tải…" : "Tải lại"}
        </button>
      ) : (
        <p role="status" className="text-body text-paper-dim">
          Đang mở danh sách bài…
        </p>
      )}

      {hangCho.thongBao ? (
        <p role="status" className="mt-6 border border-warn/50 px-5 py-4 text-body text-warn">
          {hangCho.thongBao}
        </p>
      ) : null}

      {ketQua.thongBao ? (
        <p
          role="status"
          className={`mt-6 border px-5 py-4 text-body ${
            ketQua.trangThai === "loi"
              ? "border-warn/50 text-warn"
              : "border-jade-deep text-jade"
          }`}
        >
          {ketQua.thongBao}
          {ketQua.xemTai ? (
            <>
              {" "}
              <a
                href={ketQua.xemTai}
                target="_blank"
                rel="noreferrer"
                className="link-underline"
              >
                Xem bài trên trang
              </a>
            </>
          ) : null}
        </p>
      ) : null}

      {daMo && !dangMo && bai.length === 0 ? (
        <p className="mt-10 border border-ink-line bg-ink-soft px-6 py-10 text-center text-body text-paper-dim">
          Không còn bài nào chờ duyệt.
        </p>
      ) : null}

      <ul className="mt-10 flex flex-col gap-8">
        {bai.map((b) => (
          <li
            key={b.slug}
            className={`border p-6 md:p-8 ${
              b.daTungDang ? "border-warn/60" : "border-ink-line"
            }`}
          >
            {/* Bài TỪNG ĐƯỢC ĐĂNG rồi bị sửa được đánh dấu rõ và xếp lên đầu.
                Nội dung đã đổi sau khi có người gật đầu — đây là bài đáng soi
                kỹ nhất trong hàng chờ, chứ không phải bài mới. */}
            {b.daTungDang ? (
              <p className="mb-4 border-l-2 border-warn pl-4 text-small leading-relaxed text-warn">
                Bài này ĐÃ TỪNG ĐƯỢC ĐĂNG và vừa bị sửa lại. Nội dung đổi sau
                khi đã có người duyệt — đọc kỹ phần đã thay đổi.
              </p>
            ) : null}

            <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
              <span className="text-label uppercase text-jade">
                {b.chuyenMuc}
              </span>
              <span className="tabular text-small text-paper-dim">{b.ngay}</span>
            </div>

            <h2 className="mt-3 font-display text-h2 font-normal text-balance">
              {b.tieuDe}
            </h2>
            <p className="mt-3 max-w-[68ch] text-body leading-relaxed text-paper-dim">
              {b.moTa}
            </p>
            <p className="tabular mt-3 text-small text-paper-dim/80">
              /{b.slug}
            </p>

            {/* ═══════════════════════════════════════════════════════════
                NHỮNG CHỖ CẦN ĐỐI CHIẾU — đặt TRƯỚC toàn văn, không phải sau.

                Câu "đọc kỹ phần có con số trước khi duyệt" là một lời nhắc, và
                lời nhắc thì mòn. Khối này thay lời nhắc bằng một danh sách có
                đích: bốn câu được trích ra đúng chỗ, thay vì hai nghìn chữ và
                một lời dặn hãy cẩn thận.

                Đặt trên nút duyệt và trên phần toàn văn là cố ý — người duyệt
                gặp nó trước khi có cơ hội bấm.
                ═══════════════════════════════════════════════════════════ */}
            {b.canhBao.length > 0 ? (
              <div className="mt-6 border border-warn/50 p-5">
                <p className="text-label uppercase text-warn">
                  Cần đối chiếu · {b.canhBao.length} chỗ
                </p>
                <ul className="mt-4 flex flex-col gap-4">
                  {b.canhBao.map((c) => (
                    <li key={c.luat}>
                      <p className="text-small leading-relaxed text-paper">
                        {c.lyDo}
                      </p>
                      <p className="mt-1 border-l-2 border-warn/50 pl-3 text-small italic leading-relaxed text-paper-dim">
                        {c.trichDan}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            {b.noiDung ? (
              <details className="mt-6 border-t border-ink-line pt-5">
                <summary className="inline-flex min-h-11 cursor-pointer items-center text-nav uppercase text-jade">
                  Đọc toàn văn trước khi duyệt
                </summary>
                {/*
                  LÀM SẠCH HTML TRƯỚC KHI DỰNG, dù nội dung tới từ hệ thống của
                  chính mình.

                  Bài do một mô hình ngôn ngữ sinh ra, và mô hình sinh ra thứ gì
                  là do dữ liệu vào quyết định — mà dữ liệu vào có thể là một
                  trang web bên ngoài. Đường đi từ "mô hình đọc một trang có mã
                  độc" tới "mã đó chạy trong trình duyệt của chủ trang" ngắn hơn
                  vẻ ngoài của nó.

                  Và đây là màn hình DUY NHẤT có khoá đăng bài đang nằm trong
                  bộ nhớ trang. Đúng chỗ không được phép chạy mã lạ.
                */}
                <div
                  className="bai-viet mt-5"
                  dangerouslySetInnerHTML={{ __html: lamSachHtml(b.noiDung) }}
                />
              </details>
            ) : (
              <p className="mt-6 border-t border-ink-line pt-5 text-small text-warn">
                Bài không có phần nội dung — chỉ có tiêu đề và mô tả.
              </p>
            )}

            <div className="mt-7 flex flex-wrap items-center gap-4 border-t border-ink-line pt-6">
              <form action={guiDi}>
                <input type="hidden" name="slug" value={b.slug} />
                <input type="hidden" name="viec" value="duyet" />
                <button
                  type="submit"
                  disabled={dangGui}
                  className="nut nut-chinh disabled:opacity-40"
                >
                  {dangGui ? "Đang xử lý…" : "Duyệt và đăng"}
                </button>
              </form>

              {/* GỠ LÀ XOÁ HẲN, KHÔNG LẤY LẠI ĐƯỢC — nên phải hỏi lại. Nút này
                  đứng ngay cạnh nút duyệt, trên điện thoại bấm nhầm là mất bài. */}
              {hoiGo === b.slug ? (
                <form action={guiDi} className="flex flex-wrap items-center gap-x-5">
                  <input type="hidden" name="slug" value={b.slug} />
                  <input type="hidden" name="viec" value="go" />
                  <span className="text-small text-warn">Xoá hẳn, không lấy lại được?</span>
                  <button
                    type="submit"
                    disabled={dangGui}
                    className="link-underline inline-flex min-h-11 items-center text-nav uppercase text-warn disabled:opacity-40"
                  >
                    Xoá bài
                  </button>
                  <button
                    type="button"
                    onClick={() => datHoiGo(null)}
                    className="link-underline inline-flex min-h-11 items-center text-nav uppercase text-paper-dim"
                  >
                    Giữ lại
                  </button>
                </form>
              ) : (
                <button
                  type="button"
                  disabled={dangGui}
                  onClick={() => datHoiGo(b.slug)}
                  className="link-underline inline-flex min-h-11 items-center text-nav uppercase text-warn disabled:opacity-40"
                >
                  Gỡ hẳn
                </button>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
