"use client";

import { useEffect } from "react";

declare global {
  interface Window {
    _mgq?: unknown[];
  }
}

const SHADOW_STYLE_ID = "mg-continue-reading-shadow-style";
const WIDGET_2146234_ID = "mg-injected-2146234-wrap";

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
  #${WIDGET_2146234_ID} {
    width: 100%;
    margin: 12px 0;
  }
`;

export default function AdsKeeperContinueModalLabel() {
  useEffect(() => {
    const pushLoad = () => {
      window._mgq = window._mgq || [];
      window._mgq.push(["_mgc.load"]);
    };

    const syncShadow = () => {
      const host = document.querySelector('[data-widget-id="2145605"]');
      const sr = host?.shadowRoot;
      if (!sr) return;

      if (!sr.getElementById(SHADOW_STYLE_ID)) {
        const style = document.createElement("style");
        style.id = SHADOW_STYLE_ID;
        style.textContent = SHADOW_CSS;
        sr.appendChild(style);
      }

      if (sr.getElementById(WIDGET_2146234_ID)) return;

      const hitText = [...sr.querySelectorAll("*")].find(
        (el) =>
          el.children.length === 0 &&
          (el.textContent || "").includes("連洗6次澡")
      );

      let targetCard: Element | null = null;
      if (hitText) {
        let cur: Element | null = hitText.parentElement;
        while (cur && cur !== sr.host) {
          const r = cur.getBoundingClientRect();
          if (cur.querySelector("img") && r.height > 120 && r.height < 420) {
            targetCard = cur;
            break;
          }
          cur = cur.parentElement;
        }
      }

      if (!targetCard) {
        const imgs = [...sr.querySelectorAll("img")].filter((img) => {
          const r = img.getBoundingClientRect();
          return r.width > 120 && r.height > 80;
        });
        const firstImgCard = imgs[0]?.parentElement;
        if (firstImgCard && firstImgCard.parentElement) {
          targetCard = firstImgCard;
        }
      }

      if (targetCard && targetCard.parentElement) {
        const wrap = document.createElement("div");
        wrap.id = WIDGET_2146234_ID;
        wrap.innerHTML = `<div data-type="_mgwidget" data-widget-id="2146234"></div>`;
        targetCard.insertAdjacentElement("afterend", wrap);
        pushLoad();
      }
    };

    pushLoad();
    syncShadow();

    const t1 = window.setTimeout(() => {
      pushLoad();
      syncShadow();
    }, 800);
    const t2 = window.setTimeout(() => {
      pushLoad();
      syncShadow();
    }, 2000);

    const observer = new MutationObserver(() => {
      syncShadow();
    });
    observer.observe(document.body, { childList: true, subtree: true });

    const pollId = window.setInterval(() => {
      syncShadow();
    }, 600);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearInterval(pollId);
      observer.disconnect();
    };
  }, []);

  return <div data-type="_mgwidget" data-widget-id="2145605" />;
}
