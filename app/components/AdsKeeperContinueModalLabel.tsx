"use client";

import { useEffect } from "react";

declare global {
  interface Window {
    _mgq?: unknown[];
  }
}

export default function AdsKeeperContinueModalLabel() {
  useEffect(() => {
    window._mgq = window._mgq || [];
    window._mgq.push(["_mgc.load"]);
  }, []);

  return (
    <>
      <style jsx global>{`
        [data-widget-id="2145605"] [class*="header"],
        [data-widget-id="2145605"] [class*="head"],
        [data-widget-id="2145605"] [class*="top"],
        [data-widget-id="2145605"] [class*="bar"] {
          position: relative !important;
        }
        [data-widget-id="2145605"] [class*="header"]::before,
        [data-widget-id="2145605"] [class*="head"]::before,
        [data-widget-id="2145605"] [class*="top"]::before,
        [data-widget-id="2145605"] [class*="bar"]::before {
          content: "繼續閱讀";
          position: absolute;
          left: 14px;
          top: 50%;
          transform: translateY(-50%);
          font-size: 15px;
          font-weight: 700;
          color: #111827;
          pointer-events: none;
          z-index: 2147483647;
        }
      `}</style>
      <div data-type="_mgwidget" data-widget-id="2145605" />
    </>
  );
}
