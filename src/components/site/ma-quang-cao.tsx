"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { laTrangNoiBo } from "@/lib/duong-dan";
import type { CuaSoQuangCao } from "@/lib/do-luong";
import type { MaQuangCao } from "@/lib/quan-tri/ma-quang-cao";

function taiMa(src: string): void {
  const the = document.createElement("script");
  the.async = true;
  the.src = src;
  document.head.append(the);
}

function batMa(ma: MaQuangCao): void {
  const w = window as CuaSoQuangCao;
  w.maGoogleAds = ma.googleAds;

  if (ma.metaPixel && !w.fbq) {
    // Bản viết lại đoạn mã mẫu của Meta: xếp lệnh vào hàng đợi cho tới khi
    // `fbevents.js` tải xong. Meta tự ghi PageView khi khách chuyển trang.
    const fbq: NonNullable<CuaSoQuangCao["fbq"]> = (...doiSo) => {
      if (fbq.callMethod) fbq.callMethod(...doiSo);
      else fbq.queue.push(doiSo);
    };
    fbq.queue = [];
    fbq.push = fbq;
    fbq.loaded = true;
    fbq.version = "2.0";
    w.fbq = fbq;
    w._fbq = fbq;
    taiMa("https://connect.facebook.net/en_US/fbevents.js");
    fbq("init", ma.metaPixel);
    fbq("track", "PageView");
  }

  if (ma.googleAds || ma.gtm) w.dataLayer ??= [];

  if (ma.googleAds) {
    const id = ma.googleAds.split("/")[0];
    if (!w.gtag) {
      w.gtag = function gtag() {
        // gtag.js chỉ hiểu chính đối tượng `arguments`, không hiểu mảng thường.
        // eslint-disable-next-line prefer-rest-params
        w.dataLayer!.push(arguments);
      };
      w.gtag("js", new Date());
      taiMa(`https://www.googletagmanager.com/gtag/js?id=${id}`);
    }
    w.gtag("config", id);
  }

  if (ma.gtm) {
    w.dataLayer!.push({ "gtm.start": Date.now(), event: "gtm.js" });
    taiMa(`https://www.googletagmanager.com/gtm.js?id=${ma.gtm}`);
  }
}

let daBat = false;

/**
 * Bật mã quảng cáo mà chủ trang dán ở `/quan-tri`.
 *
 * KHÔNG chạy ở trang quản trị và trang duyệt bài: mã bên thứ ba không có việc
 * gì ở nơi hiện số điện thoại khách. Chưa dán mã nào thì không tải gì cả.
 */
export function MaQuangCaoTrenTrang() {
  const noiBo = laTrangNoiBo(usePathname());

  useEffect(() => {
    if (noiBo || daBat) return;
    daBat = true;
    fetch("/api/ma-do-luong")
      .then((r) => (r.ok ? (r.json() as Promise<MaQuangCao>) : null))
      .then((ma) => ma && batMa(ma))
      // Không đo được thì thôi, không được làm phiền khách.
      .catch(() => undefined);
  }, [noiBo]);

  return null;
}
