export const dynamic = "force-dynamic";

import { prisma } from "@/lib/db";
import ArticleEditor from "./ArticleEditor";

export default async function NewArticlePage() {
  const categories = await prisma.category.findMany({
    orderBy: { name: "asc" },
  });

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">ナレッジを投稿する</h1>
      <ArticleEditor categories={categories} />
    </div>
  );
}
