"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

interface ScrollHeroVideoProps {
  restaurantName: string;
  videoSrc?: string;
  zomatoHref: string;
  swiggyHref: string;
  tableParam: string | null;
}

const TOTAL_FRAMES = 64;

function frameSrc(index: number): string {
  const num = String(Math.min(TOTAL_FRAMES, Math.max(1, index + 1))).padStart(3, "0");
  return `/frames/hero/frame-${num}.jpg`;
}

export function ScrollHeroVideo({
  restaurantName,
  zomatoHref,
  swiggyHref,
  tableParam
}: ScrollHeroVideoProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const framesRef = useRef<Array<HTMLImageElement | null>>(new Array(TOTAL_FRAMES).fill(null));
  const targetFrameRef = useRef(0);
  const smoothedFrameRef = useRef(0);
  const lastDrawnIdxRef = useRef(-1);

  const [canvasReady, setCanvasReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");

    const drawNearestFrame = (desiredIdx: number) => {
      if (!canvas || !ctx) return;
      const clamped = Math.max(0, Math.min(TOTAL_FRAMES - 1, desiredIdx));
      let img = framesRef.current[clamped];

      if (!img || !img.complete || img.naturalWidth === 0) {
        for (let offset = 1; offset < TOTAL_FRAMES; offset++) {
          const left = clamped - offset >= 0 ? framesRef.current[clamped - offset] : null;
          if (left && left.complete && left.naturalWidth > 0) {
            img = left;
            break;
          }
          const right = clamped + offset < TOTAL_FRAMES ? framesRef.current[clamped + offset] : null;
          if (right && right.complete && right.naturalWidth > 0) {
            img = right;
            break;
          }
        }
      }

      if (img && img.complete && img.naturalWidth > 0) {
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        lastDrawnIdxRef.current = clamped;
      }
    };

    const loadFrame = (idx: number) => {
      const img = new window.Image();
      img.decoding = "async";
      img.onload = () => {
        if (cancelled) return;
        framesRef.current[idx] = img;
        if (idx === 0) {
          setCanvasReady(true);
          drawNearestFrame(0);
        }
      };
      img.src = frameSrc(idx);
    };

    loadFrame(0);
    for (let i = 1; i < TOTAL_FRAMES; i++) {
      loadFrame(i);
    }

    const updateScrollTarget = () => {
      const track = trackRef.current;
      if (!track) return;
      const rect = track.getBoundingClientRect();
      const scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
      const raw = -rect.top / scrollable;
      const clamped = Math.max(0, Math.min(1, raw));
      targetFrameRef.current = clamped * (TOTAL_FRAMES - 1);
    };

    let rafId = 0;
    const tick = () => {
      const target = targetFrameRef.current;
      const current = smoothedFrameRef.current;
      const next = current + (target - current) * 0.24;
      smoothedFrameRef.current = Math.abs(target - next) < 0.01 ? target : next;

      const desiredIdx = Math.round(smoothedFrameRef.current);
      if (desiredIdx !== lastDrawnIdxRef.current) {
        drawNearestFrame(desiredIdx);
      }
      rafId = window.requestAnimationFrame(tick);
    };

    updateScrollTarget();
    window.addEventListener("scroll", updateScrollTarget, { passive: true });
    window.addEventListener("resize", updateScrollTarget, { passive: true });
    rafId = window.requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      window.removeEventListener("scroll", updateScrollTarget);
      window.removeEventListener("resize", updateScrollTarget);
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <section className="hero-scroll-track" ref={trackRef} aria-label="Hero showcase">
      <div className="scroll-hero-sticky">
        {/* Full-Screen Smooth 60fps Scroll-Scrubbed Pan Canvas */}
        <div className="scroll-hero-bg-layer" aria-hidden="true">
          <canvas
            ref={canvasRef}
            width={1280}
            height={720}
            className={`scroll-hero-full-canvas ${canvasReady ? "is-ready" : ""}`}
          />
          {!canvasReady && (
            <img
              src="/frames/hero/frame-001.jpg"
              alt=""
              className="scroll-hero-full-fallback"
            />
          )}
          <div className="scroll-hero-full-vignette" />
        </div>

        {/* Centered Glowing Typography & Actions Over the Full-Screen Video */}
        <div className="container scroll-hero-center-overlay">
          {tableParam && (
            <div className="table-welcome-pill">
              <span className="veg-mark" aria-hidden="true" />
              Table {tableParam} •{" "}
              <Link href={`/menu?table=${tableParam}`} style={{ textDecoration: "underline" }}>
                Open QR Menu
              </Link>
            </div>
          )}

          <h1 className="scroll-hero-title scroll-hero-title-glow">
            <span className="scroll-hero-kicker">Welcome to</span>
            <span className="scroll-hero-brand">{restaurantName}</span>
          </h1>

          <p className="scroll-hero-tagline">
            Freshly tossed &amp; slow-simmered pure vegetarian flavours, crafted fresh every day.
          </p>

          <div className="edem-hero-actions scroll-hero-actions-centered">
            <Link href="/menu" className="edem-btn-primary-outline">
              Digital Menu
            </Link>
            <a
              className="edem-btn-subtle-outline"
              href={zomatoHref}
              target="_blank"
              rel="noopener noreferrer"
            >
              Zomato ↗
            </a>
            <a
              className="edem-btn-subtle-outline"
              href={swiggyHref}
              target="_blank"
              rel="noopener noreferrer"
            >
              Swiggy ↗
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
