"use client";
import { useDemo } from "@/lib/demo-store";
export function Toast() {
  const { toastMsg } = useDemo();
  if (!toastMsg) return null;
  return (
    <div className="animate-fadein fixed bottom-6 left-1/2 z-[60] -translate-x-1/2 rounded-full border border-line bg-[#1d1d22] px-5 py-3 text-sm font-semibold shadow-2xl">{toastMsg}</div>
  );
}
