"use client";

import { usePathname } from "next/navigation";
import { ViewTransition, type ReactNode } from "react";
import { laTrangNoiBo } from "@/lib/duong-dan";

/**
 * Lớp chuyển cảnh giữa các trang, tắt ở trang quản trị.
 *
 * Ở đó mỗi lần bấm Lưu hay Khoá là nội dung đổi, và cả trang mờ đi hiện lại
 * như vừa chuyển trang.
 */
export function ChuyenCanhTrang({ children }: { children: ReactNode }) {
  const noiBo = laTrangNoiBo(usePathname());
  return (
    <ViewTransition name="trang" default={noiBo ? "none" : "auto"}>
      {children}
    </ViewTransition>
  );
}
