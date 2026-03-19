import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q") || "";

  if (!q.trim()) {
    return NextResponse.json({ articles: [] });
  }

  const articles = await prisma.article.findMany({
    where: {
      published: true,
      OR: [
        { title: { contains: q } },
        { content: { contains: q } },
        { summary: { contains: q } },
        { tags: { some: { tag: { name: { contains: q } } } } },
        { category: { name: { contains: q } } },
      ],
    },
    include: {
      author: { select: { id: true, name: true, avatar: true } },
      category: true,
      tags: { include: { tag: true } },
      _count: { select: { likes: true, comments: true } },
    },
    orderBy: { views: "desc" },
    take: 20,
  });

  return NextResponse.json({ articles, query: q });
}
