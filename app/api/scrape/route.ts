import { NextResponse } from "next/server";
import * as cheerio from "cheerio";

export async function POST(req: Request) {
  try {
    const { url } = await req.json();

    const blocks: string[] = [];

    let title = "";
    let image = "";

    // =====================
    // LuckyElse（services.orgs.live）
    // =====================
    if (url.includes("luckyelse.com")) {
      console.log("LUCKYELSE COLLECT START");

      const cleanText = (htmlStr: string) =>
        htmlStr
          .replace(/<br\s*\/?>/gi, "\n")
          .replace(/<\/p>\s*<p[^>]*>/gi, "\n\n")
          .replace(/<\/p>/gi, "\n\n")
          .replace(/<p[^>]*>/gi, "")
          .replace(/<[^>]+>/g, "")
          .replace(/&nbsp;/gi, " ")
          .replace(/\b\d+\/\d+\b/g, "")
          .split("\n")
          .map((line) => line.trimEnd())
          .join("\n")
          .replace(/\n{3,}/g, "\n\n")
          .trim();

      const seenBlocks = new Set<string>();
      const pushBlock = (imageUrl: string, content: string) => {
        const cleanImg = (imageUrl || "").trim();
        const cleanCnt = cleanText(content || "");
        if (!cleanImg && !cleanCnt) return;
        const key = cleanImg + "||" + cleanCnt;
        if (seenBlocks.has(key)) return;
        seenBlocks.add(key);
        blocks.push(JSON.stringify({ imageUrl: cleanImg, content: cleanCnt }));
      };

      // 1. 先嘗試原有 services.orgs.live 提取
      try {
        const response = await fetch(
          `https://services.orgs.live/collect/extract?url=${encodeURIComponent(url)}`,
          {
            headers: {
              Accept: "application/json",
              "User-Agent":
                "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/137.0.0.0 Safari/537.36",
              Referer: "https://limte.net/",
            },
            cache: "no-store",
            signal: AbortSignal.timeout(10000),
          },
        );

        if (response.ok) {
          const result = await response.json();
          if (result?.data) {
            title = (result.data.title || "")
              .replace(/\s*-\s*luckyelse\.com\s*-\s*美食記\s*$/i, "")
              .trim();
            image = result.data.image || "";
            const $ = cheerio.load(result.data.content || "");
            $(".container").each((_, el) => {
              const imageUrl = $(el).find("img").attr("src") || "";
              const rawHtml =
                $(el).find(".text").html() ||
                $(el).clone().find("img").remove().end().html() ||
                "";
              pushBlock(imageUrl, rawHtml);
            });
          }
        }
      } catch (err) {
        console.warn("LUCKYELSE SERVICES FALLBACK:", err);
      }

      // 2. 若外部服務失敗或抓不到內容，改由後端直接抓取 luckyelse.com 各分頁
      if (blocks.length === 0) {
        const baseUrl = url.replace(/(\.html|p\d+\.html)$/i, "").replace(/\/$/, "");
        let totalPages = 1;

        for (let page = 1; page <= Math.min(totalPages, 50); page++) {
          const pageUrl =
            page === 1
              ? (url.endsWith(".html") ? url : `${baseUrl}.html`)
              : `${baseUrl}p${page}.html`;

          const res = await fetch(pageUrl, {
            headers: {
              Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
              "User-Agent":
                "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/137.0.0.0 Safari/537.36",
              "Accept-Language": "zh-TW,zh;q=0.9,en;q=0.8",
            },
            cache: "no-store",
            signal: AbortSignal.timeout(12000),
          });

          if (!res.ok) {
            if (page === 1) throw new Error(`Direct fetch failed: ${res.status}`);
            break;
          }

          const html = await res.text();
          const $ = cheerio.load(html);

          if (page === 1) {
            title = (
              $(".detail_imagesView .header h1.title").first().text() ||
              $("h1").first().text() ||
              $('meta[property="og:title"]').attr("content") ||
              $("title").text()
            )
              .replace(/\s*-\s*luckyelse\.com\s*-\s*美食記\s*$/i, "")
              .trim();

            image =
              $('meta[property="og:image"]').attr("content") ||
              $(".detail_imagesView .container img.img").first().attr("src") ||
              "";

            const parsedTotal = parseInt(
              $(".page_btn .count .total, .counttip .total").first().text().trim(),
              10,
            );
            if (!Number.isNaN(parsedTotal) && parsedTotal > 1) {
              totalPages = parsedTotal;
            }
          }

          $(".detail_imagesView .container").each((_, el) => {
            const imageUrl =
              $(el).find("img.img").attr("src") ||
              $(el).find("img").first().attr("src") ||
              "";
            const rawHtml = $(el).find(".content .text").html() || "";
            pushBlock(imageUrl, rawHtml);
          });
        }
      }

      if (!title && blocks.length === 0) {
        throw new Error("Empty title and blocks from luckyelse");
      }

      const summary =
        blocks.length > 0 ? JSON.parse(blocks[0]).content.slice(0, 100) : "";

      return NextResponse.json({
        success: true,
        title,
        image,
        blocks,
        summary,
      });
    }

        // =====================
    // NovelBulk（測試）
    // =====================
    else if (url.includes("novelbulk.top")) {
      console.log("NOVELBULK DETECTED");

      for (let page = 1; page <= 50; page++) {
        const pageUrl = page === 1 ? `${url}.html` : `${url}p${page}.html`;

        const response = await fetch(pageUrl, {
          headers: {
            "User-Agent":
              "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/137.0.0.0 Safari/537.36",
          },
        });

        if (!response.ok) break;

        const html = await response.text();
        const $ = cheerio.load(html);

        if (page === 1) {
          title =
            $('meta[property="og:title"]').attr("content") ||
            $("title").text().trim();

          image = $('meta[property="og:image"]').attr("content") || "";
        }

        const containers = $(".detail_imagesView .container");

        containers.each((_, el) => {
          const imageUrl = $(el).find("img").attr("src") || "";

          let content = $(el).clone().find("img").remove().end().html() || "";

          content = content
            .replace(/<br\s*\/?>/gi, "\n")
            .replace(/<\/p>/gi, "\n\n")
            .replace(/<[^>]+>/g, "")
            .replace(/\b\d+\/\d+\b/g, "")
            .trim();

          if (!imageUrl && !content) return;

          blocks.push(
            JSON.stringify({
              imageUrl,
              content,
            }),
          );
        });
      }

      const summary =
        blocks.length > 0 ? JSON.parse(blocks[0]).content.slice(0, 100) : "";

      return NextResponse.json({
        success: true,
        title,
        image,
        blocks,
        summary,
      });
    }

    // =====================
    // KimiShare
    // =====================
    else if (url.includes("kimishare.org")) {
      console.log("KIMISHARE DETECTED");

      for (let page = 1; page <= 50; page++) {
        const pageUrl = page === 1 ? url : `${url}/page/${page - 1}`;

        const response = await fetch(pageUrl, {
          headers: {
            "User-Agent":
              "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/137.0.0.0 Safari/537.36",
          },
        });

        if (!response.ok) break;

        const html = await response.text();
        const $ = cheerio.load(html);

        if (page === 1) {
          title =
            $('meta[property="og:title"]').attr("content") ||
            $("title").text().trim();

          image =
            $('meta[property="og:image"]').attr("content") ||
            $("#node-content img").first().attr("src") ||
            "";
        }

        const paragraphs = $("#node-content p")
          .map((_, el) => $(el).text().trim())
          .get()
          .filter((p) => p.length > 3);

        const content = paragraphs.join("\n\n");

        if (!content.trim()) continue;

        blocks.push(
          JSON.stringify({
            imageUrl: "",
            content,
          }),
        );
      }

      const summary =
        blocks.length > 0 ? JSON.parse(blocks[0]).content.slice(0, 100) : "";

      return NextResponse.json({
        success: true,
        title,
        image,
        blocks,
        summary,
      });
    }

    // =====================
    // 其它網站
    // =====================

    const seenContents = new Set<string>();

    for (let page = 1; page <= 50; page++) {
      const pageUrl = url.includes("limte.net")
        ? page === 1
          ? url
          : `${url}/page/${page - 1}`
        : url;

      const response = await fetch(pageUrl, {
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/137.0.0.0 Safari/537.36",
        },
      });

      if (!response.ok) break;

      const html = await response.text();
      const $ = cheerio.load(html);

      if (page === 1) {
        title =
          $('meta[property="og:title"]').attr("content") ||
          $("title").text().trim();

        image = $('meta[property="og:image"]').attr("content") || "";
      }

      let pageContent = "";

      if (url.includes("limte.net")) {
        pageContent = $("#node-content p")
          .map((_, el) => $(el).text().trim())
          .get()
          .filter(Boolean)
          .join("\n\n");
      } else {
        pageContent = $("article p")
          .map((_, el) => $(el).text().trim())
          .get()
          .filter(Boolean)
          .join("\n\n");
      }

      if (!pageContent) break;

      if (seenContents.has(pageContent)) continue;

      seenContents.add(pageContent);
      blocks.push(pageContent);
    }

    const summary = (blocks[0] || "")
      .replace(/\n/g, " ")
      .replace(/\s+/g, " ")
      .slice(0, 100);

    return NextResponse.json({
      success: true,
      title,
      image,
      blocks,
      summary,
      count: blocks.length,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json({
      success: false,
      error: String(error),
    });
  }
}
