"use client";

import { useEffect, useState } from "react";
import { generateQrSvg } from "@/lib/qr";

interface QrCodeSvgProps {
  value: string;
  size?: number;
}

export function QrCodeSvg({ value, size = 160 }: QrCodeSvgProps) {
  const [svg, setSvg] = useState<string>("");

  useEffect(() => {
    let active = true;
    generateQrSvg(value, size)
      .then((markup) => {
        if (active) setSvg(markup);
      })
      .catch((err) => {
        console.error("QR generation error:", err);
      });
    return () => {
      active = false;
    };
  }, [value, size]);

  if (!svg) {
    return (
      <div
        style={{
          width: size,
          height: size,
          display: "grid",
          placeItems: "center",
          background: "#f1f5f9",
          fontSize: "0.75rem",
          color: "#64748b"
        }}
      >
        Generating QR…
      </div>
    );
  }

  return (
    <div
      style={{ width: size, height: size, marginInline: "auto" }}
      aria-label={`QR Code for ${value}`}
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}
