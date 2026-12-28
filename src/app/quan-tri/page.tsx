import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { Khung } from "@/components/ui/khung";
import {
  BieuMauMaQuangCao,
  DangNhap,
  DoiMatKhau,
  LapChuTrang,
  MotTaiKhoan,
  TaoTaiKhoan,
  XoaKhach,
} from "@/components/quan-tri/bieu-mau";
import { DUONG_NOI_BO } from "@/lib/duong-dan";
import { dangXuat } from "@/lib/quan-tri/hanh-dong";
import { docDem, docKhach, docKho, type DemTheoNgay, type TaiKhoan } from "@/lib/quan-tri/kho";
import { TEN_VAI_TRO, type KhachHien, type TaiKhoanHien } from "@/lib/quan-tri/kieu";
import { nguoiDangVao } from "@/lib/quan-tri/quyen";
import { gioNgayVN, homNayVN } from "@/lib/thoi-gian";

export const metadata: Metadata = {
  title: "Quản trị",
  robots: { index: false, follow: false },
};

/**
 * Trang quản trị bàn giao cho khách.
 *
 * Danh sách khách và danh sách tài khoản CHỈ được đọc khi người đang vào là chủ
 * trang. Đọc rồi giấu trên màn hình là không đủ: dữ liệu vẫn nằm trong HTML
 * (đúng lỗi từng xảy ra ở `/duyet-bai`).
 */
export default async function TrangQuanTri() {
  const toi = await nguoiDangVao();

  if (!toi) {
    const chuaCo = (await docKho()).taiKhoan.length === 0;
    return (
      <VoTrang tieuDe={chuaCo ? "Lập tài khoản chủ trang" : "Đăng nhập quản trị"}>
        <div className="mt-10 max-w-xl">
          {chuaCo ? (
            <LapChuTrang canKhoa />
          ) : (
            <>
              <DangNhap />
              <details className="mt-10 border-t border-ink-line pt-4">
                <summary className="inline-flex min-h-11 cursor-pointer items-center text-small text-paper-dim">
                  Quên mật khẩu?
                </summary>
                <p className="mb-6 mt-2 text-small leading-relaxed text-paper-dim">
                  Nhờ chủ trang bấm “Đặt lại mật khẩu”. Nếu bạn là chủ trang, nhập
                  khoá duyệt bài, tên đăng nhập cũ và mật khẩu mới:
                </p>
                <LapChuTrang canKhoa />
              </details>
            </>
          )}
        </div>
      </VoTrang>
    );
  }

  if (toi.phaiDoiMatKhau) {
    return (
      <VoTrang tieuDe="Đặt mật khẩu của bạn">
        <p className="mb-8 mt-4 text-body text-paper-dim">
          Mật khẩu vừa dùng là mật khẩu tạm. Đặt mật khẩu mới để vào trang.
        </p>
        <DoiMatKhau lanDau />
      </VoTrang>
    );
  }

  const laChu = toi.vaiTro === "chu";
  const [kho, dem, khach] = await Promise.all([docKho(), docDem(), laChu ? docKhach() : []]);

  return (
    <VoTrang tieuDe="Quản trị website">
      <div className="mt-4 flex flex-wrap items-center gap-x-6 text-small text-paper-dim">
        <span className="break-all">
          {toi.tenDangNhap} · {TEN_VAI_TRO[toi.vaiTro]}
        </span>
        <form action={dangXuat}>
          <button type="submit" className="link-underline inline-flex min-h-11 items-center text-jade">
            Đăng xuất
          </button>
        </form>
      </div>

      <SoLuot dem={dem} />

      {laChu ? (
        <Muc
          tieuDe="Khách để lại số"
          mo="Tính từ ngày mở trang quản trị này. Khách cũ hơn nằm trong Google Sheets; khách mới vào cả hai nơi."
        >
          <DanhSachKhach khach={khach.map(raKhachHien)} />
        </Muc>
      ) : null}

      <Muc tieuDe="Mã quảng cáo" mo="Dán mã số hoặc cả đoạn mã mẫu đều được. Để trống là tắt.">
        <BieuMauMaQuangCao ma={kho.maQuangCao} laChu={laChu} />
      </Muc>

      {laChu ? (
        <>
          <Muc tieuDe="Bài viết" mo="Bài mới chờ bạn đọc và duyệt trước khi khách nhìn thấy.">
            <Link href={DUONG_NOI_BO.duyetBai} className="nut nut-phu">
              Mở bài chờ duyệt
            </Link>
          </Muc>

          <Muc tieuDe="Tài khoản">
            <ul className="flex max-w-3xl flex-col gap-4">
              {kho.taiKhoan.map((tk) => (
                <MotTaiKhoan key={tk.id} tk={raTaiKhoanHien(tk)} laToi={tk.id === toi.id} />
              ))}
            </ul>
            <h3 className="mb-5 mt-10 font-display text-h3 font-normal">Tạo tài khoản mới</h3>
            <TaoTaiKhoan />
          </Muc>
        </>
      ) : null}

      <Muc tieuDe="Đổi mật khẩu">
        <DoiMatKhau lanDau={false} />
      </Muc>
    </VoTrang>
  );
}

function VoTrang({ tieuDe, children }: { tieuDe: string; children: ReactNode }) {
  return (
    <section className="pb-nhip pt-32 md:pt-40">
      <Khung>
        <h1 className="font-display text-h1 font-normal text-balance">{tieuDe}</h1>
        {children}
      </Khung>
    </section>
  );
}

function Muc({ tieuDe, mo, children }: { tieuDe: string; mo?: string; children: ReactNode }) {
  return (
    <section className="mt-14 border-t border-ink-line pt-8">
      <h2 className="font-display text-h2 font-normal">{tieuDe}</h2>
      {mo ? <p className="mt-2 max-w-[68ch] text-small leading-relaxed text-paper-dim">{mo}</p> : null}
      <div className="mt-6">{children}</div>
    </section>
  );
}

const COT_DEM = [
  { loai: "bieu-mau", ten: "Để lại số" },
  { loai: "goi", ten: "Bấm gọi" },
  { loai: "zalo", ten: "Bấm Zalo" },
];

function SoLuot({ dem }: { dem: DemTheoNgay }) {
  const homNay = homNayVN();
  const lui = (n: number) =>
    new Date(Date.parse(homNay) - n * 86_400_000).toISOString().slice(0, 10);
  const cong = (loai: string, tu: string) =>
    Object.entries(dem).reduce((t, [ngay, d]) => (ngay >= tu ? t + (d[loai] ?? 0) : t), 0);
  return (
    <dl className="mt-8 grid grid-cols-3 border border-ink-line">
      {COT_DEM.map(({ loai, ten }) => (
        <div key={loai} className="border-l border-ink-line p-4 first:border-l-0 md:p-6">
          <dt className="text-small text-paper-dim">{ten}</dt>
          <dd className="tabular mt-2 font-display text-h2">{cong(loai, homNay)}</dd>
          <dd className="mt-1 text-small text-paper-dim">
            hôm nay
            <br />
            <span className="tabular text-paper">{cong(loai, lui(6))}</span> trong 7 ngày
          </dd>
        </div>
      ))}
    </dl>
  );
}

const SO_KHACH_HIEN = 200;

function DanhSachKhach({ khach }: { khach: KhachHien[] }) {
  if (khach.length === 0) {
    return <p className="border border-ink-line px-5 py-8 text-body text-paper-dim">Chưa có khách mới.</p>;
  }
  return (
    <>
      <ul className="flex max-w-3xl flex-col gap-4">
        {khach.slice(0, SO_KHACH_HIEN).map((k) => (
          <li key={k.id} className="border border-ink-line p-5">
            <div className="flex flex-wrap items-center justify-between gap-x-6">
              <a
                href={`tel:${k.dienThoai}`}
                className="link-underline tabular inline-flex min-h-11 items-center text-body text-jade"
              >
                {k.dienThoai}
              </a>
              <span className="tabular text-small text-paper-dim">{k.luc}</span>
            </div>
            <p className="break-words text-body text-paper">{k.hoTen || "Không để lại tên"}</p>
            <p className="mt-1 break-words text-small leading-relaxed text-paper-dim">
              {[k.uuTien, k.quanTam].filter(Boolean).join(" · ")}
            </p>
            {k.ghiChu ? (
              <p className="mt-2 whitespace-pre-wrap break-words text-small leading-relaxed text-paper">
                {k.ghiChu}
              </p>
            ) : null}
            <XoaKhach id={k.id} />
          </li>
        ))}
      </ul>
      {khach.length > SO_KHACH_HIEN ? (
        <p className="mt-4 text-small text-paper-dim">
          Đang hiện {SO_KHACH_HIEN} khách mới nhất trong {khach.length}.
        </p>
      ) : null}
    </>
  );
}

function raKhachHien({ thoiDiem, ...k }: Awaited<ReturnType<typeof docKhach>>[number]): KhachHien {
  return { ...k, luc: gioNgayVN(thoiDiem) };
}

function raTaiKhoanHien(tk: TaiKhoan): TaiKhoanHien {
  return {
    id: tk.id,
    tenDangNhap: tk.tenDangNhap,
    vaiTro: tk.vaiTro,
    dangKhoa: tk.dangKhoa,
    vaoLanCuoi: tk.vaoLuc ? gioNgayVN(tk.vaoLuc) : "",
  };
}
