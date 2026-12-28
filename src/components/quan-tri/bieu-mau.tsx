"use client";

import {
  startTransition,
  useActionState,
  useId,
  useState,
  useSyncExternalStore,
  type FormEvent,
  type ReactNode,
} from "react";
import {
  dangNhap,
  doiMatKhau,
  lapChuTrang,
  luuMaQuangCao,
  suaTaiKhoan,
  taoTaiKhoan,
  xoaMotKhach,
} from "@/lib/quan-tri/hanh-dong";
import {
  DAI_MAT_KHAU_TOI_THIEU,
  TEN_VAI_TRO,
  ketQuaQuanTriBanDau,
  type KetQuaQuanTri,
  type TaiKhoanHien,
} from "@/lib/quan-tri/kieu";
import type { MaQuangCao } from "@/lib/quan-tri/ma-quang-cao";

type HanhDong = (truoc: KetQuaQuanTri, duLieu: FormData) => Promise<KetQuaQuanTri>;

/**
 * Gửi tay thay vì `<form action>`: React 19 xoá trắng biểu mẫu sau mỗi lần gửi,
 * kể cả khi trả về lỗi (xem `dang-ky-form.tsx`).
 */
function useGui(hanhDong: HanhDong) {
  const [ketQua, chay, dangGui] = useActionState(hanhDong, ketQuaQuanTriBanDau);
  const khiGui = (su: FormEvent<HTMLFormElement>) => {
    su.preventDefault();
    const duLieu = new FormData(su.currentTarget);
    startTransition(() => chay(duLieu));
  };
  return { ketQua, khiGui, dangGui };
}

const LOP_O =
  "mt-2 h-12 w-full border border-ink-line bg-ink px-4 text-body text-paper placeholder:text-paper-dim/80 focus-visible:border-jade";
const LOP_NUT_CHU =
  "link-underline inline-flex min-h-11 items-center text-small disabled:opacity-40";

function O({
  nhan,
  goiY,
  ...o
}: { nhan: string; goiY?: ReactNode } & React.InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="block text-small text-paper">
        {nhan}
      </label>
      <input id={id} aria-describedby={goiY ? `${id}-goi-y` : undefined} className={LOP_O} {...o} />
      {goiY ? (
        <p id={`${id}-goi-y`} className="mt-2 text-small leading-relaxed text-paper-dim">
          {goiY}
        </p>
      ) : null}
    </div>
  );
}

function OMatKhauMoi({ nhan = "Mật khẩu mới" }: { nhan?: string }) {
  const [hien, datHien] = useState(false);
  return (
    <div>
      <O
        nhan={nhan}
        name="matKhau"
        type={hien ? "text" : "password"}
        autoComplete="new-password"
        minLength={DAI_MAT_KHAU_TOI_THIEU}
        maxLength={200}
        required
        goiY={`Ít nhất ${DAI_MAT_KHAU_TOI_THIEU} ký tự.`}
      />
      <label className="mt-1 inline-flex min-h-11 items-center gap-3 text-small text-paper-dim">
        <input
          type="checkbox"
          checked={hien}
          onChange={(su) => datHien(su.target.checked)}
          className="size-5 accent-jade"
        />
        Hiện mật khẩu
      </label>
    </div>
  );
}

function ThongBao({ ketQua }: { ketQua: KetQuaQuanTri }) {
  return (
    <div aria-live="polite">
      {ketQua.thongBao ? (
        <p
          className={`border px-4 py-3 text-small ${
            ketQua.trangThai === "loi" ? "border-warn/50 text-warn" : "border-jade-deep text-jade"
          }`}
        >
          {ketQua.thongBao}
        </p>
      ) : null}
    </div>
  );
}

function NutGui({ dangGui, children }: { dangGui: boolean; children: ReactNode }) {
  return (
    <button type="submit" disabled={dangGui} className="nut nut-chinh self-start">
      {dangGui ? "Đang xử lý…" : children}
    </button>
  );
}

const O_TEN = {
  nhan: "Tên đăng nhập",
  name: "tenDangNhap",
  autoCapitalize: "none",
  autoCorrect: "off",
  spellCheck: false,
  required: true,
  maxLength: 60,
} as const;

const TIEN_TO_MA = "#ma=";

function theoDoiMa(goi: () => void) {
  window.addEventListener("hashchange", goi);
  return () => window.removeEventListener("hashchange", goi);
}

const docMa = () =>
  window.location.hash.startsWith(TIEN_TO_MA) ? window.location.hash.slice(TIEN_TO_MA.length) : "";

/** Có mã của link dùng một lần thì lập tài khoản, không thì đăng nhập. */
export function CuaVao({ chuaCo }: { chuaCo: boolean }) {
  const ma = useSyncExternalStore(theoDoiMa, docMa, () => "");
  if (ma) return <LapChuTrang ma={ma} chuaCo={chuaCo} />;
  if (chuaCo) {
    return (
      <p className="text-body leading-relaxed text-paper-dim">
        Trang chưa có tài khoản nào. Mở link lập tài khoản mà người làm web đã gửi
        cho bạn.
      </p>
    );
  }
  return (
    <>
      <DangNhap />
      <details className="mt-10 border-t border-ink-line pt-4">
        <summary className="inline-flex min-h-11 cursor-pointer items-center text-small text-paper-dim">
          Quên mật khẩu?
        </summary>
        <p className="mt-2 text-small leading-relaxed text-paper-dim">
          Nhờ chủ trang bấm “Đặt lại mật khẩu”. Nếu bạn là chủ trang, nhờ người làm
          web gửi link lập tài khoản mới.
        </p>
      </details>
    </>
  );
}

// Lập xong thì bỏ mã khỏi địa chỉ, để lần đăng xuất sau hiện ô đăng nhập.
const lapRoiBoMa: HanhDong = async (truoc, duLieu) => {
  const ketQua = await lapChuTrang(truoc, duLieu);
  if (ketQua.trangThai === "xong") {
    window.history.replaceState(null, "", window.location.pathname);
  }
  return ketQua;
};

function LapChuTrang({ ma, chuaCo }: { ma: string; chuaCo: boolean }) {
  const { ketQua, khiGui, dangGui } = useGui(lapRoiBoMa);
  return (
    <form onSubmit={khiGui} className="flex flex-col gap-5">
      <p className="text-body leading-relaxed text-paper-dim">
        Đặt tên đăng nhập và mật khẩu cho chủ trang. Link này chỉ dùng được một lần.
        {chuaCo ? null : " Nhập tên đã có thì mật khẩu của tên đó được đổi."}
      </p>
      <input type="hidden" name="ma" value={ma} />
      <O {...O_TEN} autoComplete="username" goiY="Viết liền, không dấu. Dùng email cũng được." />
      <OMatKhauMoi nhan="Mật khẩu" />
      <ThongBao ketQua={ketQua} />
      <NutGui dangGui={dangGui}>Lập tài khoản</NutGui>
      {chuaCo ? null : (
        <button
          type="button"
          onClick={() => {
            window.location.hash = "";
          }}
          className={`${LOP_NUT_CHU} self-start text-jade`}
        >
          Tôi đã có tài khoản
        </button>
      )}
    </form>
  );
}

export function DangNhap() {
  const { ketQua, khiGui, dangGui } = useGui(dangNhap);
  return (
    <form onSubmit={khiGui} className="flex flex-col gap-5">
      <O {...O_TEN} autoComplete="username" />
      <O
        nhan="Mật khẩu"
        name="matKhau"
        type="password"
        autoComplete="current-password"
        required
        maxLength={200}
      />
      <ThongBao ketQua={ketQua} />
      <NutGui dangGui={dangGui}>Đăng nhập</NutGui>
    </form>
  );
}

export function DoiMatKhau({ lanDau }: { lanDau: boolean }) {
  const { ketQua, khiGui, dangGui } = useGui(doiMatKhau);
  return (
    <form onSubmit={khiGui} className="flex max-w-xl flex-col gap-5">
      {lanDau ? null : (
        <O
          nhan="Mật khẩu đang dùng"
          name="matKhauCu"
          type="password"
          autoComplete="current-password"
          required
          maxLength={200}
        />
      )}
      <OMatKhauMoi />
      <ThongBao ketQua={ketQua} />
      <NutGui dangGui={dangGui}>Đổi mật khẩu</NutGui>
    </form>
  );
}

export function BieuMauMaQuangCao({ ma, laChu }: { ma: MaQuangCao; laChu: boolean }) {
  const { ketQua, khiGui, dangGui } = useGui(luuMaQuangCao);
  const chung = { autoComplete: "off", spellCheck: false, autoCapitalize: "none" } as const;
  // `key` theo giá trị đã lưu: lưu xong ô hiện đúng mã số máy chủ nhặt ra, không
  // còn cả đoạn mã người ta dán vào.
  return (
    <form onSubmit={khiGui} className="flex max-w-xl flex-col gap-6">
      <O
        key={`pixel-${ma.metaPixel}`}
        nhan="Meta Pixel (Facebook)"
        name="metaPixel"
        defaultValue={ma.metaPixel}
        placeholder="1234567890123456"
        goiY="Trang tự báo: xem trang (PageView), bấm Gọi hoặc Zalo (Contact), để lại số (Lead)."
        {...chung}
      />
      <O
        key={`ads-${ma.googleAds}`}
        nhan="Google Ads"
        name="googleAds"
        defaultValue={ma.googleAds}
        placeholder="AW-123456789/AbCdEfGh"
        goiY="Phần sau dấu / là nhãn chuyển đổi. Có nhãn thì mỗi lần khách để lại số được tính một chuyển đổi."
        {...chung}
      />
      {laChu || ma.gtm ? (
        <O
          key={`gtm-${ma.gtm}`}
          nhan="Google Tag Manager"
          name="gtm"
          defaultValue={ma.gtm}
          placeholder="GTM-XXXXXXX"
          readOnly={!laChu}
          goiY={
            laChu
              ? "Ai cầm tài khoản Tag Manager này sẽ chạy được mọi thứ trên website. Chỉ dán mã của người bạn tin."
              : "Chỉ chủ trang đổi được mã này."
          }
          {...chung}
        />
      ) : null}
      <ThongBao ketQua={ketQua} />
      <NutGui dangGui={dangGui}>Lưu mã</NutGui>
    </form>
  );
}

/** Mật khẩu tạm, kèm tin nhắn soạn sẵn để gửi cho người nhận. */
function BanGiao({ banGiao }: { banGiao: NonNullable<KetQuaQuanTri["banGiao"]> }) {
  const [daChep, datDaChep] = useState<"chua" | "roi" | "hong">("chua");
  const tin = [
    `Trang quản trị: ${window.location.origin}/quan-tri`,
    `Tên đăng nhập: ${banGiao.tenDangNhap}`,
    `Mật khẩu tạm: ${banGiao.matKhau}`,
    "Lần đầu vào, trang sẽ yêu cầu đặt mật khẩu mới.",
  ].join("\n");
  return (
    <div className="border border-jade-deep bg-ink p-5">
      <p className="text-small text-paper">
        Gửi tin này cho người nhận. Mật khẩu chỉ hiện <strong>một lần</strong>.
      </p>
      <pre className="mt-3 whitespace-pre-wrap break-words font-sans text-small leading-relaxed text-jade">
        {tin}
      </pre>
      <button
        type="button"
        onClick={() =>
          navigator.clipboard.writeText(tin).then(
            () => datDaChep("roi"),
            () => datDaChep("hong"),
          )
        }
        className="nut nut-phu mt-4"
      >
        {{ chua: "Chép tin nhắn", roi: "Đã chép", hong: "Hãy bôi đen để chép" }[daChep]}
      </button>
    </div>
  );
}

export function TaoTaiKhoan() {
  const { ketQua, khiGui, dangGui } = useGui(taoTaiKhoan);
  const id = useId();
  return (
    <form onSubmit={khiGui} className="flex max-w-xl flex-col gap-5">
      <O {...O_TEN} autoComplete="off" goiY="Viết liền, không dấu. Mật khẩu tạm được tạo sẵn." />
      <div>
        <label htmlFor={id} className="block text-small text-paper">
          Được làm gì
        </label>
        <select id={id} name="vaiTro" defaultValue="quangCao" className={LOP_O}>
          <option value="quangCao">Bên quảng cáo: gắn mã, xem số lượt</option>
          <option value="chu">Chủ trang: làm được mọi việc</option>
        </select>
      </div>
      <ThongBao ketQua={ketQua} />
      {ketQua.banGiao ? <BanGiao key={ketQua.banGiao.matKhau} banGiao={ketQua.banGiao} /> : null}
      <NutGui dangGui={dangGui}>Tạo tài khoản</NutGui>
    </form>
  );
}

/** Hỏi lại một lần trước việc không lấy lại được. */
function NutHoiLai({
  nhan,
  hoi,
  tatDi,
  dangGui,
}: {
  nhan: string;
  hoi: string;
  tatDi: { name: string; value: string };
  dangGui: boolean;
}) {
  const [dangHoi, datDangHoi] = useState(false);
  if (!dangHoi) {
    return (
      <button type="button" onClick={() => datDangHoi(true)} className={`${LOP_NUT_CHU} text-warn`}>
        {nhan}
      </button>
    );
  }
  return (
    <span className="flex flex-wrap items-center gap-x-5">
      <span className="text-small text-warn">{hoi}</span>
      <button type="submit" {...tatDi} disabled={dangGui} className={`${LOP_NUT_CHU} text-warn`}>
        Đồng ý
      </button>
      <button
        type="button"
        onClick={() => datDangHoi(false)}
        className={`${LOP_NUT_CHU} text-paper-dim`}
      >
        Thôi
      </button>
    </span>
  );
}

export function MotTaiKhoan({ tk, laToi }: { tk: TaiKhoanHien; laToi: boolean }) {
  const [ketQua, chay, dangGui] = useActionState(suaTaiKhoan, ketQuaQuanTriBanDau);
  // Ba nút chung một biểu mẫu: nút nào được bấm thì `viec` mang giá trị nút đó.
  const khiGui = (su: FormEvent<HTMLFormElement>) => {
    su.preventDefault();
    const nut = (su.nativeEvent as SubmitEvent).submitter;
    const duLieu = new FormData(su.currentTarget, nut);
    startTransition(() => chay(duLieu));
  };
  return (
    <li className="border border-ink-line p-5">
      <p className="break-words text-body text-paper">
        {tk.tenDangNhap}
        {laToi ? <span className="text-paper-dim"> (bạn)</span> : null}
      </p>
      <p className="mt-1 text-small text-paper-dim">
        {TEN_VAI_TRO[tk.vaiTro]}
        {tk.dangKhoa ? <span className="text-warn"> · đang khoá</span> : null}
        {" · "}
        {tk.vaoLanCuoi ? `vào lần cuối ${tk.vaoLanCuoi}` : "chưa vào lần nào"}
      </p>
      {laToi ? null : (
        <form onSubmit={khiGui} className="mt-2 flex flex-wrap items-center gap-x-6">
          <input type="hidden" name="id" value={tk.id} />
          <button
            type="submit"
            name="viec"
            value={tk.dangKhoa ? "mo" : "khoa"}
            disabled={dangGui}
            className={`${LOP_NUT_CHU} text-jade`}
          >
            {tk.dangKhoa ? "Mở lại" : "Khoá"}
          </button>
          <button
            type="submit"
            name="viec"
            value="datLai"
            disabled={dangGui}
            className={`${LOP_NUT_CHU} text-jade`}
          >
            Đặt lại mật khẩu
          </button>
          <NutHoiLai
            nhan="Xoá"
            hoi="Xoá tài khoản này?"
            tatDi={{ name: "viec", value: "xoa" }}
            dangGui={dangGui}
          />
        </form>
      )}
      {ketQua.thongBao ? (
        <div className="mt-3 flex flex-col gap-3">
          <ThongBao ketQua={ketQua} />
          {ketQua.banGiao ? <BanGiao key={ketQua.banGiao.matKhau} banGiao={ketQua.banGiao} /> : null}
        </div>
      ) : null}
    </li>
  );
}

export function XoaKhach({ id }: { id: string }) {
  const { ketQua, khiGui, dangGui } = useGui(xoaMotKhach);
  return (
    <form onSubmit={khiGui}>
      <input type="hidden" name="id" value={id} />
      <NutHoiLai
        nhan="Xoá"
        hoi="Xoá khỏi danh sách này?"
        tatDi={{ name: "dongY", value: "1" }}
        dangGui={dangGui}
      />
      {ketQua.trangThai === "loi" ? <ThongBao ketQua={ketQua} /> : null}
    </form>
  );
}
