"use client";

import Script from "next/script";

declare global {
  interface Window {
    _mgq?: unknown[];
  }
}

export default function AdsKeeperMobileBanner() {
  return (
    <div className="md:hidden my-8 flex justify-center">
      <div
        data-type="_mgwidget"
        data-widget-id="2144844"
        style={{ width: "300px", minHeight: "250px" }}
      />

      <Script
        src="https://jsc.adskeeper.com/site/1117875.js"
        strategy="afterInteractive"
        onLoad={() => {
          window._mgq = window._mgq || [];
          window._mgq.push(["_mgc.load"]);
        }}
      />
    </div>
  );
}
