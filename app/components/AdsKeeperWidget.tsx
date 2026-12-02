"use client";

import Script from "next/script";

declare global {
  interface Window {
    _mgq?: unknown[];
  }
}

export default function AdsKeeperWidget() {
  return (
    <>
      <div data-type="_mgwidget" data-widget-id="2143734" />

      <Script
        src="https://jsc.adskeeper.com/site/1117875.js"
        strategy="afterInteractive"
        onLoad={() => {
          window._mgq = window._mgq || [];
          window._mgq.push(["_mgload"]);
        }}
      />
    </>
  );
}
