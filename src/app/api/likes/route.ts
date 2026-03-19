import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { DEMO_USER_ID } from "@/lib/constants";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { articleId } = body;

  const existing = await prisma.like.findUnique({
    where: { userId_articleId: { userId: DEMO_USER_ID, articleId } },
  });

  if (existing) {
    await prisma.like.delete({
      where: { userId_articleId: { userId: DEMO_USER_ID, articleId } },
    });
    return NextResponse.json({ liked: false });
  } else {
    await prisma.like.create({
      data: { userId: DEMO_USER_ID, articleId },
    });
    return NextResponse.json({ liked: true });
  }
}
