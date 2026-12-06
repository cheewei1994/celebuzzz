import React from "react";
import { categories } from "@/lib/categories";
import Link from "next/link";
import ArticleSlider from "./ArticleSlider";
import { db } from "@/lib/db";
import AdSlot from "@/app/components/AdSlot";
import { SmartAdEngine } from "@/lib/ads/SmartAdEngine";
import { ImageIcon, House, CalendarDays } from "lucide-react";
import ViewTracker from "./ViewTracker";
import AdsKeeperWidget from "@/app/components/AdsKeeperWidget";
import AdsKeeperMobileBanner from "@/app/components/AdsKeeperMobileBanner";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import AdsKeeperContinueModalLabel from "@/app/components/AdsKeeperContinueModalLabel";
import HilltopAdsVideoSlider from "@/app/components/HilltopAdsVideoSlider";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;

  const result = await db.query(
    `SELECT title, cover
     FROM public.articles
     WHERE id = $1
     LIMIT 1`,
    [Number(id)],
  );

  const article = result.rows[0] ?? null;

  if (!article) {
    return {
      title: "文章不存在 - 喵喵網",
    };
  }

  return {
    title: article.title,

    description: "喵喵網 - 每天分享值得閱讀的好文章",

    alternates: {
      canonical: `https://celebuzzz.com/article/${id}`,
    },

    openGraph: {
      title: article.title,
      description: "喵喵網 - 每天分享值得閱讀的好文章",
      url: `https://celebuzzz.com/article/${id}`,
      siteName: "喵喵網",
      type: "article",
      images: article.cover
        ? [
            {
              url: article.cover,
            },
          ]
        : [],
    },
  };
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const articleResult = await db.query(
    `SELECT
       id,
       title,
       cover,
       category,
       created_at,
       views,
       blocks
     FROM public.articles
     WHERE id = $1
     LIMIT 1`,
    [Number(id)],
  );

  const article = articleResult.rows[0] ?? null;

  if (!article) {
    notFound();
  }

  const adEngine = SmartAdEngine(article.blocks || []);

  const currentCategory = categories.find((c) => c.name === article.category);

  const categoryName = currentCategory?.name || article.category;

  const sameCategoryResult = await db.query(
    `SELECT
       id,
       title,
       cover,
       created_at,
       views
     FROM public.articles
     WHERE status = $1
       AND id <> $2
       AND category = $3
     ORDER BY views DESC
     LIMIT 15`,
    ["published", article.id, categoryName],
  );

  let relatedArticles = sameCategoryResult.rows;

  if (relatedArticles.length < 15) {
    const remaining = 15 - relatedArticles.length;

    const otherArticlesResult = await db.query(
      `SELECT
         id,
         title,
         cover,
         created_at,
         views
       FROM public.articles
       WHERE status = $1
         AND id <> $2
         AND category <> $3
       ORDER BY views DESC
       LIMIT $4`,
      ["published", article.id, categoryName, remaining],
    );

    relatedArticles = [...relatedArticles, ...otherArticlesResult.rows];
  }

  return (
    <main className="w-full pt-4 pb-10">
      <ViewTracker articleId={article.id} />

      <div className="max-w-[900px] mx-auto px-4">
        <div className="text-sm text-gray-500 mb-4 flex items-center gap-2">
          <Link
            href="/"
            className="flex items-center gap-1 hover:text-purple-600 transition"
          >
            <House size={14} className="relative top-[0px] left-[0px]" />
            <span>首頁</span>
          </Link>

          <span>＞</span>

          <Link
            href={`/category/${currentCategory?.slug}`}
            className="hover:text-purple-600 hover:underline transition"
          >
            {categoryName}
          </Link>

          <span>＞</span>

          <span className="text-gray-700">文章</span>
        </div>

        <h1 className="text-2xl md:text-3xl font-bold leading-tight mb-4">
          {article.title}
        </h1>

        <div className="flex items-center gap-3 text-sm text-gray-500 border-b border-gray-200 pb-3 mb-6">
          <span className="flex items-center gap-2">
            <CalendarDays size={14} className="relative top-[0px] left-[0px]" />

            <span className="relative top-[0px] right-[3px]">
              {new Date(article.created_at).toLocaleString("zh-TW", {
                year: "numeric",
                month: "2-digit",
                day: "2-digit",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </span>
          </span>
        </div>

        <div className="my-6">
          <AdSlot position="article-top" />
        </div>
      </div>

      <div className="max-w-[900px] mx-auto px-4">
        <ArticleSlider blocks={article.blocks || []} />
        <HilltopAdsVideoSlider />

        <div className="px-0 md:px-4">
          <AdSlot position="article-bottom" />

          <div className="mt-12" />

          <h2 className="text-xl font-bold mb-5">🔥 推薦圖集</h2>

          <div className="space-y-4 md:space-y-0">
            {relatedArticles?.map((item, index) => (
              <React.Fragment key={item.id}>
              <a
                href={`/article/${item.id}`}
                className={`
    ${index >= 15 ? "hidden md:grid" : ""}

    flex
    flex-col
    md:grid
    md:grid-cols-[1fr_220px]
    gap-3
    md:gap-5
    py-1
    md:py-4
    border-b
    border-gray-100
    hover:bg-gray-50
    transition-all
  `}
              >
                <div className="order-2 md:order-1 flex flex-col justify-between">
                  <h3
                    className="
    text-lg
    md:text-lg
    font-semibold
    text-gray-900
    leading-7
    line-clamp-2
    hover:text-violet-900
    transition-colors
  "
                  >
                    {item.title}
                  </h3>

                  <p className="hidden md:block text-sm text-gray-600 mt-8">
                    {new Date(item.created_at).toLocaleDateString("zh-TW")}
                  </p>
                </div>

                <div className="order-1 md:order-2 relative">
                  <img
                    src={item.cover}
                    alt={item.title}
                    className="
    w-full
    h-[190px]
    md:w-[220px]
    md:h-[124px]
    object-cover
    rounded-lg
  "
                  />

                  <div
                    className="
    absolute
    bottom-1
    right-1
    bg-black
    w-6
    h-6
    md:w-7
    md:h-7
    flex
    items-center
    justify-center
  "
                  >
                    <ImageIcon size={16} className="text-white" />
                  </div>
                </div>
              </a>

              {index === 3 && (
                <div className="md:hidden my-8 w-full">
                  <div
                    data-type="_mgwidget"
                    data-widget-id="2146234"
                    style={{ width: "100%" }}
                  />
                </div>
              )}

              {index === 0 && (
                <div className="md:hidden my-8 w-full">
                  <div
                    data-type="_mgwidget"
                    data-widget-id="2146603"
                    style={{ width: "100%" }}
                  />
                  <script
                    dangerouslySetInnerHTML={{
                      __html: `(function(w,q){w[q]=w[q]||[];w[q].push(["_mgc.load"])})(window,"_mgq");`,
                    }}
                  />
                </div>
              )}

              {index === 1 && (
                <div className="hidden md:block my-8">
                  <AdsKeeperWidget />
                </div>
              )}

        {index === 1 && (
          <div className="hidden md:block my-8 w-full">
            <div
              data-type="_mgwidget"
              data-widget-id="2146682"
              style={{ width: "100%" }}
            />
            <script
              dangerouslySetInnerHTML={{
                __html: `(function(w,q){w[q]=w[q]||[];w[q].push(["_mgc.load"])})(window,"_mgq");`,
              }}
            />
          </div>
        )}

              {index === 1 && <AdsKeeperMobileBanner />}
              {index === 1 && (
                <div className="md:hidden my-8 w-full">
                  <div
                    data-type="_mgwidget"
                    data-widget-id="2145171"
                    style={{ width: "100%" }}
                  />
                </div>
              )}
              {index === 2 && (
                <div className="md:hidden my-8 w-full">
                  <div
                    data-type="_mgwidget"
                    data-widget-id="2145372"
                    style={{ width: "100%" }}
                  />
                </div>
              )}
              {index === 2 && (
                <div className="md:hidden my-8 w-full">
                  <div
                    data-type="_mgwidget"
                    data-widget-id="2145553"
                    style={{ width: "100%" }}
                  />
                </div>
              )}
              {index === 3 && (
                <div className="hidden md:block my-8 w-full">
                  <div
                    data-type="_mgwidget"
                    data-widget-id="2143734"
                    style={{ width: "100%" }}
                  />
                </div>
              )}
              {index === 4 && (
                <div className="md:hidden my-8 w-full">
                  <div
                    data-type="_mgwidget"
                    data-widget-id="2146457"
                    style={{ width: "100%" }}
                  />
                  <script
                    dangerouslySetInnerHTML={{
                      __html: `(function(w,q){w[q]=w[q]||[];w[q].push(["_mgc.load"])})(window,"_mgq");`,
                    }}
                  />
                </div>
              )}
              {index === 5 && (
                <div className="md:hidden my-8 w-full">
                  <div
                    data-type="_mgwidget"
                    data-widget-id="2146588"
                    style={{ width: "100%" }}
                  />
                  <script
                    dangerouslySetInnerHTML={{
                      __html: `(function(w,q){w[q]=w[q]||[];w[q].push(["_mgc.load"])})(window,"_mgq");`,
                    }}
                  />
                </div>
              )}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>
          <AdsKeeperContinueModalLabel />
    </main>
);
}
