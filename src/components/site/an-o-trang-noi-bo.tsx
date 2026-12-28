"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { laTrangNoiBo } from "@/lib/duong-dan";

/** Giấu phần dành cho khách (chân trang, thanh Gọi/Zalo) ở trang quản trị. */
export function AnOTrangNoiBo({ children }: { children: ReactNode }) {
  return laTrangNoiBo(usePathname()) ? null : children;
}
