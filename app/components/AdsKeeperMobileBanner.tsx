"use client";

import Script from "next/script";

declare global {
  interface Window {
    _mgq?: unknown[];
  }
}

export default function AdsKeeperMobileBanner() {
  return (
    <div className="md:hidden my-8 w-full">

      {/* 2144844 - 300x250 #1 */}
      <div className="w-full mb-8">
        <div
          data-type="_mgwidget"
          data-widget-id="2144844"
          style={{
            width: "100%",
          }}
        />
        <Script id="adskeeper-init-2144844-1" strategy="afterInteractive">
          {`
            (function(w,q){
              w[q]=w[q]||[];
              w[q].push(["_mgc.load"]);
            })(window,"_mgq");
          `}
        </Script>
      </div>

      {/* 2144999 - 2x2 */}
      <div className="w-full mb-8">
        <div
          data-type="_mgwidget"
          data-widget-id="2144999"
          style={{
            width: "100%",
          }}
        />
        <Script id="adskeeper-init-2144999" strategy="afterInteractive">
          {`
            (function(w,q){
              w[q]=w[q]||[];
              w[q].push(["_mgc.load"]);
            })(window,"_mgq");
          `}
        </Script>
      </div>

      {/* 2145171 - 300x250 #2 */}
      <div className="w-full">
        <div
          data-type="_mgwidget"
          data-widget-id="2145171"
          style={{
            width: "100%",
          }}
        />
        <Script id="adskeeper-init-2145171" strategy="afterInteractive">
          {`
            (function(w,q){
              w[q]=w[q]||[];
              w[q].push(["_mgc.load"]);
            })(window,"_mgq");
          `}
        </Script>
      </div>

      {/* AdsKeeper Loader - only once */}
      <Script
        src="https://jsc.adskeeper.com/site/1117875.js"
        strategy="afterInteractive"
      />

    </div>
  );
}
