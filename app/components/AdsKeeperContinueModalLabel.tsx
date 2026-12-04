"use client";

import { useEffect } from "react";

declare global {
  interface Window {
    _mgq?: unknown[];
  }
}

const SHADOW_STYLE_ID = "mg-continue-reading-shadow-style";
const WIDGET_2146234_WRAP_ID = "mg-light-2146234-wrap";
const WIDGET_2146457_WRAP_ID = "mg-light-2146457-wrap";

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
    const pushLoad = () => {
      window._mgq = window._mgq || [];
      window._mgq.push(["_mgc.load"]);
    };

    const syncShadowLabel = () => {
      const host = document.querySelector('[data-widget-id="2145605"]');
      const sr = host?.shadowRoot;
      if (!sr || sr.getElementById(SHADOW_STYLE_ID)) return;
      const style = document.createElement("style");
      style.id = SHADOW_STYLE_ID;
      style.textContent = SHADOW_CSS;
      sr.appendChild(style);
    };

    const getRecommendCardsWithoutAdskeeper = (): Element[] => {
      const heading = [...document.querySelectorAll("*")].find(
        (el) =>
          el.children.length === 0 &&
          (el.textContent || "").includes("推薦圖集")
      );
      const section =
        heading?.closest("section") || heading?.parentElement?.parentElement;
      if (!section) return [];

      return [...section.querySelectorAll("a")].filter((a) => {
        if (
          a.closest(
            `#${WIDGET_2146234_WRAP_ID}, #${WIDGET_2146457_WRAP_ID}, [data-widget-id], [id^='mg-'], [class*='mg']`
          )
        ) {
          return false;
        }
        const r = a.getBoundingClientRect();
        return (
          !!a.querySelector("img") &&
          r.width > 120 &&
          r.height > 80 &&
          r.height < 520
        );
      });
    };

    const insertBelowCard = (
      cardIndex: number,
      wrapId: string,
      widgetId: string
    ): boolean => {
      if (document.getElementById(wrapId)) return false;

      const cards = getRecommendCardsWithoutAdskeeper();
      const targetCard = cards[cardIndex];
      if (!targetCard || !targetCard.parentElement) return false;

      const wrap = document.createElement("div");
      wrap.id = wrapId;
      wrap.className = "my-3 w-full";
      wrap.innerHTML = `<div data-type="_mgwidget" data-widget-id="${widgetId}"></div>`;
      targetCard.insertAdjacentElement("afterend", wrap);
      return true;
    };

    const syncLightWidgets = () => {
      const added234 = insertBelowCard(0, WIDGET_2146234_WRAP_ID, "2146234");
      const added457 = insertBelowCard(1, WIDGET_2146457_WRAP_ID, "2146457");
      if (added234 || added457) {
        pushLoad();
      }
    };

    syncShadowLabel();
    syncLightWidgets();
    pushLoad();

    const observer = new MutationObserver(() => {
      syncShadowLabel();
      syncLightWidgets();
    });
    observer.observe(document.body, { childList: true, subtree: true });

    const pollId = window.setInterval(() => {
      syncShadowLabel();
      syncLightWidgets();
    }, 500);

    return () => {
      window.clearInterval(pollId);
      observer.disconnect();
    };
  }, []);

  return <div data-type="_mgwidget" data-widget-id="2145605" />;
}
