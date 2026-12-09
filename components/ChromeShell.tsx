"use client";

import { ReactNode, useEffect } from "react";
import { usePathname } from "next/navigation";

interface ChromeShellProps {
  header: ReactNode;
  footer: ReactNode;
  children: ReactNode;
}

export default function ChromeShell({ header, footer, children }: ChromeShellProps) {
  const pathname = usePathname();
  const isEmbed = pathname?.startsWith("/embed");

  useEffect(() => {
    if (isEmbed || typeof document === "undefined") return;
    if (document.getElementById("adsbygoogle-init")) return;

    const script = document.createElement("script");
    script.id = "adsbygoogle-init";
    script.async = true;
    script.src =
      "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-9187153323911677";
    script.crossOrigin = "anonymous";
    document.head.appendChild(script);
  }, [isEmbed]);

  if (isEmbed) {
    return <main className="min-h-screen">{children}</main>;
  }

  return (
    <>
      {header}
      <main className="min-h-screen">{children}</main>
      {footer}
    </>
  );
}
