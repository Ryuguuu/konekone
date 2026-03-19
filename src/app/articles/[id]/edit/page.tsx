export const dynamic = "force-dynamic";

import { prisma } from "@/lib/db";
import { notFound } from "next/navigation";
import ArticleEditor from "../../new/ArticleEditor";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function EditArticlePage({ params }: Props) {
  const { id } = await params;

  const [article, categories] = await Promise.all([
    prisma.article.findUnique({
      where: { id },
      include: { tags: { include: { tag: true } } },
    }),
    prisma.category.findMany({ orderBy: { name: "asc" } }),
  ]);

  if (!article) notFound();

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">ナレッジを編集する</h1>
      <ArticleEditor
        categories={categories}
        initialData={{
          id: article.id,
          title: article.title,
          content: article.content,
          summary: article.summary || "",
          categoryId: article.categoryId,
          tagNames: article.tags.map((t) => t.tag.name),
          published: article.published,
        }}
      />
    </div>
  );
}
