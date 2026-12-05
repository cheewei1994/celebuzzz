import BackToTop from "./components/BackToTop";
import MobileHeader from "./components/MobileHeader";
import Image from "next/image";
import { categories } from "@/lib/categories";
import Link from "next/link";
import Script from "next/script";
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Toaster } from "react-hot-toast";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://celebuzzz.com"),

  title: "喵喵網 - 每天分享值得閱讀的好文章",

  description:
    "喵喵網提供情感、家庭、健康、奇聞、美食等優質內容，每天分享值得閱讀的文章。",

  icons: {
    icon: "/icon.png",
  },

  keywords: [
    "情感文章",
    "家庭故事",
    "健康知識",
    "奇聞趣事",
    "美食分享",
    "喵喵網",
  ],

  openGraph: {
    title: "喵喵網 - 每天分享值得閱讀的好文章",
    description:
      "喵喵網提供情感、家庭、健康、奇聞、美食等優質內容，每天分享值得閱讀的文章。",
    url: "https://celebuzzz.com",
    siteName: "喵喵網",
    locale: "zh_TW",
    type: "website",
    images: [
      {
        url: "/icon.png",
      },
    ],
  },
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  
  return (
    <html
  lang="zh-Hant"
  suppressHydrationWarning
  className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
>
      <head>
        <meta
          name="f139b7c5ed7252605e4587ce39185c9b8deab0c"
          content="f139b7c5ed7252605e4587ce39185c9b8deab0c"
        />

        <Script
          async
          strategy="afterInteractive"
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-5206647366547356"
          crossOrigin="anonymous"
        />

<Script
  src="https://www.googletagmanager.com/gtag/js?id=G-9Q5HBLJCNH"
  strategy="afterInteractive"
/>

<Script id="google-analytics" strategy="afterInteractive">
  {`
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());
    gtag('config', 'G-9Q5HBLJCNH');
  `}
</Script>

      </head>
      

      <body className="min-h-screen flex flex-col">

  <main className="flex-1">
    {children}
  </main>

  <Toaster position="top-center" />

        <BackToTop />
      
      <style id="celebuzzz-backdrop-only-style">{"body[data-mg-exit-story-active=\"true\"]::before {\n  content: \"\" !important;\n  position: fixed !important;\n  inset: 0 !important;\n  background: rgba(0, 0, 0, 0.35) !important;\n  z-index: 2147483640 !important;\n  pointer-events: none !important;\n}"}</style>
      <script id="celebuzzz-backdrop-only-script" dangerouslySetInnerHTML={{ __html: "(function () {\n  var timer = null;\n  var dimCss = '.mgExitStoryBackdrop { background: rgba(0, 0, 0, 0.35) !important; opacity: 1 !important; pointer-events: none !important; }';\n  function syncBackdropOnly() {\n    var active = document.body && document.body.getAttribute('data-mg-exit-story-active') === 'true';\n    var hosts = document.querySelectorAll('[data-type=\"_mgzwidget\"], [id^=\"mgz\"]');\n    for (var i = 0; i < hosts.length; i++) {\n      var sr = hosts[i].shadowRoot;\n      if (!sr) continue;\n      if (!sr.getElementById('celebuzzz-shadow-dim-only')) {\n        var st = document.createElement('style');\n        st.id = 'celebuzzz-shadow-dim-only';\n        st.textContent = dimCss;\n        sr.appendChild(st);\n      }\n      var bps = sr.querySelectorAll('.mgExitStoryBackdrop');\n      for (var j = 0; j < bps.length; j++) {\n        if (active) {\n          bps[j].style.setProperty('background', 'rgba(0, 0, 0, 0.35)', 'important');\n          bps[j].style.setProperty('opacity', '1', 'important');\n          bps[j].style.setProperty('pointer-events', 'none', 'important');\n        }\n      }\n    }\n  }\n  function scheduleSync() {\n    if (timer) clearTimeout(timer);\n    timer = setTimeout(syncBackdropOnly, 80);\n  }\n  new MutationObserver(scheduleSync).observe(document.documentElement, { attributes: true, attributeFilter: ['data-mg-exit-story-active'], childList: true, subtree: true });\n  scheduleSync();\n})();" }} />
      </body>

    </html>
  );
}