import React from "react";

interface SyamLogoProps {
  name?: string;
  subtitle?: string;
  logoSrc?: string;
  theme?: "light" | "dark";
  size?: "sm" | "md" | "lg";
}

export function SyamLogo({
  name = "Syam Rasoi",
  subtitle = "Pure Veg Kitchen",
  logoSrc = "/images/logo.jpg",
  theme = "dark",
  size = "md"
}: SyamLogoProps) {
  const emblemPx = size === "lg" ? 56 : size === "sm" ? 40 : 48;
  const titleSize = size === "lg" ? "1.65rem" : size === "sm" ? "1.22rem" : "1.4rem";
  const textColor = theme === "light" ? "#ffffff" : "#0f172a";
  const subColor = theme === "light" ? "rgba(248, 245, 238, 0.78)" : "#64748b";

  return (
    <span className="syam-logo" style={{ display: "inline-flex", alignItems: "center", gap: "0.7rem" }}>
      <span
        style={{
          width: emblemPx,
          height: emblemPx,
          borderRadius: "50%",
          overflow: "hidden",
          background: "#fff",
          border: "2px solid #e89b3c",
          boxShadow: "0 4px 14px rgba(0, 0, 0, 0.18)",
          flexShrink: 0,
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center"
        }}
      >
        <img
          src={logoSrc}
          alt={`${name} logo`}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      </span>

      <span style={{ display: "flex", flexDirection: "column", lineHeight: 1.08, textAlign: "left" }}>
        <span
          style={{
            fontFamily: "var(--font-display), Georgia, serif",
            fontSize: titleSize,
            fontWeight: 700,
            letterSpacing: "0.01em",
            color: textColor
          }}
        >
          {name}
        </span>
        <span
          style={{
            fontSize: "0.66rem",
            fontWeight: 700,
            textTransform: "uppercase",
            letterSpacing: "0.14em",
            color: subColor
          }}
        >
          {subtitle}
        </span>
      </span>
    </span>
  );
}
