import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function POST(req: Request) {
  const body = await req.json();

  const {
    id,
    title,
    summary,
    copywriting,
    category,
    sourceUrl,
    cover,
    longImage,
    blocks,
    status,
  } = body;

  const updateData = {
    title,
    summary,
    category,
    source_url: sourceUrl,
    cover,
    long_image: longImage,
    blocks,
    ...(status ? { status } : {}),
  };

  try {
    const fields = [
      "title = $1",
      "summary = $2",
      "copywriting = $3",
      "category = $4",
      "source_url = $5",
      "cover = $6",
      "long_image = $7",
      "blocks = $8",
    ];

    const values: unknown[] = [
      title,
      summary,
      copywriting,
      category,
      sourceUrl,
      cover,
      longImage,
      JSON.stringify(blocks),
    ];

    if (status) {
      fields.push("status = $9");
      values.push(status);
    }

    values.push(id);

    await db.query(
      `UPDATE public.articles
       SET ${fields.join(", ")}
       WHERE id = $${values.length}`,
      values,
    );
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "更新文章失敗",
      },
      { status: 500 },
    );
  }

  return NextResponse.json({
    success: true,
  });
}
