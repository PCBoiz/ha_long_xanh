// Chạy THẬT `trien-khai.sh` + `tu-cap-nhat.sh` trên một kho git tạm, với docker,
// curl và crontab giả. Không đụng Docker, mạng hay crontab của máy đang chạy.
//
// VÌ SAO CẦN: hai script này tự thay trang đang bán hàng lúc không ai xem. Câu
// "bản hỏng thì tự quay về bản trước" chỉ đáng tin khi đã nhìn thấy nó quay về.
import { execFileSync, spawnSync } from "node:child_process";
import { chmodSync, copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

if (spawnSync("bash", ["-c", "command -v flock && command -v git"]).status !== 0) {
  console.log("✓ Bỏ qua: máy này không có flock (script chỉ chạy trên máy chủ Linux).");
  process.exit(0);
}

const tam = mkdtempSync(join(tmpdir(), "kiem-may-chu-"));
const nguon = join(tam, "nguon");
const may = join(tam, "may-chu");
const bin = join(tam, "bin");
const TT = join(tam, "tt"); // trạng thái của docker/crontab giả
for (const d of [nguon, bin, TT]) mkdirSync(d);

const lenh = (ten, than) => {
  writeFileSync(join(bin, ten), `#!/usr/bin/env bash\n${than}\n`);
  chmodSync(join(bin, ten), 0o755);
};
// Ảnh giả = nội dung tệp tag-*. Hộp chứa đang chạy = tệp `chay`. Ảnh tên "hong"
// thì không trả lời, đúng như một bản dựng được mà không chạy được.
lenh("docker", `
T="${TT}"; echo "$*" >> "$T/goi"
case "$*" in
  "compose ps -q web") [[ -f $T/chay ]] && echo hop1 ;;
  inspect*) cat $T/chay ;;
  "image inspect halongxanh-web:truoc") [[ -f $T/tag-truoc ]] ;;
  "tag halongxanh-web:truoc halongxanh-web:hien-tai") cp $T/tag-truoc $T/tag-hien-tai ;;
  tag*halongxanh-web:truoc) echo "$2" > $T/tag-truoc ;;
  "compose exec -T caddy cat /etc/caddy/Caddyfile") cat $T/caddy-dang-gan ;;
  "compose up -d --no-deps --force-recreate caddy") cp Caddyfile $T/caddy-dang-gan; echo 2 > $T/caddy-dang-khoi-dong ;;
  "compose build") cat noi-dung > $T/tag-hien-tai ;;
  "compose up"*) [[ -f $T/caddy-dang-gan ]] || cp Caddyfile $T/caddy-dang-gan
    cp $T/tag-hien-tai $T/chay; echo "$PHIEN_BAN" > $T/phien-ban ;;
  *".env ]"*) exit 1 ;;
  "compose exec -T web node"*) [[ "$(cat $T/chay)" != hong ]] ;;
esac`);
// Caddy vừa dựng lại thì hai lần gọi đầu bị từ chối, như ngoài đời.
lenh("curl", `
cho="$(cat "${TT}/caddy-dang-khoi-dong" 2>/dev/null || echo 0)"
if [[ "$*" == *http_code* && "$cho" -gt 0 ]]; then echo $((cho - 1)) > "${TT}/caddy-dang-khoi-dong"; printf 000; exit 7; fi
case "$*" in *http_code*) printf 200 ;; *robots*) echo "GPTBot" ;; esac`);
lenh("crontab", `if [[ "$1" == "-l" ]]; then cat "${TT}/cron" 2>/dev/null; else cat > "${TT}/cron"; fi`);
lenh("sleep", "exit 0");

const moiTruong = { ...process.env, PATH: `${bin}:${process.env.PATH}` };
const git = (o, ...ts) =>
  execFileSync("git", ["-c", "user.name=k", "-c", "user.email=k@k", "-c", "commit.gpgsign=false", ...ts], { cwd: o, encoding: "utf8" }).trim();
const chay = (tep) => spawnSync("bash", [join(may, tep)], { cwd: may, env: moiTruong, encoding: "utf8" });
const doc = (t) => (existsSync(join(TT, t)) ? readFileSync(join(TT, t), "utf8").trim() : "");
const soLanDung = () => doc("goi").split("\n").filter((d) => d === "compose build").length;
const banMoi = (noiDung) => {
  writeFileSync(join(nguon, "noi-dung"), `${noiDung}\n`);
  git(nguon, "commit", "-qam", noiDung);
  return git(nguon, "rev-parse", "HEAD");
};

let hong = 0;
let tong = 0;
function kiem(ten, dat, them = "") {
  tong++;
  if (!dat) hong++;
  console.log(`${dat ? "  ok  " : "  HỎNG"} ${ten}${dat ? "" : `\n${them}`}`);
}

try {
  git(nguon, "init", "-qb", "main");
  mkdirSync(join(nguon, "scripts"));
  for (const t of ["trien-khai.sh", "tu-cap-nhat.sh", "canh-trang.sh", "Caddyfile", ".gitignore", "scripts/kiem-use-server.mjs"]) {
    copyFileSync(t, join(nguon, t));
  }
  mkdirSync(join(nguon, "src"));
  writeFileSync(join(nguon, "src", "x.ts"), '"use server";\nexport async function x() {}\n');
  writeFileSync(join(nguon, "noi-dung"), "ban-1\n");
  git(nguon, "add", "-A");
  git(nguon, "commit", "-qm", "ban-1");
  git(tam, "clone", "-q", nguon, may);
  const env = (tuDong) =>
    writeFileSync(
      join(may, ".env"),
      `TEN_MIEN=vi-du.test\nTEN_MIEN_PHU=vi-du2.test\nEMAIL_SSL=a@b.c\nNEXT_PUBLIC_SITE_URL=https://vi-du.test\nDATABASE_URL=x\nINGEST_TOKEN=x\nNEXT_PUBLIC_CHO_LAP_CHI_MUC=1\nTU_CAP_NHAT=${tuDong}\n`,
    );
  env(1);
  writeFileSync(join(TT, "cron"), "0 3 * * * /viec/khac.sh\n");

  let r = chay("trien-khai.sh");
  kiem("lần chạy tay đầu tiên lên được", r.status === 0 && doc("chay") === "ban-1", r.stdout + r.stderr);
  kiem("đặt lịch tự cập nhật và canh trang, giữ nguyên việc khác trong crontab",
    /khac\.sh/.test(doc("cron")) && /tu-cap-nhat\.sh/.test(doc("cron")) && /canh-trang\.sh/.test(doc("cron")), doc("cron"));

  chay("tu-cap-nhat.sh");
  kiem("không có bản mới thì không dựng lại", soLanDung() === 1);

  const ban2 = banMoi("ban-2");
  chay("tu-cap-nhat.sh");
  const nhatKy = () => readFileSync(join(may, ".tu-cap-nhat.log"), "utf8");
  kiem("có bản mới thì tự lên", doc("chay") === "ban-2", nhatKy());
  kiem("trang báo đúng mã bản đang chạy", doc("phien-ban") === ban2.slice(0, 7), doc("phien-ban"));
  kiem("chạy nhiều lần không nhân đôi dòng lịch", doc("cron").split("\n").length === 3, doc("cron"));

  banMoi("hong");
  chay("tu-cap-nhat.sh");
  kiem("bản mới không trả lời thì tự quay về bản trước", doc("chay") === "ban-2", nhatKy());
  kiem("sau khi quay về vẫn báo mã của bản cũ", doc("phien-ban") === ban2.slice(0, 7), doc("phien-ban"));
  for (let i = 0; i < 4; i++) chay("tu-cap-nhat.sh");
  kiem("bản hỏng chỉ thử ba lần rồi dừng", soLanDung() === 5, `${soLanDung()} lần dựng`);
  kiem("thử lại nhiều lần vẫn không đánh mất bản tốt", doc("chay") === "ban-2");

  banMoi("ban-4");
  chay("tu-cap-nhat.sh");
  kiem("có bản sửa thì tự lên lại", doc("chay") === "ban-4", nhatKy());

  const giu = spawnSync("bash", ["-c", `exec 9>"${may}/.khoa-trien-khai"; flock -n 9; bash "${may}/trien-khai.sh"; exit $?`], { env: moiTruong });
  kiem("đang có lần triển khai khác thì không chen vào", giu.status === 75, String(giu.status));

  // Docker gắn Caddyfile theo tệp, `git pull` thay tệp mới: hộp chứa Caddy vẫn cầm
  // bản cũ cho tới khi được dựng lại. Thiếu bước đó, HSTS từng vắng ba tháng.
  const soLanDungCaddy = () => doc("goi").split("\n").filter((d) => d.includes("--force-recreate caddy")).length;
  kiem("Caddyfile không đổi thì không dựng lại Caddy", soLanDungCaddy() === 0, doc("goi"));
  writeFileSync(join(nguon, "Caddyfile"), readFileSync(join(nguon, "Caddyfile"), "utf8") + "# doi\n");
  banMoi("ban-caddy");
  chay("tu-cap-nhat.sh");
  kiem("Caddyfile đổi thì Caddy nhận được bản mới",
    soLanDungCaddy() === 1 && readFileSync(join(TT, "caddy-dang-gan"), "utf8") === readFileSync(join(may, "Caddyfile"), "utf8"), nhatKy());
  kiem("Caddy khởi động chậm vài giây thì không quay về bản cũ oan", doc("chay") === "ban-caddy", nhatKy());

  env(0);
  banMoi("ban-5");
  chay("tu-cap-nhat.sh");
  kiem("TU_CAP_NHAT=0 thì không tự lên", doc("chay") === "ban-caddy");
  r = chay("trien-khai.sh");
  kiem("chạy tay vẫn lên, và gỡ dòng lịch tự cập nhật", doc("chay") === "ban-5" && !/tu-cap-nhat/.test(doc("cron")), r.stdout + r.stderr);
} finally {
  rmSync(tam, { recursive: true, force: true });
}

console.log(hong ? `✗ ${hong}/${tong} hỏng` : `✓ ${tong}/${tong} đạt`);
process.exit(hong ? 1 : 0);
