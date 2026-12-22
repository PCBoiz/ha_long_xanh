import Link from "next/link";
import { Reveal } from "@/components/ui/reveal";
import { SplitReveal } from "@/components/ui/split-reveal";
import { Khung } from "@/components/ui/khung";
import { DUONG_DAN } from "@/lib/duong-dan";
import { Preloader } from "@/components/ui/preloader";
import { chonAnhMoDau } from "@/lib/anh-mo-dau";
import { TieuDeMang } from "@/components/ui/tieu-de-mang";
import { ClipReveal, CountUp } from "@/components/motion/scroll-effects";
import { HeroAnh } from "@/components/site/hero-anh";
import { DanhSachSanPham } from "@/components/site/danh-sach-san-pham";
import { DangKyForm } from "@/components/site/dang-ky-form";
import { MocVoucher } from "@/components/site/moc-voucher";
import { QuyCanXemTruoc } from "@/components/site/quy-can-xem-truoc";
import { HoSoMinhBach } from "@/components/site/ho-so-minh-bach";
import { DoiNguTuVan } from "@/components/site/doi-ngu-tu-van";
import { CauHoiThuongGap } from "@/components/site/cau-hoi-thuong-gap";
import { DuLieuFaq } from "@/components/site/du-lieu-co-cau-truc";
import { ThanhQuyetDinh } from "@/components/site/thanh-quyet-dinh";
import { TimCanPhuHop } from "@/components/site/tim-can-phu-hop";
import { GiaThucTra } from "@/components/site/gia-thuc-tra";
import { DaiAnhLon } from "@/components/site/dai-anh-lon";
import { BangTruot, TheTruot } from "@/components/ui/bang-truot";
import {
  diemTinCay,
  duAn,
  lienKet,
  phanKhu,
  soLieu,
  thongDiepChot,
  chuTron,
} from "@/data/project";

// Bố cục đi theo đúng thứ tự một người mua thật sự cần:
//   mở màn → tin được không → nó nằm ở đâu → có gì bán → có gì chơi → trông ra
//   sao → chuyện gì đang diễn ra → để lại số
//
// So với bản trước, trang này CÓ NHIỀU MẢNG HƠN nhưng NGẮN HƠN NHIỀU. Đo bản
// cũ ở 1440px: 12.327px cho 10 mảng, tức 1.233px mỗi mảng, chữ chiếm 8,6% diện
// tích trang. Trang tham chiếu market.vinhomes.vn: 504px mỗi mảng, chữ 20,6%.
// Cách sửa không phải là bỏ bớt mảng mà là bỏ khoảng trống bên trong mỗi mảng
// và cho mảng nào cũng có nội dung thật để đọc.
//
// ĐỢT RÚT GỌN 06/09/2026 — đo bằng trình duyệt thật, không ước lượng:
//
//              trước      sau      bớt
//   1440px    13.223px  11.266px   −15%   (14,7 → 12,5 màn hình)
//    390px    18.188px  13.910px   −24%   (21,5 → 16,5 màn hình)
//
// Bốn chỗ cắt, và KHÔNG cắt mảng nào — cắt phần thừa BÊN TRONG mảng, đúng
// nguyên tắc ở trên:
//   · gỡ hẳn khối ảnh phủ toàn màn (1.392px điện thoại, không mang thông tin)
//   · bỏ ảnh khỏi bốn thẻ phân khu (cùng cắt từ một tấm sơ đồ, nhìn như nhau)
//   · bỏ bộ lọc sáu nút đứng trên một danh sách năm mục
//   · xếp thẻ sản phẩm hai cột ngay từ khổ điện thoại (3.345px → 1.478px)
//
// Muốn đo lại: mở trang bằng trình duyệt ở đúng hai khổ trên rồi đọc
// `document.body.scrollHeight`, SAU khi đã cuộn hết trang một lượt — không cuộn
// thì các mảng hiện-khi-cuộn chưa dựng và số đo thiếu.
//
// Sơ đồ quy hoạch đã CHUYỂN sang trang riêng `/quy-hoach`: nó là thứ giữ chân
// lâu nhất nên xứng đáng có địa chỉ riêng để gửi cho khách, thay vì là một cái
// neo `/#so-do` chỉ cuộn trong trang chủ.


/**
 * Ảnh màn mở đầu — chọn Ở ĐÂY, tức là lúc DỰNG TRANG, không phải ở trình duyệt.
 *
 * Trang chủ là trang tĩnh nên giá trị này được nướng vào HTML một lần mỗi lần
 * dựng: mỗi đợt deploy là một cảnh khác, còn mỗi lượt khách vào chỉ tải đúng
 * một tấm hero. Bản cũ bốc ngẫu nhiên ở trình duyệt nên tải hai tấm 1440px —
 * xem số đo trong `components/ui/preloader.tsx`.
 */
const anhMoDau = chonAnhMoDau();

export default function TrangChu() {

  return (
    <>
      {/* Màn mở đầu sống Ở ĐÂY chứ không ở bố cục gốc — nó chỉ thuộc về trang
          chủ. Lý do đầy đủ ghi trong `app/layout.tsx`, chỗ nó từng đứng. */}
      <Preloader anh={anhMoDau} />

      {/* ================================ HERO ================================
          Tiêu đề nằm ở ĐÁY ảnh chứ không giữa khung: đặt giữa thì chữ đè lên
          đúng phần đẹp nhất của phối cảnh, và phải phủ tối cả tấm mới đọc được. */}
      <HeroAnh anh="toan-canh-hoang-hon">
        <Khung className="pb-10 md:pb-14">
          <p className="text-label uppercase text-jade">{duAn.ten}</p>

          <h1 className="mt-5 max-w-5xl">
            <span className="block font-display text-display font-normal">
              <SplitReveal text={duAn.tuyenBoChinh} stagger={110} delay={120} />
            </span>
            <span className="mt-3 block max-w-2xl font-display text-h2 font-normal text-paper/75">
              <SplitReveal text={duAn.tuyenBoPhu} stagger={45} delay={420} />
            </span>
          </h1>

          {/* THỨ TỰ HAI NÚT NÀY ĐÃ ĐẢO so với bản trước, và đây là thay đổi
              thương mại chứ không phải thẩm mỹ.

              Trước: nút đặc (nút chính) dẫn tới "Khám phá quy hoạch", nút viền
              mới là bảng hàng. Nghĩa là màn hình đầu tiên mời khách đi xem chứ
              không mời khách mua — trong khi phần lớn người vào trang bất động
              sản đang mang sẵn một câu hỏi rất cụ thể: giá bao nhiêu, còn căn
              nào, chính sách gì.

              ĐỢT NÀY ĐỔI CẢ HAI NÚT, và lý do là trang đã khác trước.

              Nút chính từng ghi "Nhận bảng hàng & chính sách" — đúng ở thời
              điểm trang chưa có giá công bố. Giờ trang có bảng hàng thật với
              giá từng căn, nên hứa gửi bảng hàng là hứa một thứ khách tự xem
              được, tức là tự làm mình thành thừa. Thứ khách KHÔNG tự làm được
              là ghép căn, chính sách và số tiền thực trả thành một phương án
              cho riêng họ — nên đó mới là thứ nút chính nên hứa.

              Nút phụ đổi từ "Khám phá quy hoạch" sang giá: người vào trang bất
              động sản hỏi giá trước, hỏi quy hoạch sau. Quy hoạch vẫn nằm
              trong thanh điều hướng cho ai muốn tìm. */}
          <div className="mt-9 flex flex-wrap items-center gap-3">
            {/* NÚT CHÍNH ĐÃ GỠ, và đây là lần thứ ba nhãn của nó bị bác.
                "Nhận bảng hàng" → "Nhận phương án thực trả" → "So lại số
                tiền thực trả" — mỗi lần đổi là một lần chủ trang đọc lại rồi
                gạch đi. Ba lần thì vấn đề không nằm ở chữ, mà ở chỗ Hero đang
                cố bán một DỊCH VỤ trước khi người đọc kịp muốn gì.

                Giờ Hero chỉ còn một nút, và nó mời XEM chứ không đòi liên hệ.
                Đường liên hệ vẫn mở suốt: thanh Gọi · Zalo · Phương án bám đáy
                màn hình trên điện thoại, và nút ở thanh điều hướng trên máy
                tính. Người muốn gọi không thiếu chỗ bấm. */}
            <Link href={DUONG_DAN.gia} className="nut nut-chinh">
              Xem giá &amp; quỹ căn
            </Link>
            {/* Nút tour chỉ hiện khi có link chạy được — xem `data/project.ts`. */}
            {lienKet.tour360 ? (
              <a
                href={lienKet.tour360}
                target="_blank"
                rel="noreferrer"
                className="nut nut-phu"
              >
                Tour 360°
              </a>
            ) : null}
          </div>

          {/* Dải niềm tin ĐẶT NGAY TRONG HERO thay vì thành một mảng riêng.
              Người mua bất động sản hỏi "có thật không" trước khi hỏi "đẹp
              không"; để nó ở đây thì câu trả lời nằm cùng màn hình đầu tiên,
              và tiết kiệm được nguyên một mảng cao 300px. */}
          <dl className="mt-10 grid grid-cols-2 gap-x-8 gap-y-5 border-t border-paper/15 pt-7 md:grid-cols-4">
            {diemTinCay.map((muc) => (
              <div key={muc.nhan}>
                <dt className="text-label uppercase text-paper/45">{muc.nhan}</dt>
                <dd className="mt-1.5 text-h4">
                  {/* Ô nào có hồ sơ để đọc thì thành liên kết. Một câu pháp lý
                      dẫn tới chỗ tra được đáng tin hơn hẳn cùng câu đó in trơn. */}
                  {"duongDan" in muc && muc.duongDan ? (
                    <Link
                      href={muc.duongDan}
                      className="link-underline decoration-paper/30 hover:text-jade"
                    >
                      {muc.giaTri}
                    </Link>
                  ) : (
                    muc.giaTri
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </Khung>
      </HeroAnh>

      {/* ==================== DẢI QUYẾT ĐỊNH NHANH ==========================
          Năm đường tắt, đặt ngay dưới mảng mở đầu. Trang chủ cao mười sáu màn
          hình; người vào với một câu hỏi cụ thể không nên phải cuộn hết phần
          kể chuyện mới tới được câu trả lời. */}
      <ThanhQuyetDinh />


      {/* ============ QUY MÔ — chữ trái, số phải — MẢNG NỀN SÁNG =============
          Hai cột lệch: bản cũ để bốn con số nằm trơ một hàng ngang không có gì
          giải thích chúng. Giờ cột trái nói dự án là gì, cột phải là số liệu —
          đọc xong hàng số thì đã có ngữ cảnh.

          NỀN SÁNG, và đặt ngay sau mảng mở đầu là chủ ý. Cắt thẳng từ tấm ảnh
          hoàng hôn tối sang một mảng sáng như trang giấy làm hai việc cùng lúc:
          mắt được nghỉ ngay thay vì phải đợi tới giữa trang, và bốn con số quy
          mô đọc ra như số liệu trong hồ sơ chứ không như chữ trên tấm áp phích.
          Cùng một con số, đặt trên nền khác thì mức tin cũng khác. */}
      <section className="mang-sang py-nhip">
        <Khung>
          <div className="grid gap-x-12 gap-y-10 md:grid-cols-12">
            <div className="md:col-span-5">
              <h2 className="font-display text-h1 font-normal text-balance">
                <SplitReveal text="Một đô thị, *không phải* một khu nhà" />
              </h2>
              <ClipReveal delay={120}>
                <p className="mt-6 max-w-md text-body text-paper-dim">
                  {duAn.ten} là {duAn.moTaNgan.charAt(0).toLowerCase()}
                  {duAn.moTaNgan.slice(1)}
                </p>
                <Link
                  href="/du-an"
                  className="link-underline mt-6 inline-flex min-h-11 items-center text-label uppercase text-jade"
                >
                  Hồ sơ dự án đầy đủ
                </Link>
              </ClipReveal>
            </div>

            <dl className="grid grid-cols-2 gap-x-8 gap-y-10 md:col-span-6 md:col-start-7">
              {soLieu.map((muc, thuTu) => (
                <ClipReveal key={muc.nhan} delay={thuTu * 80}>
                  <dt className="text-label uppercase text-paper-dim">
                    {muc.nhan}
                  </dt>
                  {/* flex-wrap: đơn vị xuống dòng khi hết chỗ.
                      Ở khổ 320px, con số dùng cỡ chữ tiêu đề chiếm khoảng
                      110px trong một cột chỉ rộng 120px, nên nhãn đơn vị bị
                      đẩy hẳn ra ngoài — đo được "cư dân" kết thúc ở 320,64px.
                      Nửa điểm ảnh đó đủ làm cả thân trang cuộn ngang được, và
                      kéo theo cả thanh điều hướng lẫn thanh gọi phía dưới rộng
                      321px vì chúng là fixed inset-x-0.

                      Chỉ có tác dụng khi thiếu chỗ, nên khổ rộng hơn không đổi
                      một pixel nào. */}
                  <dd className="mt-3">
                    <div className="flex flex-wrap items-baseline gap-2">
                      <span className="tabular font-display text-h1 font-normal leading-none">
                        <CountUp giaTri={muc.giaTri} />
                      </span>
                      {muc.donVi ? (
                        <span className="text-small text-paper-dim">{muc.donVi}</span>
                      ) : null}
                    </div>
                  {/* NGUỒN HIỆN RA TRÊN TRANG, không còn chỉ hiện lúc phát
                      triển. Trước đây chỗ này là dấu ⚠ chỉ người viết mã thấy —
                      nghĩa là người duy nhất KHÔNG biết con số lấy ở đâu lại
                      chính là người mua.

                      Đây cũng là đòn bẩy đo được cho việc được trợ lý AI trích
                      dẫn: xem chú thích trường `nguon` trong `data/project.ts`. */}
                    {muc.nguon ? (
                      <p className="mt-2 max-w-[34ch] text-small leading-snug text-paper-dim">
                        {muc.nguon}
                      </p>
                    ) : null}
                  </dd>
                </ClipReveal>
              ))}
            </dl>
          </div>
        </Khung>
      </section>

      {/* =============================== SẢN PHẨM ============================= */}
      {/* ==================== DẢI ẢNH, KHÔNG CHỮ ============================
          Chỗ này từng là khối "Sống ở đây thì một ngày trôi thế nào" — mười
          thẻ, mỗi thẻ một câu hỏi đặt vào miệng người mua rồi tự trả lời.

          Chủ trang đọc ra là NÓI XẤU KHÁCH, và đọc đúng: hỏi hộ rồi đáp hộ
          thì giọng thành kẻ cả, dù từng chữ đều lịch sự. Người đọc trang này
          là người sắp trả vài tỷ, không phải người cần được giảng.

          Nên bỏ hẳn phần chữ chứ không sửa cho êm, và bỏ luôn tiêu đề mảng:
          khối này là một nhịp NGHỈ bằng hình giữa mảng số liệu ở trên và mảng
          bắt-phải-chọn ở dưới. Gắn tiêu đề vào là biến nhịp nghỉ thành một
          mục phải đọc. */}
      <section className="border-t border-ink-line py-nhip">
        <Khung>
          <Reveal>
            <DaiAnhLon />
          </Reveal>
        </Khung>
      </section>



      <section
        id="san-pham"
        className="scroll-mt-24 border-t border-ink-line py-nhip"
      >
        <Khung>
          <TieuDeMang
            // ĐỔI TỪ "Năm cách để *thuộc về* nơi này".
            //
            // Câu cũ đẹp nhưng là câu thơ: nó nói về cảm giác chứ không giúp
            // người đọc chọn. Đứng ngay trên năm thẻ sản phẩm — chỗ người mua
            // đang cần biết mình chọn giữa những gì — thì một tiêu đề gợi cảm
            // xúc làm chậm đúng việc khối này sinh ra để làm.
            tieuDe="Năm dòng sản phẩm, *chọn theo cách sống*"
            dan={
              <p>
                Từ nhà liền kề trong lõi đô thị tới biệt thự đứng riêng bên mặt
                nước. Diện tích lấy từ bộ bản vẽ mặt bằng của chủ đầu tư.
              </p>
            }
            lienKet={{ nhan: "Xem bảng hàng & giá", href: "/quy-can-global-gate-ha-long" }}
          />

          <Reveal delay={140} className="mt-12">
            <DanhSachSanPham />
          </Reveal>
        </Khung>
      </section>

      {/* ======================== TÌM DÒNG PHÙ HỢP ==========================
          Ngay sau khi khách vừa xem qua năm dòng sản phẩm. Đó là lúc câu hỏi
          trong đầu chuyển từ "có những gì" sang "cái nào là của tôi" — hỏi
          đúng lúc đó thì ba câu hỏi là trợ giúp, hỏi sớm hơn thì là cản đường. */}
      <TimCanPhuHop />

      {/* ========================== GIÁ THỰC TRẢ ============================
          Mảng bán hàng thật sự của trang. Đặt SAU phần chứng minh chứ không
          phải trước: đề nghị "để chúng tôi kiểm giá giúp" chỉ có nghĩa với
          người đã tin dự án là thật. */}
      {/* KHỐI 06 — QUỸ CĂN & GIÁ XEM TRƯỚC. Đặt NGAY TRƯỚC khối giá thực trả:
          thấy số thật rồi mới hiểu vì sao "giá thực trả" là một câu chuyện
          khác. Đảo thứ tự thì khối giá thực trả nói về một con số mà người đọc
          chưa từng nhìn thấy. */}
      <QuyCanXemTruoc />

      <GiaThucTra />

      {/* KHỐI VOUCHER ĐÃ CHUYỂN XUỐNG ĐÂY, trước nó nằm ngay dưới Hero.

          Đứng thứ hai trên trang, nó bắt người vừa mở trang phải nghĩ về một
          thứ họ chưa biết là gì. "Chưa có voucher Vin?" chỉ là câu hỏi có
          nghĩa với người ĐÃ biết voucher Vin là gì và đã đi hỏi vài nơi.

          Đặt sau khối giá thực trả thì người đọc vừa được giải thích số tiền
          thực trả gồm những gì — lúc đó câu hỏi về voucher mới có chỗ bám. */}
      {/* KHỐI 03 — MÓC VOUCHER. Đứng ngay sau dải quyết định nhanh, trước cả
          sản phẩm và giá. Lý do đầy đủ ghi trong chính thành phần. */}
      <MocVoucher />

      {/* ========================= QUY HOẠCH (dẫn sang trang) ==================
          Bốn phân khu tiêu biểu kèm ảnh, phần còn lại nằm ở trang riêng. Bản
          cũ nhúng cả sơ đồ tương tác vào đây rồi bỏ trống 900px xung quanh. */}
      <section className="border-t border-ink-line py-nhip">
        <Khung>
          <TieuDeMang
            tieuDe="Chín vịnh và đảo, *một* đô thị"
            dan={
              <p>
                Mỗi vịnh và đảo có một tính cách riêng — thể thao, nghỉ dưỡng,
                hưu trí, lễ hội. Sơ đồ tương tác cho biết từng khu nằm ở đâu và
                giáp với khu nào.
              </p>
            }
            lienKet={{ nhan: "Mở sơ đồ quy hoạch", href: "/quy-hoach" }}
          />

          {/* CHÍN THẺ, KHÔNG PHẢI BỐN — VÀ KHÔNG THẺ NÀO CÓ ẢNH.
              Hai quyết định riêng biệt, hai lý do riêng biệt.

              CHÍN: tiêu đề mảng ghi "Chín vịnh và đảo" rồi bày đúng bốn cái.
              Người đọc đếm được, và cái họ rút ra không phải "còn năm khu nữa
              ở trang khác" mà "trang này nói một đằng bày một nẻo". Dải trượt
              chứa được cả chín mà không cao thêm dòng nào.

              KHÔNG ẢNH: ảnh phân khu đều CẮT RA TỪ CÙNG MỘT TẤM sơ đồ quy
              hoạch — cùng nền hồng tím, cùng nét vẽ, chỉ lệch khung. Bày cạnh
              nhau thì đọc ra "một tấm ảnh lặp chín lần", và tệ hơn: người xem
              tin rằng mình đang nhìn đúng phân khu đó. Đó là một khẳng định
              sai được nói bằng hình.

              Bộ ảnh phối cảnh mới KHÔNG lấp được chỗ này. Một tấm phối cảnh
              phố thương mại là phối cảnh của dự án nói chung; gán nó cho
              "Đảo Pha Lê" là bịa ra một sự thật về nơi cụ thể đó. Chỉ ảnh nào
              chủ đầu tư ghi rõ thuộc phân khu nào mới được dùng ở đây.

              Sơ đồ THẬT — bản tương tác, xem được vị trí giáp ranh — ở
              /quy-hoach, liên kết đã có ngay phía trên. */}
          <Reveal delay={140} className="mt-10">
            <BangTruot>
              {phanKhu.map((khu) => (
                <TheTruot key={khu.ma} co="hep">
                  <Link
                    href={`/phan-khu/${khu.ma}`}
                    className="group flex h-full flex-col border-t border-ink-line pt-5"
                  >
                    <h3 className="font-display text-h3 font-normal transition-colors group-hover:text-jade">
                      {khu.ten}
                    </h3>
                    {khu.diemNhan[0] ? (
                      <p className="mt-2 text-small leading-relaxed text-paper-dim">
                        {khu.diemNhan[0]}
                      </p>
                    ) : null}
                  </Link>
                </TheTruot>
              ))}
            </BangTruot>
          </Reveal>
        </Khung>
      </section>

      {/* ⚠️ KHỐI "ẢNH NỞ RA TOÀN MÀN" TỪNG ĐỨNG Ở ĐÂY — ĐÃ GỠ.
          Một tấm ảnh phủ kín màn hình kèm dòng chữ "Một đô thị mở ra từ mặt
          nước". Đo được: 1.485px trên máy tính, 1.392px trên điện thoại — gần
          hai màn hình điện thoại cho MỘT câu không mang thông tin nào.
          Và tấm ảnh đó là `toan-canh-sang-som`, đúng tấm màn mở đầu vừa chiếu
          cho người xem vài giây trước. Nên nó không chỉ dài, nó còn lặp.
          Muốn có nhịp nghỉ giữa hai mảng thương mại thì mảng "Hồ sơ mở" ngay
          dưới đã làm việc đó, bằng nền sáng và bằng nội dung thật. */}

      {/* ====================== HỒ SƠ MỞ — MẢNG NỀN SÁNG ======================
          Đặt giữa hai mảng thương mại, và vị trí này là chủ ý. Khách vừa được
          gợi ý một dòng sản phẩm, sắp được mời kiểm tra giá — chen vào giữa là
          bằng chứng rằng dự án có thật và hồ sơ mở cho ai cũng xem được.

          Bán → chứng minh → bán. Hai mảng bán hàng dính liền nhau thì mảng thứ
          hai đọc ra như nài nỉ. */}
      <HoSoMinhBach />

      {/* ==================== CÂU HỎI THƯỜNG GẶP — NỀN SÁNG ====================
          Đặt ngay TRƯỚC biểu mẫu, không phải sau. Người sắp điền số điện thoại
          là người còn đúng vài thắc mắc cuối; trả lời xong rồi mới xin số thì
          biểu mẫu bớt giống một bức tường phải vượt qua. */}
      {/* Khối FAQ có cấu trúc đi KÈM thành phần hiển thị, không rời nhau —
          xem ghi chú trong `du-lieu-co-cau-truc.tsx` về việc khai một khối mà
          trang không hiển thị. */}
      <DuLieuFaq />
      <CauHoiThuongGap />

      {/* KHỐI TIỆN ÍCH ĐÃ CHUYỂN SANG `/tien-ich`.

          Nó liệt kê sáu hạng mục kèm diện tích — nội dung tốt, nhưng là nội
          dung của người ĐANG TÌM HIỂU, không phải của người đang quyết định
          mua. Trên trang chủ nó chiếm gần một màn hình ngay giữa phễu, đúng
          chỗ đáng ra phải hỏi tiền và hỏi căn.

          Trang `/tien-ich` đã có đủ nội dung đó và còn nhiều hơn, lại nhắm
          đúng một ý định tìm kiếm riêng. Để ở đó thì cùng một đoạn chữ vừa
          phục vụ được người muốn đọc, vừa không cản người muốn mua. */}

      {/* KHỐI TIN TỨC ĐÃ CHUYỂN SANG `/tin-tuc`.

          Nó tự ẩn khi chưa có bài, nên hôm nay gỡ đi không đổi gì trên màn
          hình. Nhưng đây là ĐÍCH của đường ống đăng bài tự động — nghĩa là
          ngày đường ống chạy, trang chủ tự dài thêm một mảng mà không ai
          quyết định điều đó. Giữ trang chủ ở đúng mười khối là một lựa chọn
          phải bảo vệ trước tương lai, không chỉ trước hiện tại. */}

      {/* ===================== NGƯỜI TƯ VẤN — MẢNG NỀN SÁNG ====================
          Tự ẩn khi `doiNguTuVan` còn trống — xem `data/project.ts`. */}
      <DoiNguTuVan />

      {/* =============================== ĐĂNG KÝ ============================== */}
      <section
        id="dang-ky"
        className="scroll-mt-24 border-t border-ink-line py-nhip"
      >
        <Khung>
          <div className="grid gap-x-12 gap-y-10 md:grid-cols-12">
            <div className="md:col-span-5">
              <h2 className="font-display text-h1 font-normal text-balance">
                {/* "Nhận bảng giá mới nhất" là câu mà tám trang đối thủ cùng
                    dùng, nên nó không hứa gì riêng. Câu này hứa đúng thứ chỉ
                    nơi này làm được: ghép quỹ căn thật với một phương án tính
                    riêng cho người hỏi. */}
                <SplitReveal text="Nhận quỹ căn + *phương án thực trả*" />
              </h2>
              <ClipReveal delay={120}>
                {/* Câu mời hành động, đặt NGAY TRÊN đoạn giải thích. Đây là
                    khối chốt cuối trang chủ — chỗ duy nhất trên cả trang mà
                    người đọc đã đi hết phễu và đang cân nhắc có để lại số hay
                    không. Một câu, nói thẳng việc cần làm. */}
                <p className="mt-6 max-w-md text-lead leading-relaxed text-jade">
                  {chuTron(thongDiepChot.truocKhiQuyetDinh)}
                </p>
                <p className="mt-5 max-w-md text-body leading-relaxed text-paper-dim">
                  Cho tôi biết điều anh/chị đang cân nhắc. Tôi sẽ dựa vào đó
                  để lọc căn, đối chiếu chính sách và xây thêm một phương án
                  thực trả trước khi anh/chị quyết định.
                </p>
                <Link
                  href="/lien-he"
                  className="link-underline mt-6 inline-flex min-h-11 items-center text-label uppercase text-jade"
                >
                  Hoặc xem thông tin liên hệ
                </Link>
              </ClipReveal>
            </div>

            <div className="md:col-span-6 md:col-start-7">
              <Reveal delay={160}>
                <DangKyForm />
              </Reveal>
            </div>
          </div>
        </Khung>
      </section>
    </>
  );
}
