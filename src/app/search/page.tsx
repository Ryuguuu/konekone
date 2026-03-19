export const dynamic = "force-dynamic";

import { prisma } from "@/lib/db";
import ArticleCard from "@/components/articles/ArticleCard";
import { Search } from "lucide-react";
import SearchBox from "./SearchBox";

interface Props {
  searchParams: Promise<{ q?: string }>;
}

export default async function SearchPage({ searchParams }: Props) {
  const params = await searchParams;
  const q = params.q || "";

  let articles: Awaited<ReturnType<typeof fetchArticles>> = [];

  if (q.trim()) {
    articles = await fetchArticles(q);
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <Search className="w-6 h-6 text-teal-600" />
          ナレッジを検索
        </h1>
        <p className="text-gray-500 text-sm mt-1">
          キーワードで社内のナレッジを検索できます
        </p>
      </div>

      <SearchBox initialQuery={q} />

      {q && (
        <div className="mt-6">
          <p className="text-sm text-gray-500 mb-4">
            「<span className="font-semibold text-gray-800">{q}</span>」の検索結果：
            <span className="font-semibold text-teal-600 ml-1">{articles.length}件</span>
          </p>

          {articles.length === 0 ? (
            <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center">
              <Search className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500 mb-2">「{q}」に一致するナレッジが見つかりませんでした</p>
              <p className="text-sm text-gray-400">別のキーワードで検索するか、新しいナレッジを投稿してみましょう</p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {articles.map((article) => (
                <ArticleCard
                  key={article.id}
                  article={{ ...article, createdAt: article.createdAt.toISOString() }}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {!q && (
        <div className="mt-8 text-center">
          <div className="text-6xl mb-4">🔍</div>
          <p className="text-gray-500">上の検索ボックスにキーワードを入力してください</p>
        </div>
      )}
    </div>
  );
}

async function fetchArticles(q: string) {
  return prisma.article.findMany({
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
}
