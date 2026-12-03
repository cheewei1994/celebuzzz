"use client";

import { useEffect } from "react";

declare global {
  interface Window {
    _mgq?: unknown[];
  }
}

export default function AdsKeeperContinueModalLabel() {
  useEffect(() => {
    const pushLoad = () => {
      window._mgq = window._mgq || [];
      window._mgq.push(["_mgc.load"]);
    };

    pushLoad();
    const t1 = window.setTimeout(pushLoad, 800);
    const t2 = window.setTimeout(pushLoad, 2000);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, []);

  return (
    <>
      <style jsx global>{`
        .把頂部列CLASS換成這裡 {
          position: relative !important;
        }
        .把頂部列CLASS換成這裡::before {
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
