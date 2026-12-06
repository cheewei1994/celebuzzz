"use client";

import { useEffect, useState } from "react";

export default function BackToTop() {
  const [visible, setVisible] = useState(false);
  const [mobileBottom, setMobileBottom] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY || document.documentElement.scrollTop || 0;
      setVisible(y > 200);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const updatePosition = () => {
      if (window.innerWidth > 768) {
        setMobileBottom(24);
        return;
      }

      let maxAdHeight = 0;
      const candidates = document.querySelectorAll<HTMLElement>(
        "iframe, ins.adsbygoogle, [id*='ad'], [class*='ad'], [class*='video']"
      );

      candidates.forEach((el) => {
        const rect = el.getBoundingClientRect();
        const style = window.getComputedStyle(el);
        const isFixedNearBottom =
          (style.position === "fixed" || style.position === "sticky") &&
          rect.bottom >= window.innerHeight - 20 &&
          rect.height > 40 &&
          rect.height < window.innerHeight * 0.6 &&
          rect.width > 120;

        if (isFixedNearBottom && rect.height > maxAdHeight) {
          maxAdHeight = rect.height;
        }
      });

      setMobileBottom(maxAdHeight > 0 ? Math.round(maxAdHeight + 12) : 210);
    };

    updatePosition();
    window.addEventListener("resize", updatePosition, { passive: true });
    const observer = new MutationObserver(updatePosition);
    observer.observe(document.body, { childList: true, subtree: true, attributes: true });
    const interval = window.setInterval(updatePosition, 1000);

    return () => {
      window.removeEventListener("resize", updatePosition);
      observer.disconnect();
      window.clearInterval(interval);
    };
  }, []);

  const handleClick = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    document.documentElement.scrollTo({ top: 0, behavior: "smooth" });
    document.body.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (!visible) return null;

  return (
    <>
      <style>{`
        .celebuzzz-back-to-top {
          position: fixed;
          right: 24px;
          z-index: 99999;
          display: flex;
          width: 38px;
          height: 38px;
          border-radius: 50%;
          background-color: #ffffff;
          border: 1.5px solid #9ca3af;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.16);
          cursor: pointer;
          align-items: center;
          justify-content: center;
          transition: bottom 0.18s ease, transform 0.2s, box-shadow 0.2s;
        }
        .celebuzzz-back-to-top:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.22);
        }
        @media (max-width: 768px) {
          .celebuzzz-back-to-top {
            right: 10px;
          }
        }
      `}</style>
      <button
        type="button"
        onClick={handleClick}
        aria-label="回到最上面"
        title="回到最上面"
        className="celebuzzz-back-to-top"
        style={{
          bottom: window.innerWidth <= 768 ? "calc(50% - 100px)" : "400px",
  transform: window.innerWidth <= 768 ? "translateY(50%)" : undefined,
        }}
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="#111111"
          xmlns="http://www.w3.org/2000/svg"
        >
          <rect x="3" y="2.2" width="18" height="4" rx="1" />
          <path d="M12 7.6L4 15.8H9.2V21.8H14.8V15.8H20L12 7.6Z" />
        </svg>
      </button>
    </>
  );
}
