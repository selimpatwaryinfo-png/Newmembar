"use client";
import { useEffect, useLayoutEffect, useRef } from "react";

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

// লেখা সবসময় এক লাইনে: জায়গায় না ধরলে আসল মাপ দেখে ফন্ট ছোট করে।
// JS চালুর আগে globals.css-এর --em হিসাবটা কাজ করে।
export default function FitLine({ as: Tag = "div", className, em, max, wide, children }: {
  as?: "div" | "h1" | "b"; className?: string; em: number; max: number; wide?: number; children: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement & HTMLHeadingElement>(null);

  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fit = () => {
      let size = wide && window.innerWidth >= 560 ? wide : max;
      el.style.fontSize = `${size}px`;
      for (let i = 0; i < 6 && el.scrollWidth > el.clientWidth && size > 6; i++) {
        size = Math.max(6, Math.floor(size * (el.clientWidth / el.scrollWidth) * 10 - 1) / 10);
        el.style.fontSize = `${size}px`;
      }
    };
    fit();
    const ro = new ResizeObserver(fit);
    if (el.parentElement) ro.observe(el.parentElement);
    document.fonts?.ready.then(fit);
    return () => ro.disconnect();
  }, [children, em, max, wide]);

  return <Tag ref={ref} className={className} style={{ "--em": em } as React.CSSProperties}>{children}</Tag>;
}
