import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { DEMO_USER_ID } from "@/lib/constants";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const categoryId = searchParams.get("categoryId");
  const tagName = searchParams.get("tag");
  const page = parseInt(searchParams.get("page") || "1");
  const limit = parseInt(searchParams.get("limit") || "10");
  const skip = (page - 1) * limit;

  const where = {
    published: true,
    ...(categoryId ? { categoryId } : {}),
    ...(tagName ? { tags: { some: { tag: { name: tagName } } } } : {}),
  };

  const [articles, total] = await Promise.all([
    prisma.article.findMany({
      where,
      include: {
        author: { select: { id: true, name: true, avatar: true } },
        category: true,
        tags: { include: { tag: true } },
        _count: { select: { likes: true, comments: true } },
      },
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
    }),
    prisma.article.count({ where }),
  ]);

  return NextResponse.json({ articles, total, page, limit });
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { title, content, summary, categoryId, tagNames, published = true } = body;

  if (!title || !content) {
    return NextResponse.json({ error: "タイトルと本文は必須です" }, { status: 400 });
  }

  const article = await prisma.article.create({
    data: {
      title,
      content,
      summary: summary || content.slice(0, 150) + "...",
      categoryId: categoryId || null,
      published,
      authorId: DEMO_USER_ID,
      tags: tagNames?.length
        ? {
            create: await Promise.all(
              tagNames.map(async (name: string) => {
                const tag = await prisma.tag.upsert({
                  where: { name },
                  update: {},
                  create: { name },
                });
                return { tagId: tag.id };
              })
            ),
          }
        : undefined,
    },
    include: {
      author: { select: { id: true, name: true, avatar: true } },
      category: true,
      tags: { include: { tag: true } },
    },
  });

  return NextResponse.json(article, { status: 201 });
}
