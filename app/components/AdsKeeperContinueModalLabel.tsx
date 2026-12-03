"use client";

import { useEffect } from "react";

declare global {
  interface Window {
    _mgq?: unknown[];
  }
}

const SHADOW_STYLE_ID = "mg-continue-reading-shadow-style";
const SHADOW_CSS = `
  .mgExitStoryHeader {
    position: relative !important;
  }
  .mgExitStoryHeader::before {
    content: "繼續閱讀";
    position: absolute;
    left: 16px;
    top: 50%;
    transform: translateY(-50%);
    font-size: 20px;
    font-weight: 700;
    letter-spacing: 0.5px;
    color: #111827;
    line-height: 1;
    pointer-events: none;
    z-index: 2147483647;
  }
`;

export default function AdsKeeperContinueModalLabel() {
  useEffect(() => {
    const injectIntoShadow = () => {
      const host = document.querySelector('[data-widget-id="2145605"]');
      const sr = host?.shadowRoot;
      if (!sr) return false;
      if (!sr.getElementById(SHADOW_STYLE_ID)) {
        const style = document.createElement("style");
        style.id = SHADOW_STYLE_ID;
        style.textContent = SHADOW_CSS;
        sr.appendChild(style);
      }
      return true;
    };

    const pushLoad = () => {
      window._mgq = window._mgq || [];
      window._mgq.push(["_mgc.load"]);
      injectIntoShadow();
    };

    pushLoad();
    const t1 = window.setTimeout(pushLoad, 800);
    const t2 = window.setTimeout(pushLoad, 2000);

    const observer = new MutationObserver(() => {
      injectIntoShadow();
    });
    observer.observe(document.body, { childList: true, subtree: true });

    const pollId = window.setInterval(() => {
      injectIntoShadow();
    }, 500);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearInterval(pollId);
      observer.disconnect();
    };
  }, []);

  return <div data-type="_mgwidget" data-widget-id="2145605" />;
}
