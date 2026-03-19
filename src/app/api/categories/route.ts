import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET() {
  const categories = await prisma.category.findMany({
    include: {
      _count: { select: { articles: true } },
    },
    orderBy: { name: "asc" },
  });
  return NextResponse.json(categories);
}

export async function POST(request: Request) {
  const body = await request.json();
  const { name, description, color, icon } = body;

  if (!name) {
    return NextResponse.json({ error: "カテゴリ名は必須です" }, { status: 400 });
  }

  const category = await prisma.category.create({
    data: { name, description, color: color || "#4f46e5", icon: icon || "📁" },
  });

  return NextResponse.json(category, { status: 201 });
}
