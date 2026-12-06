"use client";

import Script from "next/script";

export default function HilltopAdsVideoSlider() {
  return (
    <Script
      id="hilltopads-video-slider-7697581"
      strategy="afterInteractive"
      dangerouslySetInnerHTML={{
        __html: `
(function(adz){
  var d = document,
      s = d.createElement('script'),
      l = d.currentScript || d.scripts[d.scripts.length - 1];
  s.settings = adz || {};
  s.src = "//embellishedcoffee.com/bvX.VrskdRGwlL0DY/WMc_/cefmY9NuHZKUylHkLPVTMcb2uOkTMcV1VO/DNEmtYNuz/Y/5ON/zgU/4lNGQy";
  s.async = true;
  s.referrerPolicy = "no-referrer-when-downgrade";
  l.parentNode.insertBefore(s, l);
})({});
        `,
      }}
    />
  );
}
