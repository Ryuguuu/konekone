import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const article = await prisma.article.findUnique({
    where: { id },
    include: {
      author: { select: { id: true, name: true, avatar: true, bio: true } },
      category: true,
      tags: { include: { tag: true } },
      comments: {
        include: { author: { select: { id: true, name: true, avatar: true } } },
        orderBy: { createdAt: "desc" },
      },
      _count: { select: { likes: true, comments: true } },
    },
  });

  if (!article) {
    return NextResponse.json({ error: "記事が見つかりません" }, { status: 404 });
  }

  await prisma.article.update({
    where: { id },
    data: { views: { increment: 1 } },
  });

  return NextResponse.json(article);
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await request.json();
  const { title, content, summary, categoryId, tagNames, published } = body;

  await prisma.articleTag.deleteMany({ where: { articleId: id } });

  const article = await prisma.article.update({
    where: { id },
    data: {
      title,
      content,
      summary,
      categoryId: categoryId || null,
      published,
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

  return NextResponse.json(article);
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  await prisma.article.delete({ where: { id } });
  return NextResponse.json({ message: "削除しました" });
}
