"use client";

import Script from "next/script";

declare global {
  interface Window {
    _mgq?: unknown[];
  }
}

export default function AdsKeeperMobileBanner() {
  return (
    <div className="md:hidden">
      {/* 300x250 Banner - Widget 2144844 */}
      <div className="my-8 flex justify-center">
        <div
          data-type="_mgwidget"
          data-widget-id="2144844"
          style={{ width: "300px", minHeight: "250px" }}
        />
      </div>

      <Script
        src="https://jsc.adskeeper.com/site/1117875.js"
        strategy="afterInteractive"
      />

      <Script id="adskeeper-mobile-banner-init" strategy="afterInteractive">
        {`
          (function(w,q){
            w[q]=w[q]||[];
            w[q].push(["_mgc.load"]);
          })(window,"_mgq");
        `}
      </Script>

      {/* 2欄 x 2行 - Widget 2144999 */}
      <div className="my-8 flex justify-center">
        <div
          data-type="_mgwidget"
          data-widget-id="2144999"
        />
      </div>

      <Script id="adskeeper-mobile-grid-init" strategy="afterInteractive">
        {`
          (function(w,q){
            w[q]=w[q]||[];
            w[q].push(["_mgc.load"]);
          })(window,"_mgq");
        `}
      </Script>
    </div>
  );
}
