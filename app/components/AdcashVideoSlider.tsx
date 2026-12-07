"use client";

import { useEffect } from "react";

export default function AdcashVideoSlider() {
  useEffect(() => {
    const existing = document.getElementById("aclib");

    const runSlider = () => {
      const aclib = (window as any).aclib;

      if (aclib && typeof aclib.runVideoSlider === "function") {
        aclib.runVideoSlider({
          zoneId: "12520506",
        });
      }
    };

    if (existing) {
      if ((window as any).aclib) {
        runSlider();
      } else {
        existing.addEventListener("load", runSlider);
      }

      return () => {
        existing.removeEventListener("load", runSlider);
      };
    }

    const script = document.createElement("script");

    script.id = "aclib";
    script.type = "text/javascript";
    script.src = "//acscdn.com/script/aclib.js";
    script.async = true;

    script.onload = runSlider;

    document.head.appendChild(script);

    return () => {
      script.removeEventListener("load", runSlider);
    };
  }, []);

  return null;
}
