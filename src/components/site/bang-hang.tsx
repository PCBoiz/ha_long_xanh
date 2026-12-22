"use client";

import { useMemo, useState } from "react";
import quyCan from "@/data/quy-can.generated.json";
import { gioNgayVN } from "@/lib/thoi-gian";
import { VungCuonNgang } from "@/components/ui/vung-cuon-ngang";

/**
 * Bảng quỹ căn — bảng hàng thật, công khai đầy đủ.
 *
 * ═══════════════════════════════════════════════════════════════════════════
 * VÌ SAO ĐĂNG GIÁ, TRONG KHI CẢ TRANG DỰNG QUANH VIỆC KHÔNG ĐĂNG SỐ CHƯA CHẮC
 *
 * Vì đây không phải số chưa chắc. Đây là bảng hàng do chủ đầu tư phát hành, đọc
 * thẳng từ file bằng `scripts/doc-bang-hang.mjs`, kèm dấu thời gian.
 *
 * Và vì đo được điều này trên thị trường: các trang đại lý khác đang đăng mức
 * giá cho riêng dòng liền kề trải từ 3,8 tỷ tới 9,9 tỷ — chênh 2,6 lần. Không
 * trang nào ghi con số của họ là TRƯỚC hay SAU thuế, trong khi chênh lệch giữa
 * hai cách báo là 10% VAT cộng phí bảo trì.
 *
 * Người mua vì thế không có cách nào so sánh. Bảng này là câu trả lời: số thật,
 * hai cột giá có nhãn rõ, và một cột mà không ai khác có.
 * ═══════════════════════════════════════════════════════════════════════════
 *
 * CỘT ĐÁNG GIÁ NHẤT LÀ ĐƠN GIÁ TRÊN MÉT VUÔNG ĐẤT.
 *
 * Đo trên chính bảng này: cùng là liền kề, cùng khoảng 60–70 m² đất, mà đơn giá
 * trải hơn bốn lần. Nhìn cột giá tổng thì hai căn na ná nhau; nhìn cột đơn giá
 * đất thì chênh lệch hiện ra ngay.
 *
 * ⚠️ CHÚ Ý KHI DIỄN GIẢI: cột này so sánh công bằng giữa các căn CÙNG MỘT
 * DÒNG. So ngang giữa hai dòng khác nhau thì phải cẩn thận — liền kề xây 3 tầng
 * trên 60 m² đất, song lập xây 2 tầng rưỡi trên 162 m², nên đơn giá đất của
 * liền kề tự nhiên cao hơn mà không có nghĩa là đắt hơn. Chữ trên trang đã sửa
 * lại cho đúng phạm vi này.
 *
 * Dù sao thì không trang đối thủ nào có cột này.
 */

/** Định dạng tiền theo tỷ, hai chữ số thập phân. */
function tyDong(so: number): string {
  return (so / 1e9).toLocaleString("vi-VN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function trieu(so: number): string {
  return Math.round(so / 1e6).toLocaleString("vi-VN");
}

/**
 * Diện tích, theo cách viết số của tiếng Việt.
 *
 * Đọc thẳng từ file thì diện tích xây ra "352.4" — dấu chấm thập phân kiểu
 * tiếng Anh. Trong một bảng mà dấu chấm ở mọi chỗ khác đều là dấu phân cách
 * hàng nghìn, "352.4" đọc thoáng qua thành ba trăm nghìn mét vuông. Cùng một
 * ký tự mang hai nghĩa ngược nhau trên cùng một màn hình là lỗi nặng hơn vẻ
 * ngoài của nó.
 */
function dienTich(so: number): string {
  return so.toLocaleString("vi-VN", { maximumFractionDigits: 1 });
}

/** Chỉ lấy chữ số, để người dùng gõ kiểu nào cũng đọc được. */
function docSoTien(chu: string): number {
  const n = Number(chu.replace(/[^\d]/g, ""));
  return Number.isFinite(n) ? n : 0;
}

const KHONG_LOC = "tat-ca";

/**
 * SỐ CĂN HIỆN MỖI LƯỢT.
 *
 * Đo 22/12/2026 trên bản dựng thật: bản cũ dựng cả 616 căn một lúc, trang cao
 * 199.441px trên điện thoại 390px — 236 màn hình. Khối "Tiến độ thanh toán" và
 * biểu mẫu để lại số nằm DƯỚI bảng, nên khách dùng điện thoại gần như không bao
 * giờ tới được chúng. Hai mươi căn là đủ để so; ai cần thêm thì bấm, ai biết
 * mình tìm gì thì lọc.
 */
const MOI_LUOT = 20;

/** Khoảng giá đầy đủ, đơn vị đồng. `den` là cận trên KHÔNG bao gồm. */
const KHOANG_GIA = [
  { ma: "duoi-10", ten: "Dưới 10 tỷ", tu: 0, den: 10e9 },
  { ma: "10-15", ten: "10–15 tỷ", tu: 10e9, den: 15e9 },
  { ma: "15-20", ten: "15–20 tỷ", tu: 15e9, den: 20e9 },
  { ma: "tren-20", ten: "Từ 20 tỷ", tu: 20e9, den: Infinity },
] as const;

const theoKhoangGia = KHOANG_GIA.map((k) => ({
  ma: k.ma,
  ten: k.ten,
  so: quyCan.can.filter((c) => c.giaGomVat >= k.tu && c.giaGomVat < k.den).length,
}));

type Can = (typeof quyCan.can)[number];

/**
 * Mặc định vẫn là ĐƠN GIÁ ĐẤT tăng dần: dòng đầu bảng là căn rẻ nhất trên mỗi
 * mét vuông, tức bản thân thứ tự đã là một nhận định. Hai cách còn lại là hai
 * câu khách hỏi nhiều nhất khi đã có sẵn ngân sách hoặc nhu cầu diện tích.
 */
const CACH_XEP = {
  "don-gia": { ten: "Đơn giá đất thấp trước", so: (a: Can, b: Can) => a.donGiaDat - b.donGiaDat },
  gia: { ten: "Tổng tiền thấp trước", so: (a: Can, b: Can) => a.giaGomVat - b.giaGomVat },
  "dien-tich": { ten: "Đất rộng trước", so: (a: Can, b: Can) => b.dtDat - a.dtDat },
} as const;
type MaXep = keyof typeof CACH_XEP;

export function BangHang() {
  const [locGia, datLocGia] = useState(KHONG_LOC);
  const [xep, datXep] = useState<MaXep>("don-gia");
  const [soHien, datSoHien] = useState(MOI_LUOT);
  const [locLoai, datLocLoai] = useState(KHONG_LOC);
  const [locKhu, datLocKhu] = useState(KHONG_LOC);
  const [locBanGiao, datLocBanGiao] = useState(KHONG_LOC);
  const [voucherTho, datVoucherTho] = useState("");

  const voucher = docSoTien(voucherTho);

  const danhSach = useMemo(
    () =>
      quyCan.can
        .filter(
          (c) =>
            thuocKhoangGia(c, locGia) &&
            (locLoai === KHONG_LOC || c.loaiHinh === locLoai) &&
            (locKhu === KHONG_LOC || c.tieuKhu === locKhu) &&
            (locBanGiao === KHONG_LOC || c.banGiao === locBanGiao),
        )
        .sort(CACH_XEP[xep].so),
    [locGia, locLoai, locKhu, locBanGiao, xep],
  );
  const dangHien = danhSach.slice(0, soHien);
  const conLai = danhSach.length - dangHien.length;
  const dangLoc = [locGia, locLoai, locKhu, locBanGiao].some((l) => l !== KHONG_LOC);

  /** Đổi bộ lọc thì quay về lượt đầu — giữ số cũ là bắt khách cuộn lại từ xa. */
  const doi = (dat: (v: string) => void) => (v: string) => {
    dat(v);
    datSoHien(MOI_LUOT);
  };
  const boLoc = () => {
    for (const dat of [datLocGia, datLocLoai, datLocKhu, datLocBanGiao]) dat(KHONG_LOC);
    datSoHien(MOI_LUOT);
  };

  const capNhat = new Date(quyCan.docLuc);
  const lienKe = quyCan.donGiaDat["Liền kề"];

  return (
    <div>
      {/* Dấu thời gian đặt TRÊN bảng, không phải dưới chân trang. Với dữ liệu
          đổi theo ngày thì "số này của lúc nào" là thứ phải đọc TRƯỚC khi đọc
          số, không phải một chú thích tra cứu sau. */}
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 border-b border-ink-line pb-4">
        <p className="text-h4">
          <span className="tabular text-jade">{quyCan.tongSoCan}</span> căn đang
          có
        </p>
        <p className="tabular text-small text-paper-dim">
          Đọc từ bảng hàng lúc {gioNgayVN(capNhat)}
        </p>
      </div>

      <div className="mt-6 flex flex-wrap gap-x-10 gap-y-5">
        <Loc nhan="Khoảng giá" gia={locGia} dat={doi(datLocGia)} muc={theoKhoangGia} />
        <Loc nhan="Loại hình" gia={locLoai} dat={doi(datLocLoai)} muc={quyCan.theoLoaiHinh} />
        <Loc nhan="Tiểu khu" gia={locKhu} dat={doi(datLocKhu)} muc={quyCan.theoTieuKhu} />
        <Loc nhan="Bàn giao" gia={locBanGiao} dat={doi(datLocBanGiao)} muc={quyCan.theoBanGiao} />
      </div>

      {/* ─────────────────────── Ô tính voucher ───────────────────────
          Giá trị voucher KHÁC NHAU THEO TỪNG KHÁCH — nó tính từ chính giao dịch
          Vinhomes trước đó của họ. Nên không thể ghi cứng một con số hay một tỉ
          lệ phần trăm; chỉ có thể để khách nhập số của mình.

          Và đây là chỗ "giá thực trả" thôi làm khẩu hiệu: cùng một căn, hai
          người cầm hai voucher khác nhau thì trả hai số tiền khác nhau. Không
          có ô này thì mọi bảng giá chỉ đúng với người không có voucher. */}
      <div className="mt-8 border border-ink-line bg-ink-soft p-6">
        <label htmlFor="voucher" className="block font-display text-h3 font-normal">
          Bạn đang giữ voucher Vinhomes?
        </label>
        <p className="mt-2 max-w-[64ch] text-small leading-relaxed text-paper-dim">
          Khách đã mua bất động sản Vinhomes được cấp voucher hỗ trợ dùng cho
          giao dịch sau, dùng được nhiều lần. Nhập giá trị voucher của bạn — bảng
          dưới đây sẽ hiện thêm cột số tiền còn phải trả cho từng căn.
        </p>
        <div className="mt-5 flex flex-wrap items-center gap-4">
          <input
            id="voucher"
            inputMode="numeric"
            value={voucherTho}
            onChange={(su) => datVoucherTho(su.target.value)}
            placeholder="1.159.416.092"
            className="tabular h-12 w-full max-w-xs border border-ink-line bg-ink px-4 text-body text-paper placeholder:text-paper-dim/80 focus-visible:border-jade sm:w-auto"
          />
          <span className="text-small text-paper-dim">đồng</span>
          {voucher > 0 ? (
            <button
              type="button"
              onClick={() => datVoucherTho("")}
              className="link-underline inline-flex min-h-11 items-center text-nav uppercase text-paper-dim"
            >
              Xoá
            </button>
          ) : null}
        </div>
        <p className="mt-4 max-w-[64ch] text-small leading-relaxed text-paper-dim">
          Điều kiện áp dụng cho từng căn do chủ đầu tư quy định. Con số hiện ra
          là phép trừ để bạn so sánh giữa các căn — chưa phải xác nhận voucher đã
          áp được vào căn đó.
        </p>
      </div>

      {/* Kết quả lọc + cách xếp, đặt SÁT danh sách. `aria-live` để người dùng
          trình đọc màn hình biết bộ lọc vừa đổi được bao nhiêu căn. */}
      <div className="mt-10 flex flex-wrap items-center justify-between gap-x-8 gap-y-4">
        <div className="flex flex-wrap items-center gap-x-5">
          <p aria-live="polite" className="text-body">
            <span className="tabular text-jade">{danhSach.length}</span> căn phù hợp
          </p>
          {dangLoc ? (
            <button
              type="button"
              onClick={boLoc}
              className="link-underline inline-flex min-h-11 items-center text-small text-paper-dim"
            >
              Bỏ lọc
            </button>
          ) : null}
        </div>
        <label className="flex flex-wrap items-center gap-x-3 text-small text-paper-dim">
          Xếp theo
          <select
            value={xep}
            onChange={(su) => {
              datXep(su.target.value as MaXep);
              datSoHien(MOI_LUOT);
            }}
            className="min-h-11 border-b border-ink-line bg-transparent text-body text-paper focus:border-jade [&>option]:bg-ink [&>option]:text-paper"
          >
            {Object.entries(CACH_XEP).map(([ma, c]) => (
              <option key={ma} value={ma}>
                {c.ten}
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* ═══════════════════════ DANH SÁCH TRÊN MÀN HẸP ═══════════════════════
          Bảng mười cột rộng 928px trong một ô cuộn ngang KHÔNG phải là bảng
          dùng được trên điện thoại. Nó không tràn trang nên mọi phép đo tự động
          đều báo xanh — mà người cầm máy vẫn phải kéo qua kéo lại ba lần chỉ để
          đọc xong một căn, và mỗi lần kéo là mất luôn cột mã căn ở đầu dòng.
          Đây là trang quan trọng nhất của cả trang web, và phần lớn khách bất
          động sản Việt Nam mở nó bằng điện thoại.

          Mỗi căn thành một thẻ, xếp theo ĐÚNG thứ tự bảng. Thứ tự các dòng trong thẻ là thứ tự người mua thật sự hỏi:
          căn nào → bao nhiêu tiền → đắt hay rẻ so với căn bên cạnh → còn lại
          là chi tiết. */}
      <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:hidden">
        {dangHien.map((c) => (
          <li key={c.ma} className="border border-ink-line bg-ink-soft p-5">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <span className="tabular font-display text-h3 font-normal text-paper">
                {c.ma}
              </span>
              <span className="text-small text-paper-dim">{c.loaiHinh}</span>
            </div>
            <p className="mt-1 text-small text-paper-dim">
              {c.tieuKhu} · <span className="capitalize">{c.banGiao}</span>
            </p>

            {/* Giá đầy đủ là con số DUY NHẤT người mua thật sự phải trả, nên nó
                là thứ to nhất trong thẻ. Nhãn đi kèm ngay bên dưới, vì đúng cái
                nhãn đó mới là điều các trang khác không ghi. */}
            <div className="mt-5 border-t border-ink-line pt-4">
              <div className="flex items-baseline justify-between gap-4">
                <span className="text-small text-paper-dim">Giá đầy đủ</span>
                <span className="tabular font-display text-h2 font-normal text-paper">
                  {tyDong(c.giaGomVat)}
                  <span className="ml-1 text-small text-paper-dim">tỷ</span>
                </span>
              </div>
              {/* 14px chứ không phải 11px như ở đầu cột bảng. Trong bảng thì
                  11px là cái giá phải trả cho việc nhồi mười cột; trong thẻ
                  thì không có ràng buộc đó, mà đây lại đúng là câu quyết định
                  con số bên cạnh nghĩa là gì. */}
              <p className="mt-1 text-right text-small leading-snug text-paper-dim">
                đã gồm VAT + phí bảo trì
              </p>
            </div>

            {voucher > 0 ? (
              <div className="mt-3 flex items-baseline justify-between gap-4 border border-jade/30 bg-jade/8 px-3 py-2">
                <span className="text-small text-jade">Sau voucher</span>
                <span className="tabular font-display text-h3 font-normal text-jade">
                  {tyDong(Math.max(0, c.giaGomVat - voucher))}
                  <span className="ml-1 text-small">tỷ</span>
                </span>
              </div>
            ) : null}

            <dl className="mt-4 space-y-2 border-t border-ink-line pt-4 text-small">
              {/* Đơn giá đất để LIỀN sau giá, không lẫn xuống cuối cùng với
                  diện tích: đây là cột duy nhất so sánh được hai căn với nhau,
                  và là cột không trang đối thủ nào có. */}
              <div className="flex items-baseline justify-between gap-4">
                <dt className="text-paper-dim">Đơn giá đất</dt>
                <dd className="tabular text-jade">
                  {trieu(c.donGiaDat)} triệu/m²
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-4">
                <dt className="text-paper-dim">Nếu thanh toán sớm</dt>
                <dd className="tabular text-paper-dim">
                  {c.giaThanhToanSom ? `${tyDong(c.giaThanhToanSom)} tỷ` : "—"}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-4">
                <dt className="text-paper-dim">Đất / xây</dt>
                <dd className="tabular text-paper-dim">
                  {dienTich(c.dtDat)} / {dienTich(c.dtXd)} m²
                </dd>
              </div>
            </dl>
            <HoiCan ma={c.ma} className="mt-3" />
          </li>
        ))}
      </ul>

      {/* Bảng đầy đủ giữ nguyên cho màn rộng — ở đó nó đọc được thật, và so
          hàng ngang giữa các căn là việc bảng làm tốt hơn hẳn thẻ. */}
      <VungCuonNgang nhan="Bảng hàng chi tiết từng căn" className="mt-4 hidden lg:block">
        <table className="w-full min-w-[58rem] border-collapse text-left">
          <thead>
            <tr className="border-b border-ink-line align-bottom">
              <Th>Mã căn</Th>
              <Th>Tiểu khu</Th>
              <Th>Loại hình</Th>
              <Th right>
                DT đất<Don>m²</Don>
              </Th>
              <Th right>
                DT xây<Don>m²</Don>
              </Th>
              <Th>Bàn giao</Th>
              {/* HAI CỘT GIÁ CÓ NHÃN RÕ RÀNG — khác biệt lớn nhất so với mọi
                  trang khác, và nó chỉ là hai dòng chữ nhỏ. */}
              <Th right>
                Thanh toán sớm<Don>tỷ</Don>
              </Th>
              <Th right>
                Giá đầy đủ<Don>gồm VAT + phí bảo trì · tỷ</Don>
              </Th>
              {voucher > 0 ? (
                <Th right>
                  <span className="text-jade">Sau voucher</span>
                  <Don>tỷ</Don>
                </Th>
              ) : null}
              <Th right>
                Đơn giá đất<Don>triệu/m²</Don>
              </Th>
              <Th>
                <span className="sr-only">Hỏi tư vấn</span>
              </Th>
            </tr>
          </thead>
          <tbody>
            {dangHien.map((c) => (
              <tr key={c.ma} className="border-b border-ink-line/60">
                <Td>
                  <span className="tabular text-h4 text-paper">{c.ma}</span>
                </Td>
                <Td>{c.tieuKhu}</Td>
                <Td>{c.loaiHinh}</Td>
                <Td right>{dienTich(c.dtDat)}</Td>
                <Td right>{dienTich(c.dtXd)}</Td>
                <Td>
                  <span className="capitalize">{c.banGiao}</span>
                </Td>
                <Td right>{c.giaThanhToanSom ? tyDong(c.giaThanhToanSom) : "—"}</Td>
                <Td right>
                  <span className="text-paper">{tyDong(c.giaGomVat)}</span>
                </Td>
                {voucher > 0 ? (
                  <Td right>
                    {/* Chặn số âm: voucher lớn hơn giá căn thì phần dư chuyển
                        sang giao dịch khác, không thành tiền được trả lại. */}
                    <span className="text-jade">
                      {tyDong(Math.max(0, c.giaGomVat - voucher))}
                    </span>
                  </Td>
                ) : null}
                <Td right>{trieu(c.donGiaDat)}</Td>
                <Td>
                  {/* Chừa mép phải cho hai nút Zalo và gọi luôn nổi ở đó. */}
                  <HoiCan ma={c.ma} className="mr-8" />
                </Td>
              </tr>
            ))}
          </tbody>
        </table>
      </VungCuonNgang>

      {conLai > 0 ? (
        <div className="mt-8 text-center">
          <button
            type="button"
            onClick={() => datSoHien((n) => n + MOI_LUOT)}
            className="nut nut-phu"
          >
            Xem thêm {Math.min(MOI_LUOT, conLai)} căn
          </button>
          <p className="tabular mt-3 text-small text-paper-dim">
            Đang xem {dangHien.length} / {danhSach.length} căn
          </p>
        </div>
      ) : null}

      {danhSach.length === 0 ? (
        <p className="mt-6 text-body text-paper-dim">
          Không có căn nào khớp bộ lọc. Bỏ bớt một điều kiện để xem thêm.
        </p>
      ) : null}

      {/* Một bảng số không tự giải thích được. Ba dòng dưới đây là chỗ chuyển từ
          "chúng tôi có dữ liệu" sang "chúng tôi biết dữ liệu này nói gì" — và
          đó mới là thứ khách trả tiền cho người tư vấn. */}
      <div className="mt-12 grid gap-x-12 gap-y-7 border-t border-ink-line pt-8 md:grid-cols-3">
        <div>
          <p className="text-label uppercase text-jade">Đọc cột đơn giá đất</p>
          <p className="mt-2 text-small leading-relaxed text-paper-dim">
            So sánh công bằng nhất giữa các căn <em>cùng một dòng</em>, vì cùng
            dòng thì diện tích và số tầng tương đương. Ngay trong bảng này, cùng
            là liền kề mà đơn giá trải từ{" "}
            <span className="tabular text-paper">
              {trieu(lienKe?.nhoNhat ?? 0)}
            </span>{" "}
            tới{" "}
            <span className="tabular text-paper">
              {trieu(lienKe?.lonNhat ?? 0)}
            </span>{" "}
            triệu/m² — chênh{" "}
            <span className="tabular text-paper">
              {((lienKe?.lonNhat ?? 1) / (lienKe?.nhoNhat ?? 1)).toFixed(1)}
            </span>{" "}
            lần. Giá tổng không cho thấy điều đó.
          </p>
        </div>
        <div>
          <p className="text-label uppercase text-jade">Vì sao có hai cột giá</p>
          <p className="mt-2 text-small leading-relaxed text-paper-dim">
            Cột trái là giá nếu chọn thanh toán sớm theo chính sách chủ đầu
            tư. Cột phải là giá đầy đủ, đã gồm thuế giá trị gia tăng và phí
            bảo trì. Cả hai đều là số tiền thực trả — khác nhau ở phương án
            thanh toán, không phải ở cách trình bày.
          </p>
        </div>
        <div>
          <p className="text-label uppercase text-jade">Bảng này đổi theo ngày</p>
          <p className="mt-2 text-small leading-relaxed text-paper-dim">
            Căn có người giữ chỗ là rời khỏi bảng. Dấu thời gian phía trên là lúc
            đọc file gần nhất — hỏi lại trước khi quyết vẫn là việc nên làm, kể
            cả khi bảng vừa được cập nhật.
          </p>
        </div>
      </div>
    </div>
  );
}

/* ───────────────────────────── Mảnh nhỏ ────────────────────────────────── */

function thuocKhoangGia(c: Can, ma: string): boolean {
  const k = KHOANG_GIA.find((x) => x.ma === ma);
  return !k || (c.giaGomVat >= k.tu && c.giaGomVat < k.den);
}

/**
 * Từ MỘT CĂN CỤ THỂ tới biểu mẫu đã điền sẵn mã căn đó.
 *
 * Trước đây khách ưng một căn thì phải tự nhớ mã, tự cuộn xuống biểu mẫu, tự gõ
 * lại. Biểu mẫu đọc `?can=` — xem `DangKyForm`. Dùng `<a>` chứ không phải
 * `<Link>`: hai mươi thẻ là hai mươi lượt tải trước cùng một trang.
 */
function HoiCan({ ma, className = "" }: { ma: string; className?: string }) {
  return (
    <a
      href={`/lien-he?can=${encodeURIComponent(ma)}`}
      aria-label={`Hỏi căn ${ma}`}
      className={`link-underline inline-flex min-h-11 items-center whitespace-nowrap text-small text-jade ${className}`}
    >
      Hỏi căn này
    </a>
  );
}

function Th({ children, right }: { children: React.ReactNode; right?: boolean }) {
  return (
    <th
      scope="col"
      className={`py-4 pr-6 text-label font-normal uppercase text-paper-dim ${
        right ? "text-right" : ""
      }`}
    >
      {children}
    </th>
  );
}

/** Đơn vị đặt dưới tên cột, để tên cột không phải gánh cả hai việc. */
function Don({ children }: { children: React.ReactNode }) {
  // 11px chứ không phải 9,9px như trước. Dòng này mang thông tin QUYẾT ĐỊNH —
  // "trước VAT" hay "gồm VAT + phí bảo trì" chênh nhau cả trăm triệu đồng — mà
  // lại đang là cỡ chữ nhỏ nhất trên cả trang, nhỏ tới mức người trên 45 tuổi
  // phải nheo mắt. Đúng tệp khách của trang này.
  return (
    <span className="mt-1 block text-[0.6875rem] font-normal normal-case leading-snug tracking-normal text-paper-dim/75">
      {children}
    </span>
  );
}

function Td({ children, right }: { children: React.ReactNode; right?: boolean }) {
  return (
    <td
      className={`tabular py-4 pr-6 text-body text-paper-dim ${
        right ? "text-right" : ""
      }`}
    >
      {children}
    </td>
  );
}

function Loc({
  nhan,
  gia,
  dat,
  muc,
}: {
  nhan: string;
  gia: string;
  dat: (v: string) => void;
  /** `ma` chỉ cần khi giá trị lọc khác chữ hiện ra. */
  muc: { ma?: string; ten: string; so: number }[];
}) {
  const luaChon = [
    { ma: KHONG_LOC, ten: "Tất cả", so: 0 },
    ...muc.map((m) => ({ ma: m.ma ?? m.ten, ten: m.ten, so: m.so })),
  ];

  return (
    <fieldset>
      <legend className="text-label uppercase text-paper-dim">{nhan}</legend>
      <div className="mt-3 flex flex-wrap gap-2">
        {luaChon.map((m) => {
          const dangChon = gia === m.ma;
          return (
            <label
              key={m.ma}
              className={`inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border px-4 text-small transition-colors ${
                dangChon
                  ? "border-jade bg-jade/12 text-jade"
                  : "border-ink-line text-paper-dim hover:border-paper/45 hover:text-paper"
              }`}
            >
              {/* Ô chọn thật nằm dưới, chỉ ẩn về mặt hình ảnh — dựng bằng `div`
                  có `onClick` thì bàn phím không tới được. */}
              <input
                type="radio"
                name={nhan}
                checked={dangChon}
                onChange={() => dat(m.ma)}
                className="sr-only"
              />
              <span className="capitalize">{m.ten}</span>
              {m.so > 0 ? (
                <span className="tabular text-paper-dim/80">{m.so}</span>
              ) : null}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
