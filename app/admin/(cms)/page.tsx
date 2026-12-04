"use client";

import { useState } from "react";
export default function AdminPage() {
  const [blocks, setBlocks] = useState([
    {
      id: 1,
      preview: "",
      imageUrl: "",
      content: "",
    },
  ]);

  const [coverPreview, setCoverPreview] = useState("");
  const [longImage, setLongImage] = useState("");
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("台灣");
  const [summary, setSummary] = useState("");
  const [sourceUrl, setSourceUrl] = useState("");
  const [isScraping, setIsScraping] = useState(false);

  const [showImageModal, setShowImageModal] = useState(false);

  const [currentIndex, setCurrentIndex] = useState<number | null>(null);

  const [tempImageUrl, setTempImageUrl] = useState("");

  const uploadImage = async (file: File, bucket: string) => {
    const formData = new FormData();

    formData.append("file", file);
    formData.append("bucket", bucket);

    const res = await fetch("/api/upload-image", {
      method: "POST",
      body: formData,
    });

    const data = await res.json();

    if (!res.ok) {
      alert(data.error || "圖片上傳失敗");
      return "";
    }

    return data.publicUrl;
  };

  const addBlock = () => {
    setBlocks([
      ...blocks,
      {
        id: Date.now(),
        preview: "",
        imageUrl: "",
        content: "",
      },
    ]);
  };

  const removeBlock = (blockId: number) => {
    setBlocks(blocks.filter((block) => block.id !== blockId));
  };

  const moveBlockUp = (index: number) => {
    if (index === 0) return;

    const updated = [...blocks];

    [updated[index - 1], updated[index]] = [updated[index], updated[index - 1]];

    setBlocks(updated);
  };

  const moveBlockDown = (index: number) => {
    if (index === blocks.length - 1) return;

    const updated = [...blocks];

    [updated[index], updated[index + 1]] = [updated[index + 1], updated[index]];

    setBlocks(updated);
  };

  const saveDraft = async () => {
    const res = await fetch("/api/admin/articles/create", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        title,
        category,
        summary,
        sourceUrl,
        cover: coverPreview,
        longImage,
        blocks,
        status: "draft",
      }),
    });

    const data = await res.json();

    if (!res.ok) {
      alert(data.error || "保存失敗");
      return;
    }

    alert("草稿已保存");
  };

  const handleScrape = async () => {
    if (isScraping) return;

    setIsScraping(true);

    if (!sourceUrl) {
      setIsScraping(false);
      alert("請輸入文章網址");
      return;
    }

    let data: any = null;

    // 1. 優先從瀏覽器端直連 services.orgs.live
    // KimiShare 特別處理：
    // 每一個分頁 = 一個 Block
    try {
      const isKimiShare = /kimishare\.org/i.test(sourceUrl.trim());

      if (isKimiShare) {
        const baseUrl = sourceUrl.trim();

        const cleanPageText = (html: string, imageUrl: string) => {
          const pageDoc = new DOMParser().parseFromString(
            html || "",
            "text/html"
          );

          // 移除 script / style / noscript
          pageDoc
            .querySelectorAll("script, style, noscript")
            .forEach((el) => el.remove());

          const body = pageDoc.body;

          if (!body) {
            return {
              image: imageUrl || "",
              content: "",
            };
          }

          // 找這一頁自己的第一張圖片
          const firstImg = body.querySelector("img");

          let pageImage = imageUrl || "";

          if (firstImg) {
            const src =
              firstImg.getAttribute("src") ||
              firstImg.getAttribute("data-src") ||
              firstImg.getAttribute("data-original") ||
              firstImg.getAttribute("data-lazy-src") ||
              "";

            if (src.trim()) {
              try {
                pageImage = new URL(src.trim(), baseUrl).href;
              } catch {
                pageImage = src.trim();
              }
            }

            // 圖片不進正文
            firstImg.remove();
          }

          // DEBUG：查看 KimiShare 頁面元素結構
          console.log(
            "KIMISHARE BODY CHILDREN =",
            JSON.stringify(
              Array.from(body.children).map((el) => ({
                tag: el.tagName,
                id: el.id,
                className: el.className,
                text: (el.textContent || "").trim().slice(0, 150),
              })),
              null,
              2
            )
          );

          // DEBUG：找出包含日期的元素
          console.log(
            "KIMISHARE DATE ELEMENTS =",
            JSON.stringify(
              Array.from(body.querySelectorAll("*"))
                .filter((el) => /\\b\\d{4}-\\d{2}-\\d{2}\\b/.test(el.textContent || ""))
                .slice(0, 20)
                .map((el) => ({
                  tag: el.tagName,
                  id: el.id,
                  className: el.className,
                  text: (el.textContent || "").trim().slice(0, 200),
                })),
              null,
              2
            )
          );

          // 保留 KimiShare 原本的段落 / 換行結構
          // 不用 body.innerText 重新壓縮換行，避免破壞原文排版
          const clone = body.cloneNode(true) as HTMLElement;

          // 圖片不進正文
          clone.querySelectorAll("img").forEach((el) => el.remove());

          // 將原 HTML 的段落結構轉成真正的換行
          clone.querySelectorAll("br").forEach((el) => {
            el.replaceWith("\n");
          });

          clone.querySelectorAll("p, div").forEach((el) => {
            el.insertAdjacentText("afterend", "\n");
          });

          let text = clone.textContent
            ?.replace(/\r/g, "")
            .replace(/[ \t]+\n/g, "\n")
            .replace(/\n[ \t]+/g, "\n")
            .replace(/\n{3,}/g, "\n\n")
            .trim() || "";

          console.log(
            "KIMISHARE TEXT FIRST 200 =",
            JSON.stringify(text.slice(0, 200))
          );

          // 移除 KimiShare 每頁開頭的：
          // 分類
          // 日期
          // 作者帳號
          // 作者可能和正文黏在同一行，所以只刪除作者帳號，不刪正文
          text = text.replace(
            /^[^\r\n]+\r?\n\s*\d{4}-\d{2}-\d{2}\s*\r?\n\s*[A-Za-z0-9_.-]+\s*/i,
            ""
          ).trim();

          return {
            image: pageImage,
            content: text,
          };
        };

        const kimiBlocks: string[] = [];
        const seenPageContents = new Set<string>();

        let firstTitle = "";
        let firstImage = "";

        // KimiShare：每批最多 10 頁並行，自動抓到最後一頁
        const KIMI_BATCH_SIZE = 10;

        const fetchKimiPage = async (
          page: number,
          probeOnly = false
        ) => {
          const pageUrl =
            page === 1
              ? baseUrl
              : `${baseUrl.replace(/\/+$/, "")}/page/${page - 1}`;

          console.log(
            "KIMISHARE FETCH PAGE =",
            page,
            pageUrl
          );

          try {
            const extRes = await fetch(
              `https://services.orgs.live/collect/extract?url=${encodeURIComponent(pageUrl)}`,
              {
                headers: {
                  Accept: "application/json",
                },
                signal: AbortSignal.timeout(
                  probeOnly ? 8000 : 15000
                ),
              }
            );

            if (!extRes.ok) {
              console.log(
                "KIMISHARE PAGE FAILED =",
                page,
                extRes.status
              );
              return null;
            }

            let extJson = await extRes.json();

            // KimiShare 空頁面直接停止，不重試
            // 避免不存在的分頁浪費等待時間
            if (!extJson?.data?.content?.trim()) {
              console.log(
                "KIMISHARE PAGE EMPTY =",
                page
              );
              return null;
            }

            const pageHtml = extJson?.data?.content || "";

            console.log(
              "KIMISHARE RAW PAGE CONTENT LENGTH =",
              page,
              pageHtml.length
            );

            if (!pageHtml.trim()) {
              console.log(
                "KIMISHARE PAGE EMPTY =",
                page
              );
              return null;
            }

            const result = cleanPageText(
              pageHtml,
              extJson?.data?.image || ""
            );

            const content = result.content.trim();

            if (!content) {
              console.log(
                "KIMISHARE PAGE NO CONTENT =",
                page
              );
              return null;
            }

            return {
              page,
              title: extJson?.data?.title || "",
              image: extJson?.data?.image || "",
              content,
            };
          } catch (pageErr) {
            console.warn(
              "KIMISHARE PAGE ERROR =",
              page,
              pageErr
            );

            return null;
          }
        };

        // KimiShare：10 頁一批
        // 第一批直接抓 1～10
        // 後續先探測下一頁，確認存在後才抓下一批
        let nextPage = 1;
        let firstBatch = true;

        while (true) {
          let batchResults: Awaited<
            ReturnType<typeof fetchKimiPage>
          >[] = [];

          if (firstBatch) {
            const batchPages = Array.from(
              { length: 10 },
              (_, index) => index + 1
            );

            console.log(
              "KIMISHARE BATCH START =",
              batchPages[0],
              "-",
              batchPages[batchPages.length - 1]
            );

            batchResults = await Promise.all(
              batchPages.map((page) =>
                fetchKimiPage(page)
              )
            );

            firstBatch = false;
          } else {
            // ⭐ 不要一次盲抓下一整批
            // 先確認下一頁真的存在
            console.log(
              "KIMISHARE PROBE PAGE =",
              nextPage
            );

            const probeResult =
              await fetchKimiPage(nextPage, true);

            if (!probeResult) {
              console.log(
                "KIMISHARE NO MORE PAGES =",
                nextPage
              );
              break;
            }

            // 第 N 頁存在後，再並行抓 N+1 ～ N+9
            const remainingPages = Array.from(
              { length: 9 },
              (_, index) => nextPage + index + 1
            );

            console.log(
              "KIMISHARE BATCH START =",
              nextPage,
              "-",
              remainingPages[remainingPages.length - 1]
            );

            const remainingResults =
              await Promise.all(
                remainingPages.map((page) =>
                  fetchKimiPage(page, true)
                )
              );

            batchResults = [
              probeResult,
              ...remainingResults,
            ];
          }

          const validResults = batchResults
            .filter(
              (
                result
              ): result is {
                page: number;
                title: string;
                image: string;
                content: string;
              } => result !== null
            )
            .sort(
              (a, b) => a.page - b.page
            );

          if (validResults.length === 0) {
            console.log(
              "KIMISHARE BATCH EMPTY - STOP"
            );
            break;
          }

          for (const result of validResults) {
            if (result.page === 1) {
              firstTitle = result.title
                .replace(
                  /\s*-\s*luckyelse\.com\s*-\s*美食記\s*$/i,
                  ""
                )
                .trim();

              firstImage = result.image;
            }

            const content = result.content;

            if (seenPageContents.has(content)) {
              console.log(
                "KIMISHARE DUPLICATE PAGE =",
                result.page
              );
              continue;
            }

            seenPageContents.add(content);

            // 不使用 services 回傳的文章封面
            const pageImage = "";

            kimiBlocks.push(
              JSON.stringify({
                imageUrl: pageImage,
                content,
              })
            );

            console.log(
              "KIMISHARE PAGE",
              result.page,
              "CONTENT LENGTH =",
              content.length
            );
          }

          // 如果這一批不是完整 10 頁
          // 代表已經碰到最後一頁
          const hasEmptyPage = batchResults.some(
            (result) => result === null
          );

          if (hasEmptyPage) {
            console.log(
              "KIMISHARE LAST BATCH DETECTED - STOP"
            );
            break;
          }

          nextPage += 10;
        }

        console.log(
          "KIMISHARE TOTAL BLOCKS =",
          kimiBlocks.length
        );

        console.log(
          "KIMISHARE BLOCKS =",
          kimiBlocks
        );

        if (firstTitle || kimiBlocks.length > 0) {
          data = {
            success: true,
            title: firstTitle,
            image: firstImage,
            blocks: kimiBlocks,
            summary:
              kimiBlocks.length > 0
                ? JSON.parse(kimiBlocks[0]).content.slice(0, 100)
                : "",
          };
        }
      } else {
        // =====================================================
        // 其它網站：維持原本 services.orgs.live 邏輯
        // =====================================================

        const extRes = await fetch(
          `https://services.orgs.live/collect/extract?url=${encodeURIComponent(
            sourceUrl.trim()
          )}`,
          {
            headers: { Accept: "application/json" },
            signal: AbortSignal.timeout(10000),
          }
        );

        if (extRes.ok) {
          const extJson = await extRes.json();

          if (
            extJson?.data &&
            (extJson.data.title || extJson.data.content)
          ) {
            const cleanTitle = (extJson.data.title || "")
              .replace(
                /\s*-\s*luckyelse\.com\s*-\s*美食記\s*$/i,
                ""
              )
              .trim();

            const contentHtml = extJson.data.content || "";
            const doc = new DOMParser().parseFromString(
              contentHtml,
              "text/html"
            );

            const parsedBlocks: string[] = [];
            const seen = new Set<string>();

            const cleanHtml = (html: string) => {
              return html
                .replace(/<br\s*\/?>/gi, "\n")
                .replace(/<\/p>\s*<p[^>]*>/gi, "\n\n")
                .replace(/<\/p>/gi, "\n\n")
                .replace(/<\/div>\s*<div[^>]*>/gi, "\n\n")
                .replace(/<\/div>/gi, "\n\n")
                .replace(/<p[^>]*>/gi, "")
                .replace(/<div[^>]*>/gi, "")
                .replace(/<script[\s\S]*?<\/script>/gi, "")
                .replace(/<style[\s\S]*?<\/style>/gi, "")
                .replace(/<[^>]+>/g, "")
                .replace(/&nbsp;/gi, " ")
                .replace(/&amp;/gi, "&")
                .replace(/&quot;/gi, '"')
                .replace(/&#39;/gi, "'")
                .replace(/\b\d+\/\d+\b/g, "")
                .split("\n")
                .map((line) => line.trim())
                .filter(Boolean)
                .join("\n")
                .replace(/\n{3,}/g, "\n\n")
                .trim();
            };

            const addBlock = (imgUrl: string, html: string) => {
              const image = (imgUrl || "").trim();
              const cleanText = cleanHtml(html);

              if (!image && !cleanText) return;

              const key = image + "||" + cleanText;

              if (seen.has(key)) return;

              seen.add(key);

              parsedBlocks.push(
                JSON.stringify({
                  imageUrl: image,
                  content: cleanText,
                })
              );
            };

            const containers = Array.from(
              doc.querySelectorAll(".container")
            );

            if (containers.length > 0) {
              containers.forEach((el) => {
                const imgUrl =
                  (
                    el.querySelector("img")?.getAttribute("src") ||
                    ""
                  ).trim();

                const textEl =
                  el.querySelector(".text") ||
                  (el.cloneNode(true) as HTMLElement);

                if (!el.querySelector(".text")) {
                  textEl
                    .querySelectorAll("img")
                    .forEach((img) => img.remove());
                }

                addBlock(
                  imgUrl,
                  textEl.innerHTML || ""
                );
              });
            }

            if (
              parsedBlocks.length === 0 &&
              contentHtml.trim()
            ) {
              addBlock(
                extJson.data.image || "",
                doc.body?.innerHTML || contentHtml
              );
            }

            if (
              cleanTitle ||
              parsedBlocks.length > 0
            ) {
              data = {
                success: true,
                title: cleanTitle,
                image: extJson.data.image || "",
                blocks: parsedBlocks,
                summary:
                  parsedBlocks.length > 0
                    ? JSON.parse(
                        parsedBlocks[0]
                      ).content.slice(0, 100)
                    : "",
              };
            }
          }
        }
      }
    } catch (err) {
      console.warn("Browser direct extract fallback to /api/scrape:", err);
    }

    // 2. 若瀏覽器直連無結果或失敗，自動改走後端 /api/scrape
    if (!data || !data.success) {
      const res = await fetch("/api/scrape", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          url: sourceUrl,
        }),
      });
      data = await res.json();
    }

    console.log("COUNT =", data.blocks?.length);
    console.log("BLOCKS =", data.blocks);

    if (!data.success) {
      alert("採集失敗");
      setIsScraping(false);
      return;
    }

    setTitle(data.title || "");
    setSummary(data.summary || "");

    if (data.image) {
      setCoverPreview(data.image);
    }

    if (data.longImage) {
      setLongImage(data.longImage);
    }

    if (data.blocks?.length) {
      setBlocks(
        data.blocks.map((item: string, index: number) => {
          try {
            const block = JSON.parse(item);

            return {
              id: Date.now() + index,
              preview: block.imageUrl || "",
              imageUrl: block.imageUrl || "",
              content: block.content || "",
            };
          } catch {
            return {
              id: Date.now() + index,
              preview: "",
              imageUrl: "",
              content: item,
            };
          }
        }),
      );
    }
    if (data.content) {
      setBlocks([
        {
          id: Date.now(),
          preview: "",
          imageUrl: "",
          content: data.content,
        },
      ]);
    }

    alert("採集成功");
    setIsScraping(false);
  };

  const publishArticle = async () => {
    const res = await fetch("/api/admin/articles/create", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        title,
        category,
        summary,
        sourceUrl,
        cover: coverPreview,
        longImage,
        blocks,
        status: "published",
      }),
    });

    const data = await res.json();

    if (!res.ok) {
      alert(data.error || "發布失敗");
      return;
    }

    alert("文章發布成功");

    window.location.href = "/admin/articles";
  };

  return (
    <main className="max-w-5xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">文章發布後台</h1>

      <div className="bg-white rounded-2xl shadow p-8 space-y-5">
        <div>
          <label className="block mb-2 font-medium">原文網址</label>

          <div className="flex gap-3 items-center">
            <input
              type="text"
              value={sourceUrl}
              onChange={(e) => setSourceUrl(e.target.value)}
              className="flex-1 border rounded-lg px-4 py-2"
              placeholder="https://example.com/article"
            />

            <button
              type="button"
              onClick={handleScrape}
              disabled={isScraping}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isScraping ? "採集中..." : "採集文章"}
            </button>
          </div>
        </div>

        {/* 標題 */}
        <div>
          <label className="block mb-2 font-medium">文章標題</label>

          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full border rounded-lg px-4 py-2"
            placeholder="請輸入標題"
          />
        </div>

        {/* 摘要 */}
        <div>
          <label className="block mb-2 font-medium">摘要</label>

          <textarea
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            className="w-full border rounded-lg p-3 resize-none"
            rows={3}
          />
        </div>

        {/* 分類 */}
        <div>
          <label className="block mb-2 font-medium">分類</label>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full border rounded-lg p-3"
          >
            <option>台灣</option>
            <option>娛樂</option>
            <option>時事</option>
            <option>社會</option>
            <option>情感</option>
            <option>命理</option>
            <option>健康</option>
            <option>美食</option>
            <option>奇聞</option>
            <option>生活</option>
            <option>寵物</option>
          </select>
        </div>

        {/* 封面圖 */}
        <div>
          <label className="block mb-2 font-medium">封面圖</label>

          <p className="text-sm text-gray-500 mb-3">
            建議大小：
            <span className="text-red-500 font-semibold">800 × 417 px</span>
            ，選擇合適比例的圖片才能獲得更好的效果。
          </p>
          <div className="flex gap-2 items-center">
            <input
              type="text"
              placeholder="輸入封面圖片網址"
              value={coverPreview}
              onChange={(e) => {
                setCoverPreview(e.target.value);
              }}
              className="w-[600px] h-11 border rounded-lg px-3"
            />

            <span className="text-gray-500">或</span>

            <label
              className="
    w-70
    h-11
    border
    rounded-lg
    bg-white
    hover:bg-gray-50
    text-gray-700
    flex
    items-center
    justify-center
    cursor-pointer
    text-base
  "
            >
              上傳本地圖片
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={async (e) => {
                  const file = e.target.files?.[0];

                  if (!file) return;

                  const url = await uploadImage(file, "covers");

                  if (url) {
                    setCoverPreview(url);
                  }
                }}
              />
            </label>
          </div>
          {coverPreview && (
            <img
              src={coverPreview}
              alt="封面預覽"
              className="mt-4 w-64 h-36 object-cover rounded-xl border"
            />
          )}

          {/* 長圖 */}
          <div className="mt-4">
            <label className="block mb-2 font-medium">長圖</label>

            <p className="text-sm text-gray-500 mb-3">
              建議大小：
              <span className="text-red-500 font-semibold">516 × 640 px</span>
              ，選擇合適比例的圖片才能獲得更好的效果。
            </p>

            <div className="flex gap-2 items-center">
              <input
                type="text"
                placeholder="輸入長圖網址"
                value={longImage}
                onChange={(e) => setLongImage(e.target.value)}
                className="w-[600px] h-11 border rounded-lg px-3"
              />

              <span className="text-gray-500">或</span>

              <label className="w-70 h-11 border rounded-lg bg-white hover:bg-gray-50 text-gray-700 text-base flex items-center justify-center cursor-pointer">
                上傳本地圖片
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];

                    if (!file) return;

                    const url = await uploadImage(file, "long-images");

                    if (url) {
                      setLongImage(url);
                    }
                  }}
                />
              </label>
            </div>

            {longImage && (
              <img
                src={longImage}
                alt=""
                className="mt-4 w-38 h-50 object-cover rounded-xl border"
              />
            )}
          </div>
        </div>

        {blocks.map((block, index) => (
          <div
            key={block.id}
            className="border rounded-xl p-5 space-y-4 bg-white shadow-sm mb-4"
          >
            <div>
              <div className="grid grid-cols-12 gap-4 items-start">
                <div className="col-span-2 flex items-center h-32">
                  <div className="space-y-2 w-full">
                    <button
                      type="button"
                      onClick={() => moveBlockUp(index)}
                      className="w-full bg-slate-600 hover:bg-slate-700 text-white rounded-lg py-2 text-sm"
                    >
                      上移
                    </button>

                    <button
                      type="button"
                      onClick={() => moveBlockDown(index)}
                      className="w-full bg-slate-600 hover:bg-slate-700 text-white rounded-lg py-2 text-sm"
                    >
                      下移
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        if (blocks.length > 1) {
                          removeBlock(block.id);
                        }
                      }}
                      className="w-full bg-slate-600 hover:bg-slate-700 text-white rounded-lg py-2 text-sm"
                    >
                      刪除
                    </button>
                  </div>
                </div>

                <div className="col-span-3">
                  <div
                    className="
    relative
    w-48
    h-38
    border
    rounded-lg
    overflow-hidden
    flex
    items-center
    justify-center
    bg-gray-300
    cursor-pointer
    hover:border-blue-500
  "
                    onClick={() => {
                      setCurrentIndex(index);

                      setTempImageUrl(block.imageUrl || "");

                      setShowImageModal(true);
                    }}
                  >
                    <div className="absolute top-0 left-0 bg-gray-600 text-white text-xs w-5 h-5 rounded flex items-center justify-center z-10">
                      {index + 1}
                    </div>

                    {block.preview ? (
                      <img
                        src={block.preview}
                        alt=""
                        className="max-w-full max-h-full object-contain"
                      />
                    ) : (
                      <span className="text-gray-400">圖片預覽</span>
                    )}
                  </div>
                </div>

                <div className="col-span-7 flex items-start">
                  <textarea
                    rows={8}
                    className="w-full border rounded-lg p-3 h-38"
                    value={block.content}
                    onChange={(e) => {
                      const updated = [...blocks];

                      updated[index].content = e.target.value;

                      setBlocks(updated);
                    }}
                    placeholder="請輸入段落內容..."
                  />
                </div>
              </div>
            </div>
          </div>
        ))}

        <button
          type="button"
          onClick={addBlock}
          className="w-full border-2 border-dashed border-gray-300 rounded-xl py-4 text-gray-600 hover:bg-gray-50"
        >
          ＋ 新增區塊
        </button>

        <div className="flex justify-center gap-3">
          <button
            type="button"
            onClick={saveDraft}
            className="bg-gray-500 text-white px-8 py-3 rounded-lg hover:bg-gray-600"
          >
            保存草稿
          </button>

          <button
            type="button"
            onClick={publishArticle}
            className="bg-violet-600 text-white px-8 py-3 rounded-lg hover:bg-violet-700"
          >
            發布文章
          </button>
        </div>
      </div>

      {showImageModal && (
        <div
          className="
    fixed inset-0
    bg-black/60
    flex
    items-center
    justify-center
    z-50
  "
          onClick={() => setShowImageModal(false)}
        >
          <div
            className="bg-white rounded-xl p-6 w-[700px]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-800">新增圖片</h2>

              <button
                onClick={() => setShowImageModal(false)}
                className="
    w-10
    h-10
    rounded-full
    hover:bg-gray-100
    text-gray-500
    text-xl
  "
              >
                ✕
              </button>
            </div>

            {/* 圖片網址 */}

            <div className="flex gap-2 mb-4">
              <input
                type="text"
                value={tempImageUrl}
                onChange={(e) => setTempImageUrl(e.target.value)}
                placeholder="輸入圖片網址"
                className="
            flex-1
            border
            rounded-lg
            px-3
            h-11
          "
              />

              <button
                onClick={() => {
                  if (currentIndex === null) return;

                  const updated = [...blocks];

                  updated[currentIndex].imageUrl = tempImageUrl;

                  updated[currentIndex].preview = tempImageUrl;

                  setBlocks(updated);

                  setShowImageModal(false);
                }}
                className="
            bg-sky-500
            text-white
            px-4
            rounded-lg
          "
              >
                保存圖片
              </button>
            </div>

            {/* 圖片預覽 */}

            <div className="mb-4">
              <div className="text-sm font-medium mb-2">圖片預覽</div>

              {tempImageUrl ? (
                <img
                  src={tempImageUrl}
                  alt=""
                  className="
              w-full
              h-72
              object-contain
              border
              rounded-lg
              bg-gray-50
            "
                />
              ) : (
                <div
                  className="
              w-full
              h-72
              border
              rounded-lg
              bg-gray-50
              flex
              items-center
              justify-center
              text-gray-400
            "
                >
                  尚未選擇圖片
                </div>
              )}
            </div>

            {/* 本地上傳 */}

            <label
              className="
          h-12
          border
          rounded-lg
          flex
          items-center
          justify-center
          cursor-pointer
          hover:bg-gray-50
        "
            >
              上傳本地圖片
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={async (e) => {
                  const file = e.target.files?.[0];

                  if (!file) return;

                  const url = await uploadImage(file, "article-images");

                  if (!url || currentIndex === null) return;

                  const updated = [...blocks];

                  updated[currentIndex].imageUrl = url;

                  updated[currentIndex].preview = url;

                  setBlocks(updated);

                  setShowImageModal(false);
                }}
              />
            </label>
          </div>
        </div>
      )}
    </main>
  );
}
