"use client";

import Script from "next/script";

export default function AdcashVideoSlider() {
  return (
    <Script
      id="aclib"
      src="//acscdn.com/script/aclib.js"
      strategy="afterInteractive"
      onReady={() => {
        const aclib = (window as any).aclib;

        if (aclib && typeof aclib.runVideoSlider === "function") {
          aclib.runVideoSlider({
            zoneId: "12520506",
          });
        } else {
          console.error("Adcash: runVideoSlider 不存在");
        }
      }}
    />
  );
}
