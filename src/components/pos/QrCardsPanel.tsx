"use client";

import { useEffect, useState } from "react";
import type { RestaurantSettings } from "@/types/restaurant";
import { QrCodeSvg } from "../QrCodeSvg";
import { SyamLogo } from "../SyamLogo";

interface QrCardsPanelProps {
  settings: RestaurantSettings;
}

export function QrCardsPanel({ settings }: QrCardsPanelProps) {
  const [baseUrl, setBaseUrl] = useState(`https://${settings.domain || "syamrasoi.in"}`);
  const [tableCount, setTableCount] = useState(8);

  useEffect(() => {
    if (typeof window !== "undefined" && window.location.protocol.startsWith("http")) {
      setBaseUrl(window.location.origin);
    } else if (settings.domain) {
      setBaseUrl(`https://${settings.domain}`);
    }
  }, [settings.domain]);

  const cleanOrigin = (baseUrl.trim() || "https://syamrasoi.in")
    .split("#")[0]
    .split("?")[0]
    .replace(/\/menu\/?$/, "")
    .replace(/\/+$/, "");
  const safeCount = Math.max(1, Math.min(30, tableCount || 8));

  return (
    <>
      <div className="pos-card no-print">
        <div className="pos-card-title">
          <span>Table QR Code Menu Generator</span>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => window.print()}
          >
            Print Table QR Cards
          </button>
        </div>

        <div
          className="meta-grid"
          style={{ gridTemplateColumns: "2fr 1fr", alignItems: "end", marginBottom: 0 }}
        >
          <div className="field">
            <label htmlFor="qrBaseUrl">Website Origin URL (Scans directly into /menu)</label>
            <input
              id="qrBaseUrl"
              type="url"
              className="pos-input"
              value={baseUrl}
              onChange={(e) => setBaseUrl(e.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="qrTableCount">Number of Tables (1–30)</label>
            <input
              id="qrTableCount"
              type="number"
              className="pos-input"
              min={1}
              max={30}
              value={tableCount}
              onChange={(e) => setTableCount(Number(e.target.value) || 1)}
            />
          </div>
        </div>
      </div>

      <div className="qr-grid">
        {Array.from({ length: safeCount }, (_, idx) => idx + 1).map((num) => (
          <div key={num} className="qr-tent-card">
            <div style={{ marginBottom: "0.4rem" }}>
              <SyamLogo
                name={settings.name}
                subtitle="100% Pure Veg"
                logoSrc={settings.logoUrl || "/images/logo.jpg"}
                theme="dark"
                size="sm"
              />
            </div>
            <div className="qr-tent-sub">Scan for Digital Menu</div>
            <QrCodeSvg value={`${cleanOrigin}/menu?table=${num}`} size={170} />
            <div className="qr-tent-table">TABLE {num}</div>
            <div style={{ fontSize: "0.72rem", color: "var(--ink-muted)", marginTop: "0.45rem" }}>
              Point phone camera to open menu
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
